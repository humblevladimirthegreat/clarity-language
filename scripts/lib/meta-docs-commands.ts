/** The `commands` and `flags` rules of the meta-docs lint: every `npm run NAME` names a script of `package.json`, and every `--flag` after a command occurs as text in that script's sources. */
import { existsSync, readFileSync, statSync } from "node:fs";
import { join, posix } from "node:path";

import { codeSpans } from "../../src/lint/sections.ts";
import type { MetaFinding, MetaPage } from "./meta-docs-types.ts";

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

/** Reads a repo file by its path from the root, or `undefined` when there is no such file. */
export type ReadSource = (path: string) => string | undefined;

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

const SOURCE_PATH = /(?:scripts|src)\/[\w./-]*?\.(?:mjs|cjs|ts|js)(?![\w/-])/g;
const RUN_BUNDLED = /runBundled\(\s*["']([\w-]+)["']\s*(?:,\s*\[([^\]]*)\])?/g;
const RELATIVE_IMPORT = /(?:\bfrom\s*|\bimport\s*\(?\s*|\brequire\(\s*)["'](\.{1,2}\/[^"']+)["']/g;

/** The files `runBundled("X", [...])` runs: `src/X/cli.ts`, `src/X/cli-args.ts` and each extra entry under `src/X/`. */
function bundledEntries(source: string): string[] {
  const out: string[] = [];
  for (const m of source.matchAll(RUN_BUNDLED)) {
    // cli-args.ts holds the CLI's spec, which the launcher runs alone for --help.
    out.push(`src/${m[1]!}/cli.ts`, `src/${m[1]!}/cli-args.ts`);
    for (const extra of (m[2] ?? "").matchAll(/["']([^"']+)["']/g)) out.push(`src/${m[1]!}/${extra[1]!}`);
  }
  return out;
}

/** `files` and the entries each `runBundled("X")` wrapper among them runs. */
function withBundled(files: readonly string[], read: ReadSource): string[] {
  const out = new Set(files);
  for (const file of files) for (const entry of bundledEntries(read(file) ?? "")) out.add(entry);
  return [...out];
}

/** The entry files a `package.json` script value runs: each `scripts/…` and `src/…` file it names, and the `src/X/cli.ts` and `src/X/cli-args.ts` of a `runBundled("X")` wrapper among them. */
export function scriptEntries(value: string, read: ReadSource): string[] {
  return withBundled([...value.matchAll(SOURCE_PATH)].map((m) => m[0]), read);
}

/** The files a source imports by a relative path, each resolved to a file `read` knows. */
function relativeImports(file: string, source: string, read: ReadSource): string[] {
  const out: string[] = [];
  for (const m of source.matchAll(RELATIVE_IMPORT)) {
    const base = posix.join(posix.dirname(file), m[1]!);
    const candidates = [base, base.replace(/\.js$/, ".ts"), `${base}.ts`, `${base}.mjs`, `${base}.js`, `${base}/index.ts`];
    const hit = candidates.find((path) => read(path) !== undefined);
    if (hit) out.push(hit);
  }
  return out;
}

/**
 * The texts a command's flags are looked up in: for a script, its `package.json` value and every
 * `scripts/…` and `src/…` file that value names; for a file, the file. To those are added the entries
 * a `runBundled("X")` wrapper runs, and the files all of these import by a relative path, one level.
 * `undefined` when the script or the file does not exist, which the `commands` and `paths` rules report.
 */
export function commandSources(
  kind: "script" | "file",
  target: string,
  scripts: Readonly<Record<string, string>>,
  read: ReadSource,
): string[] | undefined {
  const texts: string[] = [];
  let base: string[];
  if (kind === "script") {
    if (!Object.hasOwn(scripts, target)) return undefined;
    const value = scripts[target]!;
    texts.push(value);
    base = scriptEntries(value, read);
  } else {
    if (read(target) === undefined) return undefined;
    base = withBundled([target], read);
  }
  const all = new Set(base);
  for (const file of base) for (const dep of relativeImports(file, read(file) ?? "", read)) all.add(dep);
  for (const file of all) {
    const source = read(file);
    if (source !== undefined) texts.push(source);
  }
  return texts;
}

/**
 * Whether `flag` occurs in `source` as a whole flag (`--check` is not found in `--check-lexicon`), or, in a
 * source that reads its arguments with `defineCli`, as a key of the spec (`since: {`, `"tsv-only": {`).
 */
export function hasFlag(source: string, flag: string): boolean {
  const escaped = flag.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  if (new RegExp(`(?<![\\w-])${escaped}(?![\\w-])`).test(source)) return true;
  const key = escaped.replace(/^--/, "");
  return source.includes("defineCli(") && new RegExp(`(?<![\\w-])(["']?)${key}\\1\\s*:\\s*\\{`).test(source);
}

/** The `flags` rule: a `--flag` after a command that occurs nowhere in the command's sources. */
export function flagFindings(
  pages: readonly MetaPage[],
  scripts: Readonly<Record<string, string>>,
  read: ReadSource,
  allow: readonly CommandsAllow[] = COMMANDS_ALLOW,
): MetaFinding[] {
  const sources = new Map<string, string[] | undefined>();
  const out: MetaFinding[] = [];
  for (const page of pages) {
    for (const ref of flagRefs(page.text)) {
      if (ref.skip) continue;
      const key = `${ref.command.kind} ${ref.command.target}`;
      if (!sources.has(key)) sources.set(key, commandSources(ref.command.kind, ref.command.target, scripts, read));
      const texts = sources.get(key);
      if (!texts || texts.some((source) => hasFlag(source, ref.flag))) continue;
      if (allowed(allow, page.file, ref.flag)) continue;
      out.push({
        file: page.file,
        line: ref.line,
        rule: "flags",
        span: ref.flag,
        note: `not in the sources of \`${ref.command.head}\``,
      });
    }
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
