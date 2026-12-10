/**
 * The one way to a checkout's backlog store. `storeFor(root)` gives every caller in the process the same store for a
 * root: the one `provideStore` handed in (a test, the test world), else one the default provider builds and this
 * module keeps. `stateOf` reads one story's lifecycle from it in the flat shape of `StoryState`.
 */
import { resolve } from "node:path";

import type { StoryState } from "./backlog.ts";
import type { BacklogRecords, Command } from "./backlog-commands.ts";
import type { EpicRecord, StoryRecord } from "./backlog-record.ts";
import { type Store, StoreRecordError, type Subject } from "./backlog-store.ts";
import { legacyStore } from "./backlog-store-legacy.ts";
import { saveParts, type StorySpec } from "./run-queue-life.ts";

/** The backlog's store: a story's record by its id, an epic's by its file name, changed by the backlog's commands. */
export type BacklogStore = Store<StoryRecord, EpicRecord, Command>;

/** Builds the store of a root nothing was provided for. */
const defaultProvider: (root: string) => BacklogStore = legacyStore;

/** The environment variable that, set to `none`, has `storeFor` throw where it would build a store by default. */
const DEFAULT_ENV = "BACKLOG_STORE_DEFAULT";

/**
 * A root's store, whether this module built it (and so closes it) or a caller provided it, and whether it is the
 * fallback that reads the folder's own files instead of a store.
 */
type Kept = { store: BacklogStore; built: boolean; legacy: boolean };

/** The stores of this process, by the root's absolute path. */
const kept = new Map<string, Kept>();

/** Drops what is kept under `key`, closing a store this module built. A provided store is its provider's to close. */
function drop(key: string): void {
  const had = kept.get(key);
  kept.delete(key);
  if (had?.built) had.store.close();
}

/**
 * The store of the checkout at `root`, one per process and root: the store provided for it, else one the default
 * provider builds on the first call and every later call gets. Throws when none was provided and
 * `BACKLOG_STORE_DEFAULT` is `none`, which is how a test run finds a test that seeded no store.
 */
export function storeFor(root: string): BacklogStore {
  const key = resolve(root);
  const have = kept.get(key);
  if (have) return have.store;
  if (process.env[DEFAULT_ENV] === "none") {
    throw new Error(`no backlog store was provided for ${key}, and ${DEFAULT_ENV}=none forbids the default one: seed the folder with seedRoot or provideStore`);
  }
  const store = defaultProvider(key);
  kept.set(key, { store, built: true, legacy: defaultProvider === legacyStore });
  return store;
}

/**
 * Whether the store of `root` is the fallback over the folder's own files (each story's frontmatter and state file),
 * which holds nothing the files do not: true only for a store the default provider built while that provider is the
 * fallback, false for a provided store and for any other default. Throws what `storeFor` throws.
 */
export function storeIsLegacy(root: string): boolean {
  storeFor(root);
  return kept.get(resolve(root))!.legacy;
}

/** Makes `store` the store of `root` for this process, in place of any it had. The caller closes `store`. */
export function provideStore(root: string, store: BacklogStore): void {
  const key = resolve(root);
  if (kept.get(key)?.store !== store) drop(key);
  kept.set(key, { store, built: false, legacy: false });
}

/** Forgets the store of `root`, or of every root: the next `storeFor` starts over. Closes only a store built here. */
export function forgetStore(root?: string): void {
  for (const key of root === undefined ? [...kept.keys()] : [resolve(root)]) drop(key);
}

/** A record the store holds and its rules refuse: what it is the record of, and why. */
export type BadRecord = { subject: Subject; problem: string };

/**
 * The records of `root`'s store for a reader that never throws on content. Every record, when all of them parse.
 * When one does not, the record of each story in `stories` and of each epic in `epics` (file names with `.md`) that
 * does, and each one that does not under `bad`.
 */
export function recordsOf(root: string, stories: readonly string[], epics: readonly string[]): { records: BacklogRecords; bad: BadRecord[] } {
  const store = storeFor(root);
  try {
    return { records: store.all(), bad: [] };
  } catch (e) {
    if (!(e instanceof StoreRecordError)) throw e;
  }
  const records: BacklogRecords = { stories: {}, epics: {} };
  const bad: BadRecord[] = [];
  const read = <R>(into: Record<string, R>, id: string, get: (id: string) => R | null): void => {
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
 * Story `id`'s lifecycle in the store of `root`, flat and without its status, as a state file held it; `{}` for a
 * story with no record. A record that does not parse throws the store's `StoreRecordError`.
 */
export function stateOf(root: string, id: string): StoryState {
  const record = storeFor(root).story(id);
  return record ? saveParts({ id, spec: NO_SPEC, life: record.life }).state : {};
}
