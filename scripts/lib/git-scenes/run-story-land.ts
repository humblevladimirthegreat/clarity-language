/**
 * The git scenes of `run-story-land.ts` (`git-scene.ts`): the run-state folder removed from a run branch, then none
 * left to remove, then one whose removal a held index refuses; and a landing by hand of a branch that holds the run's
 * record file and log, on a clone of a bare `origin`.
 */
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";

import type { StoryRecord } from "../backlog-record.ts";
import { branchFileText } from "../backlog-store-branch.ts";
import { seedCloud } from "../backlog-store-seed.ts";
import { mainCheckout, runCheckout } from "../checkouts.ts";
import { defineScenes, type Ignore, type Vary } from "../git-scene.ts";
import type { GitRun } from "../git-run.ts";
import type { Life } from "../run-queue-life.ts";
import { cloudOf } from "../run-story-cloud.ts";
import { landByHand, removeRunState, type WatchDeps } from "../run-story-land.ts";
import { lone, put, RETRO, watchFakes } from "../run-story-watch-fakes.ts";

/** Story `w`'s run-state folder. */
export const RUN_STATE_DIR = "docs/plans/run-state/w";

/** Story `w`'s record as its session's store holds it on the branch: finishing, with the retro recorded. */
export const BRANCH_RECORD: StoryRecord = { life: { ...RETRO, status: "finishing" } as Life, priority: null, skipRetro: false, created: null, staged: {} };

/** The landing's run worktree is under a mkdtemp folder, named at random. */
const SIDE: Vary = { pattern: /run-story-land-side-[A-Za-z0-9]{6}/g, as: "run-story-land-side-XXXXXX", why: "the landing's run worktree is under a mkdtemp folder, named at random" };
/** `tmp` holds the landing lock, which holds the time it was taken. */
const TMP: Ignore = { path: "tmp", why: "the landing lock under tmp holds the time it was taken" };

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
  /**
   * `--land` of `w`, in the cloud with no tip copied: `origin`'s `run/w` is `main` with `a.txt` changed and the run's
   * record file (finishing, `BRANCH_RECORD`) and log, and `main` has moved since with `b.txt` changed. The run
   * worktree is added for real in a mkdtemp folder and the merge is git's (`--no-ff` of `run/w`); gives the landing's
   * code, lines and merged runs, and `main` and `origin` read back after it.
   */
  lands: {
    repo: { files: { "a.txt": "1\n", "b.txt": "1\n" } },
    origin: true,
    vary: [SIDE],
    ignore: [TMP],
    setup: (s) => {
      put(mainCheckout(s.root), new Map(), [lone("w")]);
      s.git("add", "--all");
      s.git("commit", "-q", "-m", "story w");
      s.git("push", "-q", "origin", "main");
      s.commit({ "a.txt": "2\n", [`${RUN_STATE_DIR}/record.json`]: branchFileText("w", BRANCH_RECORD), [`${RUN_STATE_DIR}/cloud.log`]: "10:01 phase P1 started\n" }, "the session's work, its record and its log");
      s.git("push", "-q", "origin", "main:run/w");
      s.git("reset", "-q", "--hard", "origin/main");
      s.commit({ "b.txt": "2\n" }, "main moves");
    },
    run: async (c) => {
      const root = mainCheckout(c.root);
      put(root, new Map(), [lone("w")]);
      seedCloud(root, "w");
      const side = mkdtempSync(join(tmpdir(), "run-story-land-side-"));
      const wt = join(side, "wt");
      try {
        const w = watchFakes({ tips: [], branches: {}, real: { git: c.git, gitRaw: c.gitRaw } });
        const deps: WatchDeps = {
          ...w.deps,
          makeWorktree: (id, start) => c.git(root, "worktree", "add", "-q", "-b", `run/${id}`, wt, start),
          worktree: () => runCheckout(wt),
          merge: async (story) => {
            w.merged.push(story);
            const merged = c.git(root, "merge", "-q", "--no-ff", "--no-edit", "-m", "w: merge run/w", "run/w");
            // A replay merges nothing: `a.txt` goes as git's merge left it.
            writeFileSync(join(root, "a.txt"), "2\n");
            return merged.ok ? null : merged.out;
          },
        };
        const code = await landByHand(root, "w", deps);
        const read = (cwd: string, ...args: string[]) => c.git(cwd, ...args).out;
        return {
          code,
          lines: w.lines,
          merged: w.merged.map((r) => [r.life.status, r.life.spent]),
          mainFiles: read(root, "ls-tree", "-r", "--name-only", "main").split("\n"),
          shown: [read(root, "show", "main:a.txt"), read(root, "show", "main:b.txt")],
          main: read(root, "rev-parse", "main"),
          originMain: read(c.origin!, "rev-parse", "main"),
          originRun: c.git(c.origin!, "rev-parse", "--verify", "--quiet", "refs/heads/run/w").ok,
          cloud: cloudOf(root, "w"),
        };
      } finally {
        rmSync(side, { recursive: true, force: true });
      }
    },
  },
});
