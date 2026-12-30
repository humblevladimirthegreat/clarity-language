/**
 * Which test files import the sentence parser, read from the import lines alone, so that `npm test` can pack them apart
 * from the rest and a shard with none never loads or builds the parser (scripts/lib/test-shards.ts, `planShards`).
 *
 * The scan reads each file's static `import … from`, `export … from`, side-effect `import "…"` and string-literal
 * `import("…")` specifiers; `import type` and `export type` lines and a `typeof import("…")` type are left
 * out, since they are erased, and so is one a comment writes. Only relative
 * specifiers are followed: a package is never the parser. `createRequire(import.meta.url)("…")` loads a module as an
 * import does, and is read as one. A `.js` specifier resolves to the `.ts` file beside it, as
 * tsx maps it. It loads no module, so it costs a read of each file the test files reach.
 *
 * The result cache (scripts/lib/test-cache.ts) reads the same scan, and needs to know where it is blind: an `import()`
 * or a created `require` whose path is not a string literal, and a specifier it cannot resolve to a file ({@link scanImports}, {@link scanGraph}).
 */
import { readFileSync, statSync } from "node:fs";
import { createRequire } from "node:module";
import { join, posix } from "node:path";

/** The module that builds the sentence parser (`src/parse/sentence-parser.ts`): a test file whose imports reach it loads the parser. */
export const PARSER_MODULE = "src/parse/sentence-parser.ts";

const SPECIFIER = /(?:^|[\s;}])(?:import|export)\s+(type\s+)?(?:[\w*${}\s,]+?\s+from\s+)?["']([^"']+)["']|(?<!typeof\s+)\bimport\(\s*["']([^"']+)["']\s*\)/g;

/** A dynamic import whose argument is not one plain string literal: the scan cannot tell what it loads. */
const DYNAMIC = /(?<![\w.$])import\(\s*(?!["'][^"'\n]*["']\s*[,)]|\))/g;

