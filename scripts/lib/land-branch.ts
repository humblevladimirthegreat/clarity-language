/**
 * Lands a branch on `main` from its own worktree, for every landing that fast-forwards: `npm run land` (a session's
 * branch) and `npm run optimize` (the applier's). It holds the merge lock that the runner's merges and the cloud
 * landings hold (`withMergeLock`) from the rebase to the merge, so nothing of theirs lands in between and none of
 * theirs has this landing land during its own rebase or verify; the branch is then checked once, on the `main` it lands
 * on (`docs/meta/procedures/queues.md#the-merge` is the runner's own merge, which makes a merge commit).
 */
import { join } from "node:path";

import { tmpRel } from "../../src/tmp-paths.ts";
import { gitPatient, type GitRun } from "./git-run.ts";
import { readStatus } from "./git-status.ts";
import { checkReads, matchesAny } from "./path-patterns.ts";
import { type CheckRun, commandText, fillCommand } from "./project-checks.ts";
import type { ProjectSettings, RunSpec } from "./project-settings.ts";
import { syncCheckout, type SyncIo } from "./setup-sync.ts";
import { changedFiles } from "./run-queue-procs.ts";
import { withMergeLock } from "./runner-lock.ts";

/** How many times a landing rebases and merges before it gives up on a main that keeps moving. */
export const LANDING_TRIES = 5;

/** Where a landing's check leaves its output, and what it may write as its result, both from the branch's worktree. */
const LAND_LOG = tmpRel("logs", "land-check.log");
const LAND_RESULT = tmpRel("state", "check-result.json");

/** The log of the setup that the rebase made due, from the worktree. */
const LAND_SETUP_LOG = tmpRel("logs", "land-setup.log");

/** How a generator of the settings runs: it has no weight, limit or environment of its own. */
const GENERATOR_RUN: RunSpec = { weight: "light", minutes: 120, env: {} };

/** Everything a landing does outside its own logic, so a test can put fakes in its place. */
export type LandingDeps = {
  /** The main checkout, which must be on the main branch. */
  root: string;
  /** This process's pid, written to the merge lock. */
  pid: number;
  log(line: string): void;
  git: GitRun;
  /** `git` with its stdout untrimmed, for `changedFiles`. */
  gitRaw: GitRun;
  /** The project's settings, from the main checkout. */
  project(): ProjectSettings;
  /** Runs the settings' `checks.setup` in a checkout (`syncCheckout`). */
  setup: SyncIo["setup"];
  /** Runs a command line of the settings, or a script of the runner's own, its placeholders filled in: the exit code. */
  check(command: readonly string[], spec: RunSpec, run: CheckRun): Promise<number>;
  /** Blocks for `ms`, between the tries of a merge git reports busy (`gitPatient`). */
  pause(ms: number): void;
};

/**
 * One rebase of a landing: which try it is, the branch's fork from the main branch before it, whether main had moved past
 * that, and whether it had by a change that the whole check reads (`checks.full.ignores`).
 */
export type LandingRound = { attempt: number; base: string; moved: boolean; movedCode: () => boolean };

export type Landing = {
  /** The branch, checked out in worktree `cwd` with nothing uncommitted. */
  branch: string;
  cwd: string;
  /** The command that lands it, which opens each line it logs. */
  name: string;
  /** The subject of the commit of what a generator wrote (`generators.afterRebase`), before the command line it names. */
  writesMessage: string;
  /** The revision to check the branch from after a rebase, or null when the round needs no check. */
  since(round: LandingRound): string | null;
};

/**
 * Runs each generator that the settings name for after a rebase, but one whose `paths` the branch changes none of, and
 * commits what each wrote alone: the files it names, or every tracked file it changed. Returns why one failed, or null.
 */
