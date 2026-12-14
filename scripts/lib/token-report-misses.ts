// The procedure misses of scripts/token-report.mjs's retro view. A resolver call for a page's tasks (scripts/procedure.ts)
// gives an agent some of a meta page's sections and leaves the rest out. A miss is a section that was left out and
// that the same transcript then pulled by id or read from the page's file: its tag did not reach the task that needed
// it. `transcriptMisses` finds one transcript's misses, in call order.
import fs from "node:fs";
import path from "node:path";

import { pageFile } from "../procedure.ts";
import { resolveSection } from "./page-section.ts";
import { bashSimpleCommands, oneLine, repoPath, sedPrintPaths } from "./ledger-probe.ts";
import { type ProcedurePage, isSelectionError, parsePage, selectTasks } from "./procedure-sections.ts";
import { headLines } from "./token-report-closure.ts";
import { isMetaPage, procedureCall } from "./token-report-meta-reads.ts";
import type { ToolCallRow } from "./token-report-parse.ts";

/** One section read after it was left out, or one whole page read while some of its sections were. */
export type Miss = {
  /** The tool call's number in its transcript. */
  n: number;
  /** The page's repo-relative file. */
  page: string;
  /** The section's id and heading; null for a read of the whole page. */
  id: string | null;
  heading: string | null;
  /** The size of what was left out and then read: the section with the left-out subsections read with it, or the whole page. */
  tokens: number;
  /** How it was read, as the call wrote it: a resolver call by id, a Read of lines, a `sed -n` script, a `head`, `tail` or `grep`, or a whole read. */
  how: string;
  /** What left it out: the resolver call for tasks. */
  by: string;
};

export type MissOptions = {
  /** The main checkout's root: paths are made repo-relative against it, and the pages are read under it as they stand. */
  mainRoot: string;
  /** Parsed pages by repo-relative file, to share between transcripts; null for a file that is not there. */
  pages?: Map<string, ProcedurePage | null>;
};

// ── One transcript ──

/** One page in one transcript: the sections left out, each with what left it out, and the sections the transcript holds. */
type PageState = { page: ProcedurePage; left: Map<number, string>; held: Set<number> };

/** The index after a section's last subsection. */
function subtreeEnd(page: ProcedurePage, k: number): number {
  let end = k + 1;
  while (end < page.sections.length && page.sections[end]!.level > page.sections[k]!.level) end++;
  return end;
}

/** A page's line count, without the empty string after a final line break. */
const lineCount = (page: ProcedurePage): number => page.lines.length - (page.lines.at(-1) === "" ? 1 : 0);

/** How a grep or sed pattern is read: as a literal (`-F`), an extended expression (`-E`), or a basic one; and case-blind (`-i`). */
type PatternMode = { fixed?: boolean; extended?: boolean; caseBlind?: boolean; word?: boolean; whole?: boolean };

/** A JS `RegExp` source for a basic regular expression: `\(`, `\|`, `\+` and the like become operators, a bare `(`, `|` or `+` a literal, and `\<` or `\>` a word edge. */
function basicSource(pattern: string): string {
  let out = "";
  for (let i = 0; i < pattern.length; i++) {
    const c = pattern[i]!;
    if (c === "\\" && i + 1 < pattern.length) {
      const next = pattern[++i]!;
      out += "()|+?{}".includes(next) ? next : "<>".includes(next) ? "\\b" : `\\${next}`;
    } else out += "()|+?{}".includes(c) ? `\\${c}` : c;
  }
  return out;
}

/** A line test for a grep or sed pattern, as a JS `RegExp`; null for a pattern that does not compile. */
function lineTest(pattern: string, mode: PatternMode): RegExp | null {
  let source = mode.fixed ? pattern.replace(/[.*+?^${}()|[\]\\]/g, "\\$&") : mode.extended ? pattern : basicSource(pattern);
  if (mode.word) source = `(?<!\\w)(?:${source})(?!\\w)`;
  if (mode.whole) source = `^(?:${source})$`;
  try {
    return new RegExp(source, mode.caseBlind ? "i" : "");
  } catch (error) {
    if (!(error instanceof SyntaxError)) throw error;
    return null;
  }
}

/** The 1-based numbers of the lines `test` matches among a page's first `count` lines. */
const matching = (lines: readonly string[], count: number, test: RegExp): number[] => lines.slice(0, count).flatMap((line, i) => (test.test(line) ? [i + 1] : []));

/** A `sed` address: a line number, the last line (`$`), or a pattern. */
type SedAddress = number | "$" | RegExp;

/** A `sed -n` address, as `/pattern/` (`I` after it for case-blind), a line number or `$`. */
const SED_ADDRESS = String.raw`(\d+|\$|/(?:[^/\\]|\\.)*/I?)`;
const SED_PRINT = new RegExp(`^${SED_ADDRESS}(?:,${SED_ADDRESS})?p$`);

