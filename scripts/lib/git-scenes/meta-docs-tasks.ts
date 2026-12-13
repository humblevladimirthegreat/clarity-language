/** The git scenes of `meta-docs-tasks.ts` (`git-scene.ts`): the files git tracks, which an `edits` glob must match. */
import { defineScenes } from "../git-scene.ts";
import { loadTrackedFiles } from "../meta-docs-tasks.ts";

/** The run's thrown error's message, or its value; a throw that is no `Error` is thrown again. */
function caught<T>(f: () => T): T | string {
  try {
    return f();
  } catch (error) {
    if (!(error instanceof Error)) throw error;
    return error.message;
  }
}

export const SCENES = defineScenes("meta-docs-tasks", {
  /** Two tracked files, one in a folder with a space in its name, and an untracked one. */
  tracked: {
    repo: { files: { "AGENTS.md": "agents\n", "dir/b c.ts": "b\n" } },
    setup: ({ write }) => write({ "untracked.md": "not added\n" }),
    run: ({ root, gitRaw }) => loadTrackedFiles(root, gitRaw),
  },
  /** A folder that is no repo: git's refusal, in the thrown error. */
  noRepo: { repo: null, run: ({ root, gitRaw }) => caught(() => loadTrackedFiles(root, gitRaw)) },
});
