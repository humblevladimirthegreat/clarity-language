/**
 * Test support: a backlog store in memory for a temp folder. `seedRoot` builds the records a test's stories and
 * epics stand for, and provides the store for that folder, so that `storeFor(root)` (`backlog-store-for.ts`) gives
 * it to the code under test. `seedState`, `seedCloud`, `seedPriority` and `seedDump` put a record in a state no test
 * wants to reach command by command. The clock is fixed at `SEED_AT`, so every time a seeded store writes is that one, unless
 * the seed names its own clock (`opts.now`), which the store keeps through every later seed. The store's version is fixed at
 * `SEED_VERSION`, which code then speaks at that folder, so a raise of `STORE_VERSION` changes no git recording.
 */
import { mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";

import type { Story, StoryState, StoryStatus } from "./backlog.ts";
import { applyCommand, backlogRules, type Command } from "./backlog-commands.ts";
import { parseSetting, type RunnerSettings } from "./run-queue-settings.ts";
import { rowsOfSettings } from "./runner-settings-commands.ts";
import { type Cloud, type EpicRecord, type SessionBuild, newEpicRecord, newStoryRecord, parseEpic, parseStory, type Priority, type StoryRecord, type Who } from "./backlog-record.ts";
import { createStore, memoryStore, openStore, type StoreDump, type StoreEvent, type StoreRules, type Subject, upgradeStore } from "./backlog-store.ts";
import { type BacklogStore, provideStore, speakVersion, storeFor } from "./backlog-store-for.ts";
import { type Life, parseRun, RunError } from "./run-queue-life.ts";
import { type EpicFile, epicFile, type StoryId, storyId } from "./plan-paths.ts";
import type { Checkout } from "./checkouts.ts";

/** The one time of a seeded store's clock: when every seeded record was created and every seeded priority set. */
export const SEED_AT = "2026-01-02T03:04:05.000Z";

/** The one version of a seeded store, whatever `STORE_VERSION` is, and so of the snapshots and branch files a scene commits. */
export const SEED_VERSION = 1;

/** A seeded store's options: `now` is the clock its commands are stamped with, in place of the fixed `SEED_AT`. */
export type SeedOptions = { now?: () => Date };

/** The records and events a seeded store starts from, as stored: nothing here is checked until it is read. */
export type SeedDump = { stories?: Record<string, unknown>; epics?: Record<string, unknown>; settings?: Record<string, unknown>; events?: StoreDump["events"] };


/**
 * A memory store holding `dump` as it stands. The rules accept any record while the store is filled and parse from
 * then on, so a record that is not valid is in the store and throws `StoreRecordError` when it is read.
 */
function build(dump: SeedDump, now: () => Date): BacklogStore {
  let filled = false;
  const rules: StoreRules<StoryRecord, EpicRecord, Command> = {
    story: (id, value) => (filled ? parseStory(id, value) : (value as StoryRecord)),
    epic: (file, value) => (filled ? parseEpic(file, value) : (value as EpicRecord)),
    setting: (key, value) => (filled ? parseSetting(key, value) : value),
    apply: applyCommand,
  };
  const whole: StoreDump = { version: SEED_VERSION, stories: dump.stories ?? {}, epics: dump.epics ?? {}, ...(dump.settings ? { settings: dump.settings } : {}), events: dump.events ?? [] };
  const store = memoryStore(rules, whole, { now, version: SEED_VERSION });
  filled = true;
  return store;
}

/** A seeded store: one object for a root from its first seed on, over a memory store a later seed replaces. */
class SeededStore implements BacklogStore {
  private inner: BacklogStore;
  private readonly now: () => Date;

  constructor(dump: SeedDump, opts: SeedOptions = {}) {
    this.now = opts.now ?? (() => new Date(SEED_AT));
    this.inner = build(dump, this.now);
  }

  /** Replaces the records and events with `dump`'s; the clock stays. */
  refill(dump: SeedDump): void {
    this.inner.close();
    this.inner = build(dump, this.now);
  }

  story(id: StoryId): StoryRecord | null {
    return this.inner.story(id);
  }

  epic(file: EpicFile): EpicRecord | null {
    return this.inner.epic(file);
  }

  all(): { stories: Record<string, StoryRecord>; epics: Record<string, EpicRecord>; settings: Record<string, unknown> } {
    return this.inner.all();
  }

  settings(): Record<string, unknown> {
    return this.inner.settings();
  }

  apply(command: Command, by: string): { ok: true; event: StoreEvent<Command> } | { ok: false; refusal: string } {
    return this.inner.apply(command, by);
  }

  events(of?: Subject): StoreEvent<Command>[] {
    return this.inner.events(of);
  }

  dump(): StoreDump {
    return this.inner.dump();
  }

  close(): void {
    this.inner.close();
  }
}

/** Provides `store` for `root`, where code speaks its version from then on. */
function provideSeeded(root: Checkout, store: SeededStore): BacklogStore {
  speakVersion(root, SEED_VERSION);
  provideStore(root, store);
  return store;
}

/** The store seeded for `root`; throws when `root` has none, since only a seeded store can be refilled. */
function seeded(root: Checkout, what: string): SeededStore {
  const found = storeFor(root);
  if (!(found instanceof SeededStore)) throw new Error(`${what}: ${root} has no seeded store; call seedRoot or seedDump for it first`);
  return found;
}

/** `life` checked as story `id`'s lifecycle; throws a `RunError` listing what is wrong with it. */
function checkedLife(root: Checkout, id: string, life: unknown): Life {
  const parsed = parseRun(root, id, { id, spec: {}, life });
  if (!parsed.ok) throw new RunError(parsed.problem);
  return parsed.run.life;
}

function priorityOf(value: number | null | undefined, by: Who = "user", at: string = SEED_AT): Priority | null {
  return value === null || value === undefined ? null : { value, by, at };
}

/**
 * Seeds the backlog store of the temp folder `root` and provides it for that folder: a record per story, from its
 * `status`, `priority` (set by `user`), `skipRetro` and `last` with its state in `states`, and a record per epic file name
 * in `epics`, with its priority. Every record is checked, so a seed no story can be in (a `todo` story with phases, a
 * state for a story not listed) throws. Returns the store, which stays the folder's through later seeds. A seeded
 * record's `created` and priority time are `SEED_AT` whatever `opts.now` is: that clock stamps only what commands write.
 */
export function seedRoot(root: Checkout, stories: Story[], states: Record<string, StoryState> = {}, epics: Record<string, number | null> = {}, opts: SeedOptions = {}): BacklogStore {
  const dump: Required<Pick<SeedDump, "stories" | "epics">> = { stories: {}, epics: {} };
  for (const story of stories) {
    if (Object.hasOwn(dump.stories, story.id)) throw new Error(`seedRoot: story ${story.id} is listed twice`);
    const life = checkedLife(root, story.id, { ...(states[story.id] ?? {}), status: story.status });
    const record: StoryRecord = { life, priority: priorityOf(story.priority), skipRetro: story.skipRetro === true, ...(story.last ? { last: true } : {}), created: SEED_AT, staged: {} };
    dump.stories[story.id] = parseStory(story.id, record);
  }
  const unlisted = Object.keys(states).filter((id) => !Object.hasOwn(dump.stories, id));
  if (unlisted.length) throw new Error(`seedRoot: a state for ${unlisted.join(", ")}, which the stories do not list`);
  for (const [name, value] of Object.entries(epics)) dump.epics[epicFile(name)] = parseEpic(epicFile(name), { priority: priorityOf(value), created: SEED_AT });
  return provideSeeded(root, new SeededStore(dump, opts));
}

/**
 * Seeds the store of `root` with records and events as they stand, unchecked, and provides it: the way to a record
 * that does not parse, a priority's `by` and `at`, or an event log. Returns the store.
 */
export function seedDump(root: Checkout, dump: SeedDump, opts: SeedOptions = {}): BacklogStore {
  return provideSeeded(root, new SeededStore(dump, opts));
}

/**
 * Replaces story `id`'s lifecycle in the store seeded for `root` with `state`, keeping its status, or taking
 * `status`; the rest of its record stays, and a story with no record gets one. Throws for a lifecycle no story can
 * be in, and for a root with no seeded store.
 */
export function seedState(root: Checkout, id: string, state: StoryState, status?: StoryStatus): void {
  const store = seeded(root, "seedState");
  const dump = store.dump();
  const record = store.story(storyId(id)) ?? newStoryRecord(SEED_AT);
  const life = checkedLife(root, id, { ...state, status: status ?? record.life.status });
  store.refill({ ...dump, stories: { ...dump.stories, [id]: parseStory(id, { ...record, life }) } });
}

/**
 * Puts story `id` in the cloud in the store seeded for `root`, with no event, or takes it out (`null`): its record's
 * `cloud` becomes `cloud`'s fields over a default, and the rest of the record stays. The default is a launch that
 * fired at `SEED_AT` (`session` is `session_<id>`, `url` is `https://claude.ai/code/session_<id>`), or, when `cloud` has `held`, a
 * launch that has not fired (the three are null). A story with no record gets one. Its lifecycle is `seedState`'s to
 * set, as the copy of a branch would leave it. Throws for a `cloud` the record's schema refuses, and for a root with
 * no seeded store.
 */
export function seedCloud(root: Checkout, id: string, cloud: Partial<Cloud> | null = {}): void {
  const store = seeded(root, "seedCloud");
  const dump = store.dump();
  const { cloud: _had, ...record } = store.story(storyId(id)) ?? newStoryRecord(SEED_AT);
  const fired: Cloud = cloud?.held ? { session: null, url: null, fired: null } : { session: `session_${id}`, url: `https://claude.ai/code/session_${id}`, fired: SEED_AT };
  const next = cloud === null ? record : { ...record, cloud: { ...fired, ...cloud } };
  store.refill({ ...dump, stories: { ...dump.stories, [id]: parseStory(id, next) } });
}

/** The `sessionBuild` part `seedSessionBuild` writes under the fields it is given: claimed at `SEED_AT` by `session_<id>`, in `.claude/worktrees/<id>`, with no reading. */
export const seededClaim = (id: string): SessionBuild => ({ sessions: [`session_${id}`], claimed: SEED_AT, reading: null, worktree: `.claude/worktrees/${id}` });

/**
 * Sets story `id`'s `sessionBuild` part in the store seeded for `root`, with no event, as `seedCloud` sets `cloud`: `null`
 * takes it away, and `claim` becomes its fields over `seededClaim`, a running story then in its session's hands, as a
 * claim leaves it. A story with no record gets one; its lifecycle is
 * `seedState`'s to set. Throws for a part the record's schema refuses, and for a root with no seeded store.
 */
export function seedSessionBuild(root: Checkout, id: string, claim: Partial<SessionBuild> | null = {}): void {
  const store = seeded(root, "seedSessionBuild");
  const dump = store.dump();
  const { sessionBuild: _had, ...record } = store.story(storyId(id)) ?? newStoryRecord(SEED_AT);
  const life = record.life.status === "running" ? { ...record.life, place: "in-session" } : record.life;
  const next = claim === null ? record : { ...record, life, sessionBuild: { ...seededClaim(id), ...claim } };
  store.refill({ ...dump, stories: { ...dump.stories, [id]: parseStory(id, next) } });
}

/**
 * Sets the runner's settings in the store seeded for `root`, every key, or takes them all away (`null`), with no
 * event, as a test's runner finds them. Throws for a root with no seeded store.
 */
export function seedSettings(root: Checkout, settings: RunnerSettings | null): void {
  const store = seeded(root, "seedSettings");
  const { settings: _had, ...dump } = store.dump();
  store.refill(settings ? { ...dump, settings: rowsOfSettings(settings) } : dump);
}

/**
 * Sets the priority of a story or an epic in the store seeded for `root` as `by` set it at `at`, or takes it away
 * (`null`), with no event; a subject with no record gets one.
 */
export function seedPriority(root: Checkout, subject: Exclude<Subject, { kind: "settings" }>, value: number | null, by: Who, at: string = SEED_AT): void {
  const store = seeded(root, "seedPriority");
  const dump = store.dump();
  const priority = priorityOf(value, by, at);
  if (subject.kind === "story") {
    const record = store.story(subject.id) ?? newStoryRecord(SEED_AT);
    store.refill({ ...dump, stories: { ...dump.stories, [subject.id]: parseStory(subject.id, { ...record, priority }) } });
  } else {
    const file = epicFile(subject.id);
    const record = store.epic(file) ?? newEpicRecord(SEED_AT);
    store.refill({ ...dump, epics: { ...dump.epics, [file]: parseEpic(file, { ...record, priority }) } });
  }
}

/** `life`, as a store of version `from` holds it, once that store's database is upgraded to this version. */
export function upgradedLife(life: object, from: number): Life {
  const dir = mkdtempSync(join(tmpdir(), "upgraded-life-"));
  try {
    const file = join(dir, "store.db");
    createStore(file, backlogRules, { version: from, stories: { s: { ...newStoryRecord(SEED_AT), life } }, epics: {}, events: [] }, { version: from }).close();
    upgradeStore(file);
    const store = openStore(file, backlogRules);
    try {
      return store.story(storyId("s"))!.life;
    } finally {
      store.close();
    }
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
}
