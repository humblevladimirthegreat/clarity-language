import assert from "node:assert/strict";
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { after, describe, it } from "node:test";

import { commandNames, type Word } from "./command-names.ts";
import { type CommandPlace, commandPlaces } from "./command-readers.ts";
import { ab } from "../../src/ageben-marks.js";

const root = mkdtempSync(join(tmpdir(), "command-readers-"));
after(() => rmSync(root, { recursive: true, force: true }));

const GIT_RUN = `import { spawnSync } from "node:child_process";
export type GitResult = { ok: true; out: string } | { ok: false; out: string; reason: string };
export type GitRun = (cwd: string, ...args: string[]) => GitResult;
export function gitRaw(cwd: string, ...args: string[]): GitResult {
  const r = spawnSync("git", args, { cwd, encoding: "utf8" });
  return r.status === 0 ? { ok: true, out: r.stdout } : { ok: false, out: r.stderr, reason: "other" };
}
const trimmed = (run: GitRun): GitRun => (cwd, ...args) => run(cwd, ...args);
export const git: GitRun = trimmed(gitRaw);
export const cleanGit = { git: trimmed(gitRaw) };
`;
const USES_GIT = 'import { cleanGit, git, gitRaw, type GitResult, type GitRun } from "./git-run.ts";\n';

/** Each file's code; a comment at a line's end says what the finder makes of the command there: `apart` or `whole`, then its name. */
const FILES: Record<string, string> = {
  "scripts/lib/git-run.ts": GIT_RUN,
  "scripts/lib/runners.ts": `import { execFileSync, execSync, spawn, spawnSync } from "node:child_process";
${USES_GIT}
type Deps = { git(cwd: string, ...args: string[]): GitResult; capture(cwd: string, command: string, args: string[]): Promise<{ stdout: string }> };
export async function direct(cwd: string, deps: Deps, run: GitRun = git): Promise<unknown[]> {
  const wrapped = deps.git(cwd, "branch", "--list"); // apart: git branch
  return [
    gitRaw(cwd, "ls-files", "-z").out.split("\\0"), // apart: git ls-files
    cleanGit.git(cwd, "-C", "sub", "log", "-1", "--format=%H%x00%s").out.split("\\0"), // apart: git log --format=%H%x00%s
    run(cwd, "worktree", "list", "--porcelain").out.match(/^worktree/gm), // apart: git worktree list --porcelain
    wrapped.out.split("\\n"),
    (await deps.capture(cwd, "gh", ["pr", "list"])).stdout.split("\\n"), // apart: gh
    execSync("git diff --numstat | sort").toString().split("\\n"), // apart: git diff --numstat; apart: sort
    execFileSync("npx", ["--no-install", "tsx", "scripts/a.ts"], { encoding: "utf8" }).split("\\n"), // apart: tsx scripts/a.ts
    spawnSync("claude", ["--version"], { encoding: "utf8" }).stdout, // whole: claude --version
  ];
}
export function streamed(done: (lines: string[]) => void): void {
  let out = "";
  const child = spawn("git", ["ls-remote", "origin"]); // apart: git ls-remote
  child.stdout.on("data", (chunk: string) => (out += chunk));
  child.on("close", () => done(out.split("\\n")));
}
`,
  "scripts/lib/wrappers.ts": `${USES_GIT}
const own = (...args: string[]): string => {
  const r = git(".", ...args);
  if (!r.ok) throw new Error(r.out.split("\\n")[0]);
  return r.out;
};
function lines(cwd: string, args: readonly string[], run: GitRun): string[] {
  return run(cwd, ...args).out.trim().split("\\n");
}
const statusArgs = (...more: string[]): string[] => ["status", "--porcelain=v1", ...more];
/** It reads the text itself, whatever flags it takes: the reader, and its callers run nothing. */
export function reader(cwd: string, ...more: string[]): string[] {
  const args = statusArgs(...more);
  return gitRaw(cwd, ...args).out.split("\\n"); // apart: git status --porcelain …
}
export const all = [
  own("rev-parse", "HEAD"), // whole: git rev-parse
  own("tag", "--list").split("\\n"), // apart: git tag
  lines(".", ["diff", "--name-only"], git), // apart: git diff --name-only
  reader(".", "-z"),
];
`,
  "scripts/lib/uses.ts": ab(`${USES_GIT}
const firstWord = (text: string): string => text.split(" ")[0]!;
const shout = (text: string): string => text.toUpperCase();
const listed = (cwd: string): string => git(cwd, "stash", "list").out; // apart: git stash list
export function uses(cwd: string, steps: string[][]): unknown {
  const status = git(cwd, "status", "--short"); // whole: git status --short
  if (!status.ok) throw new Error(\`git status: \${status.out.split("\\n")[0]}\`);
  if (status.out !== "") console.log(\`changed:\\n\${status.out}\`);
  const { out: head } = git(cwd, "rev-parse", "--short", "HEAD"); // whole: git rev-parse --short
  const { out: refs } = git(cwd, "for-each-ref"); // apart: git for-each-ref
  const [name] = refs.split(" ");
  shout(git(cwd, "describe").out); // whole: git describe
  firstWord(git(cwd, "blame", "a").out); // apart: git blame
  JSON.parse(git(cwd, "config", "--list").out); // apart: git config
  /x/.test(git(cwd, "var", "a").out); // apart: git var
  listed(cwd).split("\\n");
  for (const args of [["fetch"], ["pull"]]) if (!git(cwd, ...args).ok) return null; // whole: git fetch; whole: git pull
  for (const step of steps) if (!git(cwd, ...step).ok) return null; // whole: null
  return [head.slice(0, 7), name];
}
`, "var"),
  "scripts/tool.mjs": `import { execFileSync } from "node:child_process";
export const users = execFileSync("ss", ["-xn"], { encoding: "utf8" }).split("\\n"); // apart: ss
`,
  "scripts/lib/only-tests.ts": `${USES_GIT}export const built = git(".", "init").out;\n`,
  "scripts/lib/uses.test.ts": `${USES_GIT}import { built } from "./only-tests.ts";\ngit(built, "log").out.split("\\n");\n`,
};
const TSCONFIG = { compilerOptions: { target: "ES2022", module: "NodeNext", moduleResolution: "NodeNext", lib: ["ES2022"], types: [], strict: true, allowImportingTsExtensions: true, noEmit: true } };

