/**
 * The git scenes of a cloud run (`CloudMode`, `run-queue-modes.ts`; `run-queue-cloud.test.ts`) (`git-scene.ts`): a world
 * on a clone running story alpha alone, whose origin refuses every push by its `pre-receive` hook.
 */
import { chmodSync, mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";

import { QueueRun } from "../../run-queue.ts";
import { STORE_VERSION } from "../backlog-store.ts";
import { mainCheckout } from "../checkouts.ts";
import { defineScenes, type Ignore, type SceneSetup } from "../git-scene.ts";
import { STORE_VERSION_FILE } from "../run-queue-reload.ts";
import { world, writeWorldFiles } from "../run-queue-world.ts";

/** What the origin's `pre-receive` hook prints when it refuses a push. */
export const REFUSAL = "origin is read-only";

/**
 * Main's files: what git ignores (the world's run worktrees, the runner's `tmp/`, and `*.log` as the repo does, which
 * the branch's log file must be committed past), and the store version this runner loaded.
 */
const BASE = { files: { ".gitignore": "wt/\ntmp/\n*.log\n", [STORE_VERSION_FILE]: `{ "version": ${STORE_VERSION} }\n` } };

const IGNORE: Ignore[] = [
  { path: "tmp", why: "the runner's own files: its lock, logs and run records" },
  { path: "wt", why: "the run worktrees git checks out, which a replay holds only as the world makes them" },
];

/** Story alpha in its epic, committed on main and pushed; then the origin refuses every push. */
function refusingOrigin(s: SceneSetup): void {
  writeWorldFiles(mainCheckout(s.root), ["alpha"]);
  s.git("add", "--all");
  s.git("commit", "-q", "-m", "story alpha");
  s.git("push", "-q", "origin", "main");
  const hook = join(s.origin!, "hooks", "pre-receive");
  mkdirSync(join(s.origin!, "hooks"), { recursive: true });
  writeFileSync(hook, `#!/bin/sh\necho '${REFUSAL}' >&2\nexit 1\n`);
  chmodSync(hook, 0o755);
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
      const exit = await new QueueRun(w.deps, { resume: false, single: "alpha" }).run();
      return { w, exit };
    },
  },
});
