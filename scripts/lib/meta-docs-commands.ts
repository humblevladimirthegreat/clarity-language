/** The `commands` and `flags` rules of the meta-docs lint: every `npm run NAME` names a script of `package.json`, and every `--flag` after a command is a flag of that command's spec. */
import { existsSync, readFileSync, statSync } from "node:fs";
import { join } from "node:path";

import { codeSpans } from "../../src/lint/sections.ts";
import type { MetaFinding, MetaPage } from "./meta-docs-types.ts";
import { type ReadSource, type SpecFlags, type SpecSource, targetKey } from "./script-specs.ts";

/** A false positive no skip rule fits: `span` is the finding's span, `file` limits the entry to one page. */
export interface CommandsAllow {
  span: string;
  why: string;
  file?: string;
}

/** The exceptions of both rules. A dead command or flag never gets an entry: it is fixed on its page. */
export const COMMANDS_ALLOW: readonly CommandsAllow[] = [];

/** Flags of `npm`, `node`, `git` and `tsx`, which no script of this repo parses. */
export const TOOL_FLAGS: ReadonlySet<string> = new Set(["--no-install", "--test-name-pattern", "--no-ff", "--silent"]);

/** One `npm run NAME` of a page. `placeholder` marks a name that stands for any script (`NAME`, `<tool>`). */
export interface NpmRunRef {
  line: number;
  name: string;
  placeholder: boolean;
}

/** A command of a code span or a fenced line, with the text of its arguments. */
export interface CommandRef {
  line: number;
  /** The command as written, less its arguments: `npm run verify`, `node scripts/parse.mjs`. */
  head: string;
  kind: "script" | "file";
  /** The script's name, or the file's path from the repo root. */
  target: string;
  placeholder: boolean;
  /** The text after the command, up to the next command, `&&`, `||`, `;`, a comment or a pipe into another command. */
  args: string;
}

/** One `--flag` after a command. `skip` says why the rule does not check it. */
export interface FlagRef {
  line: number;
  command: CommandRef;
  flag: string;
  skip?: "tool" | "placeholder";
}

const NPM_RUN = /\bnpm run((?:\s+(?:-s|--silent))*)\s+(\S+)/g;
const DIRECT = /\b(?:node|tsx)(?:\s+--?[\w-]+(?:=\S+)?)*\s+(?:\.\/)?((?:scripts|src)\/[\w./-]*?\.(?:mjs|cjs|ts|js))(?![\w/-])/g;
const SCRIPT_NAME = /^[A-Za-z0-9][A-Za-z0-9:._-]*/;
const FLAG = /(?<![\w-])--([A-Za-z][\w-]*)/g;
/** A character that marks a name or a flag as a pattern, not a literal: `<tool>`, `lint:*`, `--no-…`. */
const PATTERN_CHAR = /[<>[\]{}*…$]/;

/**
 * The script name of the token after `npm run`: the leading run of name characters, less the
 * punctuation of the sentence around it (`build:` at the end of a clause, `deps.` at the end of a sentence).
 */
function scriptName(token: string): { name: string; placeholder: boolean } | undefined {
  if (PATTERN_CHAR.test(token[0]!)) return { name: token, placeholder: true };
  const match = SCRIPT_NAME.exec(token);
  if (!match) return undefined;
  const name = match[0].replace(/[:._-]+$/, "");
  if (!name) return undefined;
  const next = token[match[0].length] ?? "";
  const placeholder = PATTERN_CHAR.test(next) || /^[A-Z][A-Z0-9_]*$/.test(name);
  return { name, placeholder };
}

/** Every `npm run NAME` of a page: in prose, in a code span, and on a line of a fenced block. */
export function npmRunRefs(text: string): NpmRunRef[] {
  const out: NpmRunRef[] = [];
  text.split("\n").forEach((raw, i) => {
    for (const m of raw.matchAll(NPM_RUN)) {
      const parsed = scriptName(m[2]!);
      if (parsed) out.push({ line: i + 1, ...parsed });
    }
  });
  return out;
}

function allowed(allow: readonly CommandsAllow[], file: string, span: string): boolean {
  return allow.some((entry) => entry.span === span && (entry.file === undefined || entry.file === file));
}

