// The procedure misses of scripts/token-report.mjs's retro view. A brief, or a resolver call for a page's tasks
// (scripts/procedure.ts), gives an agent some of a meta page's sections and leaves the rest out. A miss is a section
// that was left out and that the same transcript then pulled by id or read from the page's file: its tag did not
// reach the task that needed it. `transcriptMisses` finds one transcript's misses, in call order.
import fs from "node:fs";
import path from "node:path";

import { pageFile } from "../procedure.ts";
import { resolveSection } from "./page-section.ts";
import { bashSimpleCommands, oneLine, repoPath, sedPrintPaths } from "./ledger-probe.ts";
import { type ProcedurePage, isSelectionError, parsePage, selectTasks } from "./procedure-sections.ts";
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
  /** How it was read, as the call wrote it: a resolver call by id, a Read of lines, a `sed -n` range, or a whole read. */
  how: string;
  /** What left it out: the brief's file name, or the resolver call for tasks. */
  by: string;
};

export type MissOptions = {
  /** The main checkout's root: paths are made repo-relative against it, and the pages are read under it as they stand. */
  mainRoot: string;
  /** Parsed pages by repo-relative file, to share between transcripts; null for a file that is not there. */
  pages?: Map<string, ProcedurePage | null>;
};

// ── A brief's left-out lists ──

/** A brief's file name, as an old run's `npm run brief` wrote it. */
const BRIEF_FILE = /^brief-[^/]+\.md$/;

/** The three lines of a left-out list, as `leftOutLines` of scripts/procedure.ts writes them. */
const LIST_HEAD = /^(\S+): \d+ sections? left out, ~\d+t; read one with /;
const LIST_ENTRY = /^ {2}(.+) {2}#(\S+) {2}~(\d+)t$/;
const LIST_NONE = /^(\S+): no section left out$/;

/** A left-out list's entries: each section's id and the size the list gives it. */
export type BriefLeftOut = { id: string; tokens: number }[];

/** The left-out lists a brief's text holds, by page file. A page whose list says no section was left out has an empty one. */
export function briefLeftOut(text: string): Map<string, BriefLeftOut> {
  const lists = new Map<string, BriefLeftOut>();
  let into: BriefLeftOut | null = null;
  for (const line of text.split("\n")) {
    const head = LIST_HEAD.exec(line);
    const none = LIST_NONE.exec(line);
    const entry = into ? LIST_ENTRY.exec(line) : null;
    if (head) {
      into = lists.get(head[1]!) ?? [];
      lists.set(head[1]!, into);
    } else if (entry) into!.push({ id: entry[2]!, tokens: Number(entry[3]) });
    else {
      into = null;
      if (none && !lists.has(none[1]!)) lists.set(none[1]!, []);
    }
  }
  return lists;
}

// ── One transcript ──

/** One page in one transcript: the sections left out, each with what left it out, and the sections the transcript holds. */
type PageState = { page: ProcedurePage; left: Map<number, string>; held: Set<number> };

/** The index after a section's last subsection. */
function subtreeEnd(page: ProcedurePage, k: number): number {
  let end = k + 1;
  while (end < page.sections.length && page.sections[end]!.level > page.sections[k]!.level) end++;
  return end;
}

/** The line ranges a `sed -n` prints by number (`A,Bp`, `A,$p`, `Ap`), each with its script as written; none for a script that prints by pattern. */
function sedRanges(words: string[]): { from: number; to: number; script: string }[] {
  const args = words.slice(1);
  const scripts = args.includes("-e") ? args.flatMap((a, i) => (args[i - 1] === "-e" ? [a] : [])) : args.filter((a) => !a.startsWith("-")).slice(0, 1);
  const ranges: { from: number; to: number; script: string }[] = [];
  for (const script of scripts.flatMap((s) => s.split(";")).map((s) => s.trim())) {
    const found = /^(\d+)(?:,(\d+|\$))?p$/.exec(script);
    if (found) ranges.push({ from: Number(found[1]), to: found[2] === undefined ? Number(found[1]) : found[2] === "$" ? Infinity : Number(found[2]), script });
  }
  return ranges;
}

