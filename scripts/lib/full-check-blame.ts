/**
 * `npm run full-check -- --blame CHECK` (docs/meta/full-check.md#blame): which merge since the check's last pass each failing
 * case of the last run came in with. The search ({@link blameCases}) asks only whether a case fails at a commit; the
 * command's part ({@link casesFailing}) answers it in a worktree of that commit, with the commit's own code.
 */
import { join } from "node:path";

import { type Commands, type FullCheck, type Failure, outputRel, runCheck, type RunDeps } from "./full-check-run.ts";
import type { GitRun } from "./git-run.ts";
import { STORE_GIT } from "./shared-store.ts";
import { makeSnapshot, removeSnapshot } from "../../.runner/node_modules/story-runner/src/exports/worktrees.ts";

/** The suffix of the worktree the cases are tried in; it ends in `.baseline`, so it is no unit worktree (snapshotPath). */
export const BLAME_SUFFIX = ".blame.baseline";

/** Which of `cases` fail at `commit`. */
export type Failing = (commit: string, cases: readonly string[]) => Promise<ReadonlySet<string>>;

/**
 * Where each case came from: `broke`, each commit that broke some, oldest first, with its cases; `old`, the cases that
 * failed at the last pass too; `gone`, those that do not fail again at the newest commit.
 */
export type Blame = { broke: { commit: string; cases: string[] }[]; old: string[]; gone: string[] };

/**
 * Sorts `cases` by the first of `commits` they fail on. `commits` starts with the last pass, then holds each merge since,
 * oldest first. Both ends are tried first, then the range is halved, the cases that fail in its middle apart from the
 * rest, so cases that two merges broke are told apart.
 */
export async function blameCases(cases: readonly string[], commits: readonly string[], failing: Failing): Promise<Blame> {
  const split = async (at: number, of: readonly string[]): Promise<[fail: string[], pass: string[]]> => {
    if (!of.length) return [[], []];
    const failed = await failing(commits[at]!, of);
    return [of.filter((one) => failed.has(one)), of.filter((one) => !failed.has(one))];
  };
  const last = commits.length - 1;
  const [still, gone] = await split(last, cases);
  const [old, fresh] = last === 0 ? [still, []] : await split(0, still);
  const broke: Blame["broke"] = [];
  // Every case of `of` passes at `low` and fails at `high`.
  const search = async (low: number, high: number, of: readonly string[]): Promise<void> => {
    if (!of.length) return;
    if (high - low === 1) {
      broke.push({ commit: commits[high]!, cases: [...of] });
      return;
    }
    const middle = Math.floor((low + high) / 2);
    const [failed, passed] = await split(middle, of);
    await search(low, middle, failed);
    await search(middle, high, passed);
  };
  await search(0, last, fresh);
  return { broke, old, gone };
}

/** The commits `main` took after `pass` up to `head`, oldest first, `pass` before them; undefined when `head` does not hold `pass`. */
export function mergesSince(root: string, pass: string, head: string, git: GitRun = STORE_GIT): string[] | undefined {
  if (!git(root, "merge-base", "--is-ancestor", pass, head).ok) return undefined;
  const listed = git(root, "rev-list", "--first-parent", "--reverse", `${pass}..${head}`);
  if (!listed.ok) throw new Error(`full-check: git rev-list failed: ${listed.out}`);
  return [pass, ...listed.out.split("\n").filter(Boolean)];
}

/** A commit as the report names it: its short hash and its subject. */
export function commitLine(root: string, commit: string, git: GitRun = STORE_GIT): string {
  const shown = git(root, "log", "-1", "--format=%h %s", commit);
  if (!shown.ok) throw new Error(`full-check: git log failed: ${shown.out}`);
  return shown.out.trim();
}

/** Tries cases of `check` at a commit, in a worktree of it made as a snapshot is; the caller removes the last one ({@link removeBlameTree}). */
export function casesFailing(root: string, check: FullCheck, failures: readonly Failure[], commands: Commands, memory: RunDeps["memory"], git: GitRun = STORE_GIT): Failing {
  return async (commit, cases) => {
    console.log(`${check.name}: trying ${cases.length} case(s) at ${commitLine(root, commit, git)}`);
    const path = makeSnapshot(root, commit, git, BLAME_SUFFIX);
    const tree = commands.tree(path, join(root, outputRel(check.name)));
    const found = await runCheck(check, tree, memory, failures.filter((one) => cases.includes(one.case)));
    return new Set(found.failures.map((one) => one.case));
  };
}

export const removeBlameTree = (root: string, git: GitRun = STORE_GIT): void => removeSnapshot(root, git, BLAME_SUFFIX);

/** How many of a commit's cases are printed. */
const SHOWN = 5;

/** The report of a search: each commit that broke cases, then the cases it cannot lay at one. */
export function blameLines(check: string, { broke, old, gone }: Blame, pass: string, name: (commit: string) => string): string[] {
  const part = (title: string, cases: readonly string[]): string[] =>
    cases.length ? [`${check}: ${cases.length} case(s) ${title}`, ...cases.slice(0, SHOWN).map((one) => `  ${one}`), ...(cases.length > SHOWN ? [`  … ${cases.length - SHOWN} more`] : [])] : [];
  return [
    ...broke.flatMap(({ commit, cases }) => part(`first fail at ${name(commit)}`, cases)),
    ...part(`not new: they fail at the last pass too, ${name(pass)}, so the check or the case was added since`, old),
    ...part("do not fail again on the commit of the last run", gone),
  ];
}
