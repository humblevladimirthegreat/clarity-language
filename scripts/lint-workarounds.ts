// Fails on a wrong `// works around: <file>#<name>: <what it does>` marker, on one whose function no backlog file names,
// and on a second marker for the same function (docs/meta/code-layout.md#workarounds; scripts/lib/workarounds.ts).
import { globSync, readFileSync } from "node:fs";
import { join } from "node:path";

import { defineCli } from "../src/define-cli.mjs";
import { REPO_ROOT } from "../src/repo-paths.js";
import { BACKLOG_ROOT } from "../.runner/node_modules/story-runner/src/exports/backlog-paths.ts";
import { workaroundFindings } from "./lib/workarounds.ts";

const ANCHOR = "docs/meta/code-layout.md#workarounds";

defineCli({
  summary:
    "Fails on a `// works around: <file>#<name>: <what it does>` marker of another shape, one whose file declares no such\n" +
    "name, one whose function no file under docs/backlog/ names, and on two markers for one function, which is then\n" +
    `what to change; prints each finding as \`file:line: rule: message\` (${ANCHOR}).`,
  exits: { 0: "no finding", 1: "a finding; each is listed on stdout" },
}).parse(process.argv.slice(2));

/** The folders that hold our code, and the folders in them that hold none. */
const CODE = ["src", "scripts", "runner/src", "docs/grammar/.vitepress"].map((dir) => `${dir}/**/*.{ts,mts,cts,js,mjs,cjs}`);
const NOT_OURS = /(^|\/)(node_modules|dist|cache|\.temp|generated)(\/|$)/;

const read = (file: string): string => readFileSync(join(REPO_ROOT, file), "utf8");
const sources = new Map(globSync(CODE, { cwd: REPO_ROOT, exclude: (path) => NOT_OURS.test(path) }).map((file) => [file, read(file)]));
const backlog = globSync(`${BACKLOG_ROOT}**/*.md`, { cwd: REPO_ROOT }).map(read);

const findings = workaroundFindings(sources, backlog);
for (const { file, line, rule, message } of findings) console.log(`${file}:${line}: ${rule}: ${message}`);
if (findings.length) {
  console.log(`workarounds: ${findings.length} finding(s) (${ANCHOR})`);
  process.exit(1);
}
console.log(`OK: every marked workaround names a function of ours, logged, and none is worked around twice (${sources.size} files).`);