/**
 * The misses of one transcript, from its tool calls in order.
 *
 * Two calls leave sections out. A task call (`npm run procedure -- PAGE TASK…`) leaves out the sections its selection
 * does not print, on the page as it stands. A brief (a Read of `brief-<ID>.md`) leaves out, for each page it holds a
 * left-out list for, the sections on that list, and every other tagged meta page whole; a brief whose file is gone
 * leaves every tagged meta page out whole. A section the transcript already holds (a call printed it, or the
 * transcript read it) is never left out.
 *
 * A miss is a left-out section that a later call pulls by id (`npm run procedure -- PAGE#ID`; the id may be the
 * section's own or one under it) or reads from the page's file: a Read with an offset or a limit and a `sed -n` by
 * line numbers are mapped to the sections whose lines they overlap, and a Read or `cat` of the whole page is one
 * miss that names the page. A section read with left-out subsections is one miss of their summed size. A call whose
 * result was an error is not read.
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
  /** The last brief read: it left out whole every tagged page the transcript has not met yet. */
  let brief: string | null = null;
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
      if (state && brief !== null && state.page.tagged) split(state, () => true, brief);
      states.set(file, state);
    }
    return state;
  };
  /** The state of a file a Read, `cat` or `sed` names: a page a call has named already, or a meta page. */
  const readState = (written: string): PageState | null => {
    const file = repoPath(written, opts.mainRoot);
    return states.has(file) || (isMetaPage(file) && file.endsWith(".md")) ? stateOf(file) : null;
  };
  /** The state of the page a resolver argument names. */
  const namedState = (name: string): PageState | null => stateOf(repoPath(pageFile(opts.mainRoot, name), opts.mainRoot));

  const readBrief = (written: string): void => {
    const full = path.isAbsolute(written) ? written : path.join(opts.mainRoot, written);
    const there = fs.existsSync(full) && fs.statSync(full).isFile();
    const by = `${path.basename(written)}${there ? "" : " (file gone)"}`;
    const lists = there ? briefLeftOut(fs.readFileSync(full, "utf8")) : new Map<string, BriefLeftOut>();
    for (const [file, entries] of lists) {
      const state = stateOf(file);
      if (!state) continue;
      const sections = state.page.sections;
      const listed = new Set<number>();
      for (const entry of entries) {
        const k = sections.findIndex((s) => s.id === entry.id);
        if (k < 0) continue;
        // An entry of the section's own size, on a section with subsections, is one whose subsection the brief printed.
        const end = subtreeEnd(state.page, k);
        const own = end > k + 1 && entry.tokens === sections[k]!.tokens;
        for (let j = k; j < (own ? k + 1 : end); j++) listed.add(j);
      }
      split(state, (k) => listed.has(k), by);
    }
    for (const [file, state] of states) {
      if (state && state.page.tagged && !lists.has(file)) state.page.sections.forEach((_, k) => leave(state, k, by));
    }
    brief = by;
  };

  const taskCall = (name: string, tasks: string[]): void => {
    const state = namedState(name);
    if (!state) return;
    const selection = selectTasks(state.page, tasks);
    if (isSelectionError(selection)) return;
    const printed = new Set(selection.printed);
    const by = `procedure ${name} ${tasks.join(" ")}`;
    split(state, (k) => !printed.has(k), by);
  };

  /** A read of the page's lines `from` to `to` (1-based, inclusive): a miss for each left-out section it overlaps, under the topmost one. */
  const readLines = (state: PageState, from: number, to: number, how: string, n: number): void => {
    const sections = state.page.sections;
    const hit = sections.flatMap((s, k) => (s.start <= to && s.end >= from ? [k] : []));
    const missed = new Set(hit.filter((k) => state.left.has(k)));
    const under = (k: number): boolean => {
      for (let p = sections[k]!.parent; p !== null; p = sections[p]!.parent) if (missed.has(p)) return true;
      return false;
    };
    for (const k of missed) {
      if (under(k)) continue;
      const end = subtreeEnd(state.page, k);
      const tokens = [...missed].filter((j) => j >= k && j < end).reduce((sum, j) => sum + sections[j]!.tokens, 0);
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
      const written = call.input.file_path;
      if (BRIEF_FILE.test(path.basename(written))) {
        readBrief(written);
        continue;
      }
      const state = readState(written);
      if (!state) continue;
      const { offset, limit } = call.input as { offset?: unknown; limit?: unknown };
      const count = state.page.lines.length - (state.page.lines.at(-1) === "" ? 1 : 0);
      const from = offset == null ? 1 : Number(offset);
      const to = limit == null ? count : Math.min(count, from + Number(limit) - 1);
      if (from <= 1 && to >= count) readWhole(state, "Read whole", call.n);
      else readLines(state, from, to, `Read lines ${from}-${to}`, call.n);
    } else if (call.name === "Bash" && typeof call.input.command === "string") {
      for (const words of bashSimpleCommands(oneLine(call.input.command))) {
        const resolver = procedureCall(words);
        if (resolver?.kind === "tasks") taskCall(resolver.page, resolver.tasks);
        else if (resolver?.kind === "ids") {
          for (const { page, id } of resolver.ids) {
            const state = namedState(page);
            const found = state ? resolveSection(state.page.lines.join("\n"), id) : null;
            if (state && found) readLines(state, found.start + 1, found.end, `procedure ${page}#${id}`, call.n);
          }
        } else if (words[0] === "cat") {
          for (const written of words.slice(1).filter((a) => a !== "" && !a.startsWith("-"))) {
            const state = readState(written);
            if (state) readWhole(state, "cat", call.n);
          }
        } else {
          const ranges = sedRanges(words);
          for (const written of ranges.length ? sedPrintPaths(words).filter(Boolean) : []) {
            const state = readState(written);
            if (state) for (const { from, to, script } of ranges) readLines(state, from, to, `sed -n ${script}`, call.n);
          }
        }
      }
    }
  }
  return out;
}
