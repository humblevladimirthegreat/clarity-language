/**
 * The backlog's store over the files that held state before it: a story's status, priority and `skipRetro` in its
 * frontmatter, the rest of its lifecycle in `<id>.state.json`, an epic's priority on its **Priority:** line. It is the
 * default of `storeFor` (`backlog-store-for.ts`) for a folder that was given no store, so that a test that still
 * writes those files reads and writes them as before; no real run uses it.
 *
 * It reads the files on every call and caches nothing, since other code still writes the same files beside it. A
 * command runs through the backlog's rules over every record, and each record it changed is written back with the
 * old writers of `backlog.ts`. What the files cannot hold lives in memory, for this instance only: the events, the
 * staged priorities, and who set a priority through it and when.
 */
import { existsSync, readdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { join } from "node:path";

import { epicPriority, parseStoryText, readStory, setEpicPriority, setStoryPriority, setStorySkipRetro, setStoryStatus, writeStoryState } from "./backlog.ts";
import { backlogRules, type BacklogRecords, type Command } from "./backlog-commands.ts";
import { type EpicRecord, parseEpic, parseStory, type Priority, type StoryRecord } from "./backlog-record.ts";
import { STORE_VERSION, type StoreDump, type StoreEvent, StoreRecordError, type Subject } from "./backlog-store.ts";
import type { BacklogStore } from "./backlog-store-for.ts";
import { mainCheckout } from "./checkouts.ts";
import { EPIC_DIRS, epicFile, STORY_DIRS, storyFile, storyStateFile } from "./plan-paths.ts";
import { RunError, saveParts, type StorySpec } from "./run-queue-life.ts";
import { loadRun } from "./run-queue-load.ts";

/** What a caller may set when it makes the store: the clock. */
export type LegacyStoreOptions = { now?: () => Date };

type Kind = Subject["kind"];

/** No writer of a lifecycle reads the story file, so a record's life is wrapped with this in its place. */
const NO_SPEC = Object.freeze({}) as unknown as StorySpec;

/** The `.md` files of the folders `dirs` under `root`, without `.md`, each name once, in name order. */
function names(root: string, dirs: readonly string[]): string[] {
  const found = new Set<string>();
  for (const dir of dirs) {
    const path = join(root, dir);
    if (!existsSync(path)) continue;
    for (const file of readdirSync(path)) if (file.endsWith(".md")) found.add(file.slice(0, -3));
  }
  return [...found].sort();
}

/** A story file's frontmatter object, or null for a file that has none to read. */
function frontOf(file: string): Record<string, unknown> | null {
  try {
    return parseStoryText(readFileSync(file, "utf8")).front;
  } catch {
    return null;
  }
}

class LegacyStore implements BacklogStore {
  private readonly root: string;
  private readonly now: () => Date;
  /** The time a priority read from a file was set, as far as this store knows: when the store was made. */
  private readonly opened: string;
  private readonly log: StoreEvent<Command>[] = [];
  /** The priorities staged on each story, by the story's id. */
  private readonly staged = new Map<string, Record<string, Priority>>();
  /** The priorities set through this store, by `story <id>` or `epic <file>`: the value written, with who set it and when. */
  private readonly set = new Map<string, Priority>();

  constructor(root: string, now: () => Date) {
    this.root = root;
    this.now = now;
    this.opened = now().toISOString();
  }

  /** `value`, read from a file, as a priority: the one set through this store when it wrote that value, else the user's. */
  private priority(kind: Kind, id: string, value: number | null): Priority | null {
    if (value === null) return null;
    const known = this.set.get(`${kind} ${id}`);
    return known && known.value === value ? known : { value, by: "user", at: this.opened };
  }

  /**
   * Story `id`'s record as its files hold it. Null when it has no file, or a file that is no story file, which whoever
   * reads the files reports. A file with no `status` key reads as `todo` with no priority. Any other story whose
   * files do not parse together, or whose record the schema refuses, is a `StoreRecordError`.
   */
  private storyRecord(id: string): StoryRecord | null {
    const file = storyFile(this.root, id);
    if (!existsSync(file)) return null;
    const front = frontOf(file);
    if (front === null) return null;
    const staged = this.staged.get(id) ?? {};
    let value: StoryRecord;
    if (!Object.hasOwn(front, "status")) {
      value = { life: { status: "todo" }, priority: null, skipRetro: false, created: null, staged };
    } else {
      const loaded = loadRun(this.root, id);
      if (!loaded.ok) {
        try {
          readStory(this.root, id);
        } catch {
          // The story file itself does not check: a file's problem, not a record's.
          return null;
        }
        throw new StoreRecordError({ kind: "story", id }, new RunError(loaded.problem));
      }
      const { spec, life } = loaded.run;
      value = { life, priority: this.priority("story", id, spec.priority), skipRetro: spec.skipRetro === true, created: null, staged };
    }
    try {
      return parseStory(id, value);
    } catch (e) {
      throw new StoreRecordError({ kind: "story", id }, e);
    }
  }

  /** The record of the epic in file `file`: its **Priority:** line. Null when no epic folder has the file. */
  private epicRecord(file: string): EpicRecord | null {
    if (epicFile(this.root, file) === null) return null;
    try {
      return parseEpic(file, { priority: this.priority("epic", file, epicPriority(this.root, file)), created: null });
    } catch (e) {
      throw new StoreRecordError({ kind: "epic", id: file }, e);
    }
  }

  story(id: string): StoryRecord | null {
    return this.storyRecord(id);
  }

  epic(file: string): EpicRecord | null {
    return this.epicRecord(file);
  }

  all(): BacklogRecords {
    const records: BacklogRecords = { stories: {}, epics: {} };
    for (const id of names(this.root, STORY_DIRS)) {
      const record = this.storyRecord(id);
      if (record) records.stories[id] = record;
    }
    for (const name of names(this.root, EPIC_DIRS)) {
      const record = this.epicRecord(`${name}.md`);
      if (record) records.epics[`${name}.md`] = record;
    }
    return records;
  }

  /**
   * Gives a story file written with no `status` key the keys the old writers rewrite: `status` as `todo` and
   * `priority` as null, which is what such a file reads as, and `epic` as null when it names none.
   */
  private withKeys(id: string): void {
    const file = storyFile(this.root, id);
    const { front, body } = parseStoryText(readFileSync(file, "utf8"));
    if (Object.hasOwn(front, "status")) return;
    const { epic, priority: _priority, ...rest } = front;
    writeFileSync(file, `---\n${JSON.stringify({ status: "todo", epic: epic ?? null, priority: null, ...rest }, null, 2)}\n---\n${body}`);
  }

  /** Writes story `id`'s record `now`, which was `was`, to its files: only the parts that changed. */
  private writeStory(id: string, was: StoryRecord, now: StoryRecord): void {
    const main = mainCheckout(this.root);
    const before = saveParts({ id, spec: NO_SPEC, life: was.life });
    const after = saveParts({ id, spec: NO_SPEC, life: now.life });
    const value = now.priority?.value ?? null;
    const reprioritized = value !== (was.priority?.value ?? null);
    // Whatever changed: a file with no `status` key reads as a bare `todo`, so a state file beside it would not be read.
    this.withKeys(id);
    // The status first: when it crosses `done` both files move, and the state is then written where they went.
    if (after.status !== before.status) setStoryStatus(main, id, after.status);
    if (JSON.stringify(after.state) !== JSON.stringify(before.state) && (Object.keys(after.state).length || existsSync(storyStateFile(this.root, id)))) writeStoryState(main, id, after.state);
    if (reprioritized) setStoryPriority(this.root, id, value);
    if (now.skipRetro !== was.skipRetro) setStorySkipRetro(this.root, id, now.skipRetro);
    this.remember("story", id, now.priority);
    if (Object.keys(now.staged).length) this.staged.set(id, now.staged);
    else this.staged.delete(id);
  }

  private writeEpic(file: string, was: EpicRecord, now: EpicRecord): void {
    const value = now.priority?.value ?? null;
    if (value !== (was.priority?.value ?? null)) setEpicPriority(this.root, file, value);
    this.remember("epic", file, now.priority);
  }

  /** Keeps who set `priority` and when, which no file holds; forgets it when the priority was taken away. */
  private remember(kind: Kind, id: string, priority: Priority | null): void {
    if (priority) this.set.set(`${kind} ${id}`, priority);
    else this.set.delete(`${kind} ${id}`);
  }

  /**
   * Deletes what of a removed record the files hold apart from the story or epic itself: a story's state file, an
   * epic's **Priority:** line. The story file is its caller's to delete; while it stays, it reads as a record again.
   */
  private remove(kind: Kind, id: string): void {
    if (kind === "story") rmSync(storyStateFile(this.root, id), { force: true });
    else if (epicFile(this.root, id) !== null) setEpicPriority(this.root, id, null);
    this.set.delete(`${kind} ${id}`);
    if (kind === "story") this.staged.delete(id);
  }

  apply(command: Command, by: string): { ok: true; event: StoreEvent<Command> } | { ok: false; refusal: string } {
    const before = this.all();
    const at = this.now().toISOString();
    const applied = backlogRules.apply(before, command, { by, at });
    if (!applied.ok) return applied;
    const after = applied.records;
    // A record lives in its file here, so a command that makes one where no file is has nowhere to write it.
    for (const kind of ["story", "epic"] as const) {
      const group = kind === "story" ? "stories" : "epics";
      const made = Object.keys(after[group]).find((id) => !Object.hasOwn(before[group], id));
      if (made !== undefined) return { ok: false, refusal: `${kind} ${made}: ${command.kind} refused: the store over the backlog's files keeps a record only in a ${kind} file, and ${made} has none that reads` };
    }
    for (const [id, now] of Object.entries(after.stories)) {
      const was = before.stories[id]!;
      if (JSON.stringify(was) !== JSON.stringify(now)) this.writeStory(id, was, now);
    }
    for (const [file, now] of Object.entries(after.epics)) {
      const was = before.epics[file]!;
      if (JSON.stringify(was) !== JSON.stringify(now)) this.writeEpic(file, was, now);
    }
    for (const id of Object.keys(before.stories)) if (!Object.hasOwn(after.stories, id)) this.remove("story", id);
    for (const file of Object.keys(before.epics)) if (!Object.hasOwn(after.epics, file)) this.remove("epic", file);
    const { subject } = applied;
    const event: StoreEvent<Command> = { seq: this.log.length + 1, at, by, subject: { kind: subject.kind, id: subject.id }, command };
    this.log.push(event);
    return { ok: true, event };
  }

  events(of?: Subject): StoreEvent<Command>[] {
    return this.log.filter((e) => !of || (e.subject.kind === of.kind && e.subject.id === of.id));
  }

  dump(): StoreDump {
    const { stories, epics } = this.all();
    return { version: STORE_VERSION, stories: { ...stories }, epics: { ...epics }, events: [...this.log] };
  }

  close(): void {}
}

/**
 * The store of the checkout at `root` over its story files, state files and epic files. Every read reads the files,
 * so a change another writer makes to them shows at once; the events and staged priorities are this instance's alone.
 */
export function legacyStore(root: string, opts: LegacyStoreOptions = {}): BacklogStore {
  return new LegacyStore(root, opts.now ?? (() => new Date()));
}
