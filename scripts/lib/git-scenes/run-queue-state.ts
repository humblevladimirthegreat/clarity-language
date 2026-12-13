/**
 * The git scenes of the dirty check after a phase (`run-queue-state.test.ts`) (`git-scene.ts`): a world on a clone
 * running story alpha, whose run worktree phase 1 leaves with a tracked path holding a space edited and an untracked
 * file added.
 */
import { mkdirSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";

import { QueueRun } from "../../run-queue.ts";
import { STORE_VERSION } from "../backlog-store.ts";
import { mainCheckout } from "../checkouts.ts";
import { defineScenes, type Ignore } from "../git-scene.ts";
import { STORE_VERSION_FILE } from "../run-queue-reload.ts";
import { world, writeWorldFiles } from "../run-queue-world.ts";

/** Main's files: what git ignores (the world's run worktrees and the runner's `tmp/`), the store version file at this code's version, and `src/a b.ts`. */
const BASE = { files: { ".gitignore": "wt/\ntmp/\n", [STORE_VERSION_FILE]: `{ "version": ${STORE_VERSION} }\n`, "src/a b.ts": "a\n" } };

const IGNORE: Ignore[] = [
  { path: "tmp", why: "the runner's merge lock holds its pid" },
  { path: "wt", why: "the run worktrees git checks out, which a replay holds only as the world makes them" },
];

export const SCENES = defineScenes("run-queue-state", {
  /** After phase 1, `src/a b.ts` is edited and `src/new.ts` added in alpha's run worktree. Gives the world and the run's code. */
  dirty: {
    repo: BASE,
    origin: true,
    ignore: IGNORE,
    setup: (s) => {
      writeWorldFiles(mainCheckout(s.root), ["alpha"]);
      s.git("add", "--all");
      s.git("commit", "-q", "-m", "story alpha");
      s.git("push", "-q", "origin", "main");
    },
    run: async (c) => {
      const w = world(["alpha"], { repo: { root: c.root, git: c.git, gitRaw: c.gitRaw } });
      w.usage = [10];
      w.afterPhase = (count) => {
        if (count !== 1) return;
        for (const [path, text] of [["src/a b.ts", "a edited\n"], ["src/new.ts", "new\n"]] as const) {
          const file = join(w.deps.worktree("alpha"), path);
          mkdirSync(dirname(file), { recursive: true });
          writeFileSync(file, text);
        }
      };
      return { w, code: await new QueueRun(w.deps, { resume: false }).run() };
    },
  },
});
