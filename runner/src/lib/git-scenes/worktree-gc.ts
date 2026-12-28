/**
 * The git scenes of `worktree-gc.ts` (`git-scene.ts`): gc's plan over one worktree per case it tells apart and its
 * apply, the tool branches no worktree uses, a worktree still in its idle window, and a running story's unit worktree
 * left with uncommitted changes. The recorder dates every commit
 * and reflog entry 2026-01-01, so each run's `now` is fixed from that day.
 */
import { existsSync, mkdirSync, rmSync, utimesSync, writeFileSync } from "node:fs";
import { join } from "node:path";

import { defineScenes, must, type SceneSetup } from "../git-scene.ts";
import type { GitRun } from "../git-run.ts";
import { ARCHIVE_PREFIX, applyBranches, applyGc, archiveRef, branchLines, gcLines, planBranches, planGc, type GcOptions } from "../worktree-gc.ts";

/** The day the recorder dates every commit and reflog entry. */
const RECORDED = Date.parse("2026-01-01T00:00:00Z");

const DAY = 24 * 60 * 60 * 1000;

const BASE = { files: { "a.txt": "a\n" } };

/** Writes `files` in the worktree `wt` (from the root) and commits them there. */
function commitIn(s: SceneSetup, wt: string, files: Record<string, string>): void {
  for (const [path, text] of Object.entries(files)) writeFileSync(join(s.root, wt, path), text);
  s.git("-C", wt, "add", "-A");
  s.git("-C", wt, "commit", "-q", "-m", `in ${wt}`);
}

/** `gitRaw` that, under replay, removes a worktree's folder once `git worktree remove` passed, as git does when recording. */
const removing =
  (gitRaw: GitRun): GitRun =>
  (cwd, ...args) => {
    const run = gitRaw(cwd, ...args);
    if (run.ok && args[0] === "worktree" && args[1] === "remove" && existsSync(args[2]!)) rmSync(args[2]!, { recursive: true });
    return run;
  };

/** gc's options for the main checkout `root`, with story `story-a` running and a process in `wt/busy/src`. */
const options = (root: string, now: Date, gitRun: GitRun): GcOptions => ({
  main: root,
  self: root,
  now,
  idleDays: 3,
  live: { status: new Map([["story-a", "running"]]), claimed: new Set() },
  cwds: [join(root, "wt", "busy", "src")],
  gitRun,
});

/** A run's text with each git line trimmed, the form the test asserts on. */
const lines = (out: string): string => out.trim();

