// Fails on code that crosses the edge of the queue runner's folder, `runner/`, which is to be copied to a repository of
// its own (docs/meta/code-layout.md#runner-edge):
// - a file of `runner/` that imports a file outside it, or a package that `.runner/node_modules/story-runner/package.json` does not name;
// - a file outside that imports a file of `runner/` past what `exports` in `.runner/node_modules/story-runner/package.json` names;
// - a name in an exported module with no sentence above it on what it promises;
// - a file of `runner/` that names this project, its grammar or its engines, or a path outside it (`runner-names.ts`).
import { existsSync, globSync, readFileSync } from "node:fs";
import { builtinModules } from "node:module";
import { join, posix } from "node:path";
import { pathToFileURL } from "node:url";
import ts from "typescript";

import { defineCli } from "../src/define-cli.mjs";
import { REPO_ROOT } from "../src/repo-paths.js";
import { checkoutFiles } from "./lib/git-files.ts";
import { gitRaw } from "./lib/git-run.ts";
import { runnerNames } from "./lib/runner-names.ts";

const ANCHOR = "docs/meta/code-layout.md#runner-edge";

const cli = defineCli({
  summary:
    "Fails on an import that crosses the edge of the runner's folder: one out of `runner/`, one of a package that\n" +
    ".runner/node_modules/story-runner/package.json does not name, one into it past its `exports`; on an exported name with no sentence on\n" +
    "what it promises; and on a file of `runner/` that names this project or a path of its own.\n" +
    `Prints each finding as \`file:line: runner-edge: message\` (${ANCHOR}).`,
  exits: { 0: "no finding", 1: "a finding; each is listed on stdout" },
});

const RUNNER = "runner/";
const PACKAGE = ".runner/node_modules/story-runner/package.json";
/** The code of the repo. */
const CODE = ["*.{js,mjs,ts}", "{runner,scripts,src}/**/*.{js,mjs,mts,ts}", "docs/grammar/.vitepress/**/*.{js,mjs,mts,ts,vue}"];

/**
 * The files outside that import past the exports, each a program at the path it had before the runner had a folder of its
 * own: a runner process, session or worktree from before the move still starts it there. They go once none is left.
 */
export const FORWARDS: readonly string[] = [
  "scripts/backlog.ts", "scripts/conduct.ts", "scripts/hooks/launch.mjs", "scripts/run-queue.ts", "scripts/run-story.ts",
  "scripts/runner-ui.ts", "scripts/usage-window.ts",
];

/** One finding: an import that crosses the edge, or an export with no promise. */
export type EdgeFinding = { file: string; line: number; message: string };

/** What a `package.json` says that the check reads. */
export type RunnerPackage = { exports?: Record<string, string>; dependencies?: Record<string, string>; devDependencies?: Record<string, string> };

