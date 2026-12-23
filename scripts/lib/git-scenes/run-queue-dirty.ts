/** The git scenes of `run-queue-dirty.ts` (`git-scene.ts`): the main checkout's dirty paths that a branch changes, and the wait for them. */
import { writeFileSync } from "node:fs";
import { join } from "node:path";

import { defineScenes, type SceneSetup } from "../git-scene.ts";
import { awaitClean, mergeOverlap } from "../run-queue-dirty.ts";

/** Branch `run/x` changes `a.md` and adds `fresh/one.md` and `new.md`; back on `main`, `a.md` and `b.md` are edited by hand. */
function branchAndDirty({ git, commit, write }: SceneSetup): void {
  git("checkout", "-q", "-b", "run/x");
  commit({ "a.md": "a on the branch\n", "fresh/one.md": "one\n", "new.md": "new\n" }, "branch");
  git("checkout", "-q", "main");
  write({ "a.md": "a by hand\n", "b.md": "b by hand\n" });
}

const BASE = { files: { "a.md": "a\n", "b.md": "b\n" } };

/** `awaitClean` with 3 tries 7 ms apart, its waits kept; `clear` runs at each wait. */
function waitFor(git: Parameters<typeof awaitClean>[0], root: string, clear: () => void = () => {}) {
  const waits: number[] = [];
  const result = awaitClean(git, root, "run/x", {
    tries: 3,
    pauseMs: 7,
    sleep: (ms) => {
      waits.push(ms);
      clear();
    },
  });
  return { result, waits };
}

export const SCENES = defineScenes("run-queue-dirty", {
  /** An edited file the branch changes, one it does not, an untracked folder holding a file the branch adds, and one it does not. */
  overlap: {
    repo: BASE,
    setup: (s) => {
      branchAndDirty(s);
      s.write({ "fresh/two.md": "two\n", "other/three.md": "three\n" });
    },
    run: ({ root, gitRaw }) => mergeOverlap(gitRaw, root, "run/x"),
  },
  /** A clean checkout. */
  clean: { repo: BASE, run: ({ root, gitRaw }) => mergeOverlap(gitRaw, root, "run/x") },
  /** The branch moves `a.md` to `moved.md` with no other change, and the old path is edited by hand on `main`. */
  moved: {
    repo: BASE,
    setup: ({ git, write }) => {
      git("checkout", "-q", "-b", "run/x");
      git("mv", "a.md", "moved.md");
      git("commit", "-q", "-m", "move");
      git("checkout", "-q", "main");
      write({ "a.md": "a by hand\n" });
    },
    run: ({ root, gitRaw }) => mergeOverlap(gitRaw, root, "run/x"),
  },
  /** A dirty checkout and a branch that does not exist. */
  noBranch: { repo: BASE, setup: branchAndDirty, run: ({ root, gitRaw }) => mergeOverlap(gitRaw, root, "run/none") },
  /** `a.md` stays dirty through every wait. */
  staysDirty: { repo: BASE, setup: branchAndDirty, run: ({ root, gitRaw }) => waitFor(gitRaw, root) },
  /** `a.md` and `b.md` are put back at the first wait. */
  clears: {
    repo: BASE,
    setup: branchAndDirty,
    run: ({ root, gitRaw }) =>
      waitFor(gitRaw, root, () => {
        writeFileSync(join(root, "a.md"), "a\n");
        writeFileSync(join(root, "b.md"), "b\n");
      }),
  },
  /** A folder that is no repo, where git cannot read the status. */
  noRepo: { repo: null, run: ({ root, gitRaw }) => waitFor(gitRaw, root) },
});