/** The `commands` rule: an `npm run NAME` whose name is no key of `scripts`. */
export function commandFindings(
  pages: readonly MetaPage[],
  scripts: Readonly<Record<string, string>>,
  allow: readonly CommandsAllow[] = COMMANDS_ALLOW,
): MetaFinding[] {
  const out: MetaFinding[] = [];
  for (const page of pages) {
    for (const ref of npmRunRefs(page.text)) {
      if (ref.placeholder || Object.hasOwn(scripts, ref.name)) continue;
      const span = `npm run ${ref.name}`;
      if (allowed(allow, page.file, span)) continue;
      out.push({ file: page.file, line: ref.line, rule: "commands", span, note: `package.json has no script "${ref.name}"` });
    }
  }
  return out;
}

/** The code of a page, one item per inline code span and per line of a fenced block. `line` is 1-based. */
function codeSegments(text: string): { text: string; line: number }[] {
  const lines = text.split("\n");
  const { spans, prose } = codeSpans(lines);
  const out = spans.map((span) => ({ text: span.text, line: span.line + 1 }));
  // `codeSpans` leaves a fenced line empty in its prose; a line outside a fence keeps its text.
  prose.split("\n").forEach((rest, i) => {
    const raw = lines[i]!;
    if (rest === "" && raw.trim() !== "" && !/^\s*(`{3,}|~{3,})/.test(raw)) out.push({ text: raw, line: i + 1 });
  });
  return out.sort((a, b) => a.line - b.line);
}

/**
 * Where the arguments of a command end: at `&&`, `||`, `;`, a ` # ` comment, or a pipe into another
 * command. A `|` between the alternatives of a usage line (`[--depth N | --all]`, `<a|b>`) is not a pipe.
 */
function argsEnd(text: string, from: number): number {
  let depth = 0;
  for (let k = from; k < text.length; k++) {
    const c = text[k]!;
    if (c === "[") depth++;
    else if (c === "]") depth = Math.max(0, depth - 1);
    else if (c === ";") return k;
    else if (c === "&" && text[k + 1] === "&") return k;
    else if (c === "#" && /\s/.test(text[k - 1] ?? "") && /\s/.test(text[k + 1] ?? " ")) return k;
    else if (c === "|") {
      if (text[k + 1] === "|") return k;
      if (depth > 0) continue;
      const spaced = /\s/.test(text[k - 1] ?? " ") && /\s/.test(text[k + 1] ?? " ");
      const next = text.slice(k + 1).trimStart();
      if (spaced && next !== "" && !next.startsWith("-")) return k;
    }
  }
  return text.length;
}

/** The commands of one code span or fenced line: `npm run NAME`, `node scripts/x.mjs`, `npx tsx scripts/x.ts`. */
function commandsOf(text: string, line: number): CommandRef[] {
  const found: { start: number; end: number; ref: Omit<CommandRef, "args"> }[] = [];
  for (const m of text.matchAll(NPM_RUN)) {
    const parsed = scriptName(m[2]!);
    if (!parsed) continue;
    const nameAt = m.index + m[0].length - m[2]!.length;
    const end = parsed.placeholder ? m.index + m[0].length : nameAt + parsed.name.length;
    found.push({
      start: m.index,
      end,
      ref: { line, head: `npm run ${parsed.name}`, kind: "script", target: parsed.name, placeholder: parsed.placeholder },
    });
  }
  for (const m of text.matchAll(DIRECT)) {
    found.push({
      start: m.index,
      end: m.index + m[0].length,
      ref: { line, head: m[0].replace(/\s+/g, " "), kind: "file", target: m[1]!, placeholder: false },
    });
  }
  found.sort((a, b) => a.start - b.start);
  return found.map((item, i) => {
    const next = found[i + 1]?.start ?? text.length;
    return { ...item.ref, args: text.slice(item.end, Math.min(next, argsEnd(text, item.end))) };
  });
}

/** Every command in a page's code, with the text of its arguments: one per command of a code span or of a fenced line. */
export function commandRefs(text: string): CommandRef[] {
  return codeSegments(text).flatMap((segment) => commandsOf(segment.text, segment.line));
}

/** Every `--flag` that follows a command in the same code span or on the same fenced line. */
export function flagRefs(text: string): FlagRef[] {
  const out: FlagRef[] = [];
  for (const segment of codeSegments(text)) {
    for (const command of commandsOf(segment.text, segment.line)) {
      for (const m of command.args.matchAll(FLAG)) {
        const flag = `--${m[1]!}`;
        const next = command.args[m.index + m[0].length] ?? "";
        const pattern = flag.endsWith("-") || next === "…" || next === "*" || /^--[A-Z][A-Z0-9_-]*$/.test(flag);
        const skip = TOOL_FLAGS.has(flag) ? "tool" : pattern || command.placeholder ? "placeholder" : undefined;
        out.push({ line: segment.line, command, flag, ...(skip ? { skip } : {}) });
      }
    }
  }
  return out;
}

/** A word of a usage line that stands for any subcommand: `<command>`, `show|next`, `CMD`. */
const ANY_WORD = /[<>[\]{}*…$|]|^[A-Z][A-Z0-9_]*$/;

/**
 * The flags a command's arguments may name, by its spec: the flags of the subcommand its first word names, or the
 * spec's own when that word names none; every command's and the spec's own when the word stands for any command.
 * `--help` is every spec's. `label` is the command as the finding names it.
 */
export function flagsFor(spec: SpecFlags, head: string, args: string): { flags: Set<string>; label: string } {
  const word = args
    .trim()
    .split(/\s+/)
    .find((w) => w !== "" && !w.startsWith("-"));
  const command = word !== undefined && spec.commands && Object.hasOwn(spec.commands, word) ? spec.commands[word]! : undefined;
  const any = !command && word !== undefined && spec.commands !== undefined && ANY_WORD.test(word);
  const specs = command ? [command] : any ? [spec, ...Object.values(spec.commands ?? {})] : [spec];
  return { flags: new Set(["help", ...specs.flatMap((s) => s.flags)]), label: command ? `${head} ${word}` : head };
}

/**
 * The `flags` rule: a `--flag` after a command that the command's spec (its subcommand's, when the arguments name
 * one) does not have. A command whose `--help=json` gives no spec is a finding too.
 */
export function flagFindings(pages: readonly MetaPage[], specs: SpecSource, allow: readonly CommandsAllow[] = COMMANDS_ALLOW): MetaFinding[] {
  const refs = pages.flatMap((page) => flagRefs(page.text).filter((ref) => !ref.skip).map((ref) => ({ page, ref })));
  const lookups = specs(refs.map(({ ref }) => ({ kind: ref.command.kind, target: ref.command.target })));
  const out: MetaFinding[] = [];
  for (const { page, ref } of refs) {
    const lookup = lookups.get(targetKey({ kind: ref.command.kind, target: ref.command.target }));
    // No such script or file: the commands and paths rules report it.
    if (!lookup) continue;
    let note: string;
    if ("error" in lookup) note = `\`${ref.command.head}\` gave no spec: ${lookup.error}`;
    else {
      const { flags, label } = flagsFor(lookup.spec, ref.command.head, ref.command.args);
      if (flags.has(ref.flag.slice(2))) continue;
      note = `not a flag of \`${label}\``;
    }
    if (allowed(allow, page.file, ref.flag)) continue;
    out.push({ file: page.file, line: ref.line, rule: "flags", span: ref.flag, note });
  }
  return out;
}

/** The real inputs of both rules: the `scripts` of `package.json`, and a cached reader of repo files. */
export function loadCommandInputs(root: string): { scripts: Record<string, string>; read: ReadSource } {
  const manifest = JSON.parse(readFileSync(join(root, "package.json"), "utf8")) as { scripts?: Record<string, string> };
  const cache = new Map<string, string | undefined>();
  const read: ReadSource = (path) => {
    if (!cache.has(path)) {
      const full = join(root, path);
      cache.set(path, existsSync(full) && statSync(full).isFile() ? readFileSync(full, "utf8") : undefined);
    }
    return cache.get(path);
  };
  return { scripts: manifest.scripts ?? {}, read };
}
