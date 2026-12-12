/**
 * What the runner does about the clone's backlog store before it reads the backlog. `prepareStore` leaves a store at
 * the code's version alone, upgrades an older one when nothing is in flight, and has a clone whose story files still
 * hold their state moved into a new store. Anything else stops the runner with one line. No CLI.
 */
import { existsSync, readdirSync } from "node:fs";
import { dirname } from "node:path";

import { type CheckoutSteps, upgradeCheckout } from "./backlog-checkout-steps.ts";
import { backlogRules } from "./backlog-commands.ts";
import { LEGACY_CLOUD_DIR, legacyCloudIds } from "./backlog-legacy.ts";
import type { MigrateOutcome } from "./backlog-migrate.ts";
import { openStore, STORE_VERSION, storePath, storeVersion, type UpgradeSteps, upgradeStore } from "./backlog-store.ts";
import { CloneStoreError, openClone } from "./backlog-store-clone.ts";
import { type Checkout, mainCheckout } from "./checkouts.ts";
import type { SnapshotGit } from "./backlog-snapshot.ts";
import { type GitRun, gitInput, gitRaw } from "./git-run.ts";
import { landingLive, landingLockPath, liveWatchers } from "./run-story-record.ts";

/** What `prepareStore` is given by the runner. */
export type PrepareDeps = {
  /** Takes one line for the runner's log. */
  log: (line: string) => void;
  /** `migrate --write` on the checkout: `migrateToStore` of `scripts/backlog.ts`. */
  migrate: (root: string) => MigrateOutcome;
  /** For a test of the upgrade: the steps to run in place of the code's, and the version this code speaks. */
  steps?: UpgradeSteps;
  version?: number;
  /** For a test of the upgrade: the checkout steps to run in place of the code's (`CHECKOUT_STEPS`). */
  checkoutSteps?: CheckoutSteps;
  /** For a test: whether a watcher's pid is alive, in place of `liveWatchers`'s real check, so no real pid is read. */
  alive?: (pid: number, since: number) => boolean;
  /** The git calls, untrimmed, for the store's place, the clone's open and the checkout steps; the real ones by default. */
  git?: SnapshotGit;
};

/** `run` with its stdout trimmed, as the checkout steps read it. */
function trimmed(run: GitRun): GitRun {
  return (cwd, ...args) => {
    const r = run(cwd, ...args);
    return r.ok ? { ok: true, out: r.out.trim() } : r;
  };
}

/** The statuses of a story the runner has taken and not finished. */
const UNDER_WAY: readonly unknown[] = ["planned", "running", "finishing"];

/**
 * The ids of the stories under way in the store at `file`: taken, not done and not parked. The store is at `version`,
 * which is not the code's, so each record is read as it is stored and not through the rules: a story is parked when
 * its lifecycle has a park, lifted or not, or, in a store from before parks had a field of their own, a stop marked
 * `parked`.
 */
function storiesOf(file: string, version: number): { underWay: string[] } {
  const store = openStore(file, backlogRules, { version });
  try {
    const stories = store.dump().stories;
    const underWay = Object.keys(stories).filter((id) => {
      const life = (stories[id] as { life?: { status?: unknown; park?: unknown; stop?: { parked?: unknown } } } | null)?.life;
      const parked = (life?.park !== undefined && life.park !== null) || life?.stop?.parked === true;
      return UNDER_WAY.includes(life?.status) && !parked;
    });
    return { underWay };
  } finally {
    store.close();
  }
}

/** The first store version that holds a cloud story's record; before it the record was a file of its own. */
const CLOUD_IN_STORE = 2;

/** The ending of a landing lock's name. */
const LOCK_EXT = ".landing";

/** The ids with a landing lock file under `root`, held or not, sorted. */
function lockedIds(root: string): string[] {
  const dir = dirname(landingLockPath(root, "any"));
  if (!existsSync(dir)) return [];
  return readdirSync(dir)
    .filter((name) => name.endsWith(LOCK_EXT))
    .map((name) => name.slice(0, -LOCK_EXT.length))
    .sort();
}

