/** The git scenes of `meta-docs-pages.ts` (`git-scene.ts`): the pages the meta-docs lint scans, of those git tracks. */
import { rmSync } from "node:fs";
import { join } from "node:path";

import { defineScenes } from "../git-scene.ts";
import { loadMetaPages, metaPageFiles } from "../meta-docs-pages.ts";

/** The run's thrown error's message, or its value; a throw that is no `Error` is thrown again. */
function caught<T>(f: () => T): T | string {
  try {
    return f();
  } catch (error) {
    if (!(error instanceof Error)) throw error;
    return error.message;
  }
}

export const SCENES = defineScenes("meta-docs-pages", {
  /**
   * A page in each of the four places; a record file, a page git tracks that the tree no longer holds, and files
   * outside the four places (a deeper folder, another extension, the root's README): the files, then each page's text.
   */
  pages: {
    repo: {
      files: {
        "AGENTS.md": "# Agents\n",
        ".claude/agents/worker.md": "# Worker\n",
        "docs/meta/meta-docs.md": "# Meta docs\n\n## Record files\n",
        "docs/meta/procedures/backlog.md": "# Backlog\n",
        "docs/meta/optimization-ledger.md": "# Ledger\n",
        "docs/meta/gone.md": "# Gone\n",
        "docs/meta/x/y.md": "# Deeper\n",
        "docs/meta/procedures/x/y.md": "# Deeper still\n",
        "docs/meta/a.ts": "export {};\n",
        "README.md": "# Readme\n",
      },
    },
    setup: ({ root }) => rmSync(join(root, "docs/meta/gone.md")),
    run: ({ root, gitRaw }) => ({ files: metaPageFiles(root, gitRaw), pages: loadMetaPages(root, gitRaw) }),
  },
  /** A folder that is no repo: git's refusal, in the thrown error. */
  noRepo: { repo: null, run: ({ root, gitRaw }) => caught(() => metaPageFiles(root, gitRaw)) },
});
