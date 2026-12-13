/**
 * The git scenes of `wave-active.ts` (`git-scene.ts`): the main checkout, run checkouts `run-a` and `run-b` each with
 * a unit, a run checkout `run-c` with only a snapshot, and a worktree outside `tmp/worktrees/`.
 */
import { mkdirSync } from "node:fs";
import { join } from "node:path";

import { defineScenes } from "../git-scene.ts";
import type { GitRun } from "../git-run.ts";
import { recordUnitOwner } from "../heavy-lock.mjs";
import { unitWorktreePaths, waveActive } from "../wave-active.ts";

/** `body`'s value with HEAVY_LOCK_PATH unset, so each checkout's own lock path counts, not one set around the run. */
function withoutLockEnv<T>(body: () => T): T {
  const env = process.env["HEAVY_LOCK_PATH"];
  delete process.env["HEAVY_LOCK_PATH"];
  try {
    return body();
  } finally {
    if (env !== undefined) process.env["HEAVY_LOCK_PATH"] = env;
  }
}

/** `run`'s git, the folder of each call kept in `folders`. */
function logged(run: GitRun): { git: GitRun; folders: string[] } {
  const folders: string[] = [];
  return { folders, git: (cwd, ...args) => (folders.push(cwd), run(cwd, ...args)) };
}

export const SCENES = defineScenes("wave-active", {
  wave: {
    repo: { files: { ".gitignore": "tmp/\nrun-*/\nreview/\n" }, message: "init" },
    setup: ({ root, git }) => {
      for (const name of ["a", "b", "c"]) git("worktree", "add", "-q", "-b", `run/${name}`, `run-${name}`);
      for (const name of ["a", "b"]) git("-C", `run-${name}`, "worktree", "add", "-q", "-b", `unit/run-${name}.U1`, join(root, "tmp", "worktrees", `run-${name}.U1`));
      git("-C", "run-c", "worktree", "add", "-q", "--detach", join(root, "tmp", "worktrees", "run-c.baseline"));
      git("worktree", "add", "-q", "--detach", "review");
    },
    run: ({ root, clean }) => {
      const units = Object.fromEntries(["a", "b"].map((name) => [name, join(root, "tmp", "worktrees", `run-${name}.U1`)]));
      for (const name of ["a", "b"]) {
        // Under replay `.git` is an empty folder: the unit's git directory is made for its owner record.
        mkdirSync(join(root, ".git", "worktrees", `run-${name}.U1`), { recursive: true });
        recordUnitOwner(units[name]!, join(root, `run-${name}`), clean.git);
      }
      const { git, folders } = logged(clean.git);
      return withoutLockEnv(() => ({
        units: unitWorktreePaths(clean.git(root, "worktree", "list", "--porcelain").out),
        active: Object.fromEntries(["run-a", "tmp/worktrees/run-a.U1", "run-b", "run-c", "review", ""].map((path) => [path, waveActive(join(root, path), git)])),
        folders,
      }));
    },
  },
  /** A folder that is no repo. */
  noRepo: {
    repo: null,
    run: ({ root, clean }) => {
      const { git, folders } = logged(clean.git);
      return { active: withoutLockEnv(() => waveActive(root, git)), folders };
    },
  },
});
