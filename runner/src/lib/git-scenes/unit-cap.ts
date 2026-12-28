/** The git scenes of `unit-cap.ts` (`git-scene.ts`): the main checkout's `.env`, found from a linked worktree, and from a folder that is no repo. */
import { existsSync, mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";

import { defineScenes, logged, must } from "../git-scene.ts";
import { mainEnvFile } from "../unit-cap.ts";

export const SCENES = defineScenes("unit-cap", {
  /** The linked worktree `wt/x` of the repo, from it and from a folder inside it: what git calls the common folder, then the lookups and the git calls they made. */
  worktree: {
    repo: { files: { ".gitignore": "wt/\n" } },
    setup: ({ git }) => void git("worktree", "add", "-q", "--detach", "wt/x"),
    run: ({ root, clean }) => {
      const wt = join(root, "wt", "x");
      const inside = join(wt, "sub");
      mkdirSync(inside);
      const commonDir = must(clean.gitRaw(wt, "rev-parse", "--path-format=absolute", "--git-common-dir")).trim();
      // Under replay `.git` is an empty folder: the run makes the worktree's part of it, with the `commondir` file git writes.
      const gitDir = join(root, ".git", "worktrees", "x");
      if (!existsSync(gitDir)) {
        mkdirSync(gitDir, { recursive: true });
        writeFileSync(join(gitDir, "commondir"), "../..\n");
      }
      const { git, calls } = logged(clean.gitRaw);
      return { commonDir, files: [mainEnvFile(wt, git), mainEnvFile(inside, git)], calls };
    },
  },
  /** A folder that is no repo. */
  noRepo: { repo: null, run: ({ root, clean }) => mainEnvFile(root, clean.gitRaw) },
});
