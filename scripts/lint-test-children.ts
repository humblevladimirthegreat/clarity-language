// Fails on a file that imports a test file, builds a child's source that does, or (a test file) takes its own path
// (docs/meta/testing.md#lean-tests). Plain `node` runs the tests of every test file it imports, so a process a test
// starts that loads a test file starts that file's processes again, without end: three machine crashes on 2026-12-12.
import { globSync, readFileSync } from "node:fs";
import { join } from "node:path";

import { defineCli } from "../src/define-cli.mjs";
import { REPO_ROOT } from "../src/repo-paths.js";
import { mayHoldFinding, testChildFindings } from "./lib/test-children.ts";
import { TEST_PATTERNS } from "./lib/test-files.ts";

const ANCHOR = "docs/meta/testing.md#lean-tests";

/** Every source file a process could load, the test files among them. */
const SOURCE_PATTERNS = ["scripts/**/*.ts", "scripts/**/*.mjs", ".runner/node_modules/story-runner/src/**/*.ts", ".runner/node_modules/story-runner/src/**/*.mjs", "src/**/*.ts", "src/**/*.mjs", "docs/grammar/.vitepress/{lib,components,theme}/**/*.ts"];

const FIX = {
  import: "move what it shares to a file that is not a test file",
  source: "a process a test starts imports the module under test, never a test file",
  "own path": "use import.meta.dirname, or new URL(\"./file\", import.meta.url) for a file beside it",
};

defineCli({
  summary:
    `Fails on a source file that imports a test file or builds module source that does, and on a test file that takes\n` +
    `its own path: a process that loads a test file runs its tests, and each of those starts the process again (${ANCHOR}).`,
  exits: { 0: "no file does", 1: "a file does; each place is listed on stderr" },
}).parse(process.argv.slice(2));

const tests = new Set(globSync(TEST_PATTERNS, { cwd: REPO_ROOT }));
const files = new Set([...tests, ...globSync(SOURCE_PATTERNS, { cwd: REPO_ROOT, exclude: (name) => name === "node_modules" })]);
let count = 0;
for (const file of [...files].sort()) {
  const source = readFileSync(join(REPO_ROOT, file), "utf8");
  if (!mayHoldFinding(source, tests.has(file))) continue;
  for (const { line, kind, message } of testChildFindings(file, source, tests.has(file))) {
    count += 1;
    console.error(`${file}:${line}  ${message}  (a process that loads a test file runs its tests again; ${FIX[kind]}: ${ANCHOR})`);
  }
}
if (count) {
  console.error(`\n${count} place(s) where a process could load a test file.`);
  process.exit(1);
}
console.log("OK: no file imports a test file, and no test file takes its own path.");