/** The prints of a `sed -n` script (`Ap` or `A,Bp`, several joined by `;` or given by `-e`), each with its script as written; none for any other script, or a pattern that does not compile. */
function sedPrints(words: string[]): { from: SedAddress; to: SedAddress | null; script: string }[] {
  const args = words.slice(1);
  const extended = args.some((a) => /^-[a-zA-Z]*[Er]/.test(a) || a === "--regexp-extended");
  const scripts = args.includes("-e") ? args.flatMap((a, i) => (args[i - 1] === "-e" ? [a] : [])) : args.filter((a) => !a.startsWith("-")).slice(0, 1);
  const address = (text: string): SedAddress | null =>
    text === "$" ? "$" : /^\d+$/.test(text) ? Number(text) : lineTest(text.slice(1, text.lastIndexOf("/")), { extended, caseBlind: text.endsWith("I") });
  const prints: { from: SedAddress; to: SedAddress | null; script: string }[] = [];
  for (const script of scripts.flatMap((s) => s.split(";")).map((s) => s.trim())) {
    const found = SED_PRINT.exec(script);
    const from = found ? address(found[1]!) : null;
    const to = found?.[2] === undefined ? null : address(found[2]);
    if (from !== null && (found![2] === undefined || to !== null)) prints.push({ from, to, script });
  }
  return prints;
}

/**
 * The lines one `sed -n` print takes from a page of `count` lines: a pattern alone takes each line it matches; a range
 * runs from its first address's line (a pattern's first match) to its second's (a pattern's next match after that line,
 * or the last line when none matches); a line number at or before the start ends the range on the start line.
 */
function sedLines(print: { from: SedAddress; to: SedAddress | null }, lines: readonly string[], count: number): [number, number][] {
  const { from, to } = print;
  if (to === null && from instanceof RegExp) return matching(lines, count, from).map((i): [number, number] => [i, i]);
  const start = from === "$" ? count : from instanceof RegExp ? matching(lines, count, from)[0] : from;
  if (start === undefined || start < 1 || start > count) return [];
  if (to === null) return [[start, start]];
  const end = to === "$" ? count : to instanceof RegExp ? (matching(lines, count, to).find((i) => i > start) ?? count) : Math.max(start, to);
  return [[start, Math.min(end, count)]];
}

/** A grep's options that take a value: as a short letter, and by long name. */
const GREP_VALUE = new Set(["e", "f", "A", "B", "C", "m"]);
const GREP_LONG: Record<string, string> = {
  "ignore-case": "i",
  "fixed-strings": "F",
  "extended-regexp": "E",
  "perl-regexp": "P",
  "invert-match": "v",
  "word-regexp": "w",
  "line-regexp": "x",
  count: "c",
  "files-with-matches": "l",
  "files-without-match": "L",
  quiet: "q",
  silent: "q",
  regexp: "e",
  file: "f",
  context: "C",
  "after-context": "A",
  "before-context": "B",
  "max-count": "m",
};

/** A grep that prints lines: its patterns as line tests, whether it prints the lines they do not match (`-v`), its context lines, and its file operands. */
type GrepCall = { tests: RegExp[]; invert: boolean; before: number; after: number; files: string[]; how: string };

/** A `grep` call's reading; null for another command, a grep that prints no lines (`-l`, `-L`, `-c`, `-q`), one whose patterns are in a file (`-f`), or one with a pattern that does not compile. */
function grepCall(words: string[]): GrepCall | null {
  if (words[0] !== "grep") return null;
  const flags = new Set<string>();
  const patterns: string[] = [];
  const operands: string[] = [];
  let before = 0;
  let after = 0;
  const take = (letter: string, value: string): void => {
    if (letter === "e") patterns.push(value);
    else if (letter === "A" || letter === "C") after = Number(value) || 0;
    if (letter === "B" || letter === "C") before = Number(value) || 0;
    flags.add(letter);
  };
  for (let i = 1; i < words.length; i++) {
    const w = words[i]!;
    if (w === "--") {
      operands.push(...words.slice(i + 1));
      break;
    }
    if (w.startsWith("--")) {
      const [name = "", value] = w.slice(2).split(/=(.*)/s);
      const letter = GREP_LONG[name];
      if (letter === undefined) continue;
      if (GREP_VALUE.has(letter)) take(letter, value ?? words[++i] ?? "");
      else flags.add(letter);
    } else if (w.startsWith("-") && w.length > 1) {
      for (let j = 1; j < w.length; j++) {
        const letter = w[j]!;
        if (!GREP_VALUE.has(letter)) {
          flags.add(letter);
          continue;
        }
        take(letter, j + 1 < w.length ? w.slice(j + 1) : (words[++i] ?? ""));
        break;
      }
    } else operands.push(w);
  }
  if (!patterns.length && operands.length) patterns.push(operands.shift()!);
  if (!patterns.length || ["l", "L", "c", "q", "f"].some((f) => flags.has(f))) return null;
  const mode: PatternMode = { fixed: flags.has("F"), extended: flags.has("E") || flags.has("P"), caseBlind: flags.has("i"), word: flags.has("w"), whole: flags.has("x") };
  const tests = patterns.map((p) => lineTest(p, mode));
  if (tests.some((t) => t === null)) return null;
  return { tests: tests as RegExp[], invert: flags.has("v"), before, after, files: operands, how: `grep ${patterns.join(" -e ")}` };
}

