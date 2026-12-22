/**
 * The git scenes of the model overrides (`run-queue-fable.test.ts`) (`git-scene.ts`): a world on a clone running story
 * alpha in two phases, under the map `opus=fable` or none. Phase 1 changes `x.md` on the run branch while main changes it too, so
 * the rebase before phase 2 conflicts and the run merger runs; the fake merger rebases for real, keeping the branch's
 * side, and answers `rebased`.
 */
import { writeFileSync } from "node:fs";
import { join } from "node:path";

import { QueueRun } from "../../run-queue.ts";
import { STORE_VERSION } from "../backlog-store.ts";
import { mainCheckout } from "../checkouts.ts";
import { defineScenes, type Ignore, type SceneContext, type SceneSetup } from "../git-scene.ts";
import { STORE_VERSION_FILE } from "../run-queue-reload.ts";
import { world, writeWorldFiles } from "../run-queue-world.ts";

/** The runner's settings the scenes start from, besides the override. */
export const DEFAULTS = {};

/** Main's files: what git ignores (the world's run worktrees and the runner's `tmp/`), the store version file at this code's version, which each merge reads, and `x.md`. */
const BASE = { files: { ".gitignore": "wt/\ntmp/\n", [STORE_VERSION_FILE]: `{ "version": ${STORE_VERSION} }\n`, "x.md": "x\n" } };

const IGNORE: Ignore[] = [
  { path: "tmp", why: "the runner's merge lock holds its pid" },
  { path: "wt", why: "the run worktrees git checks out, which a replay holds only as the world makes them" },
];

/** Story alpha run under the model overrides `modelOverrides`, its rebase before phase 2 conflicting; gives the world and the run's code. */
async function conflicted(c: SceneContext, modelOverrides: Readonly<Record<string, string>>) {
  const w = world(["alpha"], { settings: { ...DEFAULTS, modelOverrides }, repo: { root: c.root, git: c.git, gitRaw: c.gitRaw } });
  w.usage = [10];
  w.workHook = (_id, phase) => (phase === "1" ? { "x.md": "x on the branch\n" } : null);
  w.afterPhase = (count) => {
    if (count !== 1) return;
    writeFileSync(join(c.root, "x.md"), "x on main\n");
    for (const r of [c.git(c.root, "add", "x.md"), c.git(c.root, "commit", "-q", "-m", "main changes x.md")]) if (!r.ok) throw new Error(r.out);
  };
  const agent = w.deps.agent;
  w.deps.agent = async (launch) => {
    if (launch.role !== "run-merger") return agent(launch);
    w.agents.push(launch);
    const rebased = c.git(launch.cwd, "rebase", "-X", "theirs", "main");
    if (!rebased.ok) throw new Error(rebased.out);
    return { session: "m", exit: 0, result: { outcome: "rebased", note: "both sides changed x.md" }, log: "log" };
  };
  const code = await new QueueRun(w.deps, { resume: false }).run();
  return { w, code };
}

/** Story alpha in its epic, committed on main and pushed. */
const scene = {
  repo: BASE,
  origin: true,
  ignore: IGNORE,
  setup: (s: SceneSetup) => {
    writeWorldFiles(mainCheckout(s.root), ["alpha"]);
    s.git("add", "--all");
    s.git("commit", "-q", "-m", "story alpha");
    s.git("push", "-q", "origin", "main");
  },
} as const;

export const SCENES = defineScenes("run-queue-fable", {
  /** Under the map `opus=fable`. */
  on: { ...scene, run: (c) => conflicted(c, { opus: "fable" }) },
  /** Under no overrides. */
  off: { ...scene, run: (c) => conflicted(c, {}) },
});
