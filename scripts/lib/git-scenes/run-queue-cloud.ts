/**
 * The git scenes of a cloud run (`CloudMode`, `run-queue-modes.ts`; `run-queue-cloud.test.ts`) (`git-scene.ts`): a world
 * on a clone running story alpha alone, the clone's HEAD detached, since a cloud session's clone has `run/<id>` checked
 * out and never main: one whose origin refuses every push by its `pre-receive` hook, and three whose origin's main
 * moves after phase 1, so the rebase before phase 2 brings it in (`CloudMode.rebaseBeforePhase`).
 */
import { chmodSync, mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";

import { QueueRun } from "../../run-queue.ts";
import { STORE_VERSION } from "../backlog-store.ts";
import { mainCheckout } from "../checkouts.ts";
import { defineScenes, type Ignore, must, type SceneContext, type SceneSetup } from "../git-scene.ts";
import { STORE_VERSION_FILE } from "../run-queue-reload.ts";
import { world, type World, writeWorldFiles } from "../run-queue-world.ts";

/** What the origin's `pre-receive` hook prints when it refuses a push. */
export const REFUSAL = "origin is read-only";

/** The subject of the commit that moves origin's main after phase 1 (`moveMain`). */
export const MAIN_MOVES = "main moves";

/**
 * Main's files: what git ignores (the world's run worktrees, the runner's `tmp/`, and `*.log` as the repo does, which
 * the branch's log file must be committed past), and the store version this runner loaded.
 */
const BASE = { files: { ".gitignore": "wt/\ntmp/\n*.log\n", [STORE_VERSION_FILE]: `{ "version": ${STORE_VERSION} }\n` } };

const IGNORE: Ignore[] = [
  { path: "tmp", why: "the runner's own files: its lock, logs and run records" },
  { path: "wt", why: "the run worktrees git checks out, which a replay holds only as the world makes them" },
];

/** Story alpha in its epic, committed on main and pushed; then HEAD detached, as a cloud clone's is off main, so `git fetch origin main:main` may move main. */
function cloudClone(s: SceneSetup): void {
  writeWorldFiles(mainCheckout(s.root), ["alpha"]);
  s.git("add", "--all");
  s.git("commit", "-q", "-m", "story alpha");
  s.git("push", "-q", "origin", "main");
  s.git("checkout", "-q", "--detach");
}

/** A clone (`cloudClone`) whose origin then refuses every push. */
function refusingOrigin(s: SceneSetup): void {
  cloudClone(s);
  const hook = join(s.origin!, "hooks", "pre-receive");
  mkdirSync(join(s.origin!, "hooks"), { recursive: true });
  writeFileSync(hook, `#!/bin/sh\necho '${REFUSAL}' >&2\nexit 1\n`);
  chmodSync(hook, 0o755);
}

/** A clone (`cloudClone`) with the local branch `moved`: one commit past main that writes `files`, pushed to origin's main only when a run says so (`moveMain`). */
const withMoved =
  (files: Readonly<Record<string, string>>) =>
  (s: SceneSetup): void => {
    cloudClone(s);
    s.git("checkout", "-q", "-b", "moved", "main");
    s.commit(files, MAIN_MOVES);
    s.git("checkout", "-q", "--detach", "main");
  };

/** Story alpha in a world on the scene's repo, its origin's main moved to `moved` once phase 1 has run, as a merge there moves it. */
function movingWorld(c: SceneContext): World {
  const w = world(["alpha"], { repo: { root: c.root, git: c.git, gitRaw: c.gitRaw } });
  w.afterPhase = (count) => {
    if (count === 1) must(c.git(c.root, "push", "-q", "origin", "moved:main"));
  };
  return w;
}

/** Runs story alpha of `w` alone, as a cloud session does. */
const runAlone = (w: World): Promise<number> => new QueueRun(w.deps, { resume: false, single: "alpha" }).run();

/** What origin holds once the run ends: `run/alpha`'s tip and its commits' subjects, newest first, and whether origin's main is among its commits. */
function originOf(c: SceneContext): { tip: string; subjects: string[]; hasMain: boolean } {
  const origin = c.origin!;
  return {
    tip: must(c.git(origin, "rev-parse", "run/alpha")),
    subjects: must(c.git(origin, "log", "--format=%s", "run/alpha")).split("\n"),
    hasMain: c.git(origin, "merge-base", "--is-ancestor", "main", "run/alpha").ok,
  };
}

export const SCENES = defineScenes("run-queue-cloud", {
  /** Story alpha run in the cloud to its end, each of its pushes refused. */
  pushRefused: {
    repo: BASE,
    origin: true,
    ignore: IGNORE,
    setup: refusingOrigin,
    run: async (c) => {
      const w = world(["alpha"], { repo: { root: c.root, git: c.git, gitRaw: c.gitRaw } });
      const exit = await runAlone(w);
      return { w, exit };
    },
  },
  /**
   * Story alpha run in the cloud: before phase 1 origin's main holds nothing the branch lacks, and after it main moves,
   * so the rebase before phase 2 brings it in. `held` is origin's `run/alpha` while phase 2 runs: the tip the push after
   * the rebase takes its lease on.
   */
  mainMoves: {
    repo: BASE,
    origin: true,
    ignore: IGNORE,
    setup: withMoved({ "notes/main.md": "main's new work\n" }),
    run: async (c) => {
      const w = movingWorld(c);
      let held = "";
      w.onPhase = (_cwd, _id, phase) => {
        if (phase === "2") held = must(c.git(c.origin!, "rev-parse", "run/alpha"));
        return undefined;
      };
      const exit = await runAlone(w);
      return { w, exit, held, origin: originOf(c) };
    },
  },
  /**
   * As `mainMoves`, but while phase 2 runs another writer pushes `other`, a commit on top of `held` (origin's
   * `run/alpha` then), from the clone, which moves the clone's `origin/run/alpha` too: the lease, on the tip origin held
   * before the rebase, refuses each push after it, and origin keeps `other`.
   */
  leaseRefused: {
    repo: BASE,
    origin: true,
    ignore: IGNORE,
    setup: withMoved({ "notes/main.md": "main's new work\n" }),
    run: async (c) => {
      const w = movingWorld(c);
      let [held, other] = ["", ""];
      w.onPhase = (_cwd, _id, phase) => {
        if (phase !== "2") return undefined;
        held = must(c.git(c.root, "rev-parse", "refs/remotes/origin/run/alpha"));
        other = must(c.git(c.root, "commit-tree", must(c.git(c.root, "rev-parse", `${held}^{tree}`)), "-p", held, "-m", "another writer"));
        must(c.git(c.root, "push", "-q", "origin", `${other}:refs/heads/run/alpha`));
        return undefined;
      };
      const exit = await runAlone(w);
      return { w, exit, held, other, origin: originOf(c) };
    },
  },
  /**
   * Story alpha run in the cloud, main's next commit writing the file phase 1 writes, so the rebase before phase 2
   * conflicts and the run merger (the world's, which settles nothing) leaves it to the user: a stop. `local` is the
   * clone's `run/alpha` once the run ends, the stop's commit at its tip.
   */
  conflictStops: {
    repo: BASE,
    origin: true,
    ignore: IGNORE,
    setup: withMoved({ "work/alpha-1.md": "main's own text\n" }),
    run: async (c) => {
      const w = movingWorld(c);
      const exit = await runAlone(w);
      return { w, exit, local: must(c.git(c.root, "rev-parse", "run/alpha")), origin: originOf(c) };
    },
  },
});
