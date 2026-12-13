/**
 * The git scenes of `heavy-lock.mjs` (`git-scene.ts`): the lock, slots and run log paths of a main checkout, its run
 * checkouts and their units (linked worktrees under `wt/`), and of a folder that is no repo.
 */
import { mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";

import { defineScenes } from "../git-scene.ts";
import type { GitRun } from "../git-run.ts";
import { harnessLockPath, heavyLockPath, heavyRunLogPath, heavySlotsDir, mainCheckoutRoot, recallLockPath, recordUnitOwner, unitOwner } from "../heavy-lock.mjs";

/** `run`'s git, each call's arguments kept in `calls`. */
function logged(run: GitRun): { git: GitRun; calls: string[] } {
  const calls: string[] = [];
  return { calls, git: (cwd, ...args) => (calls.push(args.join(" ")), run(cwd, ...args)) };
}

/** The message `f` throws. */
function thrown(f: () => unknown): string {
  try {
    f();
  } catch (e) {
    if (!(e instanceof Error)) throw e;
    return e.message;
  }
  throw new Error("expected a throw");
}

/** The linked worktrees under `wt/`: run checkouts `run-a`, `run-c`, units `run-c.U1` (of `run-c`), `run-c.U2` (of `run-c.U1`) and `U1` (of the main checkout), and units `run-d.U1` and `unit-bad`. */
export const WORKTREES = ["run-a", "run-c", "run-c.U1", "run-c.U2", "U1", "run-d.U1", "unit-bad"] as const;

export const SCENES = defineScenes("heavy-lock", {
  paths: {
    repo: { files: { ".gitignore": "wt/\n" }, message: "init" },
    setup: ({ git }) => {
      for (const name of WORKTREES) git("worktree", "add", "-q", "--detach", `wt/${name}`);
    },
    run: ({ root, clean }) => {
      const at = (name: (typeof WORKTREES)[number]) => join(root, "wt", name);
      // Under replay `.git` is an empty folder: each worktree's git directory is made for its owner record.
      for (const name of WORKTREES) mkdirSync(join(root, ".git", "worktrees", name), { recursive: true });

      // The default runner's answers for the main checkout and a run checkout.
      const real = clean.git;
      const wiring = {
        mainLock: heavyLockPath(root, {}, real),
        runLock: heavyLockPath(at("run-a"), {}, real),
        runRecall: recallLockPath(at("run-a"), {}, real),
        runHarness: harnessLockPath(at("run-a"), "sweep", {}, real),
        runOwner: unitOwner(at("run-a"), real),
        shared: [root, at("run-a")].map((r) => ({ main: mainCheckoutRoot(r, real), slots: heavySlotsDir(r, {}, real), log: heavyRunLogPath(r, {}, real) })),
      };

      // A unit shares the lock of the checkout that made it, through a unit made from a unit.
      const { git, calls } = logged(clean.git);
      recordUnitOwner(at("run-c.U1"), at("run-c"), git);
      recordUnitOwner(at("run-c.U2"), at("run-c.U1"), git);
      recordUnitOwner(at("U1"), root, git);
      const units = {
        runLock: heavyLockPath(at("run-c"), {}, git),
        runOwner: unitOwner(at("run-c"), git),
        u2Owner: unitOwner(at("run-c.U2"), git),
        u1Lock: heavyLockPath(at("run-c.U1"), {}, git),
        u2Lock: heavyLockPath(at("run-c.U2"), {}, git),
        mainUnitLock: heavyLockPath(at("U1"), {}, git),
        u2Recall: recallLockPath(at("run-c.U2"), {}, git),
        mainRecall: recallLockPath(root, {}, git),
        u2Harness: harnessLockPath(at("run-c.U2"), "engine-diff", {}, git),
        mainHarness: harnessLockPath(root, "engine-diff", {}, git),
        envHarness: harnessLockPath(at("run-c.U2"), "sweep", { HARNESS_LOCK_DIR: "/x" }, git),
        calls: calls.splice(0),
      };

      // A unit owner record that is cut off, then one with no lock.
      const bad = join(root, ".git", "worktrees", "unit-bad", "unit-owner.json");
      writeFileSync(bad, "{ cut off");
      const cutOff = thrown(() => heavyLockPath(at("unit-bad"), {}, git));
      writeFileSync(bad, `${JSON.stringify({ owner: root })}\n`);
      const noLock = thrown(() => unitOwner(at("unit-bad"), git));
      calls.splice(0);

      // A unit's main checkout, slots folder and run log, unless the env names them.
      const unit = at("run-d.U1");
      const fromGit = { main: mainCheckoutRoot(unit, git), slots: heavySlotsDir(unit, {}, git), log: heavyRunLogPath(unit, {}, git), calls: calls.splice(0) };
      const fromEnv = {
        slots: heavySlotsDir(unit, { HEAVY_LOCK_PATH: "/x/heavy.lock" }, git),
        lockLog: heavyRunLogPath(unit, { HEAVY_LOCK_PATH: "/x/heavy.lock" }, git),
        slotsLog: heavyRunLogPath(unit, { HEAVY_SLOTS_DIR: "/y", HEAVY_LOCK_PATH: "/x/heavy.lock" }, git),
        log: heavyRunLogPath(unit, { HEAVY_RUN_LOG: "/z.jsonl" }, git),
        calls: calls.splice(0),
      };
      const missing = { lock: heavyLockPath(join(root, "missing"), {}, git), unitFrom: thrown(() => recordUnitOwner(at("run-a"), join(root, "missing"), git)) };
      return { wiring, units, cutOff, noLock, fromGit, fromEnv, missing };
    },
  },
  /** A folder that is no repo: no lock, main checkout, slots folder or run log, and no unit recorded there or from it. */
  noRepo: {
    repo: null,
    run: ({ root, clean }) => {
      const run = clean.git;
      return {
        lock: heavyLockPath(root, {}, run),
        recall: recallLockPath(root, {}, run),
        harness: harnessLockPath(root, "sweep", {}, run),
        main: mainCheckoutRoot(root, run),
        slots: heavySlotsDir(root, {}, run),
        log: heavyRunLogPath(root, {}, run),
        unitHere: thrown(() => recordUnitOwner(root, root, run)),
      };
    },
  },
});
