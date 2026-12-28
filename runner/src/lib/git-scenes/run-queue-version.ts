/**
 * The git scenes of the runner's store version (`run-queue-version.test.ts`) (`git-scene.ts`): the runner's side of a
 * merge that raised the store's version, a world on a clone whose story one raises it on its run branch; and the
 * reloaded child's side, on a clone with nothing to move. Its store is made in the run, in `.git/backlog/`, which
 * neither the recording's tree nor its hashes read.
 */
import { writeFileSync } from "node:fs";
import { join } from "node:path";

import { QueueRun } from "../../run-queue.ts";
import { migrateToStore } from "../backlog-migration-views.ts";
import { STORE_VERSION } from "../backlog-store.ts";
import { forgetStore, storeFor } from "../backlog-store-for.ts";
import { SEED_VERSION } from "../backlog-store-seed.ts";
import { type PrepareDeps, prepareStore } from "../backlog-store-startup.ts";
import { mainCheckout } from "../checkouts.ts";
import { defineScenes, type Ignore, must, type SceneContext, type SceneSetup } from "../git-scene.ts";
import { STORE_VERSION_FILE } from "../run-queue-reload.ts";
import { addLone, loneOf, pending, SEEDED_VERSION_FILE, until, versionText, world, type World, writeStoryFileOf } from "../run-queue-world.ts";
import { storedSettings } from "../runner-settings-store.ts";
import { snapshotGit } from "./backlog-snapshot.ts";

/** The version the child's code speaks: one above the store's. */
export const RAISED = STORE_VERSION + 1;

/** The version story one's merge raises main's file to: fixed, so the recording never changes, and above any this code will speak. */
export const MERGED_RAISE = 1_000_000;

/** Main's files: its `.gitignore` (the world's run worktrees and the runner's `tmp/`), and the store version file at a version not above this code's. */
const BASE = { files: { ".gitignore": "wt/\ntmp/\n", ...SEEDED_VERSION_FILE } };

/** The runner's own files, its merge lock and logs, under `tmp/` (a lock holds the runner's pid), and the world's run worktrees, which git checks out and a replay holds only as the world makes them. */
const IGNORE: Ignore[] = [
  { path: "tmp", why: "the runner's merge lock holds its pid" },
  { path: "wt", why: "the run worktrees git checks out, which a replay holds only as the world makes them" },
];

/** Lone stories one, two and three committed on main and pushed. */
function lones(s: SceneSetup): void {
  for (const [i, id] of ["one", "two", "three"].entries()) writeStoryFileOf(mainCheckout(s.root), loneOf(id, i + 1));
  s.git("add", "--all");
  s.git("commit", "-q", "-m", "three lone stories");
  s.git("push", "-q", "origin", "main");
}

/**
 * A world on the scene's repo: two slots, lone stories one, two and three of one phase each; one's phase raises the
 * store's version on its run branch, so its merge raises main's.
 */
function raising(c: SceneContext): World {
  const w = world([], { phases: 1, settings: { parallel: 2 }, repo: { root: c.root, git: c.git, gitRaw: c.gitRaw } });
  ["one", "two", "three"].forEach((id, i) => addLone(w, id, i + 1));
  w.usage = [10];
  w.workHook = (id) => (id === "one" ? { [STORE_VERSION_FILE]: versionText(MERGED_RAISE) } : null);
  return w;
}

export const SCENES = defineScenes("run-queue-version", {
  /**
   * The runner's side: one merges a raised version while two's phase is held, so no story starts beside two; two is
   * released and merges, and the run ends to reload. Then main's version is set back to its first, as for a runner
   * whose code speaks main's, and a second run goes on with three. Gives the world, what held while two ran, the code
   * of each run, the stories' states after the first, one's merge commit, and three's state after the second.
   */
  raise: {
    repo: BASE,
    origin: true,
    ignore: IGNORE,
    setup: lones,
    run: async (c) => {
      const w = raising(c);
      const releaseTwo = w.gate("two", "1");
      const run = new QueueRun(w.deps, { resume: false }).run();
      await until(() => w.merges.includes("one"));
      await until(() => w.lines.some((line) => line.startsWith("run-queue: a slot is free")));
      const held = { pending: await pending(run), two: w.story("two").status, three: w.story("three").status, reload: storedSettings(w.root)?.reload };
      releaseTwo();
      const code = await run;
      const ended = { merges: [...w.merges], two: w.story("two").status, three: w.story("three").status, started: [...w.started], threeAgent: w.agents.some((launch) => launch.id === "three"), reload: storedSettings(w.root)?.reload };
      const oneMerge = c.git(c.root, "rev-parse", ":/one: merge run/one").out;
      writeFileSync(join(c.root, STORE_VERSION_FILE), versionText(SEED_VERSION));
      must(c.git(c.root, "commit", "-q", "-m", "main's version back, not above this code's", "--", STORE_VERSION_FILE));
      const again = await new QueueRun(w.deps, { resume: false }).run();
      return { w, held, code, ended, oneMerge, again, three: w.story("three").status };
    },
  },
  /**
   * As `raise`'s first run, with two a story of two phases: it runs its second phase and merges before the run ends
   * to reload. Gives the world, the run's code and two's and three's states.
   */
  beside: {
    repo: BASE,
    origin: true,
    ignore: IGNORE,
    setup: lones,
    run: async (c) => {
      const w = raising(c);
      w.outcomesBy["two"] = ["HANDOFF", "DONE"];
      const releaseTwo = w.gate("two", "1");
      const run = new QueueRun(w.deps, { resume: false }).run();
      await until(() => w.merges.includes("one"));
      releaseTwo();
      const code = await run;
      return { w, code, two: w.story("two").status, three: w.story("three").status };
    },
  },
  /**
   * A clone with nothing to move gets an empty store at this code's version, the lower one; then `prepareStore` with
   * no step (nothing to do), with the step to the raised version twice (one upgrade), and with no step again (behind).
   */
  upgrade: {
    run: (c) => {
      const git = snapshotGit(c);
      const root = mainCheckout(c.root);
      const did = migrateToStore(root, { git: c.gitRaw }).did;
      storeFor(root, { git: c.gitRaw }).close();
      forgetStore(root);
      const logged: string[] = [];
      let stepped = 0;
      const deps = (more: Partial<PrepareDeps> = {}): PrepareDeps => ({
        log: (line) => logged.push(line),
        migrate: () => {
          throw new Error("a clone with a store is not migrated");
        },
        git,
        ...more,
      });
      const step = { version: RAISED, steps: { [STORE_VERSION]: () => void stepped++ } };
      const lines = [prepareStore(root, deps()), prepareStore(root, deps(step))];
      const upgraded = { stepped, logged: [...logged] };
      lines.push(prepareStore(root, deps(step)), prepareStore(root, deps()));
      forgetStore(root);
      return { did, lines, upgraded, stepped, logged };
    },
  },
});
