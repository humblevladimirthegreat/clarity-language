/**
 * What a scoped check's direct imports miss (`npm run verify -- --changed`, changed-scope.ts): a test that reaches a
 * changed source only through other modules. The tests beside the modules that import the source run too, and the rest
 * are named, so a pass never hides that they did not run. Pure over an import graph (`readImportGraph`, test-imports.ts).
 */
import { reaching } from "./test-imports.ts";

/** A source no module imports, and the module built from it, which they do: a change of the one is a change of the other. */
const BUILT_FROM: ReadonlyMap<string, string> = new Map([["src/forms/word.peggy", "src/generated/word-parser.js"]]);

const TEST = /\.test\.ts$/;
const CODE = /\.(?:ts|mjs|js)$/;

/** What a scope leaves to the full run, and what it adds: `near`, the tests beside the changed sources' importers; `left`, the other tests that reach a changed source and do not run. */
export type ChangedReach = { near: string[]; left: string[] };

/**
 * The tests of `graph` that reach a changed source of `paths` and are not among `selected`: `near`, the `X.test.ts`
 * beside each `X.ts` that imports a changed source, for a source with at most `cap` such importers, and `left`, the rest.
 */
export function changedReach(paths: readonly string[], selected: readonly string[], graph: ReadonlyMap<string, readonly string[]>, cap: number): ChangedReach {
  const sources = new Set(paths.map((path) => BUILT_FROM.get(path) ?? path).filter((path) => graph.has(path) && !TEST.test(path)));
  const importers = new Map([...sources].map((source) => [source, [] as string[]]));
  for (const [file, imports] of graph) if (!TEST.test(file)) for (const next of new Set(imports)) importers.get(next)?.push(file);
  const taken = new Set(selected);
  const near = new Set<string>();
  for (const files of importers.values()) {
    if (files.length > cap) continue;
    for (const file of files) {
      const beside = file.replace(CODE, ".test.ts");
      if (graph.has(beside) && !taken.has(beside)) near.add(beside);
    }
  }
  const left = new Set<string>();
  for (const source of sources) for (const file of reaching(graph, source)) if (TEST.test(file) && !taken.has(file) && !near.has(file)) left.add(file);
  return { near: [...near].sort(), left: [...left].sort() };
}
