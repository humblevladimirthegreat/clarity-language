/** The git scenes of `meta-docs-pages.ts` (`git-scene.ts`): the pages the meta-docs lint scans, tracked or not. */
import { rmSync } from "node:fs";
import { join } from "node:path";

import { caught, defineScenes } from "../git-scene.ts";
import { loadMetaPages, metaPageFiles } from "../meta-docs-pages.ts";

export const SCENES = defineScenes("meta-docs-pages", {
  /**
   * A page in each of the five places, one of them untracked; a record file, a page git tracks that the tree no longer holds, and files
   * outside the five places (a deeper folder, another extension, the root's README): the files, then each page's text.
   */
  pages: {
    repo: {
      files: {
        "AGENTS.md": "# Agents\n",
        ".claude/agents/worker.md": "# Worker\n",
        "docs/meta/meta-docs.md": "# Meta docs\n\n## Record files\n",
        "docs/meta/procedures/lexicon.md": "# Lexicon\n",
        ".runner/node_modules/story-runner/docs/backlog.md": "# Backlog\n",
        ".runner/node_modules/story-runner/docs/x/y.md": "# Deeper too\n",
        "docs/meta/optimization-ledger.md": "# Ledger\n",
        "docs/meta/gone.md": "# Gone\n",
        "docs/meta/x/y.md": "# Deeper\n",
        "docs/meta/procedures/x/y.md": "# Deeper still\n",
        "docs/meta/a.ts": "export {};\n",
        "README.md": "# Readme\n",
      },
    },
    setup: ({ root, write }) => {
      rmSync(join(root, "docs/meta/gone.md"));
      write({ "docs/meta/procedures/new.md": "# New\n" });
    },
    run: ({ root, gitRaw }) => ({ files: metaPageFiles(root, gitRaw), pages: loadMetaPages(root, gitRaw) }),
  },
  /** A folder that is no repo: git's refusal, in the thrown error. */
  noRepo: { repo: null, run: ({ root, gitRaw }) => caught(() => metaPageFiles(root, gitRaw)) },
});
