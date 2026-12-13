/**
 * The git scenes of `backlog-store.ts` (`git-scene.ts`): where `storePath` puts the store, from a clone's main
 * checkout, a folder inside it (where git prints the git folder relative to it) and a linked worktree; and in a
 * folder in no repository.
 */
import { existsSync, mkdirSync } from "node:fs";
import { join } from "node:path";

import { storePath } from "../backlog-store.ts";
import { defineScenes } from "../git-scene.ts";

/** What `storePath` threw, or null. */
function thrown(read: () => unknown): string | null {
  try {
    read();
    return null;
  } catch (e) { // fallback: the error is what the scene reports
    return (e as Error).message;
  }
}

export const SCENES = defineScenes("backlog-store", {
  /** The store's place from the main checkout, from `sub/` in it, and from the worktree `wt`; whether its folder was made. */
  place: {
    repo: { files: { "a.md": "a\n" } },
    setup: ({ git }) => void git("worktree", "add", "-q", "-b", "side", "wt"),
    run: (c) => {
      mkdirSync(join(c.root, "sub"));
      return { main: storePath(c.root, c.git), sub: storePath(join(c.root, "sub"), c.git), worktree: storePath(join(c.root, "wt"), c.git), made: existsSync(join(c.root, ".git", "backlog")) };
    },
  },
  /** A folder in no repository. */
  noRepo: {
    repo: null,
    run: (c) => thrown(() => storePath(c.root, c.git)),
  },
});
