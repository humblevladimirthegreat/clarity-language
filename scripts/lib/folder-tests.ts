/**
 * Which test files list which folder: a test lists a folder when it calls `readdirSync` or `globSync` on a path the
 * scan resolves from the source alone, so a file added to or removed from that folder can change the test's result.
 *
 * The scan reads each call's first argument (for `globSync`, the static part of the pattern under its `cwd` option)
 * and resolves it to a repo-relative folder from: the test's own folder (`import.meta.dirname`,
 * `dirname(fileURLToPath(import.meta.url))`, `new URL(".", import.meta.url)`), string literals (repo-relative, as
 * the tests run from the repo root), `join` / `resolve` / `dirname` over those, `const` bindings in the file, and a
 * function parameter traced to the literal arguments of the file's calls to that function. Anything else (a temp
 * folder, an imported constant, an object member, a loop variable) resolves to nothing, and its call is left out.
 *
 * A listing recurses when it reaches the folder's subfolders too: `readdirSync` with `recursive: true`, a `globSync`
 * pattern with `**`, or a call inside a function of the file that calls itself (a hand-written walk). Its folder is
 * recorded twice, as listed and as listed recursively, so a lookup can take a changed file's parent folders too.
 */
import { posix } from "node:path";

import { assertNever } from "../../src/assert.ts";

/** Folders (repo-relative, no trailing slash) mapped to the test files (repo-relative, sorted) that list them. */
export interface FolderTestIndex {
  /** Every folder a test lists, a recursive listing's included. */
  folders: Map<string, string[]>;
  /** The folders a test lists recursively, so that a file in any subfolder of one can change its result. */
  recursive: Map<string, string[]>;
}

/** The folders a test lists, and of those the ones its listing recurses into, each sorted. */
export interface FoldersListed {
  folders: string[];
  recursive: string[];
}

export function folderTestIndex(testFiles: readonly string[], read: (file: string) => string): FolderTestIndex {
  const folders = new Map<string, string[]>();
  const recursive = new Map<string, string[]>();
  const add = (index: Map<string, string[]>, folder: string, file: string) => index.set(folder, [...(index.get(folder) ?? []), file]);
  for (const file of [...testFiles].sort()) {
    const listed = foldersListed(file, read(file));
    for (const folder of listed.folders) add(folders, folder, file);
    for (const folder of listed.recursive) add(recursive, folder, file);
  }
  const sorted = (index: Map<string, string[]>) => new Map([...index.entries()].sort(([a], [b]) => a.localeCompare(b)));
  return { folders: sorted(folders), recursive: sorted(recursive) };
}

/** The folders one test file lists. */
export function foldersListed(file: string, source: string): FoldersListed {
  const scan = new Scan(file, stripComments(source));
  const found = new Set<string>();
  const recursive = new Set<string>();
  for (const call of scan.calls(LISTING)) {
    const [target, options] = [call.args[0] === undefined ? undefined : parseExpr(call.args[0]), call.args[1]];
    if (!target) continue;
    const walks = scan.inSelfCallingFunction(call.at) || (call.name === "readdirSync" && options !== undefined && RECURSIVE_OPTION.test(options));
    let paths = scan.resolve(target).map((path) => ({ path, recurses: walks }));
    if (call.name === "globSync") {
      const cwd = options ? cwdOption(options, scan) : ["."];
      paths = cwd.flatMap((dir) => paths.map(({ path: pattern }) => ({ path: posix.join(dir, staticPrefix(pattern)), recurses: walks || pattern.includes("**") })));
    }
    for (const { path, recurses } of paths) {
      const folder = repoFolder(path);
      if (folder === undefined) continue;
      found.add(folder);
      if (recurses) recursive.add(folder);
    }
  }
  return { folders: [...found].sort(), recursive: [...recursive].sort() };
}

const RECURSIVE_OPTION = /\brecursive\s*:\s*true\b/;

