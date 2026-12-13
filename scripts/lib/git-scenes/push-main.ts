/**
 * The git scenes of `push-main.ts` (`git-scene.ts`): `main` pushed to a bare origin and the seeded store backed up
 * after it, and the pushes that make no backup: `main` not ahead, a backup that throws, a caller's own git, a push
 * origin refuses, and an origin that is gone.
 */
import { join } from "node:path";

import { SNAPSHOT_REF } from "../backlog-snapshot.ts";
import { backupBehind, type BackupOutcome } from "../backlog-store-backup.ts";
import { forgetStore } from "../backlog-store-for.ts";
import { seedRoot } from "../backlog-store-seed.ts";
import { mainCheckout } from "../checkouts.ts";
import { defineScenes, must, type SceneContext } from "../git-scene.ts";
import type { GitRun } from "../git-run.ts";
import { backupMain, pushMain } from "../push-main.ts";
import { snapshotGit } from "./backlog-snapshot.ts";

/** A backup outcome origin took, for a backup the scene stands in for. */
export const PUSHED: BackupOutcome = { ok: true, snapshot: "committed", commit: "0".repeat(40), push: "pushed", out: "" };

/** The scene's `git`, keeping each call's arguments in `calls`. */
function logged(c: SceneContext): { git: GitRun; calls: string[][] } {
  const calls: string[][] = [];
  return { calls, git: (cwd, ...args) => (calls.push(args), c.git(cwd, ...args)) };
}

const REPO = { files: { "a.txt": "one\n" } };

export const SCENES = defineScenes("push-main", {
  /** `main` one commit ahead of origin's, and a store seeded empty: the push, then the real backup on the scene's git. */
  pushes: {
    repo: REPO,
    origin: true,
    setup: ({ commit }) => commit({ "a.txt": "second\n" }, "two"),
    run: (c) => {
      const root = mainCheckout(c.root);
      const { git, calls } = logged(c);
      const snapshot = snapshotGit(c);
      const lines: string[] = [];
      try {
        seedRoot(root, []);
        const result = pushMain(root, git, { backup: (at) => backupMain(at, snapshot), log: (l) => lines.push(l) });
        const both = (...args: string[]) => [c.git(c.origin!, ...args).out, c.git(c.root, ...args).out];
        return { result, calls, lines, main: both("rev-parse", "main"), snapshot: both("rev-parse", "--verify", SNAPSHOT_REF), behind: backupBehind(c.root, snapshot) };
      } finally {
        forgetStore(root);
      }
    },
  },
  /**
   * `main` not ahead; then a commit, with a backup that throws; a commit, with the scene's own git and no backup named;
   * a commit while origin's `main` has one this clone lacks; and an origin that is gone. Each backup but the throwing
   * one is counted.
   */
  noBackup: {
    repo: REPO,
    origin: true,
    run: (c) => {
      const { git, calls } = logged(c);
      const read = (...args: string[]) => c.git(c.root, ...args).out;
      let backups = 0;
      const backup = (): BackupOutcome => (backups++, PUSHED);
      const lines: string[] = [];
      const log = (l: string) => lines.push(l);
      const notAhead = pushMain(c.root, git, { backup, log });
      const notAheadCalls = calls.splice(0);
      read("commit", "-q", "--allow-empty", "-m", "two");
      const thrown = pushMain(c.root, git, { backup: () => { throw new Error("no store at the clone"); }, log });
      read("commit", "-q", "--allow-empty", "-m", "three");
      calls.length = 0;
      const own = pushMain(c.root, git, { log });
      const ownCalls = calls.splice(0);
      read("commit", "-q", "--allow-empty", "-m", "four");
      const theirs = c.git(c.origin!, "commit-tree", "main^{tree}", "-p", "main", "-m", "theirs").out;
      must(c.git(c.origin!, "update-ref", "refs/heads/main", theirs));
      const refused = pushMain(c.root, git, { backup, log });
      read("remote", "set-url", "origin", join(c.root, "gone"));
      const offline = pushMain(c.root, git, { backup, log });
      return { notAhead, notAheadCalls, thrown, own, ownCalls, refused, offline, backups, lines };
    },
  },
});
