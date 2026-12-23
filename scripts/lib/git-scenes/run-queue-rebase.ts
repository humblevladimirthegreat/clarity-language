/**
 * The git scenes of the rebase onto main (`rebaseOntoMain`, `run-queue-phases.ts`) (`git-scene.ts`): story alpha's run
 * worktree `wt/alpha` inside the repo, rebased as the merge does, in a run-queue world whose git is the scene's. A
 * main gone (merge-base fails), a run worktree whose base main's checkout lacks (the diff of main fails), and a branch
 * that conflicts with main: refused while its tree is dirty, and handed to the run merger three times.
 */
import { join } from "node:path";

import { QueueRun } from "../../run-queue.ts";
import { STORE_VERSION } from "../backlog-store.ts";
import { seedState } from "../backlog-store-seed.ts";
import { defineScenes, type SceneContext, type SceneSetup } from "../git-scene.ts";
import { SlotEnd, type StopScope } from "../run-queue-modes.ts";
import { rebaseOntoMain } from "../run-queue-phases.ts";
import { STORE_VERSION_FILE } from "../run-queue-reload.ts";
import { world, type World } from "../run-queue-world.ts";

/** Story alpha's run worktree, inside the repo and ignored by it. */
const WT = "wt/alpha";

/** What a rebase left: its world, the run, the worktree, main's changed paths or the error it stopped with, the git calls made, and the scope of its stop (none, or the one its `SlotEnd` ended). */
export type Rebased = { w: World; tr: QueueRun; wt: string; changed: string[] | null; error: Error | null; calls: string[]; stops: StopScope[] };

/**
 * Rebases story alpha's run worktree `<root>/wt/alpha` onto main as the merge does, in a world whose story alpha is at
 * `finishing`. Its git is the scene's, run in the scene's repo for the world's main checkout; `merger` is the run
 * merger's result file.
 */
async function rebasing({ root, git, gitRaw }: SceneContext, merger: unknown = null): Promise<Rebased> {
  const w = world(["alpha"]);
  seedState(w.root, "alpha", {}, "finishing");
  const wt = join(root, WT);
  const calls: string[] = [];
  const at = (cwd: string): string => (cwd === w.root ? root : cwd);
  w.deps.git = (cwd, ...args) => {
    calls.push(args.join(" "));
    return git(at(cwd), ...args);
  };
  w.deps.gitRaw = (cwd, ...args) => {
    calls.push(args.join(" "));
    return gitRaw(at(cwd), ...args);
  };
  const agent = w.deps.agent;
  w.deps.agent = async (launch) => {
    const run = await agent(launch);
    return launch.role === "run-merger" ? { ...run, result: merger } : run;
  };
  const tr = new QueueRun(w.deps, { resume: false });
  const ran = { w, tr, wt, calls };
  try {
    return { ...ran, changed: (await rebaseOntoMain(tr, "alpha", wt, "rebase")).changed, error: null, stops: [] };
  } catch (e) { // fallback: the stop is what the scene reports
    const stops: StopScope[] = e instanceof SlotEnd && (e.kind === "story-stop" || e.kind === "stop") ? [e.kind === "story-stop" ? "story" : "runner"] : [];
    return { ...ran, changed: null, error: e as Error, stops };
  }
}

/**
 * Run branch `run/alpha` in `wt/alpha` changes `a.ts`; main then changes it too, with `docs/a b.md` and `scripts/x.ts`,
 * in story beta's commit, and once more in a hand commit.
 */
function conflicting({ git, commit, write }: SceneSetup): void {
  git("worktree", "add", "-q", "-b", "run/alpha", WT);
  write({ [`${WT}/a.ts`]: "a on the branch\n" });
  git("-C", WT, "commit", "-q", "-am", "branch");
  commit({ "a.ts": "a on main\n", "docs/a b.md": "doc on main\n", "scripts/x.ts": "x on main\n" }, "beta: main moves");
  commit({ "a.ts": "a on main, by hand\n" }, "a hand edit");
}

const BASE = { files: { ".gitignore": "wt/\n", "a.ts": "a\n", "docs/a b.md": "doc\n", "scripts/x.ts": "x\n", [STORE_VERSION_FILE]: `{ "version": ${STORE_VERSION} }\n` } };

export const SCENES = defineScenes("run-queue-rebase", {
  /** Main renamed to `trunk`, so `merge-base main HEAD` finds no main. */
  noMain: {
    repo: BASE,
    setup: ({ git }) => {
      git("worktree", "add", "-q", "-b", "run/alpha", WT);
      git("branch", "-m", "main", "trunk");
    },
    run: (c) => rebasing(c),
  },
  /** The run worktree is a repo of its own, whose merge base with its main is a commit main's checkout lacks. */
  foreignBase: {
    repo: BASE,
    setup: ({ git }) => {
      git("init", "-q", "-b", "main", WT);
      git("-C", WT, "-c", "user.name=elsewhere", "-c", "user.email=elsewhere@example.com", "commit", "-q", "--allow-empty", "-m", "elsewhere");
    },
    run: (c) => rebasing(c),
    ignore: [{ path: `${WT}/.git`, why: "the run worktree's own repo, git's binary objects, which the tree snapshot cannot read" }],
  },
  /** The conflicting branch with `a.ts` edited by hand: git refuses the rebase. */
  dirty: {
    repo: BASE,
    setup: (s) => {
      conflicting(s);
      s.write({ [`${WT}/a.ts`]: "a by hand\n" });
    },
    run: (c) => rebasing(c),
  },
  /**
   * The conflicting branch rebased three times to a conflict, the run merger answering rebased (with a key it does
   * not know), stopped with a note, and with a result that does not parse.
   */
  conflict: {
    repo: BASE,
    setup: conflicting,
    run: async (c) => ({
      rebased: await rebasing(c, { outcome: "rebased", note: "kept both", files: ["a.ts"] }),
      stopped: await rebasing(c, { outcome: "stopped", note: "both sides rewrote a.ts" }),
      unparsed: await rebasing(c, { outcome: "done", note: 3 }),
    }),
    ignore: [{ path: WT, why: "the conflicted rebase leaves main's files and conflict markers in the run worktree until its abort, which replay does not write" }],
  },
});
