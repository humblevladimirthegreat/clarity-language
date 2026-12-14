/**
 * Which test files import the sentence parser, read from the import lines alone, so that `npm test` can pack them apart
 * from the rest and a shard with none never loads or builds the parser (scripts/lib/test-shards.ts, `planShards`).
 *
 * The scan reads each file's static `import … from`, `export … from`, side-effect `import "…"` and string-literal
 * `import("…")` specifiers; `import type` and `export type` lines and a `typeof import("…")` type are left
 * out, since they are erased. Only relative
 * specifiers are followed: a package is never the parser. A `.js` specifier resolves to the `.ts` file beside it, as
 * tsx maps it. It loads no module, so it costs a read of each file the test files reach.
 */
import { readFileSync, statSync } from "node:fs";
import { join, posix } from "node:path";

/** The module that builds the sentence parser (`src/parse/sentence-parser.ts`): a test file whose imports reach it loads the parser. */
export const PARSER_MODULE = "src/parse/sentence-parser.ts";

const SPECIFIER = /(?:^|[\s;}])(?:import|export)\s+(type\s+)?(?:[\w*${}\s,]+?\s+from\s+)?["']([^"']+)["']|(?<!typeof\s+)\bimport\(\s*["']([^"']+)["']\s*\)/g;

/** The specifiers a module's text imports at run time, in order: type-only imports and exports left out. */
export function importSpecifiers(text: string): string[] {
  const out: string[] = [];
  for (const match of text.matchAll(SPECIFIER)) {
    if (match[1]) continue;
    const spec = match[2] ?? match[3];
    if (spec !== undefined) out.push(spec);
  }
  return out;
}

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
      : [`${base}.ts`, `${base}/index.ts`, `${base}.js`, `${base}/index.js`];
  return candidates.find(exists);
}

/** The repo files each of `entries` reaches through its imports: file → the files it imports directly. */
export function importGraph(entries: readonly string[], read: (path: string) => string, exists: (path: string) => boolean): Map<string, string[]> {
  const graph = new Map<string, string[]>();
  const queue = [...entries];
  for (let file = queue.pop(); file !== undefined; file = queue.pop()) {
    if (graph.has(file)) continue;
    const imports = [...new Set(importSpecifiers(read(file)).map((spec) => resolveImport(file, spec, exists)).filter((path) => path !== undefined))];
    graph.set(file, imports);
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

/** The import graph of `files` (repo paths of test files under `root`), read from disk. */
export function readImportGraph(files: readonly string[], root: string): Map<string, string[]> {
  return importGraph(
    files,
    (path) => readFileSync(join(root, path), "utf8"),
    (path) => statSync(join(root, path), { throwIfNoEntry: false })?.isFile() === true,
  );
}

/** Those of `files` (repo paths under `root`) whose imports reach the sentence parser. */
export function readParserFiles(files: readonly string[], root: string): Set<string> {
  const reach = reaching(readImportGraph(files, root), PARSER_MODULE);
  return new Set(files.filter((file) => reach.has(file)));
}
