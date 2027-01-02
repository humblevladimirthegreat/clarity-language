/** The `identifiers` rule of lint:meta-docs: a code span shaped like code names something declared under src/ or scripts/. */
import { createHash } from "node:crypto";
import { mkdirSync, readdirSync, readFileSync, renameSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

import ts from "typescript";

import { codeSpans } from "../../src/lint/sections.ts";
import type { MetaFinding, MetaPage } from "./meta-docs-types.ts";

/** What the code declares, read from declaration sites and not from every word, so that a rename leaves the old name out. */
export interface Declared {
  /** Functions, variables, classes, interfaces, types, enums, and a Peggy grammar's rules. */
  names: ReadonlySet<string>;
  /** Property, method and enum-member keys, a property an assignment sets, and a member read off `process.env`. */
  members: ReadonlySet<string>;
  /** Whole string literals shaped like a dotted id, such as a grammar row's `reserved.spanSlot`. */
  ids: ReadonlySet<string>;
  /** Bindings imported whole from a package or a `node:` module (`assert`, `ts`), whose members the code does not declare. */
  libraries: ReadonlySet<string>;
}

/** The three shapes: `name(` with a camelCase name, `UPPER_SNAKE` with an underscore, and a dotted chain `a.b` or `a.b.c`. */
export type IdentifierShape = "call" | "upper-snake" | "dotted";

/** Why a code-shaped reference is not checked: a file name, a placeholder or glob, a gloss line, a library's member. */
export type IdentifierSkip = "file" | "placeholder" | "gloss" | "library";

/** One code-shaped reference inside a code span: `name` is what must be declared, `first` a dotted chain's owner (its first segment; `name` is its last). */
export interface IdentifierRef {
  shape: IdentifierShape;
  name: string;
  first?: string;
  /** The reference as a finding prints it: `stageOf(`, `LIVE_CHANNELS` or `ViewOptions.actions`. */
  token: string;
  /** 1-based. */
  line: number;
  /** The whole code span. */
  span: string;
  /** The span-level skip rule that takes it out of the check. */
  skip?: IdentifierSkip;
}

export interface IdentifierAllow {
  /** The reference as the finding prints it: `name(`, `UPPER_SNAKE` or `a.b`. */
  span: string;
  why: string;
  /** Set when the span is a false positive on this page only. */
  file?: string;
}

/** False positives no skip rule fits. A real dead reference never goes here: it is fixed on its page. */
export const IDENTIFIER_ALLOW: readonly IdentifierAllow[] = [
  { span: "performSelfAnalysis(", why: "Chevrotain's parser method: the code calls it and does not declare it" },
  { span: "getSerializedGastProductions(", why: "Chevrotain's parser method, named as the library's" },
  { span: "json.dumps", why: "Python's standard library, named beside its JavaScript counterpart" },
  { span: "xOf(", file: "docs/meta/solver.md", why: "a placeholder for a row's finder function (`duringOf`, `sakeOf`)" },
  { span: "xRow(", file: "docs/meta/solver.md", why: "a placeholder for a row's writer function (`sakeRow`)" },
];

/** The source extensions whose declarations count. */
export const SOURCE_EXTENSIONS = [".ts", ".mts", ".mjs", ".js", ".vue", ".peggy"] as const;

/** The folders `loadDeclared` reads: this repo's code and the queue runner's, whose settings and constants the pages name. */
export const SOURCE_DIRS = ["src", "scripts", ".runner/node_modules/story-runner/src"] as const;

// A dotted pair whose last segment is one of these names a file, which the `paths` rule checks.
const FILE_EXTENSIONS = new Set(
  "ts mts cts tsx mjs cjs js jsx vue peggy md json jsonl csv tsv txt lp ab py sh css html svg png pdf yml yaml lock log apkg".split(" "),
);

// JavaScript's own namespaces: a member of one is the language's, not this repo's.
const GLOBALS = new Set(
  "Array Date Error Intl JSON Map Math Number Object Promise Reflect RegExp Set String Symbol console document globalThis process window".split(
    " ",
  ),
);

const NAME = "[A-Za-z_$][\\w$]*";
const CALL_RE = /(?<![\w$.])([a-z][a-z0-9]*[A-Z][A-Za-z0-9]*)\(/g;
const UPPER_SNAKE_RE = /(?<![\w$-])([A-Z][A-Z0-9]*(?:_[A-Z0-9]+)+)(?![\w$-])/g;
// Two or more segments (`a.b`, `a.b.c`): a path (`/`) and a hyphenated word are other things.
const DOTTED_RE = new RegExp(`(?<![\\w$./\\\\-])(${NAME})((?:\\.${NAME})*)\\.(${NAME})(?![\\w$]|\\.[\\w$]|[/\\\\-])`, "g");
const DOTTED_ID_RE = new RegExp(`^${NAME}(?:\\.${NAME})+$`);
// `<NAME>` and `<plan>` stand for a value the reader fills in.
const PLACEHOLDER_RE = /<[A-Za-z_][\w-]*>/g;
// A gloss line: a role letter and a hyphen open a word (`z-dog`, `[th-because.fault`), as ROLE_PREFIX has it in src/lint/sections.ts.
const GLOSS_RE = /(?:^|[\s[|(])(?:th|gl|[zdbvgwhxy])l?-[^\s-]/;

/** The code-shaped references in one code span, each with the span-level skip that applies to it. */
export function spanRefs(span: string, line: number): IdentifierRef[] {
  const refs: IdentifierRef[] = [];
  const gloss = GLOSS_RE.test(span);
  const holes = [...span.matchAll(PLACEHOLDER_RE)].map((m) => [m.index, m.index + m[0].length] as const);
  const skipAt = (m: RegExpMatchArray): IdentifierSkip | undefined => {
    const from = m.index!;
    const to = from + m[0].length;
    if (holes.some(([a, b]) => from < b && to > a)) return "placeholder";
    if (span[from - 1] === "*" || span[to] === "*") return "placeholder"; // a glob, `overlay.ubol*`
    return gloss ? "gloss" : undefined;
  };
  const push = (ref: Pick<IdentifierRef, "shape" | "name" | "first" | "token">, skip: IdentifierSkip | undefined): void => {
    refs.push(skip ? { ...ref, line, span, skip } : { ...ref, line, span });
  };
  for (const m of span.matchAll(CALL_RE)) push({ shape: "call", name: m[1]!, token: `${m[1]}(` }, skipAt(m));
  for (const m of span.matchAll(UPPER_SNAKE_RE)) {
    // A set's name (`parser.KIND_SERIES`) is one id, which the dotted reference below checks whole: no code declares its last part.
    if (span.slice(0, m.index).endsWith("parser.")) continue;
    push({ shape: "upper-snake", name: m[1]!, token: m[1]! }, skipAt(m));
  }
  for (const m of span.matchAll(DOTTED_RE)) {
    const first = m[1]!;
    const last = m[3]!;
    const skip = FILE_EXTENSIONS.has(last.toLowerCase()) ? "file" : skipAt(m);
    push({ shape: "dotted", name: last, first, token: m[0] }, skip);
  }
  return refs;
}

/** Every code-shaped reference in a page's inline code spans (fenced blocks are left out). */
export function identifierRefs(page: MetaPage): IdentifierRef[] {
  return codeSpans(page.text.split("\n")).spans.flatMap((s) => spanRefs(s.text, s.line + 1));
}

/** The skip rule that takes a reference out of the check, if one does. */
export function skipOf(ref: IdentifierRef, declared: Declared): IdentifierSkip | undefined {
  if (ref.skip) return ref.skip;
  if (ref.shape === "dotted" && (GLOBALS.has(ref.first!) || declared.libraries.has(ref.first!))) return "library";
  return undefined;
}

/** The methods and properties of JavaScript's own types, which a page names as `endsWith(` or `word.endsWith`. */
const BUILT_IN = new Set([String, Array, Map, Set, RegExp, Promise, Number].flatMap((type) => Object.getOwnPropertyNames(type.prototype)));

/** Whether the code, or one of JavaScript's own types, declares what a reference names: a dotted chain as an id, or its last segment as a member of a declared name (or of `this`) in its first. */
export function isDeclared(ref: IdentifierRef, declared: Declared): boolean {
  if (ref.shape === "call" && BUILT_IN.has(ref.name)) return true;
  if (ref.shape !== "dotted") return declared.names.has(ref.name) || declared.members.has(ref.name);
  if (declared.ids.has(ref.token)) return true;
  return (declared.members.has(ref.name) || BUILT_IN.has(ref.name)) && (ref.first === "this" || declared.names.has(ref.first!));
}

/** Whether an allowlist entry covers a reference on a page. */
export function isAllowed(token: string, file: string, allow: readonly IdentifierAllow[] = IDENTIFIER_ALLOW): boolean {
  return allow.some((a) => a.span === token && (a.file === undefined || a.file === file));
}

/** The `identifiers` findings: each code-shaped reference the code does not declare, once per page line. */
export function identifierFindings(
  pages: readonly MetaPage[],
  declared: Declared,
  allow: readonly IdentifierAllow[] = IDENTIFIER_ALLOW,
): MetaFinding[] {
  const out: MetaFinding[] = [];
  for (const page of pages) {
    const seen = new Set<string>();
    for (const ref of identifierRefs(page)) {
      if (skipOf(ref, declared) || isDeclared(ref, declared) || isAllowed(ref.token, page.file, allow)) continue;
      const key = `${ref.line}\t${ref.token}`;
      if (seen.has(key)) continue;
      seen.add(key);
      const ownerKnown = ref.shape === "dotted" && (ref.first === "this" || declared.names.has(ref.first!));
      const note = ownerKnown ? `no member ${ref.name}` : `no declaration of ${ref.first ?? ref.name}`;
      out.push({ file: page.file, line: ref.line, rule: "identifiers", span: ref.token, note });
    }
  }
  return out;
}

interface Sets {
  names: Set<string>;
  members: Set<string>;
  ids: Set<string>;
  libraries: Set<string>;
}

function emptySets(): Sets {
  return { names: new Set(), members: new Set(), ids: new Set(), libraries: new Set() };
}

function keyText(name: ts.PropertyName | undefined): string | undefined {
  if (!name) return undefined;
  if (ts.isIdentifier(name) || ts.isPrivateIdentifier(name)) return name.text;
  if (ts.isStringLiteralLike(name) && /^[A-Za-z_$][\w$]*$/.test(name.text)) return name.text;
  return undefined;
}

function isProcessEnv(node: ts.Expression): boolean {
  return (
    ts.isPropertyAccessExpression(node) &&
    node.name.text === "env" &&
    ts.isIdentifier(node.expression) &&
    node.expression.text === "process"
  );
}

function bindingNames(name: ts.BindingName, into: Set<string>): void {
  if (ts.isIdentifier(name)) {
    into.add(name.text);
    return;
  }
  for (const el of name.elements) if (!ts.isOmittedExpression(el)) bindingNames(el.name, into);
}

const ASSIGNS = new Set([
  ts.SyntaxKind.EqualsToken,
  ts.SyntaxKind.QuestionQuestionEqualsToken,
  ts.SyntaxKind.BarBarEqualsToken,
]);

/** Whether an import names a whole library: a `node:` module or a package's root, not one function's file inside a package. */
function isLibrarySpecifier(spec: string): boolean {
  return spec.startsWith("node:") || /^(?:@[\w.-]+\/)?[\w.-]+$/.test(spec);
}

function scriptDeclarations(file: string, text: string, { names, members, ids, libraries }: Sets): void {
  const kind = /\.(mjs|js)$/.test(file) ? ts.ScriptKind.JS : ts.ScriptKind.TS;
  const source = ts.createSourceFile(file, text, ts.ScriptTarget.Latest, false, kind);
  const visit = (node: ts.Node): void => {
    if (
      ts.isFunctionDeclaration(node) ||
      ts.isClassDeclaration(node) ||
      ts.isInterfaceDeclaration(node) ||
      ts.isTypeAliasDeclaration(node) ||
      ts.isEnumDeclaration(node)
    ) {
      if (node.name) names.add(node.name.text);
    } else if (ts.isModuleDeclaration(node)) {
      if (ts.isIdentifier(node.name)) names.add(node.name.text);
    } else if (ts.isVariableDeclaration(node)) {
      bindingNames(node.name, names);
    } else if (
      ts.isEnumMember(node) ||
      ts.isPropertySignature(node) ||
      ts.isPropertyDeclaration(node) ||
      ts.isMethodSignature(node) ||
      ts.isMethodDeclaration(node) ||
      ts.isPropertyAssignment(node) ||
      ts.isShorthandPropertyAssignment(node) ||
      ts.isGetAccessorDeclaration(node) ||
      ts.isSetAccessorDeclaration(node)
    ) {
      const key = keyText(node.name);
      if (key !== undefined) members.add(key);
    } else if (ts.isParameter(node)) {
      // A constructor's parameter property (`private readonly x`).
      if (node.modifiers?.some((m) => m.kind !== ts.SyntaxKind.Decorator) && ts.isIdentifier(node.name)) members.add(node.name.text);
    } else if (ts.isPropertyAccessExpression(node)) {
      if (isProcessEnv(node.expression)) members.add(node.name.text);
    } else if (ts.isElementAccessExpression(node)) {
      if (isProcessEnv(node.expression) && ts.isStringLiteralLike(node.argumentExpression)) members.add(node.argumentExpression.text);
    } else if (ts.isBinaryExpression(node)) {
      // `frame.values.endsCarry = "yes"` declares a key of an open record.
      if (ASSIGNS.has(node.operatorToken.kind) && ts.isPropertyAccessExpression(node.left)) members.add(node.left.name.text);
    } else if (ts.isStringLiteralLike(node)) {
      if (DOTTED_ID_RE.test(node.text)) ids.add(node.text);
    } else if (ts.isImportDeclaration(node)) {
      const clause = node.importClause;
      if (clause && ts.isStringLiteral(node.moduleSpecifier) && isLibrarySpecifier(node.moduleSpecifier.text)) {
        if (clause.name) libraries.add(clause.name.text);
        if (clause.namedBindings && ts.isNamespaceImport(clause.namedBindings)) libraries.add(clause.namedBindings.name.text);
      }
    }
    ts.forEachChild(node, visit);
  };
  visit(source);
}

/** What one source file declares, by its extension: a script, a Vue component's script blocks, or a Peggy grammar's rules. */
export function declarationsIn(file: string, text: string): Sets {
  const sets = emptySets();
  if (file.endsWith(".vue")) {
    for (const m of text.matchAll(/<script\b[^>]*>([\s\S]*?)<\/script>/g)) scriptDeclarations(`${file}.ts`, m[1]!, sets);
  } else if (file.endsWith(".peggy")) {
    for (const m of text.matchAll(/^([A-Za-z_]\w*)[ \t]*(?:"[^"\n]*"[ \t]*)?\n?[ \t]*=(?!=)/gm)) sets.names.add(m[1]!);
  } else {
    scriptDeclarations(file, text, sets);
  }
  return sets;
}

// The lint's own files quote the spans they allow and test, so their string literals declare no id.
const LINT_OWN_RE = /^scripts\/(?:lib\/meta-docs-|lint-meta-docs)/;

const SET_KEYS = ["names", "members", "ids", "libraries"] as const;

/** What one source adds to the declared set: {@link declarationsIn}, less the ids of the lint's own files. */
function fileDeclarations(file: string, text: string): Sets {
  const d = declarationsIn(file, text);
  if (LINT_OWN_RE.test(file)) d.ids.clear();
  return d;
}

function addSets(all: Sets, d: { readonly [K in (typeof SET_KEYS)[number]]: Iterable<string> }): void {
  for (const key of SET_KEYS) for (const v of d[key]) all[key].add(v);
}

/** The declared set of a list of sources. */
export function declaredIn(sources: Iterable<{ file: string; text: string }>): Declared {
  const all = emptySets();
  for (const s of sources) addSets(all, fileDeclarations(s.file, s.text));
  return all;
}

function sourceFiles(root: string, dir: string, out: string[]): void {
  let entries;
  try {
    entries = readdirSync(join(root, dir), { withFileTypes: true });
  } catch (e) {
    throw new Error(`identifiers: cannot list ${join(root, dir)}, so the check would pass on fewer files: ${(e as Error).message}`, { cause: e });
  }
  for (const e of entries) {
    const rel = `${dir}/${e.name}`;
    if (e.isDirectory()) {
      if (e.name !== "node_modules") sourceFiles(root, rel, out);
    } else if (SOURCE_EXTENSIONS.some((ext) => e.name.endsWith(ext))) out.push(rel);
  }
}

/** The source files under `dirs`, from the repo root, sorted. */
export function listSources(root: string, dirs: readonly string[] = SOURCE_DIRS): string[] {
  const out: string[] = [];
  for (const dir of dirs) sourceFiles(root, dir, out);
  return out.sort();
}

/** One source's entry in the declared-name cache: the sha256 of its text and its sets, sorted. */
interface CachedFile {
  hash: string;
  names: string[];
  members: string[];
  ids: string[];
  libraries: string[];
}

interface DeclaredCache {
  version: 1;
  /** The sha256 of this module's own text, so that a change to the scanner drops the cache. */
  scanner: string;
  /** By repo path. */
  files: Record<string, CachedFile>;
}

const sha256 = (text: string): string => createHash("sha256").update(text).digest("hex");

function scannerHash(): string {
  return sha256(readFileSync(fileURLToPath(import.meta.url), "utf8"));
}

function readDeclaredCache(file: string, scanner: string): DeclaredCache {
  try {
    const cache = JSON.parse(readFileSync(file, "utf8")) as DeclaredCache;
    if (cache.version === 1 && cache.scanner === scanner && cache.files) return cache;
  } catch (error) {
    if (!(error instanceof SyntaxError) && (error as NodeJS.ErrnoException).code !== "ENOENT") throw error;
    // fallback: optional data: no cache yet, or a broken one, starts over
  }
  return { version: 1, scanner, files: {} };
}

function writeDeclaredCache(file: string, cache: DeclaredCache): void {
  mkdirSync(dirname(file), { recursive: true });
  const part = `${file}.${process.pid}.part`;
  writeFileSync(part, `${JSON.stringify(cache)}\n`);
  renameSync(part, file);
}

export interface LoadDeclaredOptions {
  /** A JSON file that keeps each source's sets by the sha256 of its text between runs; none reads every source afresh. */
  cacheFile?: string;
}

/** The declared set of the tree at `root`. */
export function loadDeclared(root: string, dirs: readonly string[] = SOURCE_DIRS, { cacheFile }: LoadDeclaredOptions = {}): Declared {
  const files = listSources(root, dirs);
  const read = (file: string): string => readFileSync(join(root, file), "utf8");
  if (cacheFile === undefined) return declaredIn(files.map((file) => ({ file, text: read(file) })));
  const cache = readDeclaredCache(cacheFile, scannerHash());
  const kept: Record<string, CachedFile> = {};
  let changed = false;
  const all = emptySets();
  for (const file of files) {
    const text = read(file);
    const hash = sha256(text);
    let entry = cache.files[file];
    if (entry?.hash !== hash) {
      const d = fileDeclarations(file, text);
      entry = { hash, ...Object.fromEntries(SET_KEYS.map((key) => [key, [...d[key]].sort()])) } as CachedFile;
      changed = true;
    }
    kept[file] = entry;
    addSets(all, entry);
  }
  if (changed || Object.keys(cache.files).length !== files.length) writeDeclaredCache(cacheFile, { version: 1, scanner: cache.scanner, files: kept });
  return all;
}
