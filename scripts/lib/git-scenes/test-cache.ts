/** The git scenes of `readTree` in `test-cache.ts` (`git-scene.ts`): a checkout whose first change is an edit nobody staged. */
import { rmSync, writeFileSync } from "node:fs";
import { join } from "node:path";

import { defineScenes } from "../git-scene.ts";
import { readTree } from "../test-cache.ts";

export const SCENES = defineScenes("test-cache", {
  /** `docs/a.md` edited and not staged, `docs/b.md` as committed, `docs/c.md` deleted, `docs/d.md` new. */
  unstaged: {
    repo: { files: { "docs/a.md": "a\n", "docs/b.md": "b\n", "docs/c.md": "c\n" } },
    run: ({ root, clean }) => {
      writeFileSync(join(root, "docs/a.md"), "edited\n");
      rmSync(join(root, "docs/c.md"));
      writeFileSync(join(root, "docs/d.md"), "new\n");
      const read = readTree(root, clean.gitRaw);
      return "error" in read ? read.error : Object.fromEntries(read.tree);
    },
  },
});