/** The lines a grep prints from a page of `count` lines: each matched line (each unmatched one under `-v`) with its context. */
function grepLines(grep: GrepCall, lines: readonly string[], count: number): [number, number][] {
  const hit = lines.slice(0, count).flatMap((line, i) => (grep.tests.some((t) => t.test(line)) !== grep.invert ? [i + 1] : []));
  return hit.map((i): [number, number] => [Math.max(1, i - grep.before), Math.min(count, i + grep.after)]);
}

/** The first line a `tail` prints from a page of `count` lines: `-n +N` from line N, `-n N` (or `-N`) the last N lines, and the last 10 when none is given. */
function tailFrom(words: string[], count: number): number {
  for (const [i, w] of words.entries()) {
    const value = w === "-n" ? (words[i + 1] ?? "") : w.startsWith("--lines=") ? w.slice(8) : w.startsWith("-n") ? w.slice(2) : "";
    const plus = /^\+(\d+)$/.exec(value);
    if (plus) return Math.max(1, Number(plus[1]));
  }
  return Math.max(1, count - headLines(words) + 1);
}

/**
 * The misses of one transcript, from its tool calls in order.
 *
 * A task call (`npm run procedure -- PAGE TASK…`) leaves out the sections its selection does not print, on the page as
 * it stands. A section the transcript already holds (a call printed it, or the transcript read it) is never left out.
 *
 * A miss is a left-out section that a later call pulls by id (`npm run procedure -- PAGE#ID`; the id may be the
 * section's own or one under it) or reads from the page's file: a Read with an offset or a limit, a `head`, a `tail`, a
 * `grep` (the lines its pattern matches) and a `sed -n` (by line numbers or by pattern) are mapped to the sections whose
 * lines they overlap, and a Read or `cat` of the whole page is one miss that names the page. A section read with
 * left-out subsections is one miss of their summed size, each counted in proportion to the lines of it the read took. A
 * call whose result was an error is not read.
 */
