/**
 * The git scenes of `git-files.ts` (`git-scene.ts`): a checkout that holds each name and state its old readers read in
 * different ways, and a folder that is no repo.
 */
import { rmSync } from "node:fs";
import { join } from "node:path";

import { checkoutFiles, conflictAmong, readIndex, readTracked, readUntracked, trackedFiles, untrackedFiles } from "../git-files.ts";
import { defineScenes, leaveConflict, thrown } from "../git-scene.ts";

export const SCENES = defineScenes("git-files", {
  /**
   * Tracked: a name with a space, one with an accent, one that opens and one that ends with a space, one renamed, one
   * deleted on disk alone, and one in conflict. Untracked: the first three kinds of name again, and an ignored file.
   */
  names: {
    repo: { files: { ".gitignore": "*.log\n", " lead.md": "1\n", "both.md": "2\n", "caf\u00e9.md": "3\n", "gone.md": "4\n", "old.md": "5\n", "sp ace.md": "6\n", "trail.md ": "7\n" } },
    setup: (s) => {
      leaveConflict(s, "both.md");
      s.git("mv", "old.md", "new.md");
      rmSync(join(s.root, "gone.md"));
      s.write({ "d/ lead.md": "", "d/\u00e9t\u00e9.md": "", "d/sp ace.md": "", "d/run.log": "" });
    },
    run: ({ root, gitRaw, git }) => {
      const index = readIndex(root, gitRaw);
      if (!index.ok) throw new Error(index.out);
      return {
        tracked: trackedFiles(root, gitRaw),
        /** Through the runner that drops the blank space at an answer's end. */
        trimmed: trackedFiles(root, git, "trail.md "),
        untracked: untrackedFiles(root, gitRaw),
        checkout: checkoutFiles(root, gitRaw),
        under: checkoutFiles(root, gitRaw, "d", "both.md"),
        none: [readTracked(root, gitRaw, "nope"), readUntracked(root, gitRaw, "nope"), readIndex(root, gitRaw, "nope")],
        stages: index.entries.map((e) => `${e.stage} ${e.path}`),
        both: index.entries.filter((e) => e.path === "both.md"),
        conflicts: [conflictAmong(index.entries, ["new.md", "both.md"]), conflictAmong(index.entries, ["new.md"])],
      };
    },
  },
  /** A folder that is no repo: git's failure, returned and thrown. */
  noRepo: {
    repo: null,
    run: ({ root, gitRaw }) => ({
      returned: [readTracked(root, gitRaw), readUntracked(root, gitRaw), readIndex(root, gitRaw)],
      thrown: [trackedFiles, untrackedFiles, checkoutFiles].map((read) => thrown(() => read(root, gitRaw))),
    }),
  },
});
