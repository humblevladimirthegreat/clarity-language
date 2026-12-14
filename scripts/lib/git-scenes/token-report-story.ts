/** The git scenes of `token-report-story.ts` (`git-scene.ts`): the checkouts' roots, and a story's state where git finds no store. */
import { mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";

import { phaseStep } from "../backlog-schemas.ts";
import { forgetStore } from "../backlog-store-for.ts";
import { mainCheckout } from "../checkouts.ts";
import { defineScenes } from "../git-scene.ts";
import { phaseName } from "../plan-paths.ts";
import { checkoutRoot, mainCheckoutRoot, resolveStory, worktreeRoots } from "../token-report-story.ts";

/** What a state file left in the folder says, which no store here agrees with. */
export const FILED = { phases: ["1", "2"], spent: [{ step: phaseStep(phaseName("1")), points: 3 }], sessions: ["f0000000-3"] };

/** Writes story `id`'s file in `folder` (`stories` or `done`) of `at`'s backlog, with `epic`, and returns the folder's path. */
export function storyFileIn(at: string, folder: "stories" | "done", id: string, epic: string | null): string {
  const dir = join(at, "docs", "backlog", folder);
  mkdirSync(dir, { recursive: true });
  writeFileSync(join(dir, `${id}.md`), `---\n${JSON.stringify({ epic }, null, 2)}\n---\n\nBody.\n`);
  return dir;
}

/** The run's thrown error's message, or its value; a throw that is no `Error` is thrown again. */
function caught<T>(f: () => T): T | string {
  try {
    return f();
  } catch (error) {
    if (!(error instanceof Error)) throw error;
    return error.message;
  }
}

const WORKTREE = ".claude/worktrees/run";

export const SCENES = defineScenes("token-report-story", {
  /** A main checkout with the run worktree `.claude/worktrees/run`: the main root from the worktree, the worktree's root from its `src`. */
  checkouts: {
    repo: { files: { "src/a.ts": "a\n" } },
    setup: ({ git }) => void git("worktree", "add", "-q", "-b", "run", WORKTREE),
    ignore: [{ path: ".claude", why: "the worktree's files: the calls only name its folders" }],
    run: ({ root, git }) => ({ main: mainCheckoutRoot(join(root, WORKTREE), git), checkout: checkoutRoot(join(root, WORKTREE, "src"), git) }),
  },
  /** The same main checkout and run worktree: every checkout's root, from the main one. */
  worktrees: {
    repo: { files: { "src/a.ts": "a\n" } },
    setup: ({ git }) => void git("worktree", "add", "-q", "-b", "run", WORKTREE),
    ignore: [{ path: ".claude", why: "the worktree's files: the call only names its folder" }],
    run: ({ root, git }) => worktreeRoots(root, git),
  },
  /** A folder outside any repository. */
  noRepo: {
    repo: null,
    run: ({ root, git }) => caught(() => checkoutRoot(root, git)),
  },
  /** A main checkout's folder (an empty `.git`) outside any repository, with story `three` and its state file and no store: git finds no clone's store. */
  noStore: {
    repo: null,
    setup: ({ root }) => {
      mkdirSync(join(root, ".git"));
      writeFileSync(join(storyFileIn(root, "stories", "three", null), "three.state.json"), JSON.stringify(FILED));
    },
    run: ({ root, gitRaw }) => {
      try {
        const three = resolveStory(mainCheckout(root), "three", join(root, "projects"), undefined, gitRaw);
        return { state: three.state, sessions: three.sessions.map((s) => s.id) };
      } finally {
        forgetStore(root);
      }
    },
  },
});
