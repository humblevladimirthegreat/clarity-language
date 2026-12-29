/**
 * The passes of `npm run full-check` (docs/meta/full-check.md#passes): for each check, the commit of `main` it last passed
 * on, or null while it never passed. A pass stands for that commit alone, so it is kept only when the code the check ran
 * on was that commit's. `check-passes.ts` reads how old they are.
 */
import { writeFileSync } from "node:fs";
import { join } from "node:path";

import { readRequired } from "../../src/fs-required.ts";
import { type Passes, parsePasses } from "../../.runner/node_modules/story-runner/src/exports/passes.ts";
import type { CheckResult } from "./full-check-run.ts";
import type { GitRun } from "./git-run.ts";
import { changedPaths, statusEntries } from "./git-status.ts";
import { STORE_GIT } from "./shared-store.ts";
import { MAIN_BRANCH } from "../../.runner/node_modules/story-runner/src/exports/project.ts";

export const PASSES_REL = "scripts/lib/full-check-passes.json";

/** A checkout's code: its HEAD, the commit of `main` it stands on, and the paths whose content differs from that commit's. */
export type TreeCode = { head: string; main: string; differs: string[] };

/** What a run may change without changing the code it checks: the plans, the backlog, `tmp/` and the passes themselves. */
const NO_CODE = ["docs/plans/", "docs/backlog/", "tmp/", PASSES_REL];

function ask(git: GitRun, root: string, ...args: string[]): string {
  const r = git(root, ...args);
  if (!r.ok) throw new Error(`full-check: git ${args.join(" ")} failed: ${r.out}`);
  return r.out;
}

/** The paths of the checkout at `root` whose code differs from `commit`'s, in commits, in the work tree or untracked. */
export function differsFrom(root: string, commit: string, git: GitRun = STORE_GIT): string[] {
  const tracked = ask(git, root, "diff", "--name-only", "--no-renames", "-z", commit, "--").split("\0").filter(Boolean);
  const untracked = changedPaths(statusEntries(root, git, "--untracked-files=all").filter(({ code }) => code === "??"));
  return [...new Set([...tracked, ...untracked])].filter((path) => !NO_CODE.some((entry) => (entry.endsWith("/") ? path.startsWith(entry) : path === entry))).sort();
}

/** The code of the checkout at `root`: `main` is the commit HEAD forks from it at. */
export function treeCode(root: string, git: GitRun = STORE_GIT): TreeCode {
  const head = ask(git, root, "rev-parse", "HEAD").trim();
  const main = ask(git, root, "merge-base", "HEAD", MAIN_BRANCH).trim();
  return { head, main, differs: differsFrom(root, main, git) };
}

/** The passes of file `file`, relative to `root`. Throws, naming the file, when it is missing or does not parse. */
export function readPasses(root: string, file = PASSES_REL): Passes {
  return parsePasses(readRequired(join(root, file)), file);
}

export function writePasses(root: string, passes: Passes): void {
  writeFileSync(join(root, PASSES_REL), `${JSON.stringify(passes, null, 2)}\n`);
}

/** Up to three paths, then how many more. */
const some = (paths: readonly string[]): string => `${paths.slice(0, 3).join(", ")}${paths.length > 3 ? ` and ${paths.length - 3} more` : ""}`;

/**
 * The passes `before` with one for each check of `results` that passed; every other check of `names`, whose order they
 * take, keeps its own, null when it has none. A refusal, and nothing to write, when a check that passed ran on code that is no commit of `main`'s, or
 * when the checkout's code is not that commit's now (`differs`).
 */
export function passesAfter(before: Passes, results: readonly CheckResult[], differs: (commit: string) => readonly string[], names: readonly string[]): { passes: Passes; saved: string[] } | { refused: string } {
  const passed = results.filter(({ verdict }) => verdict === "passed");
  const next: Passes = { ...before };
  for (const { name, code, at } of passed) {
    const commit = code.main.slice(0, 12);
    if (code.differs.length) return { refused: `${name} ran on code that is not ${commit}'s, the commit of ${MAIN_BRANCH} it would record: ${some(code.differs)}` };
    const now = differs(code.main);
    if (now.length) return { refused: `this checkout's code is not ${commit}'s, the commit of ${MAIN_BRANCH} ${name} would record: ${some(now)}` };
    next[name] = { commit: code.main, date: at.slice(0, 10) };
  }
  return { passes: Object.fromEntries(names.map((name) => [name, next[name] ?? null])), saved: passed.map(({ name }) => name) };
}
