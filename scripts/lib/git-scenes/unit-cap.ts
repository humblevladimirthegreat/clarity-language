/** The git scenes of `unit-cap.ts` (`git-scene.ts`): the main checkout's `.env`, found from a linked worktree, and from a folder that is no repo. */
import { join } from "node:path";

import { defineScenes } from "../git-scene.ts";
import { mainEnvFile } from "../unit-cap.ts";

export const SCENES = defineScenes("unit-cap", {
  /** The linked worktree `wt/x` of the repo. */
  worktree: {
    repo: { files: { ".gitignore": "wt/\n" } },
    setup: ({ git }) => void git("worktree", "add", "-q", "--detach", "wt/x"),
    run: ({ root, clean }) => mainEnvFile(join(root, "wt", "x"), clean.gitRaw),
  },
  /** A folder that is no repo. */
  noRepo: { repo: null, run: ({ root, clean }) => mainEnvFile(root, clean.gitRaw) },
});
