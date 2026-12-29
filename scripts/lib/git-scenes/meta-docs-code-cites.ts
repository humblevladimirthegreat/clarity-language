/** The git scenes of `meta-docs-code-cites.ts` (`git-scene.ts`): the code-cite rule's inputs, from the checkout's files, tracked or not. */
import { rmSync } from "node:fs";
import { join } from "node:path";

import { defineScenes } from "../git-scene.ts";
import { loadCodeCites } from "../meta-docs-code-cites.ts";

export const SCENES = defineScenes("meta-docs-code-cites", {
  /**
   * Two meta pages, a site page named as one of them, a file at the backlog's top, a story's file, a script and a
   * record file, with an untracked script and story and a tracked script the tree no longer holds: each input's files, a
   * source's text, and the backlog names.
   */
  inputs: {
    repo: {
      files: {
        "docs/meta/meta-docs.md": "# Meta docs\n",
        ".runner/node_modules/story-runner/docs/backlog.md": "# Backlog\n",
        "docs/guide/backlog.md": "# The backlog\n",
        "docs/backlog/x.md": "# X\n",
        "docs/backlog/done/only-a-story.md": "# A story\n",
        "scripts/lint-meta-docs.ts": "export const RULES = [];\n",
        "scripts/lib/meta-docs-sizes.json": "{}\n",
        "scripts/gone.ts": "export {};\n",
      },
    },
    setup: ({ root, write }) => {
      rmSync(join(root, "scripts/gone.ts"));
      write({ "scripts/new.ts": "export {};\n", "docs/backlog/stories/new-story.md": "# New\n" });
    },
    run: ({ root, gitRaw }) => {
      const { sources, targets } = loadCodeCites(root, gitRaw);
      const files = (pages: readonly { file: string }[]) => pages.map((p) => p.file);
      return { pages: files(targets.pages), namesakes: files(targets.namesakes), sources: sources.map((p) => [p.file, p.text]), backlogNames: [...targets.backlogNames!] };
    },
  },
});
