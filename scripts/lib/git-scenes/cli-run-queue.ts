/**
 * The git scenes of the runner's loop (`QueueRun`, `run-queue.ts`; `run-queue.test.ts`) (`git-scene.ts`): a world on a
 * clone running story alpha, whose gate reads a reused verify's commit, whose main moves while it runs (a rebase
 * before a phase, the merge's rounds, a conflict for the run merger), whose retro pack measures its commits' areas or
 * cannot read them, or whose merge meets another process's `index.lock`.
 */
import { mkdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";

import { QueueRun } from "../../run-queue.ts";
import { STORE_VERSION } from "../backlog-store.ts";
import { mainCheckout } from "../checkouts.ts";
import type { GitResult } from "../git-run.ts";
import { defineScenes, type Ignore, type SceneContext, type SceneSetup } from "../git-scene.ts";
import { MERGE_REBASES } from "../run-queue-phases.ts";
import { STORE_VERSION_FILE } from "../run-queue-reload.ts";
import { putStory, storyOf, world, type World, writeStoryFileOf, writeWorldFiles } from "../run-queue-world.ts";
import { SINCE_REUSE_REL, type SinceReuse } from "../verify-reuse.ts";

/**
 * Main's files: what git ignores (the world's run worktrees and the runner's `tmp/`), the store version file at this
 * code's version, which each merge reads, and a file main and the branch may both change.
 */
const BASE = { files: { ".gitignore": "wt/\ntmp/\n", [STORE_VERSION_FILE]: `{ "version": ${STORE_VERSION} }\n`, "scripts/x.ts": "x\n", "docs/meta/doc-style.md": "style\n" } };

const IGNORE: Ignore[] = [
  { path: "tmp", why: "the runner's merge lock holds its pid" },
  { path: "wt", why: "the run worktrees git checks out, which a replay holds only as the world makes them" },
];

/** Story alpha in its epic, committed on main and pushed. */
function alphaOnMain(s: SceneSetup): void {
  writeWorldFiles(mainCheckout(s.root), ["alpha"]);
  s.git("add", "--all");
  s.git("commit", "-q", "-m", "story alpha");
  s.git("push", "-q", "origin", "main");
}

/** Story alpha's world on the scene's repo, with usage 10. */
function alphaWorld(c: SceneContext): World {
  const w = world(["alpha"], { repo: { root: c.root, git: c.git, gitRaw: c.gitRaw } });
  w.usage = [10];
  return w;
}

/** A scene of story alpha's world: `run` gets the world and the scene's context. */
const alphaScene = <T>(run: (w: World, c: SceneContext) => Promise<T>) => ({ repo: BASE, origin: true, ignore: IGNORE, setup: alphaOnMain, run: (c: SceneContext) => run(alphaWorld(c), c) });

/** What a run gave: its exit code and the world. */
export type Ran = { w: World; exit: number };

/**
 * Alpha's run whose gate's verify passes on a reused full run with `testKeys` test keys, judged at the run worktree's
 * HEAD, or at main's commit when `atMain`, as `verify --since main --reuse` says there; gives each npm script the gate runs.
 */
const reuse = (testKeys: number, atMain = false) =>
  alphaScene(async (w, c): Promise<Ran & { runs: string[] }> => {
    const runs: string[] = [];
    w.npmHook = (cwd, script, args) => {
      runs.push([script, ...args].join(" "));
      if (script !== "verify" || args[0] !== "--since") return null;
      const head = c.git(cwd, "rev-parse", atMain ? "main" : "HEAD");
      if (!head.ok) throw new Error(head.out);
      const word: SinceReuse = { head: head.out, reusedFrom: "abc123abc123def", testKeys };
      mkdirSync(join(cwd, "tmp", "state"), { recursive: true });
      writeFileSync(join(cwd, SINCE_REUSE_REL), JSON.stringify(word));
      return true;
    };
    return { w, runs, exit: await new QueueRun(w.deps, { resume: false }).run() };
  });

/** Makes each of the world's git calls go through `around`, which runs it with `call`. */
function wrapGit(w: World, around: (cwd: string, args: string[], call: () => GitResult) => GitResult): void {
  const { git, gitRaw } = w.deps;
  w.deps.git = (cwd, ...args) => around(cwd, args, () => git(cwd, ...args));
  w.deps.gitRaw = (cwd, ...args) => around(cwd, args, () => gitRaw(cwd, ...args));
}

/** Runs git `args` in `cwd` through the scene's runner, throwing on a failure. */
function must(c: SceneContext, cwd: string, ...args: string[]): void {
  const r = c.git(cwd, ...args);
  if (!r.ok) throw new Error(`git ${args.join(" ")}: ${r.out}`);
}

/** Main changes `scripts/x.ts` to `text`, as a commit landing there does. */
const mainMoves = (w: World, text: string): void => w.commitFiles(w.root, { "scripts/x.ts": text }, `main moves: ${text.trim()}`);

/** The phases count at each rebase onto main in story alpha's run worktree, from here on. */
function rebasesOf(w: World): number[] {
  const wt = w.deps.worktree("alpha");
  const at: number[] = [];
  wrapGit(w, (cwd, args, call) => {
    if (cwd === wt && args.join(" ") === "rebase main") at.push(w.phases.length);
    return call();
  });
  return at;
}

/** Phase `phase` of alpha's commits `scripts/x.ts` as the branch's, and main changes it too once that phase has run: the next rebase conflicts. */
function conflictAfter(w: World, phase: number): void {
  w.workHook = (_id, name) => (name === String(phase) ? { "scripts/x.ts": "x on the branch\n" } : null);
  w.afterPhase = (n) => {
    if (n === phase) mainMoves(w, "x on main\n");
  };
}

/** The run merger's result is `result`; when it says rebased it has rebased alpha's run worktree for real, keeping the branch's side. */
function merger(w: World, c: SceneContext, result: { outcome: string; note: string }): void {
  const agent = w.deps.agent;
  w.deps.agent = async (launch) => {
    if (launch.role !== "run-merger") return agent(launch);
    if (result.outcome === "rebased") must(c, launch.cwd, "rebase", "-X", "theirs", "main");
    return { session: "m", exit: 0, result, log: "log" };
  };
}

/** Alpha's run with main moved after its last phase and then during each of the first `landings` rebases of its merge. */
const mergeMoves = (landings: number) =>
  alphaScene(async (w, c): Promise<Ran> => {
    let left = landings;
    w.afterPhase = (n) => {
      if (n === 2) mainMoves(w, "x moved 0\n");
    };
    const wt = w.deps.worktree("alpha");
    wrapGit(w, (cwd, args, call) => {
      const r = call();
      if (cwd === wt && args.join(" ") === "rebase main" && left > 0) mainMoves(w, `x moved ${landings - --left}\n`);
      return r;
    });
    return { w, exit: await new QueueRun(w.deps, { resume: false }).run() };
  });

/** The run merger settles the conflict between phases 1 and 2 with `outcome`. */
const mergerBetween = (outcome: string) =>
  alphaScene(async (w, c): Promise<Ran> => {
    conflictAfter(w, 1);
    merger(w, c, { outcome, note: "both sides changed X" });
    return { w, exit: await new QueueRun(w.deps, { resume: false }).run() };
  });

/** Alpha's retro pack as the retro launch finds it (the merge removes the run worktree after), once it has run. */
function retroPack(w: World): () => string {
  let pack: string | null = null;
  const agent = w.deps.agent;
  w.deps.agent = async (launch) => {
    if (launch.role === "retro") pack = readFileSync(join(w.deps.worktree("alpha"), "tmp", "state", "full-runs", "alpha-retro-pack.md"), "utf8");
    return agent(launch);
  };
  return () => {
    if (pack === null) throw new Error("the retro never ran");
    return pack;
  };
}

/** Writes `lines` lines of `x` as a file's text. */
const linesOf = (lines: number): string => "x\n".repeat(lines);

export const SCENES = defineScenes("cli-run-queue", {
  /** The reused full run holds no test key and was judged at the run's HEAD. */
  reuseSkips: reuse(0),
  /** The reused full run holds a test key. */
  reuseKeys: reuse(1),
  /** The reused full run was judged at main's commit, not the run's. */
  reuseElsewhere: reuse(0, true),
  /** Main moves after the last phase and conflicts with the branch; the run merger gives no result, so the user must settle it. */
  mergeConflict: alphaScene(async (w): Promise<Ran> => {
    conflictAfter(w, 2);
    w.usage = [12, 15, 15, 20, 20, 21, 21, 21, 21, 23];
    return { w, exit: await new QueueRun(w.deps, { resume: false }).run() };
  }),
  /** Main moves while phase 1 runs, changing a file the branch does not; counts the merge's verify runs. */
  rebaseBeforePhase: alphaScene(async (w): Promise<Ran & { rebases: number[]; verifies: number }> => {
    let verifies = 0;
    w.npmHook = (_cwd, script, args) => {
      // The merge's verify; the gate after a handoff runs `verify --since main`.
      if (script === "verify" && !args.length) verifies++;
      return null;
    };
    w.afterPhase = (n) => {
      if (n === 1) mainMoves(w, "x on main\n");
    };
    const rebases = rebasesOf(w);
    const exit = await new QueueRun(w.deps, { resume: false }).run();
    return { w, exit, rebases, verifies };
  }),
  /** Main moves after the last phase and once during the merge's rebase. */
  mergeMovesOnce: mergeMoves(1),
  /** Main moves after the last phase and during each of the merge's rebases. */
  mergeMovesEach: mergeMoves(MERGE_REBASES),
  /** The rebase before phase 2 conflicts, and the run merger rebases. */
  mergerRebased: mergerBetween("rebased"),
  /** The rebase before phase 2 conflicts, and the run merger stops. */
  mergerStopped: mergerBetween("stopped"),
  /**
   * Main moves as alpha's worktree is made, which holds an edit to `docs/meta/doc-style.md` until phase 1 commits it;
   * phase 1's report has no outcome, so the story stops there and its rest runs on --resume.
   */
  restNoRebase: alphaScene(async (w): Promise<Ran & { stop: string | undefined; rebases: number[] }> => {
    const style = { "docs/meta/doc-style.md": "style edited\n" };
    // Once the take-up has brought the new run worktree up to main, main moves and the worktree's file is edited.
    let once = true;
    wrapGit(w, (cwd, args, call) => {
      const r = call();
      if (!once || cwd !== w.deps.worktree("alpha") || args.join(" ") !== "merge --ff-only main") return r;
      once = false;
      mainMoves(w, "x on main\n");
      // Under replay the run worktree holds no checkout: the file's folder is made first.
      mkdirSync(join(cwd, "docs/meta"), { recursive: true });
      writeFileSync(join(cwd, "docs/meta/doc-style.md"), style["docs/meta/doc-style.md"]);
      return r;
    });
    w.workHook = (_id, phase) => (phase === "1" ? style : null);
    w.outcomes = [""];
    const rebases = rebasesOf(w);
    const exit = await new QueueRun(w.deps, { resume: false }).run();
    const stop = w.story("alpha").stop?.reason;
    await new QueueRun(w.deps, { resume: true }).run();
    return { w, exit, stop, rebases };
  }),
  /**
   * Alpha, declaring area `tooling`, changes the engine past the line limit and the learner in one line in phase 1;
   * an optimization commit after phase 2 changes a workflow page.
   */
  areas: {
    repo: BASE,
    origin: true,
    ignore: IGNORE,
    setup: (s: SceneSetup) => {
      writeWorldFiles(mainCheckout(s.root), ["alpha"]);
      writeStoryFileOf(mainCheckout(s.root), storyOf("alpha", { areas: ["tooling"] }));
      s.git("add", "--all");
      s.git("commit", "-q", "-m", "story alpha");
      s.git("push", "-q", "origin", "main");
    },
    run: async (c: SceneContext): Promise<Ran & { pack: string }> => {
      const w = alphaWorld(c);
      putStory(w.root, storyOf("alpha", { areas: ["tooling"] }));
      w.workHook = (_id, phase) => (phase === "1" ? { "src/interpret/solve.ts": linesOf(41), "src/tts/say.ts": linesOf(1) } : null);
      w.afterPhase = (n) => {
        if (n === 2) w.commitFiles(w.deps.worktree("alpha"), { ".claude/agents/worker.md": linesOf(90) }, "optimization OPT-1: a tip");
      };
      const pack = retroPack(w);
      const exit = await new QueueRun(w.deps, { resume: false }).run();
      return { w, exit, pack: pack() };
    },
  },
  /** Main is renamed away while the retro pack reads the story's commits (`log main..HEAD`), and back after. */
  logFails: alphaScene(async (w, c): Promise<Ran & { pack: string }> => {
    let once = true;
    wrapGit(w, (cwd, args, call) => {
      if (!once || !args.includes("log") || !args.includes("--no-merges")) return call();
      once = false;
      must(c, c.root, "branch", "-m", "main", "trunk");
      const r = call();
      must(c, c.root, "branch", "-m", "trunk", "main");
      return r;
    });
    const pack = retroPack(w);
    const exit = await new QueueRun(w.deps, { resume: false }).run();
    return { w, exit, pack: pack() };
  }),
  /** Another process holds main's `.git/index.lock` at the merge, and lets it go at the runner's first pause. */
  indexLock: alphaScene(async (w): Promise<Ran> => {
    const lock = join(w.root, ".git", "index.lock");
    let once = true;
    wrapGit(w, (cwd, args, call) => {
      if (once && cwd === w.root && args[0] === "merge") [once] = [false, writeFileSync(lock, "")];
      return call();
    });
    const pause = w.deps.pause;
    w.deps.pause = (ms) => {
      rmSync(lock, { force: true });
      pause(ms);
    };
    return { w, exit: await new QueueRun(w.deps, { resume: false }).run() };
  }),
});
