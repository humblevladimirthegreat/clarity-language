/**
 * The one way to a checkout's backlog store. `storeFor(root)` gives every caller in the process the same store for a
 * root: the one `provideStore` handed in (a test, the test world), else the clone's own store, which this module opens
 * and keeps. `stateOf` reads one story's lifecycle from it in the flat shape of `StoryState`.
 */
import { resolve } from "node:path";

import type { StoryState } from "./backlog.ts";
import type { BacklogRecords, Command } from "./backlog-commands.ts";
import type { EpicRecord, StoryRecord } from "./backlog-record.ts";
import { type Store, STORE_VERSION, StoreRecordError, type StoredSubject, storePath, storeVersion, type UpgradeResult } from "./backlog-store.ts";
import type { EpicFile, StoryId } from "./plan-paths.ts";
import { openClone } from "./backlog-store-clone.ts";
import { type GitRun, gitInput } from "./git-run.ts";
import { saveParts, type StorySpec } from "./run-queue-life.ts";

/** The error a record that does not parse throws, for modules the importers rule keeps from the store module. */
export { StoreRecordError };

/** The backlog's store: a story's record by its id, an epic's by its file name, changed by the backlog's commands. */
export type BacklogStore = Store<StoryRecord, EpicRecord, Command>;

/** The store version code speaks at a root, where a test set one (`speakVersion`), by the root's absolute path. */
const spoken = new Map<string, number>();

/** The store version code speaks at `root`: `STORE_VERSION`, unless a test set another (`speakVersion`). */
export const versionFor = (root: string): number => spoken.get(resolve(root)) ?? STORE_VERSION;

/**
 * Test support: has code speak store version `version` at the temp folder `root` until the process ends, whatever
 * store is provided or forgotten there, so that what it writes there is the same after a raise of `STORE_VERSION`.
 */
export function speakVersion(root: string, version: number): void {
  spoken.set(resolve(root), version);
}

/** Builds the store of a root nothing was provided for: the store of the clone the root is a checkout of. */
const defaultProvider = (root: string, readOnly: boolean, run?: GitRun, upgraded?: (result: UpgradeResult) => void): BacklogStore =>
  openClone(root, { readOnly, version: versionFor(root), ...(run ? { git: { run, input: gitInput } } : {}), ...(upgraded ? { upgraded } : {}) });

/** The environment variable that, set to `none`, has `storeFor` throw where it would build a store by default. */
const DEFAULT_ENV = "BACKLOG_STORE_DEFAULT";

/** A root's store, and whether this module built it (and so closes it) or a caller provided it. */
type Kept = { store: BacklogStore; built: boolean };

/** The stores of this process, by the root's absolute path. */
const kept = new Map<string, Kept>();

/** Drops what is kept under `key`, closing a store this module built. A provided store is its provider's to close. */
function drop(key: string): void {
  const had = kept.get(key);
  kept.delete(key);
  if (had?.built) had.store.close();
}

/**
 * The store of the checkout at `root`, one per process and root: the store provided for it, else the clone's own,
 * opened on the first call and handed to every later one. Throws when none was provided and `BACKLOG_STORE_DEFAULT` is
 * `none`, which is how a test run finds a test that seeded no store, and throws the one line of a `CloneStoreError`
 * when the clone's store is missing or at another version than this code. `readOnly`, for a process that only reads,
 * opens a store older than the code for reading (`openClone`); it counts only on the call that opens the store, as
 * does `git`, the git that finds the clone's store (the real one when not given).
 */
export function storeFor(root: string, opts: { readOnly?: boolean; git?: GitRun | undefined; upgraded?: (result: UpgradeResult) => void } = {}): BacklogStore {
  const key = resolve(root);
  const have = kept.get(key);
  if (have) return have.store;
  if (process.env[DEFAULT_ENV] === "none") {
    throw new Error(`no backlog store was provided for ${key}, and ${DEFAULT_ENV}=none forbids the default one: seed the folder with seedRoot or provideStore`);
  }
  const store = defaultProvider(key, opts.readOnly ?? false, opts.git, opts.upgraded);
  kept.set(key, { store, built: true });
  return store;
}

