/**
 * The git scenes of `git-diff.ts` (`git-scene.ts`): a checkout whose changes hold each name and state its old readers
 * read in different ways.
 */
import { rmSync } from "node:fs";
import { join } from "node:path";

import { changedFiles, changedFilesBetween, readChanged } from "../git-diff.ts";
import { defineScenes, thrown } from "../git-scene.ts";

export const SCENES = defineScenes("git-diff", {
  /**
   * The last commit changes a name that opens and one that ends with a space, one with an accent, one with a quote mark
   * and one with a space inside, renames a file and deletes one. The work tree then changes the first and the last name
   * again, renames the renamed file once more, and holds an untracked file.
   */
  names: {
    repo: { files: { " lead.md": "1\n", "caf\u00e9.md": "2\n", "gone.md": "3\n", "old.md": "4\n", 'q"uote.md': "5\n", "same.md": "6\n", "sp ace.md": "7\n", "trail.md ": "8\n" } },
    setup: (s) => {
      s.git("mv", "old.md", "new.md");
      rmSync(join(s.root, "gone.md"));
      s.commit({ " lead.md": "a\n", "caf\u00e9.md": "a\n", 'q"uote.md': "a\n", "sp ace.md": "a\n", "trail.md ": "a\n" });
      s.git("mv", "new.md", "newer.md");
      s.write({ " lead.md": "b\n", "trail.md ": "b\n", "untracked.md": "b\n" });
    },
    run: ({ root, gitRaw, git }) => ({
      between: changedFilesBetween(root, gitRaw, "HEAD~1", "HEAD"),
      /** Through the runner that drops the blank space at an answer's end. */
      trimmed: changedFilesBetween(root, git, "HEAD~1", "HEAD"),
      workTree: changedFiles(root, gitRaw, "HEAD"),
      both: changedFiles(root, gitRaw, "HEAD~1"),
      under: [changedFiles(root, gitRaw, "HEAD", "new.md", "same.md"), changedFilesBetween(root, gitRaw, "HEAD~1", "HEAD", "old.md", "same.md")],
      none: [readChanged(root, gitRaw, "HEAD", "same.md"), changedFilesBetween(root, gitRaw, "HEAD", "HEAD")],
      failed: readChanged(root, gitRaw, "nosuch"),
      thrown: [thrown(() => changedFiles(root, gitRaw, "nosuch", "same.md")), thrown(() => changedFilesBetween(root, gitRaw, "HEAD", "nosuch"))],
    }),
  },
});
