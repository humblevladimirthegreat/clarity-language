// Fails on a load-time read across an import cycle in the program of tsconfig.json (src/ and scripts/): a top-level
// initializer, static field or top-level call, or a function such code calls, that reads a binding another member of
// its value-import cycle declares. Which member loads first is the shard packer's choice in a full `npm test`, so such
// a read passes in one shard and throws when its test file runs alone. Cycles whose members only call each other's
// functions later are allowed (docs/meta/code-layout.md#splitting-a-file). The analysis: scripts/lib/load-order.ts.
import { relative, resolve, sep } from "node:path";
import { pathToFileURL } from "node:url";

import ts from "typescript";

import { defineCli } from "../src/define-cli.mjs";
import { readProject } from "./lib/deps.ts";
import { loadOrder, type LoadRead } from "./lib/load-order.ts";
import { lintProgram } from "./lint-fallbacks.ts";

const ANCHOR = "docs/meta/code-layout.md#splitting-a-file";

const cli = defineCli({
  summary:
    "Fails on a load-time read across an import cycle under src/ and scripts/: code that runs while a module loads and reads\n" +
    "a binding another member of its value-import cycle declares. Prints one `file:line: message` per read and a count.",
  args: [{ name: "root", optional: true, path: true, help: "the repo to read (default the working directory)" }],
  exits: { 0: "no load-time read across a cycle", 1: "a read; each is listed on stdout" },
});

/** Every load-time read across a cycle among the program's own files under `root`, paths relative to `root`. */
export function loadOrderReads(root: string, program?: ts.Program): { cycles: string[][]; reads: LoadRead[] } {
  root = resolve(root);
  program ??= lintProgram(readProject(resolve(root, "tsconfig.json")));
  const files = program.getSourceFiles().filter((sf) => !sf.isDeclarationFile && resolve(sf.fileName).startsWith(root + sep) && !sf.fileName.includes("/node_modules/"));
  const rel = (f: string): string => relative(root, f);
  const { cycles, reads } = loadOrder(files, program.getTypeChecker());
  return {
    cycles: cycles.map((c) => c.map(rel)),
    reads: reads.map((r) => ({ ...r, file: rel(r.file), readFile: rel(r.readFile), target: rel(r.target), cycle: r.cycle.map(rel) })),
  };
}

/** One read's line: where its load-time code starts, what it reads, through what, and the cycle. */
export function readLine(r: LoadRead): string {
  const through = r.chain.length ? ` through ${r.chain.join(" → ")} (${r.readFile}:${r.readLine})` : "";
  return `${r.file}:${r.rootLine}: ${r.root} reads \`${r.name}\` of ${r.target} while ${r.file} loads${through}; both are in the import cycle ${r.cycle.join(", ")}`;
}

/** The lint's output for its reads, and its exit code. */
export function loadOrderOutput({ cycles, reads }: { cycles: string[][]; reads: readonly LoadRead[] }): { lines: string[]; code: number } {
  const files = cycles.reduce((n, c) => n + c.length, 0);
  if (!reads.length) return { lines: [`OK: no load-time read across an import cycle (${cycles.length} cycles, ${files} files).`], code: 0 };
  const n = reads.length;
  return {
    lines: [
      ...reads.map(readLine),
      `${n} load-time read${n === 1 ? "" : "s"} across an import cycle: move each read's declaration with what it reads, by \`npm run move-decl\` (${ANCHOR})`,
    ],
    code: 1,
  };
}

function main(): void {
  const { args } = cli.parse(process.argv.slice(2));
  const { lines, code } = loadOrderOutput(loadOrderReads(args.root ?? process.cwd()));
  for (const line of lines) console.log(line);
  process.exitCode = code;
}

if (import.meta.url === pathToFileURL(process.argv[1] ?? "").href) main();
