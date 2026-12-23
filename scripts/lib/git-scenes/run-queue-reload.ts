/** The git scenes of `run-queue-reload.ts` (`git-scene.ts`): the files changed on `main` since the runner launched. */
import { writeFileSync } from "node:fs";
import { join } from "node:path";

import { defineScenes, must } from "../git-scene.ts";
import { changedSinceLaunch } from "../run-queue-reload.ts";

export const SCENES = defineScenes("run-queue-reload", {
  /**
   * What `changedSinceLaunch` gives at launch, with `a.ts` edited and not committed, once that edit is committed (read
   * twice), and once a later commit takes it back; and how many diffs it read.
   */
  sinceLaunch: {
    repo: { files: { "a.ts": "export const a = 1;\n" }, message: "launch" },
    run: ({ root, git, gitRaw }) => {
      let diffs = 0;
      const logged: string[] = [];
      const changed = changedSinceLaunch(root, git, (cwd, ...args) => (diffs++, gitRaw(cwd, ...args)), (line) => logged.push(line));
      const put = (n: number): void => writeFileSync(join(root, "a.ts"), `export const a = ${n};\n`);
      const commit = (message: string): void => void must(git(root, "commit", "-qam", message));
      const launch = changed();
      put(2);
      const uncommitted = changed();
      commit("change");
      const committed = [changed(), changed()];
      put(1);
      commit("take it back");
      return { launch, uncommitted, committed, takenBack: changed(), diffs, logged };
    },
  },
});
