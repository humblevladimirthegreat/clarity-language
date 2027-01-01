/**
 * The git scenes of `grammar-git.ts` (`git-scene.ts`): a revision that names a commit, and one that does not; and the
 * pages changed since one.
 */
import { defineScenes } from "../git-scene.ts";
import type { GitRun } from "../git-run.ts";
import { changedPages, revRefusal } from "../grammar-git.ts";

/** `run`'s git in the scene's repo at `root`, not the checkout the module names. */
const inRepo = (root: string, run: GitRun): GitRun => (_cwd, ...args) => run(root, ...args);

export const SCENES = defineScenes("grammar-git", {
  /** One commit; `revRefusal` asks about HEAD and about a name no ref has. */
  revisions: {
    repo: { files: { "docs/grammar/beginner/x.md": "# X\n" }, message: "start" },
    run: ({ root, git }) => {
      const here = inRepo(root, git);
      return {
        head: revRefusal("HEAD", here),
        bad: revRefusal("BADREV", here),
      };
    },
  },
  /** Since HEAD: a page with an accent in its name edited, one renamed, one untracked, and a file edited that is no page. */
  changed: {
    repo: { files: { "docs/grammar/beginner/caf\u00e9.md": "# C\n", "docs/grammar/beginner/old.md": "# O\n", "docs/grammar/x.json": "{}\n" } },
    setup: ({ git, write }) => {
      git("mv", "docs/grammar/beginner/old.md", "docs/grammar/beginner/new.md");
      write({ "docs/grammar/beginner/caf\u00e9.md": "# D\n", "docs/grammar/fresh.md": "# F\n", "docs/grammar/x.json": "[]\n" });
    },
    run: ({ root, git }) => changedPages("HEAD", { includeDeleted: true }, inRepo(root, git)),
  },
});
