/**
 * The git scenes of a handoff its last phase left in the tree (`landLeftoverPlan`, `run-queue-phases.ts`;
 * `run-queue-leftover.test.ts`) (`git-scene.ts`): a world on a clone running story `alpha` in two phases, whose
 * second phase, once it reports `DONE`, commits its handoff back with a file in its run-state folder, and the
 * runner removes them in a commit of its own. Story alpha in its epic, with or without *Decided by agent* entries on
 * the handoff's Status line, or a lone story; and a `git rm` git refuses once.
 */
import { mkdirSync, readFileSync, statSync, writeFileSync } from "node:fs";
import { dirname, join, relative } from "node:path";

import { QueueRun } from "../../run-queue.ts";
import { STORE_VERSION } from "../backlog-store.ts";
import { mainCheckout } from "../checkouts.ts";
import { defineScenes, type Ignore, type SceneContext, type SceneSetup } from "../git-scene.ts";
import type { GitResult } from "../git-run.ts";
import { EPICS_DIR, PLANS_ACTIVE_DIR, runStateDir } from "../plan-paths.ts";
import { STORE_VERSION_FILE } from "../run-queue-reload.ts";
import { handoffWith, loneOf, putStory, world, type World, writeStoryFileOf, writeWorldFiles } from "../run-queue-world.ts";

/** The message of the runner's commit that removes the left handoff. */
export const REMOVED = "alpha.md: removed by the runner; phase 2, the plan's last, left it in the tree";

/** A *Decided by agent* entry of story alpha's handoff. */
export const ENTRY = "*Decided by agent* (`alpha.md`): 2026-12-02, a choice (high, not flagged, `abc123`).";

/** A *Decided by agent* entry with an in-page link into the handoff. */
export const LINKED = "*Decided by agent* (`alpha.md`): 2026-12-02, a choice, see [the map](#work-map) (high, not flagged, `abc123`).";

/** Alpha's epic as its second phase leaves it, with a Priority line. */
export const EPIC = "# Epic\n\n**Status:** READY, 2026-12-01.\n**Priority:** 1\n\n## Problem\n";

/** Main's files: what git ignores (the world's run worktrees and the runner's `tmp/`), and the store version file at this code's version, which each merge reads. */
const BASE = { files: { ".gitignore": "wt/\ntmp/\n", [STORE_VERSION_FILE]: `{ "version": ${STORE_VERSION} }\n` } };

const IGNORE: Ignore[] = [
  { path: "tmp", why: "the runner's merge lock holds its pid" },
  { path: "wt", why: "the run worktrees git checks out, which a replay holds only as the world makes them" },
];

/** Story alpha in its epic (`world(["alpha"])`'s files), committed on main and pushed. */
function inEpic(s: SceneSetup): void {
  writeWorldFiles(mainCheckout(s.root), ["alpha"]);
  pushMain(s, "story alpha");
}

/** Lone story alpha (`loneOf`), committed on main and pushed. */
function lone(s: SceneSetup): void {
  writeStoryFileOf(mainCheckout(s.root), loneOf("alpha", 1));
  pushMain(s, "lone story alpha");
}

function pushMain(s: SceneSetup, message: string): void {
  s.git("add", "--all");
  s.git("commit", "-q", "-m", message);
  s.git("push", "-q", "origin", "main");
}

/**
 * What a scene gives: the world, alpha's run worktree, each run's code, the paths of the runner's removal commit, and
 * the text of each of them that is a file as that commit took it, by path (the epic, the audit log): the story's last
 * commit deletes the epic, since the story finishes it, and the merge removes the run worktree.
 */
export type Left = { w: World; cwd: string; codes: number[]; paths: string[]; committed: Record<string, string> };

/**
 * Runs story alpha of `w` (two phases, the 7-day window at 10%) once, and again resumed when `resume`. After phase 2,
 * the phase commits the handoff back (its Status line `status`), a file in its run-state folder, and the epic `epic`
 * when given. `fault` sees each git call first, with the call itself to make.
 */
