// Fails on code of this repo that imports a file of the queue runner's package past what `exports` in its `package.json`
// names (docs/meta/code-layout.md#runner-edge): any other file may move or go with the next version of the runner.
import { globSync, readFileSync } from "node:fs";
import { join, posix } from "node:path";
import { pathToFileURL } from "node:url";
import ts from "typescript";

import { defineCli } from "../src/define-cli.mjs";
import { REPO_ROOT } from "../src/repo-paths.js";

const ANCHOR = "docs/meta/code-layout.md#runner-edge";

const cli = defineCli({
  summary:
    "Fails on an import of a file of the queue runner's package that the `exports` of its package.json do not name.\n" +
    `Prints each finding as \`file:line: runner-edge: message\` (${ANCHOR}).`,
  exits: { 0: "no finding", 1: "a finding; each is listed on stdout" },
});

/** The package, where the runner is installed. */
const PACKAGE = ".runner/node_modules/story-runner/";
/** The code of the repo. */
const CODE = ["*.{js,mjs,ts}", "{scripts,src}/**/*.{js,mjs,mts,ts}", "docs/grammar/.vitepress/**/*.{js,mjs,mts,ts,vue}"];

/** One import past the exports. */
export type EdgeFinding = { file: string; line: number; message: string };

/** Each relative module that a file names in its code, with its line. */
export function namedModules(source: string): { spec: string; line: number }[] {
  return ts.preProcessFile(source, true, true).importedFiles
    .filter(({ fileName }) => fileName.startsWith("."))
    .map(({ fileName, pos }) => ({ spec: fileName, line: source.slice(0, pos).split("\n").length }));
}

/** The findings of `sources`, the code files by their paths; `exported` are the package's modules, from its own folder. */
export function edgeFindings(sources: ReadonlyMap<string, string>, exported: ReadonlySet<string>): EdgeFinding[] {
  const out: EdgeFinding[] = [];
  for (const [file, source] of sources) {
    if (!source.includes(PACKAGE)) continue;
    for (const { spec, line } of namedModules(source)) {
      const path = posix.join(posix.dirname(file), spec);
      if (!path.startsWith(PACKAGE) || exported.has(path.slice(PACKAGE.length))) continue;
      out.push({ file, line, message: `\`${path}\` is not among the \`exports\` of ${PACKAGE}package.json: import a module that is, or run the runner's command` });
    }
  }
  return out.sort((a, b) => a.file.localeCompare(b.file) || a.line - b.line);
}

function main(): void {
  cli.parse(process.argv.slice(2));
  const { exports } = JSON.parse(readFileSync(join(REPO_ROOT, PACKAGE, "package.json"), "utf8")) as { exports: Record<string, string> };
  const skipped = ["node_modules", ".vitepress/cache", ".vitepress/dist"];
  const files = globSync(CODE, { cwd: REPO_ROOT, exclude: (path) => skipped.some((folder) => path.endsWith(folder)) });
  const findings = edgeFindings(new Map(files.map((file) => [file, readFileSync(join(REPO_ROOT, file), "utf8")])), new Set(Object.values(exports).map((path) => posix.normalize(path))));
  for (const { file, line, message } of findings) console.log(`${file}:${line}: runner-edge: ${message}`);
  if (findings.length) {
    console.log(`runner edge: ${findings.length} finding(s) (${ANCHOR})`);
    process.exitCode = 1;
    return;
  }
  console.log("OK: no code imports the runner's package past its exports.");
}

if (import.meta.url === pathToFileURL(process.argv[1] ?? "").href) main();
