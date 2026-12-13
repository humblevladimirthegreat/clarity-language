/**
 * The git scenes of a resume after a stop (`run-queue-resume.test.ts`) (`git-scene.ts`): a world on a clone running
 * story alpha in three phases, whose run worktree a stray edit leaves dirty after phase 1.
 */
import { mkdirSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";

import { QueueRun } from "../../run-queue.ts";
import { STORE_VERSION } from "../backlog-store.ts";
import { mainCheckout } from "../checkouts.ts";
import { defineScenes, type Ignore } from "../git-scene.ts";
import { STORE_VERSION_FILE } from "../run-queue-reload.ts";
import { world, writeWorldFiles } from "../run-queue-world.ts";

/** Main's files: what git ignores (the world's run worktrees and the runner's `tmp/`), the store version file at this code's version, which each merge reads, and `src/stray.ts`. */
const BASE = { files: { ".gitignore": "wt/\ntmp/\n", [STORE_VERSION_FILE]: `{ "version": ${STORE_VERSION} }\n`, "src/stray.ts": "stray\n" } };

const IGNORE: Ignore[] = [
  { path: "tmp", why: "the runner's merge lock holds its pid" },
  { path: "wt", why: "the run worktrees git checks out, which a replay holds only as the world makes them" },
];

export const SCENES = defineScenes("run-queue-resume", {
  /**
   * After phase 1, `src/stray.ts` is edited in alpha's run worktree; the run stops, the edit is undone, and a resumed
   * run goes on. Gives the world, each run's code, and alpha's stop and finished phases after the first.
   */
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
      const w = world(["alpha"], { phases: 3, repo: { root: c.root, git: c.git, gitRaw: c.gitRaw } });
      w.usage = [10];
      const stray = join(w.deps.worktree("alpha"), "src/stray.ts");
      const edit = (text: string): void => {
        mkdirSync(dirname(stray), { recursive: true });
        writeFileSync(stray, text);
      };
      w.afterPhase = (count) => {
        if (count === 1) edit("stray edit\n");
      };
      const first = await new QueueRun(w.deps, { resume: false }).run();
      const stopped = { stop: w.story("alpha").stop?.reason, finished: w.story("alpha").finished };
      edit("stray\n");
      w.afterPhase = null;
      const second = await new QueueRun(w.deps, { resume: true }).run();
      return { w, codes: [first, second], stopped };
    },
  },
});