/** What stands before a match on its line when the match may lie in a comment. */
const MAYBE_COMMENT = /^\s*(?:\/?\*)|\/[/*]/;

/** The specifiers a module's text imports at run time, in order: type-only imports and exports left out. */
export function importSpecifiers(text: string): string[] {
  return scanImports(text).specs;
}

/** The key a module's scan is cached under, from its blob hash; raise the number when {@link scanImports} reads a module another way. */
export const scanKey = (hash: string): string => `3:${hash}`;

/** One module's scan: its run-time specifiers, and whether it holds an `import()` or a created `require` of a path that is not a string literal. */
export type ImportScan = { specs: string[]; dynamic: boolean };

/** A call that makes a `require` function; only a module that holds one is parsed for {@link createdRequires}. */
const CREATE_REQUIRE = /\bcreateRequire\s*\(/;

/** TypeScript, loaded only for a module that has to be parsed, since few do. */
const typescript = () => createRequire(import.meta.url)("typescript") as typeof import("typescript");

/**
 * What a module loads through `createRequire(import.meta.url)(…)`: the string literals it is called with. `dynamic` when
 * the scan cannot tell: another argument, a `require` made for another file, or one that is kept and not called at once.
 */
function createdRequires(text: string): ImportScan {
  const ts = typescript();
  const source = ts.createSourceFile("module.ts", text, ts.ScriptTarget.Latest, true);
  const found: ImportScan = { specs: [], dynamic: false };
  const visit = (node: import("typescript").Node): void => {
    if (ts.isCallExpression(node) && /(?:^|\.)createRequire$/.test(node.expression.getText(source))) {
      const call = node.parent;
      const argument = ts.isCallExpression(call) && call.expression === node ? call.arguments[0] : undefined;
      if (argument && ts.isStringLiteralLike(argument) && node.arguments[0]?.getText(source) === "import.meta.url") found.specs.push(argument.text);
      else found.dynamic = true;
    }
    ts.forEachChild(node, visit);
  };
  visit(source);
  return found;
}

/** Where each import, export and `import()` of a module's code starts. */
function importStarts(text: string): Set<number> {
  const ts = typescript();
  const source = ts.createSourceFile("module.ts", text, ts.ScriptTarget.Latest);
  const starts = new Set<number>();
  const visit = (node: import("typescript").Node): void => {
    if (ts.isImportDeclaration(node) || ts.isExportDeclaration(node) || (ts.isCallExpression(node) && node.expression.kind === ts.SyntaxKind.ImportKeyword)) starts.add(node.getStart(source));
    ts.forEachChild(node, visit);
  };
  visit(source);
  return starts;
}

/** {@link importSpecifiers}, and whether the text holds an `import()` or a created `require` the scan cannot read. A match that may lie in a comment counts only where the parsed module has an import. */
export function scanImports(text: string): ImportScan {
  let starts: Set<number> | undefined;
  const isCode = (match: RegExpExecArray): boolean => {
    const at = match.index + match[0].search(/import|export/);
    if (!MAYBE_COMMENT.test(text.slice(text.lastIndexOf("\n", at) + 1, at))) return true;
    return (starts ??= importStarts(text)).has(at);
  };
  const specs: string[] = [];
  for (const match of text.matchAll(SPECIFIER)) {
    if (match[1] || !isCode(match)) continue;
    const spec = match[2] ?? match[3];
    if (spec !== undefined) specs.push(spec);
  }
  const required: ImportScan = CREATE_REQUIRE.test(text) ? createdRequires(text) : { specs: [], dynamic: false };
  return { specs: [...specs, ...required.specs], dynamic: required.dynamic || [...text.matchAll(DYNAMIC)].some(isCode) };
}

/** A specifier that names a file, not a package: relative, absolute, a URL, or a package.json `imports` alias. */
const FILE_SPECIFIER = /^(?:\.|\/|#|file:)/;

/**
 * The repo path a relative `spec` imported from the file at `from` names, or undefined for a package or a file that does
 * not exist. `exists` takes a repo path.
 */
export function resolveImport(from: string, spec: string, exists: (path: string) => boolean): string | undefined {
  if (!spec.startsWith(".")) return undefined;
  const base = posix.normalize(posix.join(posix.dirname(from), spec));
  const candidates = /\.[cm]?js$/.test(base)
    ? [base, base.replace(/js$/, "ts"), `${base.slice(0, -3)}.tsx`]
    : /\.[cm]?tsx?$/.test(base)
      ? [base]
      : [`${base}.ts`, `${base}/index.ts`, `${base}.js`, `${base}/index.js`, base];
  return candidates.find(exists);
}

/** The repo files each of `entries` reaches through its imports: file → the files it imports directly. */
export function importGraph(entries: readonly string[], read: (path: string) => string, exists: (path: string) => boolean): Map<string, string[]> {
  const graph = new Map<string, string[]>();
  for (const [file, node] of scanGraph(entries, (path) => scanImports(read(path)), exists)) graph.set(file, node.imports);
  return graph;
}

/**
 * One module of {@link scanGraph}: the repo files it imports; `blind`, why the scan cannot see all it loads (an
 * `import()` or a created `require` of a path that is not a string literal, or a file specifier that names no file). A bare specifier is a
 * package, which package-lock.json pins.
 */
export type GraphNode = { imports: string[]; blind: string[] };

/** Each repo file `entries` reach through their imports, from `scan` of each, with what the scan of it could not see. */
export function scanGraph(entries: readonly string[], scan: (path: string) => ImportScan, exists: (path: string) => boolean): Map<string, GraphNode> {
  const graph = new Map<string, GraphNode>();
  const queue = [...entries];
  for (let file = queue.pop(); file !== undefined; file = queue.pop()) {
    if (graph.has(file)) continue;
    const { specs, dynamic } = scan(file);
    const imports = new Set<string>();
    const blind = dynamic ? ["an import() or a createRequire() call of a path that is not a string literal"] : [];
    for (const spec of specs) {
      const path = resolveImport(file, spec, exists);
      if (path !== undefined) imports.add(path);
      else if (FILE_SPECIFIER.test(spec)) blind.push(`an import of ${spec}, which names no file`);
    }
    graph.set(file, { imports: [...imports], blind });
    for (const next of imports) if (!graph.has(next)) queue.push(next);
  }
  return graph;
}

/** The files of `graph` whose imports reach `target`, the target included. */
export function reaching(graph: ReadonlyMap<string, readonly string[]>, target: string): Set<string> {
  const importers = new Map<string, string[]>();
  for (const [file, imports] of graph) for (const next of imports) importers.set(next, [...(importers.get(next) ?? []), file]);
  const out = new Set([target]);
  const queue = [target];
  for (let file = queue.pop(); file !== undefined; file = queue.pop()) {
    for (const importer of importers.get(file) ?? []) {
      if (out.has(importer)) continue;
      out.add(importer);
      queue.push(importer);
    }
  }
  return out;
}

/** The shortest chain of imports from `from` to `target`, both included, or undefined when `from` does not reach it. */
export function importChain(graph: ReadonlyMap<string, readonly string[]>, from: string, target: string): string[] | undefined {
  const parent = new Map<string, string>([[from, from]]);
  const queue = [from];
  for (let index = 0; index < queue.length; index++) {
    const file = queue[index]!;
    if (file === target) {
      const chain = [file];
      while (chain[0] !== from) chain.unshift(parent.get(chain[0]!)!);
      return chain;
    }
    for (const next of graph.get(file) ?? []) {
      if (parent.has(next)) continue;
      parent.set(next, file);
      queue.push(next);
    }
  }
  return undefined;
}

/** Whether a repo path names a file under `root` on disk. */
export function fileUnder(root: string): (path: string) => boolean {
  return (path) => {
    try {
      return statSync(join(root, path), { throwIfNoEntry: false })?.isFile() === true;
    } catch (error) {
      if ((error as NodeJS.ErrnoException).code !== "ENOTDIR") throw error;
      return false; // fallback: optional data: a path under a file (`x.json/index.ts`) names nothing
    }
  };
}

/** The import graph of `files` (repo paths of test files under `root`), read from disk. */
export function readImportGraph(files: readonly string[], root: string): Map<string, string[]> {
  return importGraph(files, (path) => readFileSync(join(root, path), "utf8"), fileUnder(root));
}

/** Those of `files` whose imports reach the sentence parser, from a {@link scanGraph} that holds them. */
export function parserFilesOf(graph: ReadonlyMap<string, GraphNode>, files: readonly string[]): Set<string> {
  const reach = reaching(new Map([...graph].map(([file, node]) => [file, node.imports])), PARSER_MODULE);
  return new Set(files.filter((file) => reach.has(file)));
}

/** Those of `files` (repo paths under `root`) whose imports reach the sentence parser. */
export function readParserFiles(files: readonly string[], root: string): Set<string> {
  const reach = reaching(readImportGraph(files, root), PARSER_MODULE);
  return new Set(files.filter((file) => reach.has(file)));
}
