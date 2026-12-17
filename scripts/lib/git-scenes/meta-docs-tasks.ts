/** The git scenes of `meta-docs-tasks.ts` (`git-scene.ts`): the checkout's files, which an `edits` glob must match. */
import { caught, defineScenes } from "../git-scene.ts";
import { loadCheckoutFiles } from "../meta-docs-tasks.ts";

export const SCENES = defineScenes("meta-docs-tasks", {
  /** Two tracked files, one in a folder with a space in its name, an untracked one, and one `.gitignore` leaves out. */
  tracked: {
    repo: { files: { ".gitignore": "*.log\n", "AGENTS.md": "agents\n", "dir/b c.ts": "b\n" } },
    setup: ({ write }) => write({ "untracked.md": "not added\n", "ignored.log": "ignored\n" }),
    run: ({ root, gitRaw }) => loadCheckoutFiles(root, gitRaw),
  },
  /** A folder that is no repo: git's refusal, in the thrown error. */
  noRepo: { repo: null, run: ({ root, gitRaw }) => caught(() => loadCheckoutFiles(root, gitRaw)) },
});