const LISTING = /\b(readdirSync|globSync)\s*\(/g;

type Expr =
  | { t: "str"; v: string }
  | { t: "id"; name: string }
  | { t: "call"; callee: string; args: Expr[]; isNew: boolean }
  | { t: "other" };

interface Call {
  name: string;
  at: number;
  args: string[];
}

interface FunctionDef {
  name: string;
  at: number;
  params: { name: string; fallback: Expr | undefined }[];
  /** The body's start and end offsets: its braces, or an arrow's expression. */
  body: [number, number];
}

const MAX_DEPTH = 4;

class Scan {
  readonly dir: string;
  private readonly bindings = new Map<string, Expr[]>();
  private readonly functions: FunctionDef[] = [];
  /** The source with every string literal's contents blanked, so a match there is code, not a quoted fixture. */
  private readonly code: string;

  constructor(
    readonly file: string,
    private readonly src: string,
  ) {
    this.dir = posix.dirname(file);
    this.code = blankStrings(src);
    for (const m of this.code.matchAll(/\bconst\s+([A-Za-z_$][\w$]*)\s*(?::[^=]+)?=\s*/g)) {
      const value = parseExpr(sliceExpr(src, m.index + m[0].length));
      const key = m[1] ?? "";
      const list = this.bindings.get(key) ?? [];
      list.push(value);
      this.bindings.set(key, list);
    }
    for (const m of this.code.matchAll(/\bfunction\s+([A-Za-z_$][\w$]*)\s*(?:<[^>(]*>)?\s*\(|\bconst\s+([A-Za-z_$][\w$]*)\s*=\s*(?:async\s*)?\(/g)) {
      const open = m.index + m[0].length - 1;
      const close = matching(src, open);
      if (close < 0) continue;
      const after = src.slice(close + 1).match(/^\s*(?::[^=>{]+)?\s*(=>|\{)/);
      if (m[2] !== undefined && after?.[1] !== "=>") continue;
      const params = splitTop(src.slice(open + 1, close)).map((text) => {
        const [name, fallback] = splitDefault(text);
        return { name: name.replace(/[?:].*$/s, "").trim(), fallback: fallback === undefined ? undefined : parseExpr(fallback) };
      });
      this.functions.push({ name: m[1] ?? m[2] ?? "", at: m.index, params, body: functionBody(src, close + 1 + (after?.index ?? 0) + (after?.[0].length ?? 0)) });
    }
  }

  /** The calls to the functions `pattern` names (its first group; it ends at the open bracket), with their argument texts. */
  calls(pattern: RegExp): Call[] {
    const out: Call[] = [];
    for (const m of this.code.matchAll(pattern)) {
      const open = m.index + m[0].length - 1;
      const close = matching(this.src, open);
      if (close < 0) continue;
      out.push({ name: m[1] ?? "", at: m.index, args: splitTop(this.src.slice(open + 1, close)) });
    }
    return out;
  }

  /** Whether the offset `at` lies in the body of a function of the file that calls itself in that body. */
  inSelfCallingFunction(at: number): boolean {
    return this.functions.some((fn) => {
      const [start, end] = fn.body;
      if (at < start || at >= end || !fn.name) return false;
      return new RegExp(`(?<![\\w$.])${fn.name.replace(/\$/g, "\\$")}\\s*\\(`).test(this.code.slice(start, end));
    });
  }

  /** Every value `expr` can take: paths relative to the repo root, or plain strings. */
  resolve(expr: Expr, depth = 0): string[] {
    if (depth > MAX_DEPTH) return [];
    switch (expr.t) {
      case "str":
        return [expr.v];
      case "id":
        return this.resolveName(expr.name, depth);
      case "call":
        return this.resolveCall(expr, depth);
      case "other":
        return [];
      default:
        return assertNever(expr, "expression");
    }
  }

  /**
   * A name's values: the test's own path, a `const` binding of the file, or a function parameter's argument at each
   * call of that function in the file (an argument that names the caller's own parameter is traced the same way).
   */
  private resolveName(name: string, depth: number): string[] {
    if (name === "import.meta.dirname" || name === "__dirname") return [this.dir];
    if (name === "import.meta.filename" || name === "__filename" || name === "import.meta.url") return [this.file];
    const out = (this.bindings.get(name) ?? []).flatMap((value) => this.resolve(value, depth + 1));
    if (name.includes(".")) return out;
    for (const fn of this.functions) {
      const at = fn.params.findIndex((p) => p.name === name);
      if (at < 0) continue;
      const callSite = new RegExp(`(?<![\\w$.]|\\bfunction\\s+)(${fn.name.replace(/\$/g, "\\$")})\\s*\\(`, "g");
      for (const call of this.calls(callSite)) {
        const text = call.args[at];
        const arg = text !== undefined ? parseExpr(text) : fn.params[at]?.fallback;
        if (arg) out.push(...this.resolve(arg, depth + 1));
      }
    }
    return out;
  }

  private resolveCall(expr: Extract<Expr, { t: "call" }>, depth: number): string[] {
    const args = expr.args.map((arg) => this.resolve(arg, depth));
    if (args.some((values) => values.length === 0)) return [];
    const first = args[0] ?? [];
    const callee = expr.callee.replace(/^(path|posix|node_path)\./, "");
    if (expr.isNew && callee === "URL") {
      if (args.length < 2 || !expr.args[1] || !isMetaUrl(expr.args[1])) return [];
      return first.map((rel) => posix.join(this.dir, rel));
    }
    if (callee === "fileURLToPath") return args.length === 1 ? first : [];
    if (callee === "dirname") return args.length === 1 ? first.map((p) => posix.dirname(p)) : [];
    if (callee === "join" || callee === "resolve") {
      if (args.length === 0) return [];
      return product(args).map((parts) => posix.join(...parts));
    }
    return [];
  }
}

/** The body that starts at `from` (just past a function's `{` or `=>`): to its closing brace, or an arrow's expression. */
function functionBody(src: string, from: number): [number, number] {
  const brace = src[from - 1] === "{" ? from - 1 : /^\s*\{/.test(src.slice(from)) ? src.indexOf("{", from) : -1;
  if (brace >= 0) {
    const close = matching(src, brace);
    return [brace, close < 0 ? src.length : close];
  }
  return [from, from + sliceExpr(src, from).length];
}

function isMetaUrl(expr: Expr): boolean {
  return expr.t === "id" && expr.name === "import.meta.url";
}

function product(lists: string[][]): string[][] {
  return lists.reduce<string[][]>((acc, list) => acc.flatMap((head) => list.map((item) => [...head, item])), [[]]);
}

/** The folders a `globSync` options argument names as `cwd`; the repo root when it names none. */
function cwdOption(text: string, scan: Scan): string[] {
  const m = /\bcwd\s*:\s*/.exec(text);
  if (!m) return /^\s*\{/.test(text) ? ["."] : [];
  const expr = parseExpr(sliceExpr(text, m.index + m[0].length));
  return scan.resolve(expr);
}

/** The folder part of a glob pattern before its first wildcard segment. */
function staticPrefix(pattern: string): string {
  const parts = pattern.split("/");
  const wild = parts.findIndex((part) => /[*?[\]{}!]/.test(part));
  if (wild < 0) return pattern;
  return parts.slice(0, wild).join("/") || ".";
}

/** A path as a repo-relative folder, or undefined when it is absolute, leaves the repo, or names a test file. */
function repoFolder(path: string): string | undefined {
  if (path.startsWith("/") || /^[A-Za-z]:/.test(path)) return undefined;
  const folder = posix.normalize(path).replace(/\/+$/, "");
  if (folder === ".." || folder.startsWith("../") || folder === "") return undefined;
  if (/\.(test\.)?[cm]?[jt]s$/.test(folder)) return undefined;
  return folder;
}

// --- a small reader for the expressions the scan resolves -------------------------------------------------------

/** Parses one whole expression; text it cannot read whole is `other`. */
function parseExpr(text: string): Expr {
  const r = new Reader(text.trim());
  const expr = r.expr();
  r.space();
  return r.done() ? expr : { t: "other" };
}

class Reader {
  i = 0;
  constructor(readonly s: string) {}

  done(): boolean {
    return this.i >= this.s.length;
  }

  space(): void {
    while (!this.done() && /\s/.test(this.s.charAt(this.i))) this.i++;
  }

  expr(): Expr {
    this.space();
    const c = this.s[this.i];
    if (c === '"' || c === "'") return this.str(c);
    if (c === "`") {
      const end = this.s.indexOf("`", this.i + 1);
      const body = end < 0 ? "" : this.s.slice(this.i + 1, end);
      this.i = end < 0 ? this.s.length : end + 1;
      return end < 0 || body.includes("${") ? { t: "other" } : { t: "str", v: body };
    }
    let isNew = false;
    const kw = /^new\s+/.exec(this.s.slice(this.i));
    if (kw) {
      isNew = true;
      this.i += kw[0].length;
    }
    const id = /^[A-Za-z_$][\w$]*(?:\s*\.\s*[A-Za-z_$][\w$]*)*/.exec(this.s.slice(this.i));
    if (!id) {
      this.i = this.s.length + 1;
      return { t: "other" };
    }
    this.i += id[0].length;
    const name = id[0].replace(/\s+/g, "");
    this.space();
    if (this.s[this.i] !== "(") return isNew ? { t: "other" } : { t: "id", name };
    const close = matching(this.s, this.i);
    if (close < 0) {
      this.i = this.s.length + 1;
      return { t: "other" };
    }
    const args = splitTop(this.s.slice(this.i + 1, close)).map(parseExpr);
    this.i = close + 1;
    return { t: "call", callee: name, args, isNew };
  }

  private str(quote: string): Expr {
    let v = "";
    for (this.i++; !this.done() && this.s[this.i] !== quote; this.i++) {
      if (this.s[this.i] === "\\") this.i++;
      v += this.s[this.i];
    }
    this.i++;
    return { t: "str", v };
  }
}

// --- balanced scanning over source text --------------------------------------------------------------------------

/** The index after a string or template literal that starts at `i`. */
function skipString(s: string, i: number): number {
  const quote = s[i];
  for (let j = i + 1; j < s.length; j++) {
    if (s[j] === "\\") j++;
    else if (s[j] === quote) return j + 1;
  }
  return s.length;
}

/** The index of the bracket that closes the one at `open`, or -1. */
function matching(s: string, open: number): number {
  let depth = 0;
  for (let i = open; i < s.length; i++) {
    const c = s.charAt(i);
    if (c === '"' || c === "'" || c === "`") {
      i = skipString(s, i) - 1;
    } else if ("([{".includes(c)) depth++;
    else if (")]}".includes(c)) {
      depth--;
      if (depth === 0) return i;
    }
  }
  return -1;
}

/** Splits text on its top-level commas, dropping empty trailing parts. */
function splitTop(s: string): string[] {
  const parts: string[] = [];
  let depth = 0;
  let start = 0;
  for (let i = 0; i < s.length; i++) {
    const c = s.charAt(i);
    if (c === '"' || c === "'" || c === "`") i = skipString(s, i) - 1;
    else if ("([{<".includes(c) && !(c === "<" && /\s/.test(s[i + 1] ?? ""))) depth++;
    else if (")]}".includes(c) || (c === ">" && s[i - 1] !== "=" && depth > 0)) depth--;
    else if (c === "," && depth === 0) {
      parts.push(s.slice(start, i));
      start = i + 1;
    }
  }
  parts.push(s.slice(start));
  return parts.map((p) => p.trim()).filter((p, i, all) => p !== "" || i < all.length - 1);
}

/** Splits a parameter into its name part and its default text, at its top-level `=`. */
function splitDefault(param: string): [string, string | undefined] {
  for (let i = 0; i < param.length; i++) {
    const c = param[i];
    if (c === '"' || c === "'" || c === "`") i = skipString(param, i) - 1;
    else if (c === "=" && param[i + 1] !== ">" && param[i - 1] !== "=") return [param.slice(0, i), param.slice(i + 1)];
  }
  return [param, undefined];
}

/** The text of the expression that starts at `start`: up to a top-level `;`, `,`, closing bracket or line end. */
function sliceExpr(s: string, start: number): string {
  let depth = 0;
  for (let i = start; i < s.length; i++) {
    const c = s.charAt(i);
    if (c === '"' || c === "'" || c === "`") i = skipString(s, i) - 1;
    else if ("([{".includes(c)) depth++;
    else if (")]}".includes(c)) {
      if (depth === 0) return s.slice(start, i);
      depth--;
    } else if (depth === 0 && (c === ";" || c === "," || c === "\n")) {
      if (c === "\n" && /^\s*[.?]/.test(s.slice(i + 1))) continue;
      return s.slice(start, i);
    }
  }
  return s.slice(start);
}

/** The source with each string and template literal's contents replaced by spaces, keeping every offset. */
function blankStrings(src: string): string {
  let out = "";
  for (let i = 0; i < src.length; ) {
    const c = src[i];
    if (c === '"' || c === "'" || c === "`") {
      const end = skipString(src, i);
      out += c + " ".repeat(Math.max(0, end - i - 2)) + (end - i >= 2 ? src[end - 1] : "");
      i = end;
    } else {
      out += c;
      i++;
    }
  }
  return out;
}

/** The source with its comments blanked, keeping string and template literals. */
function stripComments(src: string): string {
  let out = "";
  for (let i = 0; i < src.length; ) {
    const c = src[i];
    if (c === '"' || c === "'" || c === "`") {
      const end = skipString(src, i);
      out += src.slice(i, end);
      i = end;
    } else if (c === "/" && src[i + 1] === "/") {
      while (i < src.length && src[i] !== "\n") i++;
    } else if (c === "/" && src[i + 1] === "*") {
      const end = src.indexOf("*/", i + 2);
      i = end < 0 ? src.length : end + 2;
      out += " ";
    } else {
      out += c;
      i++;
    }
  }
  return out;
}