/** Each module and `new URL(…, import.meta.url)` a file names in its code, with its line; one that a piece of generated code leaves to fill in is none. */
export function namedModules(source: string): { spec: string; line: number }[] {
  const lineAt = (pos: number): number => source.slice(0, pos).split("\n").length;
  const imports = ts.preProcessFile(source, true, true).importedFiles.map(({ fileName, pos }) => ({ spec: fileName, line: lineAt(pos) }));
  const urls = [...source.matchAll(/^(?!\s*(?:\/\/|\*)).*?\bnew URL\((["'])(\.[^"']*)\1, import\.meta\.url\)/gm)].map((m) => ({ spec: m[2]!, line: lineAt(m.index) }));
  // A path that counts folders up from the file: `join(import.meta.dirname, "..", "..")`.
  const ups = [...source.matchAll(/\bimport\.meta\.(?:dirname|url)\)*((?:, "\.\.(?:\/\.\.)*")+)/g)].map((m) => ({ spec: [...m[1]!.matchAll(/"([^"]+)"/g)].map((up) => up[1]!).join("/"), line: lineAt(m.index) }));
  return [...imports, ...urls, ...ups].filter(({ spec }) => !spec.includes("${"));
}

/** The repo path that relative `spec` in `file` names, a `.js` read as the `.ts` file it stands for by `exists`. */
function target(file: string, spec: string, exists: (path: string) => boolean): string {
  const path = posix.join(posix.dirname(file), spec);
  const typed = path.replace(/\.js$/, ".ts");
  return !exists(path) && exists(typed) ? typed : path;
}

/** The package a bare specifier names: `@scope/name` of `@scope/name/part`. */
const packageOf = (spec: string): string => spec.split("/").slice(0, spec.startsWith("@") ? 2 : 1).join("/");

/** Each name an exported module gives with no `/** … *\/` sentence of its own above it. */
function unpromised(file: string, source: string): EdgeFinding[] {
  const sf = ts.createSourceFile(file, source, ts.ScriptTarget.Latest, true);
  return sf.statements.flatMap((node): EdgeFinding[] => {
    const line = sf.getLineAndCharacterOfPosition(node.getStart(sf)).line + 1;
    if (!ts.isExportDeclaration(node) || !node.exportClause || !ts.isNamedExports(node.exportClause)) return [{ file, line, message: "an exported module holds `export { name } from …` lines alone" }];
    const names = node.exportClause.elements.map((element) => element.name.text);
    if (names.length !== 1) return [{ file, line, message: `\`${names.join("`, `")}\`: one name a line, each with its sentence` }];
    // The comment right above, not the file's own: that one has a blank line after it.
    return /\*\/\n$/.test(source.slice(0, node.getStart(sf))) ? [] : [{ file, line, message: `\`${names[0]}\` has no sentence above it on what it promises` }];
  });
}

/** The findings of `sources`, every code file of the repo by its path; `pkg` is the runner's `package.json`. Throws when an export names no file. */
export function edgeFindings(sources: ReadonlyMap<string, string>, pkg: RunnerPackage): EdgeFinding[] {
  const exists = (path: string): boolean => sources.has(path);
  const exported = new Set(Object.values(pkg.exports ?? {}).map((path) => posix.join(RUNNER, path)));
  for (const path of exported) if (!exists(path)) throw new Error(`lint runner edge: ${PACKAGE} exports ${path}, which is not there`);
  const packages = new Set([...Object.keys(pkg.dependencies ?? {}), ...Object.keys(pkg.devDependencies ?? {})]);
  const out: EdgeFinding[] = [...exported].flatMap((path) => unpromised(path, sources.get(path)!));
  for (const [file, source] of sources) {
    const inside = file.startsWith(RUNNER);
    if (!inside && !source.includes(RUNNER)) continue;
    for (const { spec, line } of namedModules(source)) {
      const add = (message: string): void => void out.push({ file, line, message });
      if (!spec.startsWith(".")) {
        if (inside && !spec.startsWith("node:") && !builtinModules.includes(spec) && !packages.has(packageOf(spec))) add(`\`${packageOf(spec)}\` is a package that ${PACKAGE} does not name`);
        continue;
      }
      const path = target(file, spec, exists);
      if (inside && path !== posix.dirname(RUNNER + "x") && !path.startsWith(RUNNER)) add(path === "./" || path === "." ? "counts its way up to the project's root: ask `checkoutRoot()`" : `\`${path}\` is outside the runner's folder`);
      if (!inside && path.startsWith(RUNNER) && !exported.has(path) && !FORWARDS.includes(file)) add(`\`${path}\` is not among the \`exports\` of ${PACKAGE}: import a module that is, or run the runner's command`);
    }
  }
  return out.sort((a, b) => a.file.localeCompare(b.file) || a.line - b.line);
}

function main(): void {
  cli.parse(process.argv.slice(2));
  const skipped = ["node_modules", ".vitepress/cache", ".vitepress/dist"];
  const files = globSync(CODE, { cwd: REPO_ROOT, exclude: (path) => skipped.some((folder) => path.endsWith(folder)) });
  const tracked = checkoutFiles(REPO_ROOT, gitRaw).filter((file) => existsSync(join(REPO_ROOT, file)));
  const texts = new Map(tracked.filter((file) => file.startsWith(RUNNER) && file !== "runner/package-lock.json").map((file) => [file, readFileSync(join(REPO_ROOT, file), "utf8")]));
  const edge = edgeFindings(new Map(files.map((file) => [file, readFileSync(join(REPO_ROOT, file), "utf8")])), JSON.parse(readFileSync(join(REPO_ROOT, PACKAGE), "utf8")) as RunnerPackage);
  const findings = [...edge, ...runnerNames(texts, tracked)];
  for (const { file, line, message } of findings) console.log(`${file}:${line}: runner-edge: ${message}`);
  if (findings.length) {
    console.log(`runner edge: ${findings.length} finding(s) (${ANCHOR})`);
    process.exitCode = 1;
    return;
  }
  console.log("OK: the runner's folder imports and names nothing outside it, and nothing outside imports past its exports.");
}

if (import.meta.url === pathToFileURL(process.argv[1] ?? "").href) main();
