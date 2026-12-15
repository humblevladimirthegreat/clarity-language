/**
 * The git scenes of `grammar-git.ts` (`git-scene.ts`): a revision that names a commit, and one that does not.
 */
import { defineScenes } from "../git-scene.ts";
import type { GitRun } from "../git-run.ts";
import { revRefusal } from "../grammar-git.ts";

export const SCENES = defineScenes("grammar-git", {
  /** One commit; `revRefusal` asks about HEAD and about a name no ref has, its git run in the scene's repo, not the checkout. */
  revisions: {
    repo: { files: { "docs/grammar/beginner/x.md": "# X\n" }, message: "start" },
    run: ({ root, git }) => {
      const here: GitRun = (_cwd, ...args) => git(root, ...args);
      return {
        head: revRefusal("HEAD", here),
        bad: revRefusal("BADREV", here),
      };
    },
  },
});
