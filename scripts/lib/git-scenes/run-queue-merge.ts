/**
 * The git scenes of the runner's merge (`merge` and `runPhases`, `run-queue-phases.ts`; `run-queue-merge.test.ts`)
 * (`git-scene.ts`): a world on a clone whose stories are at `finishing`, each run worktree made from main with a commit
 * of its own. The merge lock and a recorded retro; what a merge records; a stop or a crash after `git merge` lands,
 * resumed; a finished epic; and finishing only on evidence. A refusal is git's own, staged for one call: a lock file git finds, an untracked
 * file in the worktree, a hook.
 */
import { chmodSync, existsSync, mkdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { setTimeout as sleep } from "node:timers/promises";

import { QueueRun } from "../../run-queue.ts";
import type { StoryState } from "../backlog.ts";
import { phaseStep } from "../backlog-schemas.ts";
import { seedState } from "../backlog-store-seed.ts";
import { mainCheckout, type RunCheckout } from "../checkouts.ts";
import { defineScenes, type Ignore, must, type SceneContext, type SceneSetup } from "../git-scene.ts";
import type { GitResult } from "../git-run.ts";
import { epicFile, epicPath, phaseName } from "../plan-paths.ts";
import { narrow, stopOf } from "../run-queue-life.ts";
import { merge, optimizeMerged, runPhases } from "../run-queue-phases.ts";
import { sendCommand } from "../run-queue-store.ts";
import { putStory, SEEDED_VERSION_FILE, storyOf, world, type World, writeStoryFileOf, writeWorldFiles } from "../run-queue-world.ts";
import { holderOf } from "../live-process.mjs";
import { holderLines, mergeLockPath, mergeLockPoll } from "../runner-lock.ts";

/** A pid no process has: above the kernel's largest (/proc/sys/kernel/pid_max), so a liveness check finds it dead with no process started to die. */
export const DEAD_PID = 2 ** 30;

/**
 * Main's files: what git ignores (the world's run worktrees and the runner's `tmp/`), and the store version file at
 * this code's version, which each merge reads.
 */
const BASE = { files: { ".gitignore": "wt/\ntmp/\n", ...SEEDED_VERSION_FILE } };

const IGNORE: Ignore[] = [
  { path: "tmp", why: "the runner's merge lock holds its pid" },
  { path: "wt", why: "the run worktrees git checks out, which a replay holds only as the world makes them" },
];

/** The world's files for stories `ids` committed on main and pushed. */
function onMain(ids: string[]): (s: SceneSetup) => void {
  return (s) => {
    writeWorldFiles(mainCheckout(s.root), ids);
    s.git("add", "--all");
    s.git("commit", "-q", "-m", "the world's stories");
    s.git("push", "-q", "origin", "main");
  };
}

/** A world on the scene's repo holding stories `ids`. */
const worldOn = (c: SceneContext, ids: string[] = ["alpha"]): World => world(ids, { repo: { root: c.root, git: c.git, gitRaw: c.gitRaw } });

/** Story `id` of `w` at `finishing` with `state`; its run worktree made from main, with a commit of its own on `run/<id>`. */
function finish(w: World, id: string, state: StoryState): RunCheckout {
  seedState(w.root, id, state, "finishing");
  const made = w.deps.makeWorktree(id);
  if (!made.ok) throw new Error(`makeWorktree ${id}: ${made.out}`);
  const wt = w.deps.worktree(id);
  w.commitFiles(wt, {}, `${id}'s work`);
  return wt;
}

/** Commits on main everything written there since its last commit. */
function commitMain(c: SceneContext, message: string): void {
  for (const r of [c.git(c.root, "add", "--all"), c.git(c.root, "commit", "-q", "-m", message)]) if (!r.ok) throw new Error(r.out);
}

/** Wraps both of `w`'s git runners: `fault` sees each call first, with the call itself to make. */
function wrapGit(w: World, fault: (cwd: string, args: string[], call: () => GitResult) => GitResult): void {
  const { git, gitRaw } = w.deps;
  w.deps.git = (cwd, ...args) => fault(cwd, args, () => git(cwd, ...args));
  w.deps.gitRaw = (cwd, ...args) => fault(cwd, args, () => gitRaw(cwd, ...args));
}

/** Makes the first call `match` picks with `file` written (git then finds it in its way), and deletes it after. */
function inTheWay(w: World, match: (cwd: string, args: string[]) => boolean, file: () => string): void {
  let fired = false;
  wrapGit(w, (cwd, args, call) => {
    if (fired || !match(cwd, args)) return call();
    fired = true;
    mkdirSync(dirname(file()), { recursive: true });
    writeFileSync(file(), "in the way\n");
    try {
      return call();
    } finally {
      rmSync(file(), { force: true });
    }
  });
}

/** Throws a crash, as a killed process ends, at the first call `match` picks, before it runs. */
function crashAt(w: World, match: (cwd: string, args: string[]) => boolean): void {
  let fired = false;
  wrapGit(w, (cwd, args, call) => {
    if (fired || !match(cwd, args)) return call();
    fired = true;
    throw new Error("crash");
  });
}

/** `run`'s error, or null when it resolved. */
async function errorOf(run: Promise<unknown>): Promise<Error | null> {
  try {
    await run;
    return null;
  } catch (e) { // fallback: the merge's stop is what the scene reports
    return e as Error;
  }
}

/** Writes the merge lock of `w`'s main checkout, naming `pid`. */
function lockNaming(w: World, pid: number): string {
  const file = mergeLockPath(w.root);
  mkdirSync(dirname(file), { recursive: true });
  writeFileSync(file, `${pid}\nsince 2026-12-05T00:00:00.000Z\n${holderLines(holderOf(pid))}`);
  return file;
}

/** A story's spent entries. */
type Spent = NonNullable<StoryState["spent"]>;

/** The spent entries of a story whose retro and optimize are recorded, after its first phase. */
const SPENT: Spent = [{ step: phaseStep(phaseName("1")), points: 2 }, { step: "retro", points: 1 }, { step: "optimize", points: 0.5 }];
/** The spent entries of the crash and resume scenes: a retro and an optimize recorded. */
const RECORDED: Spent = [{ step: "retro", points: 1 }, { step: "optimize", points: 0.5 }];

/** Merges story `id` of `w`, as a fresh runner process does when `resume`: it clears the stop an earlier pass left, then goes on. */
function merging(w: World, id = "alpha", resume = false): Promise<void> {
  if (resume && stopOf(w.run(id).life)) sendCommand(w.root, { kind: "stop-cleared", id }, "runner");
  return merge(new QueueRun(w.deps, { resume }), id);
}

/** What a resumed scene keeps: the world, alpha's worktree, each run's error, and alpha's file states between the runs. */
type Resumed = { w: World; wt: RunCheckout; first: Error | null; second: Error | null };

/** The side of the epic scene each story stands for, by its id. */
export const EPIC_SIDES = ["other", "standing", "onbranch", "onmain", "nofile"] as const;

/** A standing epic's file. */
const STANDING = "# Epic\n\n**Status:** READY\n**Priority:** 1\n**Standing:** stories 1\n\n## Problem\n";
/** An epic whose file holds *Decided by agent* prose, as an older epic may: closing it copies the prose nowhere. */
const DECIDED = "# Epic\n\n**Status:** READY, 2026-12-01. *Decided by agent* (`alpha.md`): 2026-12-02, a choice (high, not flagged, `abc123`).\n\n**Priority:** 1\n\n## Problem\n";

const crashSetup = { repo: BASE, origin: true, ignore: IGNORE, setup: onMain(["alpha"]) } as const;

export const SCENES = defineScenes("run-queue-merge", {
  /** Alpha stopped after its retro was skipped and resumed: the skip was recorded, then a stop came before the merge. */
  resumed: {
    ...crashSetup,
    run: async (c) => {
      const w = worldOn(c);
      finish(w, "alpha", {
        stops: 1,
        spent: [
          { step: "planning", points: 1, usd: 1.5 },
          { step: phaseStep(phaseName("1")), points: 2, usd: 0.8 },
          { step: "retro", points: 0, usd: 0, skipped: "small: $2.30, no incident" },
        ],
      });
      await merging(w, "alpha", true);
      return w;
    },
  },
  /** Alpha merged, its retro and optimize recorded. */
  moves: {
    ...crashSetup,
    run: async (c) => {
      const w = worldOn(c);
      const wt = finish(w, "alpha", { spent: SPENT });
      await merging(w);
      return { w, wt };
    },
  },
  /** Alpha's merge, with a `pre-commit` hook that refuses every commit (the scene's own skip it). */
  commitRefused: {
    ...crashSetup,
    setup: (s) => {
      onMain(["alpha"])(s);
      const hook = join(s.root, ".git", "hooks", "pre-commit");
      mkdirSync(dirname(hook), { recursive: true });
      writeFileSync(hook, "#!/bin/sh\necho 'error: something refused' >&2\nexit 1\n");
      chmodSync(hook, 0o755);
    },
    run: async (c) => {
      const w = worldOn(c);
      const wt = finish(w, "alpha", { spent: SPENT });
      return { w, wt, error: await errorOf(merging(w)) };
    },
  },
  /** Alpha's branch changes `docs/backlog/follow-ups.md`, which main's checkout has edited by hand. */
  dirtyMain: {
    ...crashSetup,
    setup: (s) => {
      onMain(["alpha"])(s);
      s.commit({ "docs/backlog/follow-ups.md": "follow-ups\n" }, "follow-ups");
    },
    run: async (c) => {
      const w = worldOn(c);
      const wt = finish(w, "alpha", { spent: SPENT });
      w.commitFiles(wt, { "docs/backlog/follow-ups.md": "follow-ups on the branch\n" }, "alpha changes the follow-ups");
      writeFileSync(join(c.root, "docs/backlog/follow-ups.md"), "follow-ups by hand\n");
      return { w, error: await errorOf(merging(w)) };
    },
  },
  /**
   * Three stories merged in turn: alpha with no retro recorded, whose retro exits 2; beta with a retro recorded with
   * exit 0; gamma with a retro recorded with no exit.
   */
  retroExits: {
    ...crashSetup,
    setup: onMain(["alpha", "beta", "gamma"]),
    run: async (c) => {
      const w = worldOn(c, ["alpha", "beta", "gamma"]);
      const cases: [string, number, Spent][] = [
        ["alpha", 2, [{ step: phaseStep(phaseName("1")), points: 2 }]],
        ["beta", 0, [{ step: "retro", points: 1, exit: 0 }]],
        ["gamma", 0, [{ step: "retro", points: 1 }]],
      ];
      for (const [id, exit, spent] of cases) {
        w.retroExit = exit;
        finish(w, id, { spent });
        // The local runner's end (`LocalMode.finishEnd`): the merge, then the optimize after it.
        const tr = new QueueRun(w.deps, { resume: false });
        await merge(tr, id, { optimize: true });
        await optimizeMerged(tr, id);
      }
      return w;
    },
  },
  /**
   * Alpha's merge while the lock names `process.ppid`, a live pid: what held 50 ms on (whether the merge settled,
   * alpha's state), then the merge once the lock is removed.
   */
  lockLive: {
    ...crashSetup,
    run: async (c) => {
      const poll = mergeLockPoll.ms;
      mergeLockPoll.ms = 5;
      try {
        const w = worldOn(c);
        finish(w, "alpha", { spent: SPENT });
        const file = lockNaming(w, process.ppid);
        let settled = false;
        const done = merging(w).finally(() => (settled = true));
        await sleep(50);
        const held = { settled, status: w.story("alpha").status };
        rmSync(file);
        await done;
        return { w, held, lock: existsSync(file) };
      } finally {
        mergeLockPoll.ms = poll;
      }
    },
  },
  /**
   * Alpha's merge in two passes, each waiting on a lock that names `process.ppid`, a live pid, until 20 ms after the
   * merge logs its wait: the first pass's fold fails, and the second goes on from the fold. `held` is how long each pass
   * held the lock after it saw the log, in whole ms rounded down by the monotonic clock the merge times its wait by,
   * which bounds the merge's wait: a 20 ms timer can end sooner by that clock.
   */
  lockTwice: {
    ...crashSetup,
    run: async (c) => {
      const poll = mergeLockPoll.ms;
      mergeLockPoll.ms = 5;
      try {
        const w = worldOn(c);
        finish(w, "alpha", { spent: RECORDED });
        let fail = true;
        w.npmHook = (_cwd, script) => {
          if (script !== "fold-run-state" || !fail) return null;
          fail = false;
          return false;
        };
        const heldLines = (): number => w.lines.filter((l) => l.includes("merge lock held")).length;
        const pass = async (): Promise<{ run: Error | null; held: number }> => {
          const file = lockNaming(w, process.ppid);
          const before = heldLines();
          const run = errorOf(merging(w, "alpha", true));
          while (heldLines() === before) await sleep(1);
          const seen = performance.now();
          await sleep(20);
          const held = Math.floor(performance.now() - seen);
          rmSync(file);
          return { run: await run, held };
        };
        const one = await pass();
        const two = await pass();
        return { w, first: one.run, second: two.run, held: [one.held, two.held] };
      } finally {
        mergeLockPoll.ms = poll;
      }
    },
  },
  /** Alpha's merge while the lock names a dead pid. */
  lockDead: {
    ...crashSetup,
    run: async (c) => {
      const w = worldOn(c);
      finish(w, "alpha", { spent: SPENT });
      lockNaming(w, DEAD_PID);
      await merging(w);
      return { w, lock: existsSync(mergeLockPath(w.root)) };
    },
  },
  /**
   * Four stories merged in turn: alpha's main ahead of `origin/main`; beta's pushed by another process right after
   * its merge, so it is not; gamma's refused by origin's `pre-receive` hook; delta's merged with no push
   * (`--no-push`). Gives each one's pushes.
   */
  pushes: {
    ...crashSetup,
    setup: onMain(["alpha", "beta", "gamma", "delta"]),
    run: async (c) => {
      const w = worldOn(c, ["alpha", "beta", "gamma", "delta"]);
      const pushes = (): string[][] => w.mainGit.filter((a) => a[0] === "push");
      const by: Record<string, string[][]> = {};
      for (const id of ["alpha", "beta", "gamma", "delta"]) {
        if (id === "beta") {
          wrapGit(w, (cwd, args, call) => {
            const r = call();
            if (cwd === w.root && args[0] === "merge" && args.at(-1) === "run/beta" && r.ok) must(c.git(c.root, "push", "-q", "origin", "main"));
            return r;
          });
        }
        if (id === "gamma") {
          const hook = join(c.origin!, "hooks", "pre-receive");
          mkdirSync(dirname(hook), { recursive: true });
          writeFileSync(hook, "#!/bin/sh\necho 'main is frozen' >&2\nexit 1\n");
          chmodSync(hook, 0o755);
        }
        finish(w, id, { spent: SPENT });
        const before = pushes().length;
        await (id === "delta" ? merge(new QueueRun(w.deps, { resume: false }), id, { push: false }) : merging(w, id));
        by[id] = pushes().slice(before);
      }
      return { w, pushes: by };
    },
  },
  /**
   * Alpha's branch adds a three-line `src/alpha.ts`, and main gains a five-line `src/main-only.ts` after the branch
   * forked, so the merge's rebase brings main's commit onto the branch before the merge.
   */
  rebased: {
    ...crashSetup,
    run: async (c) => {
      const w = worldOn(c);
      const wt = finish(w, "alpha", { spent: SPENT });
      w.commitFiles(wt, { "src/alpha.ts": "a1\na2\na3\n" }, "alpha adds its code");
      mkdirSync(join(c.root, "src"), { recursive: true });
      writeFileSync(join(c.root, "src/main-only.ts"), "m1\nm2\nm3\nm4\nm5\n");
      commitMain(c, "main gains its own code");
      await merging(w);
      return w;
    },
  },
  /** Alpha merged while git refuses the diff of its merge commit against its first parent. */
  changesUnread: {
    ...crashSetup,
    run: async (c) => {
      const w = worldOn(c);
      finish(w, "alpha", { spent: SPENT });
      wrapGit(w, (cwd, args, call) => (cwd === w.root && args[0] === "diff" && args.at(-2)?.endsWith("^1") ? { ok: false, out: "fatal: the disk went away", reason: "other" } : call()));
      await merging(w);
      return w;
    },
  },
  /** Alpha's merge crashes at its first `rev-parse HEAD`, before anything is recorded, and is resumed. */
  crashBefore: {
    ...crashSetup,
    run: async (c): Promise<Resumed & { at: number }> => {
      const w = worldOn(c);
      const wt = finish(w, "alpha", { spent: RECORDED });
      crashAt(w, (_cwd, args) => args.join(" ") === "rev-parse HEAD");
      const first = await errorOf(merging(w, "alpha", true));
      const at = w.mainGit.length;
      return { w, wt, first, at, second: await errorOf(merging(w, "alpha", true)) };
    },
  },
  /**
   * Alpha's `git merge` refused once, by a merge another session left unconcluded on main (`MERGE_HEAD`; a lock or a
   * file in the way would be retried as busy), then resumed: gives where the story's file and the epic's were between
   * the runs.
   */
  mergeRefused: {
    ...crashSetup,
    run: async (c) => {
      const w = worldOn(c);
      const wt = finish(w, "alpha", { spent: RECORDED });
      inTheWay(w, (cwd, args) => cwd === w.root && args[0] === "merge" && args[1] === "--no-ff", () => join(c.root, ".git", "MERGE_HEAD"));
      const first = await errorOf(merging(w, "alpha", true));
      const epic = "docs/backlog/epics/alpha-epic.md";
      const between = {
        commits: [...w.commits],
        wtDone: existsSync(join(wt, "docs/backlog/done/alpha.md")),
        mainDone: existsSync(join(w.root, "docs/backlog/done/alpha.md")),
        epic: [existsSync(join(wt, epic)), existsSync(join(w.root, epic))],
        status: w.story("alpha").status,
      };
      return { w, wt, first, between, second: await errorOf(merging(w, "alpha", true)) };
    },
  },
  /** Alpha's fold fails once, then the merge is resumed: gives the npm scripts run, and what held between the runs. */
  foldFails: {
    ...crashSetup,
    run: async (c) => {
      const w = worldOn(c);
      const wt = finish(w, "alpha", { spent: RECORDED });
      const npm: string[] = [];
      let fail = true;
      w.npmHook = (_cwd, script) => {
        npm.push(script);
        if (script !== "fold-run-state" || !fail) return null;
        fail = false;
        return false;
      };
      const first = await errorOf(merging(w, "alpha", true));
      const between = { wt: existsSync(wt), worktreeCalls: w.mainGit.filter((a) => a[0] === "worktree").length, step: narrow(w.run("alpha"), "finishing").life.end?.step, status: w.story("alpha").status };
      return { w, wt, npm, first, between, second: await errorOf(merging(w, "alpha", true)) };
    },
  },
  /** Alpha's `git worktree remove` refused once, by an untracked file in the worktree, then resumed. */
  removeRefused: {
    ...crashSetup,
    run: async (c) => {
      const w = worldOn(c);
      const wt = finish(w, "alpha", { spent: RECORDED });
      inTheWay(w, (cwd, args) => cwd === w.root && args[0] === "worktree", () => join(wt, "stray.txt"));
      const npm: string[] = [];
      w.npmHook = (_cwd, script) => (npm.push(script), null);
      const first = await errorOf(merging(w, "alpha", true));
      const step = narrow(w.run("alpha"), "finishing").life.end?.step;
      return { w, wt, npm, first, step, second: await errorOf(merging(w, "alpha", true)) };
    },
  },
  /** Alpha's `git branch -d` refused once, by a lock file on the branch's ref, then resumed. */
  branchRefused: {
    ...crashSetup,
    run: async (c) => {
      const w = worldOn(c);
      const wt = finish(w, "alpha", { spent: RECORDED });
      inTheWay(w, (cwd, args) => cwd === w.root && args[0] === "branch", () => join(c.root, ".git", "refs", "heads", "run", "alpha.lock"));
      const first = await errorOf(merging(w, "alpha", true));
      return { w, wt, first, second: await errorOf(merging(w, "alpha", true)) };
    },
  },
  /**
   * Alpha's merge crashes at the first call on main after `git merge`, then is resumed: gives main as it was before the
   * merge, the branch's tip as merged, and the journal's end between the runs.
   */
  crashAfterMerge: {
    ...crashSetup,
    run: async (c) => {
      const w = worldOn(c);
      const wt = finish(w, "alpha", { spent: RECORDED });
      const main = c.git(c.root, "rev-parse", "main").out;
      let merged = false;
      crashAt(w, (cwd, args) => {
        if (merged && cwd === w.root) return true;
        if (cwd === w.root && args[0] === "merge" && args[1] === "--no-ff") merged = true;
        return false;
      });
      const first = await errorOf(merging(w, "alpha", true));
      const end = narrow(w.run("alpha"), "finishing").life.end;
      // The branch's tip as merged: past the story's last commit, made in the merge.
      const tip = c.git(c.root, "rev-parse", "run/alpha").out;
      return { w, wt, main, tip, first, end, second: await errorOf(merging(w, "alpha", true)) };
    },
  },
  /**
   * Alpha merged into main and its worktree removed by hand, with its journal at the cleanup: gives the npm scripts
   * the resumed merge ran.
   */
  atCleanup: {
    ...crashSetup,
    run: async (c) => {
      const w = worldOn(c);
      const wt = finish(w, "alpha", { spent: RECORDED });
      const main = c.git(c.root, "rev-parse", "main").out;
      const tip = c.git(c.root, "rev-parse", "run/alpha").out;
      must(c.git(c.root, "merge", "-q", "--no-ff", "--no-edit", "-m", "alpha: merge run/alpha", "run/alpha"));
      must(c.git(c.root, "worktree", "remove", wt));
      // A replay removes no worktree.
      rmSync(wt, { recursive: true, force: true });
      sendCommand(w.root, { kind: "step-begun", id: "alpha", step: "cleanup", main, tip, at: "2026-12-05T10:00:00.000Z" }, "runner");
      const npm: string[] = [];
      w.npmHook = (_cwd, script) => (npm.push(script), null);
      await merging(w, "alpha", true);
      return { w, npm };
    },
  },
  /**
   * Five stories merged in turn, each the only story of its epic but for its side: \`other\`'s epic has another open
   * story on main; \`standing\`'s is a standing epic; \`onbranch\`'s has a story committed on the branch alone, and
   * \`onmain\`'s on main alone since the fork; \`nofile\`'s epic has no file. Gives each one's status, whether its epic's
   * file is in main after, the paths of its one commit on its run branch, and its finished-epic lines.
   */
  epicKept: {
    ...crashSetup,
    setup: onMain([...EPIC_SIDES]),
    run: async (c) => {
      const w = worldOn(c, [...EPIC_SIDES]);
      const sides: Record<string, { status: string; epicInMain: boolean; last: string[][]; finished: string[] }> = {};
      for (const id of EPIC_SIDES) {
        const epic = `${id}-epic.md`;
        const file = epicPath(w.root, epicFile(epic));
        const rest = storyOf(`${id}-rest`, { epic, priority: null });
        if (id === "other") putStory(w.root, storyOf(`${id}-beta`, { epic, status: "planned" }), { phases: ["P1"], phase: "P1" });
        if (id === "standing") writeFileSync(file, STANDING);
        if (id === "nofile") rmSync(file);
        if (id !== "onbranch" && id !== "onmain") commitMain(c, `${id}'s epic`);
        const wt = finish(w, id, { spent: [{ step: phaseStep(phaseName("1")), points: 2 }, { step: "retro", points: 1, exit: 0 }, { step: "optimize", points: 0.5 }] });
        if (id === "onbranch") {
          writeStoryFileOf(wt, rest);
          const path = `docs/backlog/stories/${rest.id}.md`;
          w.commitFiles(wt, { [path]: readFileSync(join(wt, path), "utf8") }, `${id} carries a story over`);
        }
        if (id === "onmain") {
          putStory(w.root, rest);
          commitMain(c, `${id}'s epic gets a story`);
        }
        const at = w.git.length;
        await merging(w, id);
        sides[id] = {
          status: w.story(id).status,
          epicInMain: existsSync(file),
          last: w.git.slice(at).filter((g) => g.cwd === wt && g.args[0] === "commit").map((g) => g.args.slice(g.args.indexOf("--") + 1)),
          finished: w.lines.filter((l) => l.includes(`${epic} is finished`)),
        };
      }
      return sides;
    },
  },
  /** Alpha, the last story of its epic, whose file holds *Decided by agent* prose, merged. */
  epicDecided: {
    ...crashSetup,
    run: async (c) => {
      const w = worldOn(c);
      writeFileSync(epicPath(w.root, epicFile("alpha-epic.md")), DECIDED);
      commitMain(c, "alpha's epic decided");
      const wt = finish(w, "alpha", { spent: [{ step: phaseStep(phaseName("1")), points: 2 }, { step: "retro", points: 1, exit: 0 }, { step: "optimize", points: 0.5 }] });
      await merging(w);
      return { w, last: w.git.filter((g) => g.cwd === wt && g.args[0] === "commit").map((g) => g.args.slice(g.args.indexOf("--") + 1)) };
    },
  },
  /** Alpha running its phase P2 with both phases finished and its run worktree removed by hand: `runPhases`' error. */
  wtGone: {
    ...crashSetup,
    run: async (c) => {
      const w = worldOn(c);
      seedState(w.root, "alpha", { phases: ["P1", "P2"], phase: "P2", finished: ["P1", "P2"] }, "running");
      if (!w.deps.makeWorktree("alpha").ok) throw new Error("makeWorktree alpha");
      rmSync(w.deps.worktree("alpha"), { recursive: true });
      return { w, error: await errorOf(runPhases(new QueueRun(w.deps, { resume: true }), "alpha")) };
    },
  },
  /** Alpha running its phase P2 with both phases finished and its run worktree there: `runPhases`' error. */
  phasesDone: {
    ...crashSetup,
    run: async (c) => {
      const w = worldOn(c);
      seedState(w.root, "alpha", { phases: ["P1", "P2"], phase: "P2", finished: ["P1", "P2"] }, "running");
      if (!w.deps.makeWorktree("alpha").ok) throw new Error("makeWorktree alpha");
      return { w, error: await errorOf(runPhases(new QueueRun(w.deps, { resume: true }), "alpha")) };
    },
  },
});
