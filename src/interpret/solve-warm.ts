/**
 * The solver's warm-up for test files (docs/meta/testing.md#test-cost): a process's first solve starts the Clingo
 * solver and builds the sentence parser, about two seconds that the first solver test of a shard would be charged with.
 * Each test file that solves registers `before(warmSolver)` at its top level, so a shard pays it once, as setup.
 */
import { loadDefaultTables } from "../parse/default-tables.js";
import { readText } from "./read.js";
import { call } from "./solve-clingo.js";

let warm: Promise<void> | undefined;

/** Starts the solver and builds the sentence parser, once per process. */
export function warmSolver(): Promise<void> {
  warm ??= (async () => {
    readText("zazozon vowurol.", loadDefaultTables());
    await call("a.", 1, []);
  })();
  return warm;
}