/**
 * One line naming an upgrade the clone's store waits for, as after a merge that raised its version and before the
 * runner's reload: the store's version, this code's, and that a read-only reader sees an upgraded copy. Null when the
 * store is at this code's version or newer (a newer one is refused when it opens).
 */
export function pendingUpgradeLine(root: string): string | null {
  const stored = storeVersion(storePath(resolve(root)));
  return stored >= versionFor(root) ? null : upgradeLine(root, stored, "this status");
}

/** The line of the store of `root` at version `stored`, older than this code, that `reader` reads from an upgraded copy. */
const upgradeLine = (root: string, stored: number, reader: string): string =>
  `the backlog store is at version ${stored} and this code is at version ${versionFor(root)}: ${reader} reads an upgraded copy; the runner upgrades the store at its next reload, and \`npm run backlog -- migrate --write\` does with no runner`;

/**
 * Opens the store of `root` for a process that only reads (`storeFor`'s `readOnly`), so a store older than the code
 * reads from an upgraded copy, and gives the line naming the upgrade the store waits for when this call made that
 * copy, else null: for a store at the code's version, one provided (`provideStore`), and one this process opened already.
 */
export function openForReading(root: string, git?: GitRun): string | null {
  let from: number | null = null;
  storeFor(root, { readOnly: true, git, upgraded: (r) => void (from = r.from) });
  return from === null ? null : upgradeLine(root, from, "this command");
}

/** Makes `store` the store of `root` for this process, in place of any it had. The caller closes `store`. */
export function provideStore(root: string, store: BacklogStore): void {
  const key = resolve(root);
  if (kept.get(key)?.store !== store) drop(key);
  kept.set(key, { store, built: false });
}

/** Forgets the store of `root`, or of every root: the next `storeFor` starts over. Closes only a store built here. */
export function forgetStore(root?: string): void {
  for (const key of root === undefined ? [...kept.keys()] : [resolve(root)]) drop(key);
}

/** A record the store holds and its rules refuse: what it is the record of, and why. */
export type BadRecord = { subject: StoredSubject; problem: string };
/** The store's key of a story or an epic, for a module the store's importers rule keeps off `backlog-store.ts`. */
export type { StoreEvent, Subject } from "./backlog-store.ts";

/**
 * The records of `root`'s store for a reader that never throws on content. Every record, when all of them parse.
 * When one does not, the record of each story in `stories` and of each epic in `epics` (file names with `.md`) that
 * does, and each one that does not under `bad`. `git` finds the store when none is open (`storeFor`), the real one by default.
 */
export function recordsOf(root: string, stories: readonly StoryId[], epics: readonly EpicFile[], git?: GitRun): { records: BacklogRecords; bad: BadRecord[] } {
  const store = storeFor(root, { git });
  try {
    return { records: store.all(), bad: [] };
  } catch (e) {
    if (!(e instanceof StoreRecordError)) throw e;
  }
  const records: BacklogRecords = { stories: {}, epics: {}, settings: {} };
  const bad: BadRecord[] = [];
  const read = <K extends string, R>(into: Record<K, R>, id: K, get: (id: K) => R | null): void => {
    try {
      const record = get(id);
      if (record) into[id] = record;
    } catch (e) {
      if (!(e instanceof StoreRecordError)) throw e;
      bad.push({ subject: e.subject, problem: e.cause instanceof Error ? e.cause.message : String(e.cause) });
    }
  };
  for (const id of stories) read(records.stories, id, (id) => store.story(id));
  for (const file of epics) read(records.epics, file, (file) => store.epic(file));
  return { records, bad };
}

/** No reader of a lifecycle looks at the story file, so a record's life is wrapped with this in its place. */
const NO_SPEC = Object.freeze({}) as unknown as StorySpec;

/**
 * Story `id`'s lifecycle in the store of `root`, flat and without its status, in the shape of a `StoryState`; `{}` for a
 * story with no record. A record that does not parse throws the store's `StoreRecordError`. `git` finds the store when
 * none is open (`storeFor`), the real one by default.
 */
export function stateOf(root: string, id: StoryId, git?: GitRun): StoryState {
  const record = storeFor(root, { git }).story(id);
  return record ? saveParts({ id, spec: NO_SPEC, life: record.life }).state : {};
}