async function leftBehind(w: World, o: { status: string; epic?: string; resume?: boolean; fault?: (cwd: string, args: string[], call: () => GitResult) => GitResult }): Promise<Left> {
  w.usage = [10];
  const cwd = w.deps.worktree("alpha");
  const committed: Record<string, string> = {};
  const { git } = w.deps;
  w.deps.git = (at, ...args) => {
    if (at === cwd && args[0] === "commit" && args[2] === REMOVED) {
      for (const path of args.slice(args.indexOf("--") + 1)) if (statSync(join(cwd, path), { throwIfNoEntry: false })?.isFile()) committed[path] = readFileSync(join(cwd, path), "utf8");
    }
    return o.fault ? o.fault(at, args, () => git(at, ...args)) : git(at, ...args);
  };
  w.afterPhase = (count) => {
    if (count !== 2) return;
    const handoff = handoffWith("alpha", "2").replace(/\n\n/, `\n\n${o.status}\n\n`);
    const notes = relative(cwd, join(runStateDir(cwd, "alpha"), "notes.md"));
    w.commitFiles(cwd, { [`${PLANS_ACTIVE_DIR}/alpha.md`]: handoff, [notes]: "notes\n", ...(o.epic ? { [`${EPICS_DIR}/alpha-epic.md`]: o.epic } : {}) }, "alpha leaves its plan behind");
  };
  const codes = [await new QueueRun(w.deps, { resume: false }).run()];
  if (o.resume) codes.push(await new QueueRun(w.deps, { resume: true }).run());
  const removal = w.git.find((call) => call.cwd === cwd && call.args[0] === "commit" && call.args[2] === REMOVED);
  return { w, cwd, codes, paths: removal ? removal.args.slice(removal.args.indexOf("--") + 1) : [], committed };
}

/** A world on the scene's repo holding story alpha in its epic, or lone story alpha. */
function worldOn(c: SceneContext, isLone = false): World {
  const w = world(isLone ? [] : ["alpha"], { repo: { root: c.root, git: c.git, gitRaw: c.gitRaw } });
  if (isLone) putStory(w.root, loneOf("alpha", 1));
  return w;
}

const scene = { repo: BASE, origin: true, ignore: IGNORE } as const;

export const SCENES = defineScenes("run-queue-leftover", {
  /** The handoff left with Status READY, the epic as `EPIC`. */
  landed: { ...scene, setup: inEpic, run: (c) => leftBehind(worldOn(c), { status: "**Status:** READY", epic: EPIC }) },
  /** The handoff's Status line holds `ENTRY`. */
  decided: { ...scene, setup: inEpic, run: (c) => leftBehind(worldOn(c), { status: `**Status:** READY, 2026-12-01. ${ENTRY}`, epic: EPIC }) },
  /** The handoff's Status line holds `LINKED`; the epic has no Priority line. */
  linked: { ...scene, setup: inEpic, run: (c) => leftBehind(worldOn(c), { status: `**Status:** READY, 2026-12-01. ${LINKED}`, epic: "# Epic\n\n**Status:** READY, 2026-12-01.\n\n## Problem\n" }) },
  /**
   * The first `git rm` of the left handoff finds it edited since its commit, so git refuses it; the edit is undone
   * after, and a resumed run goes on.
   */
  refusedOnce: {
    ...scene,
    setup: inEpic,
    run: (c) => {
      let fired = false;
      return leftBehind(worldOn(c), {
        status: "**Status:** READY",
        resume: true,
        fault: (cwd, args, call) => {
          if (fired || args[0] !== "rm") return call();
          fired = true;
          const file = join(cwd, PLANS_ACTIVE_DIR, "alpha.md");
          const text = readFileSync(file, "utf8");
          writeFileSync(file, `${text}edited\n`);
          try {
            return call();
          } finally {
            mkdirSync(dirname(file), { recursive: true });
            writeFileSync(file, text);
          }
        },
      });
    },
  },
  /** Lone story alpha, its handoff's Status line holding `ENTRY`. */
  lone: { ...scene, setup: lone, run: (c) => leftBehind(worldOn(c, true), { status: `**Status:** READY, 2026-12-01. ${ENTRY}` }) },
});
