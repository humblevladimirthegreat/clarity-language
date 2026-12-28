/**
 * The git scenes of `runner/src/conduct.ts` (`git-scene.ts`): the main checkout that holds the unit worktrees' folder, and
 * the unit worktrees a story's leaves left.
 */
import { mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";

import { leftWorktrees, unitWorktreesDir } from "../../conduct.ts";
import { defineScenes } from "../git-scene.ts";

/** The run worktree the setup adds, under the main checkout. */
export const RUN_WORKTREE = ".claude/worktrees/a";

export const SCENES = defineScenes("conduct", {
  /** From a run worktree, and from the main checkout itself. */
  units: {
    repo: { files: { "a.md": "a\n" } },
    setup: ({ git }) => {
      git("worktree", "add", "-q", "-b", "run/a", RUN_WORKTREE);
    },
    ignore: [{ path: ".claude", why: "the run worktree the setup adds: the module only runs git in it, so replay need not rebuild its checkout" }],
    run: ({ root, git }) => ({ fromWorktree: unitWorktreesDir(join(root, RUN_WORKTREE), git), fromMain: unitWorktreesDir(root, git) }),
  },
  /** Story `a`'s run worktree and two unit worktrees its leaves left, one with an uncommitted change and one clean, and another story's. */
  left: {
    repo: { files: { "a.md": "a\n" } },
    setup: ({ root, git }) => {
      git("worktree", "add", "-q", "-b", "run/a", RUN_WORKTREE);
      mkdirSync(join(root, "tmp", "worktrees"), { recursive: true });
      for (const key of ["a.C1", "a.C2", "b.C1"]) git("worktree", "add", "-q", "-b", `unit/${key}`, `tmp/worktrees/${key}`);
      writeFileSync(join(root, "tmp/worktrees/a.C1/a.md"), "changed\n");
    },
    ignore: [
      { path: ".claude", why: "the run worktree the setup adds: the module only runs git in it, so replay need not rebuild its checkout" },
      { path: "tmp", why: "the unit worktrees the setup adds: the module only runs git in them, so replay need not rebuild their checkouts" },
    ],
    run: ({ root, git }) => leftWorktrees(join(root, RUN_WORKTREE), "a", git).map((wt) => ({ ...wt, path: wt.path.slice(root.length + 1) })),
  },
});