/** A migration that did not make the store, as one line: what it refused on or what failed, without its closing line. */
function migrationLine(outcome: MigrateOutcome): string {
  const why = outcome.lines.length > 1 ? outcome.lines.slice(0, -1) : outcome.lines;
  return `the backlog's move into a store ${outcome.did === "refused" ? "was refused" : "failed"}: ${why.map((line) => line.trim()).join("; ")}`;
}

/**
 * Gets the store of the clone that the main checkout at `root` belongs to ready for the runner, as its first act.
 * Returns null when the runner may go on, else the one line it stops with. What it did goes to `deps.log`.
 *
 * - A store at the code's version: nothing.
 * - An older store: its checkout steps run on `root` and the store is upgraded, unless a story is under way, a cloud story's watcher is alive (its pid file) or a
 *   landing lock is held, which the line names. A store from before it held the cloud records is not upgraded while
 *   a cloud record's file of that time is there: the line names the file.
 * - A newer store: the line with both versions.
 * - No store, and story files that still hold their state: `deps.migrate`, whose refusal or failure is the line.
 * - No store otherwise: the line `openClone` gives, which names `restore` for a snapshot and `migrate --write` with none.
 *
 * Throws only as git does when `root` is in no checkout.
 */
export function prepareStore(root: Checkout, deps: PrepareDeps): string | null {
  const git = deps.git ?? { run: gitRaw, input: gitInput };
  const file = storePath(root, git.run);
  const expected = deps.version ?? STORE_VERSION;
  if (!existsSync(file)) {
    try {
      openClone(root, { git }).close();
      return null;
    } catch (e) {
      if (!(e instanceof CloneStoreError)) throw e;
      if (e.problem !== "unmigrated") return e.message;
    }
    deps.log(`there is no backlog store at ${file}, and the story files still hold their state: moving it into a store`);
    const outcome = deps.migrate(root);
    for (const line of outcome.lines) deps.log(line);
    return outcome.code === 0 ? null : migrationLine(outcome);
  }

  const stored = storeVersion(file);
  if (stored === expected) return null;
  const versions = `the backlog store is at version ${stored} and this code is at version ${expected}`;
  if (stored > expected) return `${versions}: this checkout is behind the store, rebase it onto main`;

  if (stored < CLOUD_IN_STORE) {
    const old = legacyCloudIds(root).map((id) => `${LEGACY_CLOUD_DIR}/${id}.json`);
    if (old.length) {
      const what = old.length === 1 ? "is a cloud run from before the store held one" : "are cloud runs from before the store held them";
      const each = old.length === 1 ? "it" : "each";
      return `${versions}, and ${old.join(", ")} ${what}: land or cancel ${each} with the code that wrote it, or delete the file`;
    }
  }

  // The store is not at the code's version, so nothing may read a cloud story's record: both waits come from files.
  const stories = storiesOf(file, stored);
  const watched = liveWatchers(root, deps.alive).map((watcher) => watcher.id);
  const landing = lockedIds(root).filter((id) => landingLive(root, id));
  const waits = [
    ...(stories.underWay.length ? [`under way: ${stories.underWay.join(", ")}`] : []),
    ...(watched.length ? [`watched in the cloud: ${watched.join(", ")}`] : []),
    ...(landing.length ? [`landing: ${landing.join(", ")}`] : []),
  ];
  if (waits.length) return `${versions}, and the store is upgraded only with no story in flight (${waits.join("; ")})`;
  try {
    for (const line of upgradeCheckout({ root: mainCheckout(root), git: trimmed(git.run) },stored, expected, deps.checkoutSteps)) deps.log(line);
    const { from, to, lines } = upgradeStore(file, { ...(deps.steps ? { steps: deps.steps } : {}), version: expected });
    for (const line of lines) deps.log(line);
    deps.log(`upgraded the backlog store at ${file} from version ${from} to ${to}`);
    return null;
    // fallback: a failed upgrade is returned as the refusal, with its error, the store left as it was
  } catch (e) {
    return `${versions}, and the upgrade failed, the store left as it was: ${(e as Error).message}`;
  }
}
