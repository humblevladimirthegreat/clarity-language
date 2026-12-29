/**
 * The git scenes of `unit-baseline.ts` (`git-scene.ts`): the baseline a unit worktree `tmp/worktrees/U1` reads, its
 * own or its parent checkout's, the fork commit it is judged against, and the wait on its parent's heavy lock.
 */
import { existsSync, mkdirSync, rmSync, writeFileSync } from "node:fs";
import { join } from "node:path";

import { defineScenes, type SceneContext, type SceneSetup } from "../git-scene.ts";
import type { GitRun } from "../git-run.ts";
import { busyFlock, recordUnitOwner } from "../../../.runner/node_modules/story-runner/src/exports/testing.ts";
import { heavyLockPath, holdHeavyLock } from "../../../.runner/node_modules/story-runner/src/exports/locks.ts";
import { forkCommit, readUnitBaseline, unitBaselinePath } from "../unit-baseline.ts";

export const BASELINE = join("tmp", "state", "verify-baseline.json");

/** A baseline's text, of commit `head`, its one key `key`. */
export const baselineText = (head: string, key: string): string => `${JSON.stringify({ saved: "2026-01-01", fast: false, keys: [key], head })}\n`;

const writeBaseline = (root: string, text: string): void => {
  mkdirSync(join(root, "tmp", "state"), { recursive: true });
  writeFileSync(join(root, BASELINE), text);
};

/** `run`'s git, each call's arguments kept in `calls`. */
function logged(run: GitRun): { git: GitRun; calls: string[] } {
  const calls: string[] = [];
  return { calls, git: (cwd, ...args) => (calls.push(args.join(" ")), run(cwd, ...args)) };
}

/** The unit `tmp/worktrees/U1`, detached at `main~1`; `main` has one more commit. */
const UNIT_REPO = { files: { ".gitignore": "tmp/\n", "a.md": "a\n" } };

function unitSetup({ git, commit }: SceneSetup): void {
  git("worktree", "add", "-q", "--detach", "tmp/worktrees/U1");
  commit({ "a.md": "b\n" }, "later");
}

/** The unit's fork in its `unit-fork.json`, its owner record naming the main checkout; the commits, and a logged git. */
function unitOf({ root, clean }: SceneContext) {
  const unit = join(root, "tmp", "worktrees", "U1");
  const fork = clean.git(root, "rev-parse", "main~1").out;
  const head = clean.git(root, "rev-parse", "main").out;
  // Under replay `.git` is an empty folder: the unit's git directory is made for its owner record.
  mkdirSync(join(root, ".git", "worktrees", "U1"), { recursive: true });
  recordUnitOwner(unit, root, clean.git);
  mkdirSync(join(unit, "tmp", "state"), { recursive: true });
  writeFileSync(join(unit, "tmp", "state", "unit-fork.json"), `${JSON.stringify({ head: fork })}\n`);
  return { unit, fork, head, ...logged(clean.git) };
}

export const SCENES = defineScenes("unit-baseline", {
  /** Each case writes the baselines it reads and removes them after. */
  unit: {
    repo: UNIT_REPO,
    setup: unitSetup,
    run: (c) => {
      const { root } = c;
      const { unit, fork, head, git, calls } = unitOf(c);
      const clear = () => [root, unit].forEach((r) => rmSync(join(r, BASELINE), { force: true }));
      writeBaseline(root, baselineText(fork, "parent"));
      const parents = { path: unitBaselinePath(unit, git), read: readUnitBaseline(unit, git), calls: calls.splice(0) };
      writeBaseline(unit, baselineText(fork, "own"));
      const own = { path: unitBaselinePath(unit, git), text: readUnitBaseline(unit, git).text };
      clear();
      const notUnit = { path: unitBaselinePath(root, git), read: readUnitBaseline(root, git) };
      writeBaseline(root, baselineText(head, "parent"));
      const otherFork = readUnitBaseline(unit, git);
      writeBaseline(root, JSON.stringify({ result: "parent" }));
      const noHead = readUnitBaseline(unit, git).warning;
      clear();
      calls.splice(0);
      const forks = { unit: forkCommit(unit, git), unitCalls: calls.splice(0), main: forkCommit(root, git), mainCalls: calls.splice(0) };
      return { fork, head, parents, own, notUnit, otherFork, noHead, forks };
    },
  },
  /**
   * The wait: the parent's lock busy at the first try, its baseline written before it comes free. The run awaits the
   * hold, since a shared hold that ran finds the shared-hold log through git once it ends (sharedHoldLogPath).
   */
  wait: {
    repo: UNIT_REPO,
    setup: unitSetup,
    run: async (c) => {
      const { root } = c;
      const { unit, fork } = unitOf(c);
      const finished = baselineText(fork, "finished");
      const lock = heavyLockPath(unit, {}, c.clean.git);
      const flock = busyFlock(() => existsSync(root) && writeBaseline(root, finished));
      const before = readUnitBaseline(unit, c.clean.git);
      await holdHeavyLock(unit, { shared: true, env: {}, sys: flock.sys, run: c.clean.git });
      return { lock, before, finished, flock };
    },
  },
  /** A folder that is no repo: no fork. */
  noRepo: { repo: null, run: ({ root, clean }) => forkCommit(root, clean.git) },
});
