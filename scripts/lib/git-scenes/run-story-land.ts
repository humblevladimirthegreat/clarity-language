/**
 * The git scenes of `run-story-land.ts` (`git-scene.ts`): the run-state folder removed from a run branch, then none
 * left to remove, then one whose removal a held index refuses.
 */
import { mkdirSync, rmSync, writeFileSync } from "node:fs";
import { join } from "node:path";

import { runCheckout } from "../checkouts.ts";
import { defineScenes } from "../git-scene.ts";
import type { GitRun } from "../git-run.ts";
import { removeRunState } from "../run-story-land.ts";

/** Story `w`'s run-state folder. */
export const RUN_STATE_DIR = "docs/plans/run-state/w";

export const SCENES = defineScenes("run-story-land", {
  /**
   * `run/w`'s worktree `wt`, whose branch tracks `w`'s record file and log: the folder removed and committed, then
   * nothing to remove; then a record file committed again while another process holds the worktree's index (a real
   * `index.lock` in its git folder).
   */
  removeRunState: {
    repo: { files: { "a.txt": "a\n", [`${RUN_STATE_DIR}/record.json`]: "{}\n", [`${RUN_STATE_DIR}/cloud.log`]: "10:01 phase P1 started\n" } },
    setup: ({ git }) => git("worktree", "add", "-q", "-b", "run/w", "wt", "main"),
    run: (c) => {
      const wt = runCheckout(join(c.root, "wt"));
      const gitDir = join(c.root, ".git/worktrees/wt");
      const calls: string[] = [];
      // A replay runs no `git rm`: the folder goes as git would have taken it.
      const git: GitRun = (cwd, ...args) => {
        calls.push(args.join(" "));
        const r = c.git(cwd, ...args);
        if (args[0] === "rm" && r.ok) rmSync(join(wt, RUN_STATE_DIR), { recursive: true, force: true });
        return r;
      };
      const read = (...args: string[]) => c.git(wt, ...args).out;
      const tracked = { result: removeRunState(wt, "w", git), calls: calls.splice(0), committed: read("show", "--name-status", "--format=%s", "HEAD"), left: read("ls-files", "--", RUN_STATE_DIR) };
      const none = { result: removeRunState(wt, "w", git), calls: calls.splice(0) };
      mkdirSync(join(wt, RUN_STATE_DIR), { recursive: true });
      writeFileSync(join(wt, RUN_STATE_DIR, "record.json"), "{}\n");
      read("add", "--", RUN_STATE_DIR);
      read("commit", "-q", "-m", "the record again");
      // A replay's `.git` is an empty folder: the worktree's git folder is made for the lock.
      mkdirSync(gitDir, { recursive: true });
      writeFileSync(join(gitDir, "index.lock"), "");
      const busy = removeRunState(wt, "w", git);
      rmSync(join(gitDir, "index.lock"), { force: true });
      return { tracked, none, busy };
    },
  },
});
