/** The git scenes of `runner/src/hooks/deny-run-queue.mjs` and `inject-run-story-session.mjs` (`git-scene.ts`): a story's claim, read from the backlog store in the clone's git common dir. */
import { mkdirSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";

import { backlogRules } from "../backlog-commands.ts";
import { createStore, storePath } from "../backlog-store.ts";
import { forgetStore } from "../backlog-store-for.ts";
import { seedRoot, seedSessionBuild } from "../backlog-store-seed.ts";
import type { MainCheckout } from "../checkouts.ts";
import { defineScenes } from "../git-scene.ts";
import type { GitRun } from "../git-run.ts";

// @ts-expect-error: a plain .mjs hook with no type declarations
import { decision, storedClaim } from "../../hooks/deny-run-queue.mjs";
// @ts-expect-error: a plain .mjs hook with no type declarations
import { injection } from "../../hooks/inject-run-story-session.mjs";

/**
 * The decision Claude Code acts on for `command` from `session` in `root`, reading claims through `git`: the guard's
 * deny, else the session hook's allow with `RUN_STORY_SESSION` set, else null.
 */
const decide = (git: GitRun, root: string, command: string, session = "session_me") => {
  const input = { session_id: session, cwd: root, tool_input: { command } };
  const claimOf = (id: string) => storedClaim(root, id, git);
  return decision(input, claimOf) ?? injection(input, claimOf);
};

/** The message `act` throws. */
function thrown(act: () => unknown): string {
  try {
    act();
  } catch (error) {
    if (!(error instanceof Error)) throw error;
    return error.message;
  }
  throw new Error("expected a throw");
}

export const SCENES = defineScenes("deny-run-queue", {
  /**
   * A store, written in the run where the store module finds it, whose story `foo` is claimed by `session_me`: the
   * claimer's `--stop`, another session's, and another session's first claim of `bar`.
   */
  claim: {
    run: ({ root, git }) => {
      const seeded = seedRoot(root as MainCheckout, []);
      seedSessionBuild(root as MainCheckout, "foo", { sessions: ["session_me"] });
      const dump = seeded.dump();
      forgetStore(root);
      const file = storePath(root, git);
      mkdirSync(dirname(file), { recursive: true });
      createStore(file, backlogRules, dump, { version: dump.version }).close();
      return {
        own: decide(git, root, "npm run run-story -- foo --session --stop"),
        other: decide(git, root, "npm run run-story -- foo --session --stop", "session_other"),
        fresh: decide(git, root, "npm run run-story -- bar --session", "session_other"),
      };
    },
  },
  /** No store: no claim, and a first claim passes; then a store file that is not a database. */
  noStore: {
    run: ({ root, git }) => {
      const absent = storedClaim(root, "foo", git);
      const first = decide(git, root, "npm run run-story -- foo --session");
      const file = join(root, ".git", "backlog", "store.db");
      mkdirSync(dirname(file), { recursive: true });
      writeFileSync(file, "not a database, just text that sqlite cannot open as one\n".repeat(200));
      return { absent, first, unreadable: thrown(() => decide(git, root, "npm run run-story -- foo --session")) };
    },
  },
  /** A folder that is no repo, where git names no common dir. */
  outside: { repo: null, run: ({ root, git }) => thrown(() => storedClaim(root, "foo", git)) },
});