async function runGenerators({ cwd, writesMessage }: Landing, deps: LandingDeps): Promise<string | null> {
  const { generators, mainBranch: main } = deps.project();
  for (const { command, paths, writes } of generators.afterRebase) {
    if (paths !== undefined && !changedFiles(cwd, ["--no-renames", `${main}...HEAD`], deps.gitRaw).some((path) => matchesAny(paths, path))) continue;
    const text = commandText(fillCommand(command, { main, worktree: cwd }));
    if ((await deps.check(command, GENERATOR_RUN, { cwd, values: { main } })) !== 0) return `${text} failed`;
    const changed = readStatus(cwd, deps.git, ...(writes === undefined ? ["--untracked-files=no"] : ["--", ...writes]));
    if (changed.ok && !changed.entries.length) continue;
    const commit = changed.ok ? deps.git(cwd, "commit", "-q", "-m", `${writesMessage}: ${text}`, "--", ...changed.entries.map((entry) => entry.path)) : changed;
    if (!commit.ok) return `the commit of what ${text} wrote was refused: ${commit.out}`;
  }
  return null;
}

/** Why the branch in `cwd` fails the whole check, or its narrower one from `since` on when the settings name one; null when it passes. */
async function failedCheck(cwd: string, since: string, deps: LandingDeps): Promise<string | null> {
  const { checks: { full }, mainBranch: main } = deps.project();
  const command = full.since ?? full.command;
  const values = { main, since, result: join(cwd, LAND_RESULT) };
  if ((await deps.check(command, full, { cwd, values, log: join(cwd, LAND_LOG) })) === 0) return null;
  return `${commandText(fillCommand(command, { worktree: cwd, ...values }))} failed after the rebase onto ${main}; see ${LAND_LOG} in the worktree`;
}

/**
 * Lands `landing`'s branch: up to `LANDING_TRIES` rounds of the rebase onto main, the settings' setup when it is due,
 * their generators, the check `since` asks for, and `git merge --ff-only` in the main checkout. Returns why it did not
 * land, with the lock freed and the branch and its worktree left, or null once it has. A conflicting rebase is aborted, so nobody holds the lock
 * while they settle it.
 */
export async function landBranch(landing: Landing, deps: LandingDeps): Promise<string | null> {
  const { branch, cwd, name } = landing;
  const { root, git, log } = deps;
  const { mainBranch: main, checks } = deps.project();
  return withMergeLock(root, async () => {
    for (let attempt = 1; attempt <= LANDING_TRIES; attempt++) {
      const base = git(cwd, "merge-base", main, "HEAD").out;
      const tip = git(root, "rev-parse", main).out;
      if (!git(cwd, "rebase", main).ok) {
        // The abort only leaves the worktree clean for the next try; the reason below says what failed either way.
        void git(cwd, "rebase", "--abort");
        return `the rebase onto ${main} conflicts`;
      }
      const synced = await syncCheckout(deps, `${name}:`, cwd, join(cwd, LAND_SETUP_LOG));
      if (!synced.ok) return synced.reason;
      const ungenerated = await runGenerators(landing, deps);
      if (ungenerated !== null) return ungenerated;
      const moved = base !== tip;
      const since = landing.since({ attempt, base, moved, movedCode: () => moved && checkReads(checks.full.ignores, changedFiles(cwd, [base, main], deps.gitRaw)) });
      const failed = since === null ? null : await failedCheck(cwd, since, deps);
      if (failed !== null) return failed;
      const merge = gitPatient(() => git(root, "merge", "--ff-only", branch), deps.pause);
      if (merge.ok) return null;
      if (git(root, "merge-base", "--is-ancestor", main, branch).ok) return `git merge --ff-only ${branch} refused: ${merge.out}`;
      log(`${name}: ${main} moved after the rebase (try ${attempt} of ${LANDING_TRIES})`);
    }
    return `${main} moved after each of ${LANDING_TRIES} rebases`;
  }, { log: (line) => log(line.replace(/^run-queue: /, `${name}: `)), pid: deps.pid });
}
