#!/usr/bin/env -S npx tsx
/**
 * `npm run failed-tests -- LOG`: this repo's `checks.failures` (.runner/node_modules/story-runner/docs/project-settings.md#checks), which the
 * runner's gate asks what failed after a failed check.
 */
import { existsSync, readFileSync } from "node:fs";
import { pathToFileURL } from "node:url";

import { defineCli } from "../src/define-cli.mjs";
import { tmpRel } from "../src/tmp-paths.ts";
import { parseTestFailures } from "./lib/build-output.ts";

export const cli = defineCli({
  summary:
    "Print each failed test in the output of a check that ran npm test, one a line: the test's file, a tab and its name.\n" +
    "The runner's gate asks it which failures to run again (.runner/project.json, checks.failures). It prints nothing\n" +
    "for an output that lists no failed test, such as one of a run that crashed.",
  args: [{ name: "LOG", help: "the file that holds the check's output" }],
  exits: { 0: "printed, also when there was none", 2: "a bad argument, or no file at LOG" },
});

/** Where npm test keeps its shards' whole output, from the root of the checkout it ran in, and how its own output says that it did. */
const TEST_LOG = tmpRel("logs", "test-last.log");
const NAMES_TEST_LOG = `(full output: ${TEST_LOG})`;

/**
 * The lines for a check in checkout `root` that printed `output`. npm test prints a short form and names its full log,
 * which `readTestLog` reads: only then is that log this run's, and not one that an earlier run left.
 */
export function failedTestLines(output: string, root: string, readTestLog: () => string): string[] {
  const log = output.includes(NAMES_TEST_LOG) ? readTestLog() : output;
  return parseTestFailures(log, root).map((failure) => `${failure.testFile}\t${failure.name}`);
}

if (import.meta.url === pathToFileURL(process.argv[1] ?? "").href) {
  const { args } = cli.parse(process.argv.slice(2));
  if (!existsSync(args.LOG)) cli.refuse(`there is no file at ${args.LOG}`);
  for (const line of failedTestLines(readFileSync(args.LOG, "utf8"), process.cwd(), () => readFileSync(TEST_LOG, "utf8"))) console.log(line);
}
