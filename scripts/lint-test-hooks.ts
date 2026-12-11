// Fails on a test file that registers beforeEach / afterEach at its top level (docs/meta/code-layout.md#test-hooks).
// `npm test` runs a shard's files in one process, so such a hook runs around every test of every file in the shard.
import { globSync, readFileSync } from "node:fs";
import { join } from "node:path";

import { defineCli } from "../src/define-cli.mjs";
import { REPO_ROOT } from "../src/repo-paths.js";
import { TEST_PATTERNS } from "./lib/test-files.ts";
import { topLevelHooks } from "./lib/test-hooks.ts";

const ANCHOR = "docs/meta/code-layout.md#test-hooks";

defineCli({
  summary: `Fails on a test file that registers beforeEach or afterEach at its top level (${ANCHOR}).`,
  exits: { 0: "no test file has a top-level hook", 1: "a test file has one; each is listed on stderr" },
}).parse(process.argv.slice(2));

let count = 0;
for (const file of globSync(TEST_PATTERNS, { cwd: REPO_ROOT }).sort()) {
  for (const { line, hook } of topLevelHooks(readFileSync(join(REPO_ROOT, file), "utf8"))) {
    count += 1;
    console.error(`${file}:${line}  top-level ${hook}  (it runs around every test of every file in its shard; register it inside a describe: ${ANCHOR})`);
  }
}
if (count) {
  console.error(`\n${count} top-level test hook(s).`);
  process.exit(1);
}
console.log("OK: no test file registers beforeEach or afterEach at its top level.");