export function transcriptMisses(calls: readonly ToolCallRow[], opts: MissOptions): Miss[] {
  const pages = opts.pages ?? new Map<string, ProcedurePage | null>();
  const load = (file: string): ProcedurePage | null => {
    if (!pages.has(file)) {
      const full = path.join(opts.mainRoot, file);
      pages.set(file, !path.isAbsolute(file) && fs.existsSync(full) && fs.statSync(full).isFile() ? parsePage(file, fs.readFileSync(full, "utf8")) : null);
    }
    return pages.get(file)!;
  };

  const out: Miss[] = [];
  const states = new Map<string, PageState | null>();
  const leave = (state: PageState, k: number, by: string): void => {
    if (!state.held.has(k)) state.left.set(k, by);
  };
  /** Leaves out the sections `out` picks and holds the rest. */
  const split = (state: PageState, out: (k: number) => boolean, by: string): void => {
    for (let k = 0; k < state.page.sections.length; k++) {
      if (out(k)) leave(state, k, by);
      else hold(state, k);
    }
  };
  const hold = (state: PageState, k: number): void => {
    state.held.add(k);
    state.left.delete(k);
  };
  const stateOf = (file: string): PageState | null => {
    let state = states.get(file);
    if (state === undefined) {
      const page = load(file);
      state = page ? { page, left: new Map(), held: new Set() } : null;
      states.set(file, state);
    }
    return state;
  };
  /** The state of a file a Read, `cat`, `head`, `tail`, `grep` or `sed` names: a page a call has named already, or a meta page. */
  const readState = (written: string): PageState | null => {
    const file = repoPath(written, opts.mainRoot);
    return states.has(file) || (isMetaPage(file) && file.endsWith(".md")) ? stateOf(file) : null;
  };
  /** The state of the page a resolver argument names. */
  const namedState = (name: string): PageState | null => stateOf(repoPath(pageFile(opts.mainRoot, name), opts.mainRoot));

  const taskCall = (name: string, tasks: string[]): void => {
    const state = namedState(name);
    if (!state) return;
    const selection = selectTasks(state.page, tasks);
    if (isSelectionError(selection)) return;
    const printed = new Set(selection.printed);
    const by = `procedure ${name} ${tasks.join(" ")}`;
    split(state, (k) => !printed.has(k), by);
  };

  /**
   * A read of some of the page's lines (1-based, inclusive ranges): a miss for each left-out section it overlaps, under
   * the topmost one. Each section counts its tokens in proportion to the lines of it the read took, rounded up.
   */
  const readLines = (state: PageState, ranges: readonly [number, number][], how: string, n: number): void => {
    const sections = state.page.sections;
    const count = lineCount(state.page);
    const taken = new Set<number>();
    for (const [from, to] of ranges) for (let i = Math.max(1, from); i <= Math.min(count, to); i++) taken.add(i);
    const share = sections.map((s) => {
      let lines = 0;
      for (let i = s.start; i <= s.end; i++) if (taken.has(i)) lines++;
      return lines;
    });
    const hit = sections.flatMap((_, k) => (share[k]! > 0 ? [k] : []));
    const missed = new Set(hit.filter((k) => state.left.has(k)));
    const under = (k: number): boolean => {
      for (let p = sections[k]!.parent; p !== null; p = sections[p]!.parent) if (missed.has(p)) return true;
      return false;
    };
    // A page's last section ends on the empty string after its final line break, which no read takes.
    const part = (j: number): number => Math.ceil((sections[j]!.tokens * share[j]!) / (Math.min(count, sections[j]!.end) - sections[j]!.start + 1));
    for (const k of missed) {
      if (under(k)) continue;
      const end = subtreeEnd(state.page, k);
      const tokens = [...missed].filter((j) => j >= k && j < end).reduce((sum, j) => sum + part(j), 0);
      out.push({ n, page: state.page.file, id: sections[k]!.id, heading: sections[k]!.heading, tokens, how, by: state.left.get(k)! });
    }
    for (const k of hit) hold(state, k);
  };

  const readWhole = (state: PageState, how: string, n: number): void => {
    if (state.left.size > 0) out.push({ n, page: state.page.file, id: null, heading: null, tokens: state.page.tokens, how, by: [...new Set(state.left.values())].join(", ") });
    state.page.sections.forEach((_, k) => hold(state, k));
  };

  for (const call of calls) {
    if (call.error) continue;
    if (call.name === "Read" && typeof call.input.file_path === "string") {
      const state = readState(call.input.file_path);
      if (!state) continue;
      const { offset, limit } = call.input as { offset?: unknown; limit?: unknown };
      const count = lineCount(state.page);
      const from = offset == null ? 1 : Number(offset);
      const to = limit == null ? count : Math.min(count, from + Number(limit) - 1);
      if (from <= 1 && to >= count) readWhole(state, "Read whole", call.n);
      else readLines(state, [[from, to]], `Read lines ${from}-${to}`, call.n);
    } else if (call.name === "Bash" && typeof call.input.command === "string") {
      for (const words of bashSimpleCommands(oneLine(call.input.command))) {
        const resolver = procedureCall(words);
        const grep = grepCall(words);
        if (resolver?.kind === "tasks") taskCall(resolver.page, resolver.tasks);
        else if (resolver?.kind === "ids") {
          for (const { page, id } of resolver.ids) {
            const state = namedState(page);
            const found = state ? resolveSection(state.page.lines.join("\n"), id) : null;
            if (state && found) readLines(state, [[found.start + 1, found.end]], `procedure ${page}#${id}`, call.n);
          }
        } else if (words[0] === "cat") {
          for (const written of words.slice(1).filter((a) => a !== "" && !a.startsWith("-"))) {
            const state = readState(written);
            if (state) readWhole(state, "cat", call.n);
          }
        } else if (words[0] === "head" || words[0] === "tail") {
          for (const written of words.slice(1).filter((a) => a !== "" && !a.startsWith("-") && !/^\+?\d+$/.test(a))) {
            const state = readState(written);
            if (!state) continue;
            const count = lineCount(state.page);
            const [from, to] = words[0] === "head" ? [1, Math.min(count, headLines(words))] : [tailFrom(words, count), count];
            readLines(state, [[from, to]], `${words[0]} lines ${from}-${to}`, call.n);
          }
        } else if (grep) {
          for (const written of grep.files) {
            const state = readState(written);
            if (state) readLines(state, grepLines(grep, state.page.lines, lineCount(state.page)), grep.how, call.n);
          }
        } else {
          const prints = sedPrints(words);
          for (const written of prints.length ? sedPrintPaths(words).filter(Boolean) : []) {
            const state = readState(written);
            if (!state) continue;
            for (const print of prints) readLines(state, sedLines(print, state.page.lines, lineCount(state.page)), `sed -n ${print.script}`, call.n);
          }
        }
      }
    }
  }
  return out;
}
