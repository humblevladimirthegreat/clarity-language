/** The git scenes of `optimization-ledger.ts` (`git-scene.ts`): whether git knows a commit, and whether the checkout is shallow. */
import { join } from "node:path";

import { gitHasCommit, gitIsShallow } from "../../optimization-ledger.ts";
import { defineScenes } from "../git-scene.ts";

/** The shallow clone the `known` scene's setup makes inside its repo. */
export const SHALLOW = "shallow";

export const SCENES = defineScenes("optimization-ledger", {
  /**
   * A repo of two commits, and a `git clone --depth 1` of it: whether git knows the head and a commit it has not,
   * and whether each checkout is shallow.
   */
  known: {
    repo: { files: { "a.md": "one\n" } },
    setup: ({ root, git, commit }) => {
      commit({ "a.md": "two\n" }, "two");
      git("clone", "-q", "--depth", "1", `file://${root}`, SHALLOW);
    },
    ignore: [{ path: SHALLOW, why: "the shallow clone: its git folder holds binary packs whose names differ from run to run" }],
    run: ({ root, git }) => {
      const head = git(root, "rev-parse", "HEAD").out;
      return {
        head: gitHasCommit(head, root, git),
        unknown: gitHasCommit("0000000deadbeef", root, git),
        shallow: gitIsShallow(root, git),
        clone: gitIsShallow(join(root, SHALLOW), git),
      };
    },
  },
  /** A folder that is no repo: git fails, which is not shallow. */
  noRepo: { repo: null, run: ({ root, git }) => gitIsShallow(root, git) },
});
