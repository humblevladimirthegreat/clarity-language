/**
 * The git scenes of a reload asked mid-take-up (`run-queue-stop-slots.test.ts`) (`git-scene.ts`): a world on a clone
 * holding story alpha, whose take-up catches its new run worktree up with main while the user asks for a reload.
 */
import { QueueRun } from "../../run-queue.ts";
import { STORE_VERSION } from "../backlog-store.ts";
import { mainCheckout } from "../checkouts.ts";
import { defineScenes, type Ignore } from "../git-scene.ts";
import { STORE_VERSION_FILE } from "../run-queue-reload.ts";
import { limitsOf, world, writeWorldFiles } from "../run-queue-world.ts";
import { MANUAL_RELOAD } from "../runner-settings-commands.ts";
import { sendSettings } from "../runner-settings-store.ts";

/** Main's files: what git ignores (the world's run worktrees and the runner's `tmp/`), and the store version file at this code's version, which each merge reads. */
const BASE = { files: { ".gitignore": "wt/\ntmp/\n", [STORE_VERSION_FILE]: `{ "version": ${STORE_VERSION} }\n` } };

const IGNORE: Ignore[] = [
  { path: "tmp", why: "the runner's merge lock holds its pid" },
  { path: "wt", why: "the run worktrees git checks out, which a replay holds only as the world makes them" },
];

export const SCENES = defineScenes("run-queue-stop-slots", {
  /**
   * The user asks for a reload as the take-up's `git merge --ff-only` runs in alpha's run worktree; then, the reload
   * off, a second run. Gives the world, each run's code, and alpha's status, stop, the phases run and the log after
   * the first.
   */
  reloadMidTakeUp: {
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
      let asked = false;
      const { git } = w.deps;
      w.deps.git = (cwd, ...args) => {
        if (!asked && cwd === w.deps.worktree("alpha") && args[0] === "merge" && args[1] === "--ff-only") {
          asked = true;
          if (!sendSettings(w.root, { kind: "settings-reload", on: true, reason: MANUAL_RELOAD }, "user").ok) throw new Error("the reload was refused");
        }
        return git(cwd, ...args);
      };
      const first = await new QueueRun(w.deps, { resume: false }).run();
      const afterFirst = { status: w.story("alpha").status, stop: w.story("alpha").stop, phases: [...w.phases], lines: [...w.lines] };
      w.limits = limitsOf({ ceiling: 98 });
      const second = await new QueueRun(w.deps, { resume: false }).run();
      return { w, codes: [first, second], afterFirst };
    },
  },
});
