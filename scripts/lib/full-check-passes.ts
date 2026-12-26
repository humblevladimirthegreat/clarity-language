/**
 * The passes of `npm run full-check` (docs/meta/full-check.md#passes): for each check, the commit of `main` it last passed
 * on. A pass stands for that commit alone, so it is kept only when the code the check ran on was that commit's.
 */
import { existsSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";

import type { CheckResult } from "./full-check-run.ts";
import type { GitRun } from "./git-run.ts";
import { changedPaths, statusEntries } from "./git-status.ts";
import { STORE_GIT } from "./shared-store.ts";

export const PASSES_REL = "scripts/lib/full-check-passes.json";

/** A check's last pass: the commit of `main`, and the day. */
export type Pass = { commit: string; date: string };
export type Passes = Record<string, Pass>;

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
  const main = ask(git, root, "merge-base", "HEAD", "main").trim();
  return { head, main, differs: differsFrom(root, main, git) };
}

export function readPasses(root: string): Passes {
  const file = join(root, PASSES_REL);
  return existsSync(file) ? (JSON.parse(readFileSync(file, "utf8")) as Passes) : {};
}

export function writePasses(root: string, passes: Passes): void {
  writeFileSync(join(root, PASSES_REL), `${JSON.stringify(passes, null, 2)}\n`);
}

/** Up to three paths, then how many more. */
const some = (paths: readonly string[]): string => `${paths.slice(0, 3).join(", ")}${paths.length > 3 ? ` and ${paths.length - 3} more` : ""}`;

/**
 * The passes `before` with one for each check of `results` that passed, in the order of `names`; every other check
 * keeps its own. A refusal, and nothing to write, when a check that passed ran on code that is no commit of `main`'s, or
 * when the checkout's code is not that commit's now (`differs`).
 */
export function passesAfter(before: Passes, results: readonly CheckResult[], differs: (commit: string) => readonly string[], names: readonly string[]): { passes: Passes; saved: string[] } | { refused: string } {
  const passed = results.filter(({ verdict }) => verdict === "passed");
  const next: Passes = { ...before };
  for (const { name, code, at } of passed) {
    const commit = code.main.slice(0, 12);
    if (code.differs.length) return { refused: `${name} ran on code that is not ${commit}'s, the commit of main it would record: ${some(code.differs)}` };
    const now = differs(code.main);
    if (now.length) return { refused: `this checkout's code is not ${commit}'s, the commit of main ${name} would record: ${some(now)}` };
    next[name] = { commit: code.main, date: at.slice(0, 10) };
  }
  const ordered = Object.entries(next).sort(([a], [b]) => names.indexOf(a) - names.indexOf(b));
  return { passes: Object.fromEntries(ordered), saved: passed.map(({ name }) => name) };
}
