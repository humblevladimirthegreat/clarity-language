/** The git scenes of `scripts/conduct.ts` (`git-scene.ts`): the main checkout that holds the unit worktrees' folder. */
import { join } from "node:path";

import { unitWorktreesDir } from "../../conduct.ts";
import { defineScenes } from "../git-scene.ts";

/** The run worktree the setup adds, under the main checkout. */
export const RUN_WORKTREE = ".claude/worktrees/a";

export const SCENES = defineScenes("conduct", {
  /** From a run worktree, and from the main checkout itself. */
  units: {
    repo: { files: { "a.md": "a\n" } },
    setup: ({ git }) => {
      git("worktree", "add", "-q", "-b", "run/a", RUN_WORKTREE);
    },
    ignore: [{ path: ".claude", why: "the run worktree the setup adds: the module only runs git in it, so replay need not rebuild its checkout" }],
    run: ({ root, git }) => ({ fromWorktree: unitWorktreesDir(join(root, RUN_WORKTREE), git), fromMain: unitWorktreesDir(root, git) }),
  },
});
