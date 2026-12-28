/**
 * The git scenes of `npm run run-story` (`runner/src/run-story.ts`, `git-scene.ts`): the cloud launch over the command
 * line's real deps (`launchDeps`), on a clone whose `main` holds the stories and tracks a bare `origin`. The store is
 * in memory (`put` seeds it), so each run seeds it again.
 */
import type { spawn } from "node:child_process";

import { launchDeps } from "../../run-story.ts";
import { mainCheckout } from "../checkouts.ts";
import { defineScenes } from "../git-scene.ts";
import { cloudOf } from "../run-story-cloud.ts";
import type { FireResult, Routine } from "../run-story-fire.ts";
import { launch } from "../run-story-launch.ts";
import { lone, put, putEpic, ROUTINE } from "../run-story-watch-fakes.ts";
import { launchGit, RUN_BRANCH_DIR } from "./run-story-launch.ts";

export const SCENES = defineScenes("cli-run-story", {
  /**
   * Story `a`, cloud-safe, committed on `main` and pushed: launched with a fake routine and spawn, then `origin`'s
   * `run/a` read back.
   */
  launch: {
    repo: { files: { "README.md": "the repo\n" } },
    origin: true,
    vary: [RUN_BRANCH_DIR],
    ignore: [{ path: "tmp", why: "the launch's log (tmp/logs/queue/a-cloud.log) is stamped with the time" }],
    setup: ({ root, git }) => {
      putEpic(mainCheckout(root));
      put(mainCheckout(root), new Map(), [lone("a")]);
      git("add", "--all");
      git("commit", "-q", "-m", "the stories");
      git("push", "-q", "origin", "main");
    },
    run: async ({ root, origin, git }) => {
      const checkout = mainCheckout(root);
      putEpic(checkout);
      put(checkout, new Map(), [lone("a")]);
      const lines: string[] = [];
      const fires: { payload: string; routine: Routine }[] = [];
      const spawns: string[][] = [];
      const fire = async (payload: string, routine: Routine): Promise<FireResult> => {
        fires.push({ payload, routine });
        return { ok: true, session: "session_new", url: "https://claude.ai/code/session_new" };
      };
      const fakeSpawn = (_command: string, args: string[]) => {
        spawns.push(args);
        return { pid: 4242, unref: () => {} };
      };
      const deps = { ...launchDeps(checkout, launchGit(git)), fire, routine: () => ROUTINE, spawn: fakeSpawn as unknown as typeof spawn, log: (line: string) => void lines.push(line) };
      const code = await launch(checkout, { mode: "launch", id: "a", again: false, ceiling: 30 }, deps);
      return { code, lines, fires, spawns, url: cloudOf(checkout, "a")?.url, pushed: git(origin!, "rev-parse", "--verify", "run/a") };
    },
  },
});
