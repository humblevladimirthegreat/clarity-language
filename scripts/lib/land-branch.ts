/**
 * Lands a branch on `main` from its own worktree, for every landing that fast-forwards: `npm run land` (a session's
 * branch) and `npm run optimize` (the applier's). It holds the merge lock that the runner's merges and the cloud
 * landings hold (`withMergeLock`) from the rebase to the merge, so nothing of theirs lands in between and none of
 * theirs has this landing land during its own rebase or verify; the branch is then checked once, on the `main` it lands
 * on (`docs/meta/procedures/queues.md#the-merge` is the runner's own merge, which makes a merge commit).
 */
import { gitPatient, type GitRun } from "./git-run.ts";
import { readStatus } from "./git-status.ts";
import { withMergeLock } from "./runner-lock.ts";

/** How many times a landing rebases and merges before it gives up on a main that keeps moving. */
export const LANDING_TRIES = 5;

/** The record of the files each test reads, which `verify --since` wants current for each test file a branch changed. */
const DOC_READS = "scripts/lib/test-doc-reads.json";

/** Everything a landing does outside its own logic, so a test can put fakes in its place. */
export type LandingDeps = {
  /** The main checkout, which must be on `main`. */
  root: string;
  /** This process's pid, written to the merge lock. */
  pid: number;
  log(line: string): void;
  git: GitRun;
  npm(cwd: string, script: string, ...args: string[]): Promise<boolean>;
  /** Blocks for `ms`, between the tries of a merge git reports busy (`gitPatient`). */
  pause(ms: number): void;
};

/** One rebase of a landing: which try it is, the branch's fork from main before it, and whether main had moved past that. */
export type LandingRound = { attempt: number; base: string; moved: boolean };

export type Landing = {
  /** The branch, checked out in worktree `cwd` with nothing uncommitted. */
  branch: string;
  cwd: string;
  /** The command that lands it, which opens each line it logs. */
  name: string;
  /** The subject of the commit that records the changed tests' doc reads. */
  readsMessage: string;
  /** The revision to run `npm run verify -- --since` against after a rebase, or null when the round needs no check. */
  since(round: LandingRound): string | null;
};

/**
 * Records the doc reads of each test file the branch changed that has no current record, and commits the record alone;
 * returns why it failed, or null. A branch often leaves this out, and `verify --since` fails on it.
 */
async function recordReads({ cwd, readsMessage }: Landing, deps: LandingDeps): Promise<string | null> {
  if (!(await deps.npm(cwd, "test-doc-reads", "--write", "--since", "main"))) return "npm run test-doc-reads -- --write --since main failed";
  const changed = readStatus(cwd, deps.git, "--", DOC_READS);
  if (changed.ok && !changed.entries.length) return null;
  const commit = changed.ok ? deps.git(cwd, "commit", "-q", "-m", readsMessage, "--", DOC_READS) : changed;
  return commit.ok ? null : `the commit of ${DOC_READS} was refused: ${commit.out}`;
}

/**
 * Lands `landing`'s branch: up to `LANDING_TRIES` rounds of the rebase onto main, the doc-reads record, the verify
 * `since` asks for, and `git merge --ff-only` in the main checkout. Returns why it did not land, with the lock freed and
 * the branch and its worktree left, or null once it has. A conflicting rebase is aborted, so nobody holds the lock
 * while they settle it.
 */
export async function landBranch(landing: Landing, deps: LandingDeps): Promise<string | null> {
  const { branch, cwd, name } = landing;
  const { root, git, log } = deps;
  return withMergeLock(root, async () => {
    for (let attempt = 1; attempt <= LANDING_TRIES; attempt++) {
      const base = git(cwd, "merge-base", "main", "HEAD").out;
      const tip = git(root, "rev-parse", "main").out;
      if (!git(cwd, "rebase", "main").ok) {
        // The abort only leaves the worktree clean for the next try; the reason below says what failed either way.
        void git(cwd, "rebase", "--abort");
        return "the rebase onto main conflicts";
      }
      const unrecorded = await recordReads(landing, deps);
      if (unrecorded !== null) return unrecorded;
      const since = landing.since({ attempt, base, moved: base !== tip });
      if (since !== null && !(await deps.npm(cwd, "verify", "--since", since))) return `npm run verify -- --since ${since} failed after the rebase onto main; see tmp/logs/verify-last.log in the worktree`;
      const merge = gitPatient(() => git(root, "merge", "--ff-only", branch), deps.pause);
      if (merge.ok) return null;
      if (git(root, "merge-base", "--is-ancestor", "main", branch).ok) return `git merge --ff-only ${branch} refused: ${merge.out}`;
      log(`${name}: main moved after the rebase (try ${attempt} of ${LANDING_TRIES})`);
    }
    return `main moved after each of ${LANDING_TRIES} rebases`;
  }, { log: (line) => log(line.replace(/^run-queue: /, `${name}: `)), pid: deps.pid });
}