for (const [path, text] of Object.entries({ "tsconfig.json": JSON.stringify(TSCONFIG), ...FILES })) {
  mkdirSync(dirname(join(root, path)), { recursive: true });
  writeFileSync(join(root, path), text);
}

/** What a file's comments say of it, one `line: verdict` each. */
const expected = (file: string): string[] =>
  FILES[file]!.split("\n").flatMap((line, i) => (/ \/\/ ((?:apart|whole): .*)$/.exec(line)?.[1] ?? "").split("; ").filter(Boolean).map((verdict) => `${i + 1}: ${verdict}`));
const found = (places: readonly CommandPlace[], file: string): string[] => places.filter((p) => p.file === file).map((p) => `${p.line}: ${p.apart ? "apart" : "whole"}: ${p.command}`);

describe("command readers", () => {
  const places = commandPlaces(root);

  it("names a command run through each kind of runner: ours, one handed in, child_process, a shell text and plain JavaScript", () => {
    assert.deepEqual(found(places, "scripts/lib/runners.ts"), expected("scripts/lib/runners.ts"));
    assert.deepEqual(found(places, "scripts/tool.mjs"), expected("scripts/tool.mjs"));
  });

  it("names a command run through a file's own wrapper at the wrapper's calls, and one with a reader of its own at the reader", () => {
    assert.deepEqual(found(places, "scripts/lib/wrappers.ts"), expected("scripts/lib/wrappers.ts"));
  });

  it("tells taking the output apart from printing it, comparing it with nothing and using it whole, and lists a command it cannot name", () => {
    assert.deepEqual(found(places, "scripts/lib/uses.ts"), expected("scripts/lib/uses.ts"));
  });

  it("leaves out tests, the files only they import, and the runners themselves", () => {
    assert.deepEqual([...new Set(places.map((p) => p.file))].sort(), ["scripts/lib/runners.ts", "scripts/lib/uses.ts", "scripts/lib/wrappers.ts", "scripts/tool.mjs"]);
  });

  it("names every command of a shell text, its programs' own runners passed over", () => {
    const words = (...texts: string[]): Word[] => texts.map((text) => ({ kind: "text", text }));
    const names = (...texts: string[]) => commandNames(words(...texts)).map(({ name }) => name);
    assert.deepEqual(names("sh", "-c", "GIT_DIR=x git -C a status --porcelain=v1 -z && npm run -s build"), ["git status --porcelain", "npm run build"]);
    assert.deepEqual(names("sh", "-c", 'exec "$0" "$@" 2>&1', "git", "log", "--oneline"), ["git log --oneline"]);
    assert.deepEqual(names("sh", "-c", "$cmd now"), [null]);
  });
});
