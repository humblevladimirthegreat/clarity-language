/**
 * The git scenes of `engine-diff.ts` (`git-scene.ts`): the tree state and the commits since a record, which the script
 * reads in its own checkout (its runner is pointed at the scene's repo here), and the record of a unit worktree
 * `tmp/worktrees/run-a.U1` made from the run checkout `run-a`.
 */
import { existsSync, mkdirSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";

import { commitsSince, gitTreeState } from "../../engine-diff.ts";
import { unitRecord, unitRecordPath } from "../engine-diff-record.ts";
import { defineScenes, type SceneContext, type SceneSetup } from "../git-scene.ts";
import type { GitRun } from "../git-run.ts";
import { busyFlock, recordUnitOwner } from "../../../.runner/node_modules/story-runner/src/exports/testing.ts";
import { heavyLockPath, holdHeavyLock } from "../../../.runner/node_modules/story-runner/src/exports/locks.ts";

/**
 * `run` in the scene's `root` whatever folder the script names (its own checkout), each call's folder and arguments
 * kept in `calls`.
 */
function inScene(root: string, run: GitRun): { git: GitRun; calls: string[] } {
  const calls: string[] = [];
  return { calls, git: (cwd, ...args) => (calls.push(`${cwd}: ${args.join(" ")}`), run(root, ...args)) };
}

/** `run`'s git, each call's arguments kept in `calls`. */
function logged(run: GitRun): { git: GitRun; calls: string[] } {
  const calls: string[] = [];
  return { calls, git: (cwd, ...args) => (calls.push(args.join(" ")), run(cwd, ...args)) };
}

const TREE = { files: { "docs/backlog/a.md": "a\n", "docs/plans/b.md": "b\n", "src/x.ts": "x\n" } };

/** The tree state of the script's checkout, on `gitTreeState`'s own runner. */
const treeState = ({ root, gitRaw }: SceneContext) => {
  const { git, calls } = inScene(root, gitRaw);
  return { state: gitTreeState(git), calls };
};

/** The engine-diff record a save leaves in the checkout at `root`, of commit `head`. */
export function writeRecordIn(root: string, head: string): void {
  const file = join(root, "tmp", "state", "engine-diff.json");
  mkdirSync(dirname(file), { recursive: true });
  writeFileSync(file, JSON.stringify({ version: 1, head, clean: true, kinds: { parse: {} } }) + "\n");
}

/** The run checkout `run-a` and its unit, whose owner record names it, and the unit's fork: HEAD. */
function unitOf({ root, clean }: SceneContext) {
  const run = join(root, "run-a");
  const unit = join(root, "tmp", "worktrees", "run-a.U1");
  // Under replay `.git` is an empty folder: the unit's git directory is made for its owner record.
  mkdirSync(join(root, ".git", "worktrees", "run-a.U1"), { recursive: true });
  recordUnitOwner(unit, run, clean.git);
  return { run, unit, fork: clean.git(root, "rev-parse", "HEAD").out, ...logged(clean.git) };
}

const UNIT = {
  repo: { files: { ".gitignore": "tmp/\nrun-a/\n" }, message: "init" },
  setup: ({ root, git }: SceneSetup) => {
    git("worktree", "add", "-q", "-b", "run/a", "run-a");
    git("-C", "run-a", "worktree", "add", "-q", "-b", "unit/run-a.U1", join(root, "tmp", "worktrees", "run-a.U1"));
  },
};

export const SCENES = defineScenes("engine-diff", {
  /** A tracked change and a rename staged, both in plan-only folders. */
  planOnly: {
    repo: TREE,
    setup: ({ root, git, write }) => {
      write({ "docs/backlog/a.md": "changed\n" });
      mkdirSync(join(root, "tmp"));
      git("mv", "docs/plans/b.md", "tmp/c.md");
    },
    run: treeState,
  },
  /** A rename staged out of a plan-only folder into `src/`. */
  renamedOut: { repo: TREE, setup: ({ git }) => void git("mv", "docs/plans/b.md", "src/c.ts"), run: treeState },
  /** A folder that is no repo. */
  noRepo: { repo: null, run: treeState },
  /**
   * Five commits after `main~5`, two of them on the engine's inputs, and a branch `apart` whose commit is no ancestor
   * of HEAD.
   */
  since: {
    repo: { files: { "a.md": "a\n" } },
    setup: ({ git, commit }) => {
      git("checkout", "-q", "-b", "apart");
      commit({ "a.md": "apart\n" }, "apart");
      git("checkout", "-q", "main");
      commit({ "src/x.ts": "x\n" }, "engine");
      commit({ "b.md": "b\n" }, "other");
      commit({ "docs/grammar/g.md": "g\n" }, "grammar");
      commit({ "docs/meta/m.md": "m\n" }, "meta");
      commit({ "c.md": "c\n" }, "other");
    },
    run: ({ root, git: run }) => {
      const rec = run(root, "rev-parse", "main~5").out;
      const apart = run(root, "rev-parse", "apart").out;
      const ahead = inScene(root, run);
      const since = commitsSince(rec, ahead.git);
      const away = inScene(root, run);
      return { rec, since, calls: ahead.calls, apart: { since: commitsSince(apart, away.git), calls: away.calls } };
    },
  },
  /** The record a unit reads: none anywhere, the parent's, the unit's own, and the own one outside a unit. */
  unitRecord: {
    ...UNIT,
    run: (c) => {
      const { root } = c;
      const { run, unit, fork, git, calls } = unitOf(c);
      const none = unitRecordPath(unit, git);
      writeRecordIn(run, fork);
      const parents = unitRecordPath(unit, git);
      writeRecordIn(unit, fork);
      const own = unitRecordPath(unit, git);
      return { none, parents, own, run: unitRecordPath(run, git), main: unitRecordPath(root, git), calls };
    },
  },
  /**
   * `--save`'s record sequence in a unit: `unitRecord`, then the heavy lock on a fake flock busy at the first try, as
   * while a save in the parent checkout holds it. holdHeavyLock makes its git calls before it first waits, so the run
   * returns the wait. Only the replay's folder gets the record: the recording's is gone by then.
   */
  lockWait: {
    ...UNIT,
    run: (c) => {
      const { run, unit, fork, git } = unitOf(c);
      // Under replay `.git` is an empty folder: the parent's git directory is made for the lock file the wait opens.
      mkdirSync(join(c.root, ".git", "worktrees", "run-a"), { recursive: true });
      const lock = heavyLockPath(unit, {}, git);
      const flock = busyFlock(() => existsSync(run) && writeRecordIn(run, fork));
      const record = unitRecord(unit, git);
      const before = existsSync(record.path);
      return { fork, lock, flock, record, before, wait: holdHeavyLock(unit, { env: {}, sys: flock.sys, run: git }) };
    },
  },
  /** `--save --reuse`'s and `--diff`'s sequence in a unit: `unitRecord` and the checkout's heavy lock, which it waits on. */
  reuseWait: {
    ...UNIT,
    run: (c) => {
      const { run, unit, fork, git, calls } = unitOf(c);
      calls.splice(0);
      const record = unitRecord(unit, git);
      return { run, fork, record, calls: calls.splice(0), lock: heavyLockPath(unit, {}, git) };
    },
  },
});