export const SCENES = defineScenes("worktree-gc", {
  /** One worktree per case: merged, cherry-picked, unmerged, detached, dirty, locked, lock expired, a live story's, busy, folder gone, folder gone but locked, `.git` file gone, and one another machine recorded at its own path. */
  cases: {
    repo: BASE,
    setup: (s) => {
      const { git } = s;
      mkdirSync(join(s.root, "wt"));
      git("worktree", "add", "-q", "-b", "merged", "wt/merged");
      commitIn(s, "wt/merged", { "m.txt": "m\n" });
      git("merge", "-q", "--ff-only", "merged");
      git("worktree", "add", "-q", "-b", "picked", "wt/picked");
      commitIn(s, "wt/picked", { "p.txt": "p\n" });
      git("cherry-pick", git("-C", "wt/picked", "rev-parse", "HEAD"));
      git("worktree", "add", "-q", "-b", "unmerged", "wt/unmerged");
      commitIn(s, "wt/unmerged", { "u.txt": "u\n" });
      git("worktree", "add", "-q", "--detach", "wt/orphan");
      commitIn(s, "wt/orphan", { "o.txt": "o\n" });
      git("worktree", "add", "-q", "-b", "dirty", "wt/dirty");
      writeFileSync(join(s.root, "wt/dirty/a.txt"), "changed\n");
      git("worktree", "add", "-q", "-b", "locked", "wt/locked");
      git("worktree", "lock", "--reason", "exp", "wt/locked");
      git("worktree", "add", "-q", "-b", "expired", "wt/expired");
      git("worktree", "lock", "--reason", "exp until 2000-01-01", "wt/expired");
      mkdirSync(join(s.root, ".claude"));
      git("worktree", "add", "-q", "-b", "run/story-a", ".claude/worktrees/story-a");
      git("worktree", "add", "-q", "-b", "busy", "wt/busy");
      git("worktree", "add", "-q", "-b", "gone", "wt/gone");
      rmSync(join(s.root, "wt/gone"), { recursive: true });
      git("worktree", "add", "-q", "-b", "away", "wt/away");
      git("worktree", "lock", "--reason", "exp", "wt/away");
      rmSync(join(s.root, "wt/away"), { recursive: true });
      git("worktree", "add", "-q", "-b", "cut", "wt/cut");
      rmSync(join(s.root, "wt/cut/.git"));
      git("worktree", "add", "-q", "-b", "theirs", "wt/theirs");
      rmSync(join(s.root, "wt/theirs"), { recursive: true });
      writeFileSync(join(s.root, ".git/worktrees/theirs/gitdir"), "/elsewhere/clone/wt/theirs/.git\n");
    },
    run: ({ root, git, clean }) => {
      const now = new Date(RECORDED + 10 * DAY);
      // The dirty file's change is as old as the commits, so the worktree is idle 10 days on every run.
      utimesSync(join(root, "wt/dirty/a.txt"), RECORDED / 1000, RECORDED / 1000);
      const entries = planGc(options(root, now, clean.gitRaw));
      const plan = gcLines(root, entries);
      const reported = entries.flatMap(({ action }) => (action.kind === "report" ? action.files : []));
      const archive = archiveRef(root, join(root, "wt", "orphan"), now);
      const orphan = lines(git(join(root, "wt", "orphan"), "rev-parse", "HEAD").out);
      must(git(root, "update-ref", `${ARCHIVE_PREFIX}2000-01-01/old`, orphan));
      const applied = applyGc(root, entries, now, removing(clean.gitRaw));
      const recorded = git(root, "worktree", "list", "--porcelain").out.split("\n").filter((line) => line.startsWith("worktree "));
      const worktrees = recorded.map((line) => line.slice("worktree ".length).replace(`${root}/`, ""));
      const left = ["merged", "picked", "unmerged", "orphan", "expired", "dirty", "locked"].map((name) => existsSync(join(root, "wt", name)));
      const branches = lines(git(root, "branch", "--list", "merged", "picked", "unmerged", "expired").out);
      const archived = lines(git(root, "rev-parse", archive).out) === orphan;
      return { plan, reported, archive, results: applied.results.map((r) => r.ok), expired: applied.expired, worktrees, left, branches, archived };
    },
  },
  /** Tool branches with no worktree: a merged one, an unmerged one, a live story's unit branch, one a worktree uses, and a branch of no tool. */
  branches: {
    repo: BASE,
    setup: (s) => {
      const { git } = s;
      for (const branch of ["exp/done", "unit/story-a.U1", "feature"]) git("branch", branch);
      git("worktree", "add", "-q", "-b", "exp/open", "open");
      commitIn(s, "open", { "o.txt": "o\n" });
      git("worktree", "add", "-q", "-b", "exp/used", "used");
      git("worktree", "remove", "open");
    },
    run: ({ root, git, clean }) => {
      const entries = planBranches(root, options(root, new Date(RECORDED), clean.gitRaw).live, clean.gitRaw);
      const plan = branchLines(entries);
      const applied = applyBranches(root, entries, clean.gitRaw);
      const left = git(root, "branch", "--list", "exp/*", "feature").out.replace(/[ *+]/g, "").trim();
      return { plan, applied, left };
    },
  },
  /** Story `story-a`'s unit worktree, left with an uncommitted change by a phase that ended partway, idle 10 days; gc plans and applies at a launch. */
  ended: {
    repo: BASE,
    setup: (s) => {
      mkdirSync(join(s.root, "tmp", "worktrees"), { recursive: true });
      s.git("worktree", "add", "-q", "-b", "unit/story-a.C1", "tmp/worktrees/story-a.C1");
      writeFileSync(join(s.root, "tmp/worktrees/story-a.C1/a.txt"), "changed\n");
    },
    run: ({ root, clean }) => {
      const now = new Date(RECORDED + 10 * DAY);
      const entries = planGc(options(root, now, clean.gitRaw));
      const plan = gcLines(root, entries);
      applyGc(root, entries, now, removing(clean.gitRaw));
      return { plan, kept: existsSync(join(root, "tmp/worktrees/story-a.C1/a.txt")) };
    },
  },
  /** A worktree whose last commit is hours old. */
  fresh: {
    repo: BASE,
    setup: ({ git }) => {
      git("worktree", "add", "-q", "-b", "fresh", "fresh");
    },
    run: ({ root, clean }) => gcLines(root, planGc(options(root, new Date(RECORDED + 6 * 60 * 60 * 1000), clean.gitRaw))),
  },
});
