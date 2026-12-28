/**
 * The git scenes of `backlog-store-for.ts` (`git-scene.ts`): `storeFor` opening a clone's store with the git it is
 * given, from a clone with no origin whose store is missing, then made; and from a worktree, whose git names the main
 * checkout's git folder. Each database is made in the run, in `.git/backlog/`, which neither the recording's tree nor
 * its hashes read; each store the run opens is forgotten at its end.
 */
import { dirname, join } from "node:path";
import { mkdirSync, writeFileSync } from "node:fs";

import { type Story, type StoryState, storyText } from "../backlog.ts";
import { backlogRules } from "../backlog-commands.ts";
import { createStore, memoryStore } from "../backlog-store.ts";
import { CloneStoreError } from "../backlog-store-clone.ts";
import { forgetStore, openForReading, provideStore, stateOf, storeFor } from "../backlog-store-for.ts";
import { seedRoot } from "../backlog-store-seed.ts";
import { type Checkout, mainCheckout, runCheckout } from "../checkouts.ts";
import { defineScenes } from "../git-scene.ts";
import { STORIES_DIR, storyId } from "../plan-paths.ts";
import { dbOf } from "./backlog-store-clone.ts";
import { snapshotGit } from "./backlog-snapshot.ts";

/** Story `id` with `front` over a todo story's fields. */
export function story(id: string, front: Partial<Story> = {}): Story {
  return { id: storyId(id), status: "todo", epic: null, priority: null, after: [], related: [], size: null, defer_until: null, body: `# ${id}\n`, ...front };
}

/** A story's state while it runs its second phase. */
export const RUNNING: StoryState = { phases: ["1", "2"], phase: "2", rest: true, finished: ["1"] };

/** Gives the checkout `at` a store at `file`, with a record for each of `stories`. */
function makeStore(at: Checkout, file: string, stories: Story[], states: Record<string, StoryState> = {}): void {
  const seeded = seedRoot(at, stories, states);
  const dump = seeded.dump();
  seeded.close();
  forgetStore(at);
  mkdirSync(dirname(file), { recursive: true });
  createStore(file, backlogRules, dump, { version: dump.version }).close();
}

/** What `storeFor` threw: a refusal's problem, or "opened". */
function problemOf(open: () => unknown): string {
  try {
    open();
    return "opened";
  } catch (e) { // fallback: the refusal is what the scene reports
    if (!(e instanceof CloneStoreError)) throw e;
    return e.problem;
  }
}

export const SCENES = defineScenes("backlog-store-for", {
  /**
   * A clone with no origin and no store; then a story file that still holds its status; then a store with `alpha`
   * and running `beta`, opened once and handed again with no git, and a store provided for the root over it. The git
   * calls of each open, and what the store holds; then the store opened again for reading, with no upgrade line.
   */
  opens: {
    repo: { files: { "a.md": "a\n" } },
    run: (c) => {
      const root = mainCheckout(c.root);
      const git = snapshotGit(c);
      const empty = problemOf(() => storeFor(root, { git: git.run }));
      const emptyCalls = git.calls.splice(0);
      // A story file that still holds its status makes the folder a clone to migrate.
      mkdirSync(join(root, STORIES_DIR), { recursive: true });
      writeFileSync(join(root, STORIES_DIR, "gamma.md"), storyText(story("gamma", { priority: 2 })));
      const unmigrated = problemOf(() => storeFor(root, { git: git.run }));
      const unmigratedCalls = git.calls.splice(0);
      makeStore(root, dbOf(root), [story("alpha", { priority: 2 }), story("beta", { status: "running" })], { beta: RUNNING });
      try {
        const store = storeFor(root, { git: git.run });
        const stories = Object.entries(store.all().stories).map(([id, r]) => [id, r.life.status, r.priority?.value ?? null, r.skipRetro]);
        const opened = { empty, emptyCalls, unmigrated, unmigratedCalls, openCalls: git.calls.splice(0), again: storeFor(root) === store, stories, beta: stateOf(root, storyId("beta")) };
        // A store provided for the root wins over the one opened.
        const provided = memoryStore(backlogRules, null);
        provideStore(root, provided);
        const wins = { same: storeFor(root) === provided, alpha: storeFor(root).story(storyId("alpha")) };
        provided.close();
        // Opened again for reading, at the code's version.
        forgetStore(root);
        git.calls.splice(0);
        const line = openForReading(root, git.run);
        const reading = { line, alpha: storeFor(root).story(storyId("alpha"))?.priority?.value ?? null, calls: git.calls.splice(0).map((a) => a.join(" ")) };
        return { ...opened, wins, reading };
      } finally {
        forgetStore(root);
      }
    },
  },
  /** The main checkout's store with `alpha`, opened from the worktree `wt`, then handed again with no git. */
  worktree: {
    repo: { files: { "a.md": "a\n" } },
    setup: ({ git }) => void git("worktree", "add", "-q", "-b", "side", "wt"),
    run: (c) => {
      const wt = runCheckout(join(c.root, "wt"));
      const git = snapshotGit(c);
      makeStore(wt, dbOf(c.root), [story("alpha", { priority: 2 })]);
      try {
        const store = storeFor(wt, { git: git.run });
        const calls = git.calls.splice(0);
        return { stories: Object.keys(store.all().stories), calls, again: storeFor(wt) === store, laterCalls: git.calls.length };
      } finally {
        forgetStore(wt);
      }
    },
  },
});
