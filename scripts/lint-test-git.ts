// Fails on a test file that starts git without a `// test-git: real: <why>` mark (docs/meta/testing.md#lean-tests):
// a test replays the answers `npm run record-git` recorded from real git, so git runs only when a recording is stale.
import { globSync, readFileSync } from "node:fs";
import { join } from "node:path";

import { defineCli } from "../src/define-cli.mjs";
import { REPO_ROOT } from "../src/repo-paths.js";
import { inheritedStarts, mayStartGit, testGitFindings } from "./lib/test-git.ts";
import { TEST_PATTERNS } from "./lib/test-files.ts";

const ANCHOR = "docs/meta/testing.md#lean-tests";

defineCli({
  summary:
    `Fails on a test file that starts git (imports a git runner or a repo builder, spawns git, or imports a git scene\n` +
    `or a test-only helper that does) without a // test-git: real: <why> mark, on a mark with no why, and on a mark\n` +
    `on a file that starts no git and spawns no process, such as a hook that may run git (${ANCHOR}).`,
  exits: { 0: "every test file that starts git is marked", 1: "one is not, or a mark is wrong; each place is listed on stderr" },
}).parse(process.argv.slice(2));

const scripts = new Map(globSync("{scripts,runner/src}/**/*.{ts,mjs}", { cwd: REPO_ROOT, exclude: (f) => f.includes("node_modules") }).map((f) => [f, readFileSync(join(REPO_ROOT, f), "utf8")]));
const inherited = inheritedStarts(scripts);
let count = 0;
for (const file of globSync(TEST_PATTERNS, { cwd: REPO_ROOT }).sort()) {
  const source = readFileSync(join(REPO_ROOT, file), "utf8");
  const taken = inherited.get(file) ?? [];
  if (!taken.length && !mayStartGit(source)) continue;
  for (const { line, message } of testGitFindings(file, source, taken)) {
    count += 1;
    console.error(`${file}:${line}  ${message}  (${ANCHOR})`);
  }
}
if (count) {
  console.error(`\n${count} place(s) where a test file starts git unmarked, or a mark is wrong.`);
  process.exit(1);
}
console.log("OK: every test file that starts git says why with // test-git: real.");
