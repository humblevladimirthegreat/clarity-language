/**
 * The backlog's store on one JSON file: the store of a session that works on a run branch, where the file is
 * committed with the work. The file is a whole dump of a store. It is loaded into the in-memory store, which answers
 * every read and checks every command with the backlog's rules, and the dump is written back after each command that
 * was applied. So the file always holds the records and the events of one moment, and no rule is written twice.
 * One process writes a file at a time: the dump is read once, when the store is opened.
 */
import { existsSync, readFileSync } from "node:fs";

import { backlogRules, type Command } from "./backlog-commands.ts";
import type { EpicRecord, StoryRecord } from "./backlog-record.ts";
import { memoryStore, type Records, type Store, type StoreDump, type StoreEvent, StoreMissingError, type StoreOptions, StoreVersionError, STORE_VERSION, type Subject } from "./backlog-store.ts";
import type { EpicFile, StoryId } from "./plan-paths.ts";
import { writeAtomic } from "./write-atomic.ts";

type BacklogStore = Store<StoryRecord, EpicRecord, Command>;

/** What `recordOfBranchFile` gives: the story's record, or what is wrong with the file's text. */
export type BranchRecord = { ok: true; record: StoryRecord } | { ok: false; problem: string };

/** A dump as the file's text: JSON indented by two spaces, with a final newline. One dump is always the same text. */
function dumpText(dump: StoreDump): string {
  return `${JSON.stringify(dump, null, 2)}\n`;
}

const isObject = (value: unknown): value is Record<string, unknown> => typeof value === "object" && value !== null && !Array.isArray(value);

/**
 * `text` read as a dump, or what keeps it from being one. Only the dump's own parts are checked: a whole number as
 * its version, its groups of records (the settings only when there are any) and its list of events. Its version is the caller's to compare, and the
 * rules check each record.
 */
function dumpOfText(text: string): StoreDump | string {
  let value: unknown;
  try {
    value = JSON.parse(text);
  } catch (e) {
    if (!(e instanceof SyntaxError)) throw e;
    return `it is not JSON (${e.message})`;
  }
  if (!isObject(value)) return "it is not a store's dump: it is not a JSON object";
  const { version, stories, epics, settings, events } = value;
  if (typeof version !== "number" || !Number.isInteger(version)) return `it is not a store's dump: "version" is ${JSON.stringify(version)}, not a whole number`;
  if (!isObject(stories)) return `it is not a store's dump: "stories" is not an object`;
  if (!isObject(epics)) return `it is not a store's dump: "epics" is not an object`;
  if (settings !== undefined && !isObject(settings)) return `it is not a store's dump: "settings" is not an object`;
  if (!Array.isArray(events)) return `it is not a store's dump: "events" is not a list`;
  return { version, stories, epics, ...(settings ? { settings } : {}), events: events as StoreEvent[] };
}

/** The store over one file: the in-memory store holds the records, and the file holds its last dump. */
class BranchStore implements BacklogStore {
  private readonly file: string;
  private readonly opts: StoreOptions;
  private inner: BacklogStore;
  /** The dump the file holds: what the in-memory store goes back to when a write fails. */
  private written: StoreDump;

  constructor(file: string, inner: BacklogStore, written: StoreDump, opts: StoreOptions) {
    this.file = file;
    this.inner = inner;
    this.written = written;
    this.opts = opts;
  }

  story(id: StoryId): StoryRecord | null {
    return this.inner.story(id);
  }

  epic(file: EpicFile): EpicRecord | null {
    return this.inner.epic(file);
  }

  all(): Records<StoryRecord, EpicRecord> {
    return this.inner.all();
  }

  settings(): Record<string, unknown> {
    return this.inner.settings();
  }

  apply(command: Command, by: string): { ok: true; event: StoreEvent<Command> } | { ok: false; refusal: string } {
    const result = this.inner.apply(command, by);
    // A refused command changed nothing, so the file is left as it is.
    if (!result.ok) return result;
    const dump = this.inner.dump();
    try {
      writeAtomic(this.file, dumpText(dump));
    } catch (e) {
      // The file still holds the dump before the command, so the in-memory store goes back to it: a command lands in both or in neither.
      this.inner.close();
      this.inner = memoryStore(backlogRules, this.written, this.opts);
      throw e;
    }
    this.written = dump;
    return result;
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

/**
 * Opens the store on the branch file `file`. Throws `StoreMissingError` when there is no file, so a missing file is
 * never read as an empty backlog; an Error naming the file when its text is no dump; and `StoreVersionError` when the
 * dump is at another version than the code. Nothing is written until a command is applied.
 */
export function openBranchStore(file: string, opts: StoreOptions = {}): BacklogStore {
  let text: string;
  try {
    text = readFileSync(file, "utf8");
  } catch (e) {
    if ((e as NodeJS.ErrnoException).code === "ENOENT") throw new StoreMissingError(file);
    throw e;
  }
  const dump = dumpOfText(text);
  if (typeof dump === "string") throw new Error(`${file} is no branch file: ${dump}`);
  const expected = opts.version ?? STORE_VERSION;
  if (dump.version !== expected) throw new StoreVersionError(dump.version, expected, file);
  return new BranchStore(file, memoryStore(backlogRules, dump, opts), dump, opts);
}

/**
 * Makes the branch file `file` from `dump`, or as an empty store when `dump` is `null`, and returns its store open.
 * Refuses a file that exists. The rules check every record of the dump before the file is written.
 */
export function createBranchStore(file: string, dump: StoreDump | null, opts: StoreOptions = {}): BacklogStore {
  if (existsSync(file)) throw new Error(`there is already a file at ${file}; createBranchStore never replaces one`);
  const inner = memoryStore(backlogRules, dump, opts);
  try {
    const written = inner.dump();
    writeAtomic(file, dumpText(written));
    return new BranchStore(file, inner, written, opts);
  } catch (e) {
    inner.close();
    throw e;
  }
}

/**
 * The text of a new branch file for story `id` at `version`: a dump that holds `record` as the one record, and no event. The
 * record's `cloud` part is left out, since it is about the local checkout's side and the branch's session never reads it.
 */
export function branchFileText(id: string, record: StoryRecord, version = STORE_VERSION): string {
  const kept = Object.fromEntries(Object.entries(record).filter(([key]) => key !== "cloud"));
  return dumpText({ version, stories: { [id]: kept }, epics: {}, events: [] });
}

/**
 * Story `id`'s record in a branch file's `text`, parsed by the backlog's rules. The problem is given instead when the
 * text is no dump, when the dump is at another version than `version`, the code's, when it holds no record of `id`, or when the
 * rules refuse the record.
 */
export function recordOfBranchFile(text: string, id: string, version = STORE_VERSION): BranchRecord {
  const dump = dumpOfText(text);
  if (typeof dump === "string") return { ok: false, problem: `the text is no branch file: ${dump}` };
  if (dump.version !== version) return { ok: false, problem: new StoreVersionError(dump.version, version, "the branch file").message };
  if (!Object.hasOwn(dump.stories, id)) {
    const held = Object.keys(dump.stories);
    return { ok: false, problem: `the branch file holds no record of ${id}: ${held.length ? `it holds ${held.join(", ")}` : "it holds no story"}` };
  }
  try {
    return { ok: true, record: backlogRules.story(id, dump.stories[id]) };
    // fallback: a record the rules refuse is returned as the problem, naming why, for the caller to report
  } catch (e) {
    return { ok: false, problem: `the branch file's record is not valid: ${e instanceof Error ? e.message : String(e)}` };
  }
}
