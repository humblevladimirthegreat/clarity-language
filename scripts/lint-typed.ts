/**
 * The build's five type-checker lints in one process, over one TypeScript program of tsconfig.json: `lint fallbacks`
 * (scripts/lint-fallbacks.ts), `lint unused results` (scripts/lint-unused-results.ts), `lint load order`
 * (scripts/lint-load-order.ts), `lint inventory sides` (scripts/lint-inventory-sides.ts) and `lint command readers`
 * (scripts/lint-command-readers.ts), which reads the other programs `lint fallbacks` needs too. A type checker's program is
 * the cost of each, so one shared program saves a build of it on every run. Each lint keeps its findings, its output and
 * its exit status, and its own `npm run lint:*` script; this prints each one's output followed by a `::part <label>
 * <code>` line, so the build reports each under its own label (scripts/lib/build-jobs.ts, `splitParts`).
 */
import { resolve } from "node:path";
import { pathToFileURL } from "node:url";

import { defineCli } from "../src/define-cli.mjs";
import { partLine } from "./lib/build-jobs.ts";
import { readProject } from "./lib/deps.ts";
import { commandPlaces } from "./lib/command-readers.ts";
import { commandReaders, commandReadersOutput } from "./lint-command-readers.ts";
import { fallbacks, fallbacksOutput, JS_DIRS, JS_PROGRAM, jsProgram, lintProgram, PROJECTS } from "./lint-fallbacks.ts";
import { inventorySides, inventorySidesOutput } from "./lint-inventory-sides.ts";
import { loadOrderOutput, loadOrderReads } from "./lint-load-order.ts";
import { unusedResults, unusedResultsOutput } from "./lint-unused-results.ts";

const cli = defineCli({
  summary:
    "Runs lint:fallbacks, lint:unused-results, lint:load-order, lint:inventory-sides and lint:command-readers over one\n" +
    "TypeScript program, for the build. Prints each lint's output, then `::part <label> <code>`; the build reports each lint under its own label.",
  args: [{ name: "root", optional: true, path: true, help: "the repo to read (default the working directory)" }],
  exits: { 0: "no lint found anything", 1: "a lint found something; its output says what" },
});

/** The labels the build reports the five lints under. */
export const FALLBACKS_LABEL = "lint fallbacks";
export const UNUSED_RESULTS_LABEL = "lint unused results";
export const LOAD_ORDER_LABEL = "lint load order";
export const INVENTORY_SIDES_LABEL = "lint inventory sides";
export const COMMAND_READERS_LABEL = "lint command readers";

/**
 * The lints' output over one program of `root`/tsconfig.json (the first of `projects`), each closed by its part line,
 * and the worse exit code. `projects` and `jsDirs` are `lint fallbacks`' own.
 */
export function typedLints(root: string, projects: readonly string[] = PROJECTS, jsDirs: readonly string[] = JS_DIRS): { lines: string[]; code: number } {
  root = resolve(root);
  const main = projects[0]!;
  const built = new Map(projects.map((path) => [path, lintProgram(readProject(resolve(root, path)))]));
  built.set(JS_PROGRAM, jsProgram(root, jsDirs, main));
  const program = built.get(main)!;
  const parts = [
    { label: FALLBACKS_LABEL, ...fallbacksOutput(fallbacks(root, [...projects], [...jsDirs], built)) },
    { label: UNUSED_RESULTS_LABEL, ...unusedResultsOutput(unusedResults(root, program)) },
    { label: LOAD_ORDER_LABEL, ...loadOrderOutput(loadOrderReads(root, program)) },
    { label: INVENTORY_SIDES_LABEL, ...inventorySidesOutput(inventorySides(root, program)) },
    { label: COMMAND_READERS_LABEL, ...commandReadersOutput(commandReaders(commandPlaces(root, [...built.values()]))) },
  ];
  return { lines: parts.flatMap((part) => [...part.lines, partLine(part.label, part.code)]), code: Math.max(...parts.map((part) => part.code)) };
}

function main(): void {
  const { args } = cli.parse(process.argv.slice(2));
  const { lines, code } = typedLints(args.root ?? process.cwd());
  for (const line of lines) console.log(line);
  process.exitCode = code;
}

if (import.meta.url === pathToFileURL(process.argv[1] ?? "").href) main();
