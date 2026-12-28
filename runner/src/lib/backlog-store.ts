/**
 * The backlog's store: one SQLite database of records (stories, epics and the runner's settings, one row per key)
 * and the commands that changed them. This is the only file
 * under `scripts/` that opens the store for writing; the run-queue hook (`runner/src/hooks/deny-run-queue.mjs`) only
 * reads a claim, read-only. It knows nothing of stories: a record is JSON it hands
 * to the caller's rules, which parse what is read and decide what a command changes. Every command is one
 * transaction and one event, so the records and the event log never disagree.
 */
import { closeSync, existsSync, mkdirSync, mkdtempSync, openSync, readdirSync, readFileSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, isAbsolute, join, resolve } from "node:path";
import { DatabaseSync, type StatementSync } from "node:sqlite";
import { pathToFileURL } from "node:url";

import { isSpentStep, OLD_STEPS } from "./backlog-schemas.ts";
import { importSettingsFile } from "./runner-settings-import.ts";
import { type EpicFile, epicFile, type StoryId, storyId } from "./plan-paths.ts";
import { git, type GitRun } from "./git-run.ts";

/** What a command was about: a story by its id, an epic by its file name, with `.md`. */
export type Subject = { kind: "story"; id: StoryId } | { kind: "epic"; id: EpicFile } | typeof SETTINGS_SUBJECT;
/** What a command that changes the runner's settings is about: the settings as a whole, whichever keys it changes. */
export const SETTINGS_SUBJECT = { kind: "settings", id: "runner" } as const;
/** A subject as a row holds it, its id not parsed: what an upgrade step and a record error name. */
export type StoredSubject = { kind: Subject["kind"]; id: string };
/**
 * Every record: stories keyed by their `StoryId`, epics by their `EpicFile`, and the runner's settings by key, each
 * value as the rules' `setting` parser gives it. A key with no row is not in `settings`.
 */
export type Records<S, E> = { stories: Record<StoryId, S>; epics: Record<EpicFile, E>; settings: Record<string, unknown> };
export type Applied<S, E> = { ok: true; records: Records<S, E>; subject: Subject } | { ok: false; refusal: string };
/** What the store asks of its caller: a parser per record kind, and the pure function that applies a command. */
export type StoreRules<S, E, C> = {
  /** Parses one stored record; throws when the value is not one. */
  story(id: StoryId, value: unknown): S;
  epic(file: EpicFile, value: unknown): E;
  /** Parses one stored setting's value by its key; throws when the key is none or the value is not one of its. */
  setting(key: string, value: unknown): unknown;
  /** The records after `command`, or why it is refused. Pure: it changes nothing it is given. */
  apply(records: Records<S, E>, command: C, ctx: { by: string; at: string }): Applied<S, E>;
};
export type StoreEvent<C = unknown> = { seq: number; at: string; by: string; subject: Subject; command: C };
/**
 * A whole store as plain values: its version, every record as stored, and every event in `seq` order. `settings` is
 * there only when the store holds a setting: a dump that leaves it out has none.
 */
export type StoreDump = {
  version: number;
  stories: Record<string, unknown>;
  epics: Record<string, unknown>;
  settings?: Record<string, unknown>;
  events: (Omit<StoreEvent, "subject"> & { subject: StoredSubject })[];
};
export interface Store<S, E, C> {
  /** One story, parsed by the rules, or `null` when the store has none of that id. */
  story(id: StoryId): S | null;
  epic(file: EpicFile): E | null;
  /** Every record, parsed by the rules. */
  all(): Records<S, E>;
  /** The settings alone, each parsed by the rules' `setting`: what `all().settings` holds, without parsing every story. */
  settings(): Record<string, unknown>;
  /** Runs one command: the records it changed and its event land together, or nothing does. */
  apply(command: C, by: string): { ok: true; event: StoreEvent<C> } | { ok: false; refusal: string };
  /** The event log in `seq` order, or only the events about `of`. */
  events(of?: Subject): StoreEvent<C>[];
  /** The records and events as stored, unparsed. */
  dump(): StoreDump;
  close(): void;
}

/** What a caller may set when it opens a store: the clock, and (in tests) the version this code speaks. */
export type StoreOptions = { now?: () => Date; version?: number };
/** What an upgrade step may do to a store. It runs inside the upgrade's transaction. */
export type StoreUpgrade = {
  /** Every record as stored, unparsed. */
  records(): { stories: Record<string, unknown>; epics: Record<string, unknown>; settings: Record<string, unknown> };
  put(subject: StoredSubject, value: unknown): void;
  remove(subject: StoredSubject): void;
  /** Every event as stored, its command unparsed, in `seq` order. */
  events(): { seq: number; by: string; command: unknown }[];
  /** Rewrites event `seq`'s writer and command; its time and subject stay. */
  putEvent(seq: number, by: string, command: unknown): void;
  /** One or more SQL statements, for a step that changes the tables. */
  sql(text: string): void;
  /** Takes a line for the caller's log: what a step did, or why it did nothing. */
  log(line: string): void;
  /** Runs `run` once the upgrade has committed, and never when it rolls back or upgrades a copy: a local file's removal. */
  afterCommit(run: () => void): void;
  /** The runner's old settings file of the clone, which step 7 imports; null when the caller names none. */
  settingsFile: string | null;
  /** The clone's old folder of cut marks, one `<id>.json` a story, which step 13 reads into the records; null when the caller names none. */
  cutFolder: string | null;
};
/** The upgrade steps by the version each starts from: step `n` takes a store from version `n` to `n + 1`. */
export type UpgradeSteps = Readonly<Record<number, (store: StoreUpgrade) => void>>;
/**
 * What a caller may set on an upgrade: the steps and the version (in tests), the runner's old settings file a step
 * imports (by default the one in the main checkout that holds the store's git folder, `oldSettingsFile`), the old cut
 * marks' folder a step reads (by default the one beside it, `oldCutFolder`), and whether
 * the upgrade is of a copy, which runs no `afterCommit` work, so the clone's own files stay.
 */
export type UpgradeOptions = { steps?: UpgradeSteps; version?: number; settingsFile?: string | null; cutFolder?: string | null; copy?: boolean };
/** What an upgrade did: the version it found, the version it left, and the lines its steps logged. */
export type UpgradeResult = { from: number; to: number; lines: string[] };

const VERSION_FILE = join(import.meta.dirname, "backlog-store-version.json");

function readVersionFile(): number {
  const version = (JSON.parse(readFileSync(VERSION_FILE, "utf8")) as { version?: unknown }).version;
  if (typeof version !== "number" || !Number.isInteger(version) || version < 1) {
    throw new Error(`${VERSION_FILE}: "version" must be a whole number from 1, got ${JSON.stringify(version)}`);
  }
  return version;
}

/** The store version this code reads and writes: the number in `backlog-store-version.json`. */
export const STORE_VERSION: number = readVersionFile();

/** The steps `upgradeStore` runs. A change to the tables or the record shape adds one and raises the version file. */
const UPGRADE_STEPS: UpgradeSteps = {
  1: spentIdsAndNoCloudLog,
  2: parkedStopsToParks,
  3: stepReadingsAndPhaseUsd,
  4: epicsInOneFolder,
  5: phaseNamesAndClosedSteps,
  6: sessionBuildClaims,
  7: settingsInStore,
  8: sessionBuildNames,
  9: noAgentSettings,
  10: sizeHistory,
  11: mergeFigures,
  12: lastMark,
  13: cutMarksInRecords,
  14: stepCellsField,
  15: interruptedMark,
  16: pauseNowAndGateOwed,
  17: placesInLives,
};

/**
 * The step from version 3: a `spent` entry may carry its `before` and `after` readings and a phase's cost its `usd`,
 * and a step's `points` and a phase's `delta` become optional. Every version-3 record is already valid, so the step
 * changes nothing; the raise keeps code that knows only version 3 from reading the new fields.
 */
function stepReadingsAndPhaseUsd(): void {}

/**
 * The step from version 10: a story's record may hold `sizes`, the changes of its `size` made with `resize`. Every
 * version-10 record is already valid, so the step changes nothing; the raise keeps code that knows only version 10 from
 * refusing a record that holds them.
 */
function sizeHistory(): void {}

/**
 * The step from version 11: a done story's record may hold `changes`, what its merge changed on `main`, and
 * `mergeWaitMs`, its waits for the merge lock, and a finishing one `mergeWaitMs` so far. Every version-11 record is
 * already valid, so the step changes nothing; the raise keeps code that knows only version 11 from refusing a record
 * that holds them.
 */
function mergeFigures(): void {}

/**
 * The step from version 12: a story's record may hold `last`, the mark that has the runner start it only when no other
 * story can start. Every version-12 record is already valid, so the step changes nothing; the raise keeps code that
 * knows only version 12 from refusing a record that holds it.
 */
function lastMark(): void {}

/**
 * The step from version 14: a `spent` entry may hold `cells`, its dollars by model and transport. Every version-14
 * record is already valid, so the step changes nothing; the raise keeps code that knows only version 14 from refusing
 * a record that holds them.
 */
function stepCellsField(): void {}

/**
 * The step from version 15: a `spent` entry may hold `interrupted`, the mark of a phase that ended partway because its
 * driver was lost. Every version-15 record is already valid, so the step changes nothing; the raise keeps code that
 * knows only version 15 from refusing a record that holds it.
 */
function interruptedMark(): void {}

/**
 * The step from version 16: a story's pause may hold `now` (`backlog pause --now`, which ends the step under way at
 * once), and a running story's life `gateOwed`, the mark of a phase whose gate a pause now ended. Every version-16
 * record is already valid, so the step changes nothing; the raise keeps code that knows only version 16 from refusing
 * a record that holds either.
 */
function pauseNowAndGateOwed(): void {}

/**
 * The step from version 17: a life may name the place its other fields do not say (`place`, `story-states.json`). A
 * running story that a session build has claimed gets `in-session`, and one whose phase ended partway, by the
 * `interrupted` mark of its last `spent` entry, gets `cut-off`; any other goes on from the place its fields say.
 */
function placesInLives(store: StoreUpgrade): void {
  for (const [id, record] of Object.entries(store.records().stories)) {
    if (!isObject(record) || !isObject(record["life"])) continue;
    const { gateOwed, ...life } = record["life"];
    const { phase, finished, spent } = life;
    if (life["status"] !== "running" || (Array.isArray(finished) && finished.includes(phase))) continue;
    const last: unknown = Array.isArray(spent) ? spent.at(-1) : undefined;
    const cutOff = gateOwed !== true && isObject(last) && last["interrupted"] === true && (last["step"] === `phase ${String(phase)}` || last["step"] === `phase ${String(phase)} fix`);
    const place = isObject(record["sessionBuild"]) ? "in-session" : cutOff ? "cut-off" : null;
    if (place === null) continue;
    store.put({ kind: "story", id }, { ...record, life: { ...life, place } });
    store.log(`${id} is at \`${place}\``);
  }
}

/**
 * The step from version 13: a story's record may hold `cut`, its cut mark, and `paused`, its pause. Each cut mark the
 * clone kept as a file (`store.cutFolder`, one `<id>.json` a story) goes into its story's record, and the files are
 * removed once the upgrade has committed; a mark for a story with no record, or one that does not read as JSON, is
 * left out, and the step logs it.
 */
function cutMarksInRecords(store: StoreUpgrade): void {
  const folder = store.cutFolder;
  if (folder === null || !existsSync(folder)) return store.log("no cut marks to move into the records");
  const stories = store.records().stories;
  const files = readdirSync(folder).filter((name) => name.endsWith(".json")).sort();
  for (const name of files) {
    const id = name.slice(0, -".json".length);
    const record = stories[id];
    let mark: unknown;
    try {
      mark = JSON.parse(readFileSync(join(folder, name), "utf8"));
    } catch (e) { // fallback: a hand-edited mark that does not read is left out, with why
      store.log(`the cut mark ${name} does not read, so it is left out: ${(e as Error).message}`);
      continue;
    }
    if (!isObject(record)) {
      store.log(`the cut mark ${name} names no stored story, so it is left out`);
      continue;
    }
    store.put({ kind: "story", id }, { ...record, cut: mark });
    store.log(`moved the cut mark of ${id} into its record`);
  }
  store.afterCommit(() => rmSync(folder, { recursive: true, force: true }));
}

/**
 * The step from version 4: no table or record changes. The raise is for the checkout step of the same version
 * (`backlog-checkout-steps.ts`), which moves every epic into one folder on `main` before this step runs, so the
 * runner drains and reloads first, and code that reads only the old folders stops at the new version.
 */
function epicsInOneFolder(): void {}

/** An older record's phase name, `P2`, as the record now holds it, `2`; any other value as it was. */
const barePhase = (value: unknown): unknown => (typeof value === "string" ? value.replace(/^P(?=\d)/, "") : value);

/** An older `spent` step's phase, `phase P2` or `rebase before phase P2, …`, as `phase 2`; any other step as it was. */
const bareStep = (step: unknown): unknown => (typeof step === "string" ? step.replace(/(^phase |^rebase before phase )P(?=\d)/, "$1") : step);

/**
 * The step from version 5: in each story's `life`, a phase name an older runner wrote as `P2` (in `phase`, `phases`,
 * `finished`, a cost's `phase` and a park's) becomes `2`, and so does the phase in a `spent` step (`phase P2`,
 * `rebase before phase P2`), so each reads as a `PhaseName` and a `SpentStep`. Throws on a step that is neither one
 * the runner writes nor an older planner's (`OLD_STEPS`), so the upgrade leaves such a store as it was.
 */
function phaseNamesAndClosedSteps(store: StoreUpgrade): void {
  for (const [id, record] of Object.entries(store.records().stories)) {
    if (!isObject(record) || !isObject(record["life"])) continue;
    const life: Record<string, unknown> = { ...record["life"] };
    if ("phase" in life) life["phase"] = barePhase(life["phase"]);
    for (const key of ["phases", "finished"]) if (Array.isArray(life[key])) life[key] = (life[key] as unknown[]).map(barePhase);
    if (Array.isArray(life["costs"])) life["costs"] = life["costs"].map((c: unknown) => (isObject(c) ? { ...c, phase: barePhase(c["phase"]) } : c));
    if (isObject(life["park"]) && "phase" in life["park"]) life["park"] = { ...life["park"], phase: barePhase(life["park"]["phase"]) };
    if (Array.isArray(life["spent"])) {
      life["spent"] = life["spent"].map((e: unknown) => {
        if (!isObject(e)) return e;
        const step = bareStep(e["step"]);
        if (typeof step !== "string" || !(isSpentStep(step) || (OLD_STEPS as readonly string[]).includes(step))) {
          throw new Error(`the stored story ${id}: a spent entry names the step ${JSON.stringify(e["step"])}, which no runner writes`);
        }
        return { ...e, step };
      });
    }
    if (JSON.stringify(life) !== JSON.stringify(record["life"])) store.put({ kind: "story", id }, { ...record, life });
  }
}

/**
 * The step from version 6: a story's record may hold a session build's claim (then named `interactive`, now
 * `sessionBuild`), a `spent` entry its flag, and the store the claim's writer. Every version-6 record is already
 * valid, so the step changes nothing; the raise keeps code that knows only version 6 from writing a claimed story's
 * run fields.
 */
function sessionBuildClaims(): void {}

/**
 * The step from version 7: the tables take a third kind, `settings`, for the runner's settings, one row per key, and
 * an event about them; every story's `life` loses `reloadOwed`, since a merge now asks for its reload in the settings.
 * The runner's settings file (`store.settingsFile`) is imported when it is there and parses (`importSettingsFile`),
 * and removed once the upgrade has committed; with no file, or one that does not parse, the defaults stand, and the
 * step logs why.
 */
function settingsInStore(store: StoreUpgrade): void {
  store.sql(KINDS_RECREATED);
  for (const [id, record] of Object.entries(store.records().stories)) {
    if (!isObject(record) || !isObject(record["life"]) || !("reloadOwed" in record["life"])) continue;
    const { reloadOwed: _owed, ...life } = record["life"];
    store.put({ kind: "story", id }, { ...record, life });
  }
  const read = importSettingsFile(store.settingsFile);
  store.log(read.line);
  if (read.settings === null) return;
  for (const [key, value] of Object.entries(read.settings)) store.put({ kind: "settings", id: key }, value);
  const file = store.settingsFile;
  if (file !== null) store.afterCommit(() => rmSync(file, { force: true }));
}

/** The claim's command kinds before version 9, each with its name since. */
const OLD_SESSION_KINDS: Readonly<Record<string, string>> = {
  "here-claimed": "session-claimed",
  "here-session-added": "session-joined",
  "here-spent": "session-spent",
  "here-stopped": "session-stopped",
  "here-landing-failed": "session-landing-failed",
  "here-landing": "session-landing",
  "here-landing-begun": "session-landing-begun",
  "here-ended": "session-ended",
};

/**
 * `value` with a session build's old names replaced at any depth: a key `interactive` (a record's claim, a `spent`
 * entry's flag) becomes `sessionBuild`, and a `spent` id `here-<n>` becomes `session-<n>`. Everything else is kept.
 */
function renamedSessionBuild(value: unknown): unknown {
  if (Array.isArray(value)) return value.map(renamedSessionBuild);
  if (!isObject(value)) return value;
  const out: Record<string, unknown> = {};
  for (const [key, inner] of Object.entries(value)) {
    const renamed = key === "id" && typeof inner === "string" ? inner.replace(/^here-(?=\d+$)/, "session-") : renamedSessionBuild(inner);
    out[key === "interactive" ? "sessionBuild" : key] = renamed;
  }
  return out;
}

/**
 * The step from version 8: a session build's names. In every record and every event's command, a key `interactive`
 * becomes `sessionBuild` and a `spent` id `here-<n>` becomes `session-<n>`; an event's command kind `here-<x>` takes its
 * new name (`OLD_SESSION_KINDS`), and its writer `here` becomes `session`. A record or event with none of them is not
 * rewritten. Free text (a reason, a stop) is kept as written.
 */
function sessionBuildNames(store: StoreUpgrade): void {
  const all = store.records();
  for (const [group, kind] of [["stories", "story"], ["epics", "epic"]] as const) {
    for (const [id, record] of Object.entries(all[group])) {
      const renamed = renamedSessionBuild(record);
      if (JSON.stringify(renamed) !== JSON.stringify(record)) store.put({ kind, id }, renamed);
    }
  }
  let events = 0;
  for (const event of store.events()) {
    let command = renamedSessionBuild(event.command);
    if (isObject(command) && typeof command["kind"] === "string" && Object.hasOwn(OLD_SESSION_KINDS, command["kind"])) {
      command = { ...command, kind: OLD_SESSION_KINDS[command["kind"]] };
    }
    const by = event.by === "here" ? "session" : event.by;
    if (by === event.by && JSON.stringify(command) === JSON.stringify(event.command)) continue;
    store.putEvent(event.seq, by, command);
    events++;
  }
  store.log(`session build names: ${events} event(s) rewritten`);
}

/** The settings rows that version 10 no longer has: the phase owner's model and the checker's, now fixed. */
const RETIRED_SETTINGS = ["owner", "checker"] as const;

/**
 * The step from version 9: the settings rows `owner` and `checker` are removed, since a story's own `model` and
 * `effort` set its phase owners' and the run merger, auditor and retro run at a fixed model and effort. The events
 * that set them are kept as written.
 */
function noAgentSettings(store: StoreUpgrade): void {
  const held = RETIRED_SETTINGS.filter((id) => Object.hasOwn(store.records().settings, id));
  for (const id of held) store.remove({ kind: "settings", id });
  store.log(held.length ? `retired settings removed: ${held.join(", ")}` : "no retired settings to remove");
}

const isObject = (value: unknown): value is Record<string, unknown> => typeof value === "object" && value !== null && !Array.isArray(value);

/**
 * The step from version 1: in each story's `life`, every `spent` entry gets the id `runner-<n>`, `n` its place in
 * the list from 1, and `cloudLog` is deleted. It works on the stored JSON; a story with neither is not rewritten.
 * Throws on a `spent` that is not a list of objects, so the upgrade leaves such a store as it was.
 */
function spentIdsAndNoCloudLog(store: StoreUpgrade): void {
  for (const [id, record] of Object.entries(store.records().stories)) {
    if (!isObject(record) || !isObject(record["life"])) continue;
    const { cloudLog, ...life } = record["life"];
    const spent = life["spent"];
    if (spent === undefined && cloudLog === undefined) continue;
    if (spent !== undefined) {
      if (!Array.isArray(spent) || !spent.every(isObject)) throw new Error(`the stored story ${id}: life.spent is not a list of entries`);
      life["spent"] = spent.map((entry, i) => ({ ...entry, id: `runner-${i + 1}` }));
    }
    store.put({ kind: "story", id }, { ...record, life });
  }
}

/**
 * The step from version 2: each story whose `life.stop` has `parked: true` gets a `life.park` made by a phase at the
 * stop's time, with one decision, the stop's reason, that has no recommendation and no confidence; the stop is
 * deleted. Any other stop keeps its time and reason and loses its `parked` key. A finishing story's `life.merge`, the
 * last merge step that ended, is deleted: a resumed merge reads how far it came from git (the already-merged check),
 * not from the record. It works on the stored JSON; every other story is not rewritten. Throws on a parked stop whose
 * `at` or `reason` is not a string, so the upgrade leaves such a store as it was.
 */
function parkedStopsToParks(store: StoreUpgrade): void {
  for (const [id, record] of Object.entries(store.records().stories)) {
    if (!isObject(record) || !isObject(record["life"])) continue;
    const { stop, merge, ...life } = record["life"];
    const flagged = isObject(stop) && "parked" in stop;
    if (!flagged && merge === undefined) continue;
    if (isObject(stop) && stop["parked"] === true) {
      if (typeof stop["at"] !== "string" || typeof stop["reason"] !== "string") {
        throw new Error(`the stored story ${id}: life.stop is parked but has no time or reason`);
      }
      life["park"] = { at: stop["at"], by: "phase", decisions: [{ n: 1, text: stop["reason"], recommendation: null, confidence: null }] };
    } else if (isObject(stop)) {
      const { parked: _parked, ...kept } = stop;
      life["stop"] = kept;
    } else if (stop !== undefined) {
      life["stop"] = stop;
    }
    store.put({ kind: "story", id }, { ...record, life });
  }
}

/** How long a connection waits for another process's write to end before SQLite reports the file busy. */
const BUSY_TIMEOUT_MS = 5000;

/** Thrown when the store's file does not exist. Nothing here creates one except `createStore`. */
export class StoreMissingError extends Error {
  readonly file: string;
  constructor(file: string) {
    super(`there is no store at ${file}`);
    this.name = "StoreMissingError";
    this.file = file;
  }
}

/** Thrown when a store (or a dump) is at another version than the code: `stored` is its version, `expected` the code's. */
export class StoreVersionError extends Error {
  readonly stored: number;
  readonly expected: number;
  constructor(stored: number, expected: number, what = "the store") {
    super(`${what} is at version ${stored} and this code is at version ${expected}`);
    this.name = "StoreVersionError";
    this.stored = stored;
    this.expected = expected;
  }
}

/** Thrown when `upgradeStore` finds no upgrade step from store version `from` to the next. */
export class StoreUpgradeStepError extends Error {
  readonly from: number;
  constructor(from: number) {
    super(`there is no upgrade step from store version ${from} to ${from + 1}`);
    this.name = "StoreUpgradeStepError";
    this.from = from;
  }
}

/** Thrown when a record is not what the rules accept. `subject` names the record. */
export class StoreRecordError extends Error {
  readonly subject: StoredSubject;
  constructor(subject: StoredSubject, cause: unknown) {
    super(`the stored ${subject.kind} ${subject.id} is not valid: ${cause instanceof Error ? cause.message : String(cause)}`, { cause });
    this.name = "StoreRecordError";
    this.subject = subject;
  }
}

/**
 * Where the clone's store lives: `backlog/store.db` under the git folder every worktree of the clone shares, so each
 * of them names the same file and no working tree holds it. Throws when `cwd` is not in a git checkout. `run` runs
 * git, its output trimmed or not.
 */
export function storePath(cwd: string, run: GitRun = git): string {
  const r = run(cwd, "rev-parse", "--git-common-dir");
  if (!r.ok) throw new Error(`cannot find the git folder of ${cwd} (${r.reason}): ${r.out}`);
  const dir = r.out.trim();
  return join(isAbsolute(dir) ? dir : resolve(cwd, dir), "backlog", "store.db");
}

// --- Rows ---

type Kind = Subject["kind"];
type RecordRow = { kind: Kind; id: string; json: string };
type EventRow = { seq: number; at: string; by: string; kind: Kind; id: string; command: string };

const KINDS: readonly Kind[] = ["story", "epic", "settings"];
const GROUP = { story: "stories", epic: "epics", settings: "settings" } as const;

const RECORDS_TABLE = (name: string): string => `
  CREATE TABLE ${name} (
    kind TEXT NOT NULL CHECK (kind IN ('story', 'epic', 'settings')),
    id TEXT NOT NULL,
    json TEXT NOT NULL,
    PRIMARY KEY (kind, id)
  ) WITHOUT ROWID;`;
const EVENTS_TABLE = (name: string): string => `
  CREATE TABLE ${name} (
    seq INTEGER PRIMARY KEY,
    at TEXT NOT NULL,
    by TEXT NOT NULL,
    kind TEXT NOT NULL CHECK (kind IN ('story', 'epic', 'settings')),
    id TEXT NOT NULL,
    command TEXT NOT NULL
  );`;
const EVENTS_INDEX = "CREATE INDEX events_by_subject ON events (kind, id, seq);";

const SCHEMA = `${RECORDS_TABLE("records")}${EVENTS_TABLE("events")}\n  ${EVENTS_INDEX}\n`;

/** Step 7's change to the tables: each made again with the `settings` kind in its check, its rows kept. */
const KINDS_RECREATED = `
  ${RECORDS_TABLE("records_new")}
  INSERT INTO records_new SELECT kind, id, json FROM records;
  DROP TABLE records;
  ALTER TABLE records_new RENAME TO records;
  ${EVENTS_TABLE("events_new")}
  INSERT INTO events_new SELECT seq, at, by, kind, id, command FROM events;
  DROP TABLE events;
  ALTER TABLE events_new RENAME TO events;
  ${EVENTS_INDEX}
`;

function rows<T>(statement: StatementSync, ...params: (string | number)[]): T[] {
  return statement.all(...params) as unknown as T[];
}

function userVersion(db: DatabaseSync): number {
  return (db.prepare("PRAGMA user_version").get() as { user_version: number }).user_version;
}

function setUserVersion(db: DatabaseSync, version: number): void {
  if (!Number.isInteger(version)) throw new Error(`a store version is a whole number, got ${version}`);
  db.exec(`PRAGMA user_version = ${version}`);
}

/** Runs `run` in one write transaction: it commits when `run` returns and rolls back when it throws. */
function inWrite<T>(db: DatabaseSync, run: () => T): T {
  db.exec("BEGIN IMMEDIATE");
  try {
    const out = run();
    db.exec("COMMIT");
    return out;
  } catch (e) {
    if (db.isTransaction) db.exec("ROLLBACK");
    throw e;
  }
}

/** Opens a database file that exists. SQLite's `mode=rw` never creates one, so a missing file stays missing. */
function openExisting(file: string): DatabaseSync {
  if (!existsSync(file)) throw new StoreMissingError(file);
  const url = pathToFileURL(resolve(file));
  url.search = "?mode=rw";
  try {
    return new DatabaseSync(url);
  } catch (e) {
    if (!existsSync(file)) throw new StoreMissingError(file);
    throw e;
  }
}

/** Has a connection wait out a lock another process holds, up to `BUSY_TIMEOUT_MS`: set before its first read. */
function waitWhenBusy(db: DatabaseSync): void {
  db.exec(`PRAGMA busy_timeout = ${BUSY_TIMEOUT_MS}`);
}

/** The settings of a connection to a database file: wait for a busy file, and write-ahead logging. */
function tuneFile(db: DatabaseSync): void {
  waitWhenBusy(db);
  db.exec("PRAGMA journal_mode = WAL");
}

/** A subject from a row's kind and id, its id parsed into the kind's brand. */
function subjectAt(kind: Kind, id: string): Subject {
  if (kind === "settings") {
    if (id !== SETTINGS_SUBJECT.id) throw new Error(`an event about the settings names ${JSON.stringify(id)}, not ${JSON.stringify(SETTINGS_SUBJECT.id)}`);
    return SETTINGS_SUBJECT;
  }
  return kind === "story" ? { kind, id: storyId(id) } : { kind, id: epicFile(id) };
}

function toEvent<C>(row: EventRow): StoreEvent<C> {
  return { seq: row.seq, at: row.at, by: row.by, subject: subjectAt(row.kind, row.id), command: JSON.parse(row.command) as C };
}

/** A value as the JSON text the store keeps. Throws on a value JSON cannot hold. */
function toJson(value: unknown, what: string): string {
  const text = JSON.stringify(value) as string | undefined;
  if (text === undefined) throw new Error(`${what} is not a JSON value`);
  return text;
}

/** One record's value through the rules' parser of its kind. Throws what the parser throws. */
function parseRecord<S, E, C>(rules: StoreRules<S, E, C>, kind: Kind, id: string, value: unknown): unknown {
  if (kind === "story") return rules.story(storyId(id), value);
  if (kind === "epic") return rules.epic(epicFile(id), value);
  return rules.setting(id, value);
}

/**
 * Where the clone's old settings file was, for the store file `file` at `<git folder>/backlog/store.db`: under the
 * main checkout, the folder that holds the git folder. The settings file's place is spelled here, since no other
 * module names it any longer.
 */
export function oldSettingsFile(file: string): string {
  return join(dirname(dirname(dirname(resolve(file)))), "tmp", "state", "queues", "runner.settings.json");
}

/** Where the clone's cut marks were before version 14, for the store file `file`: `cut/` beside the old settings file. */
export function oldCutFolder(file: string): string {
  return join(dirname(oldSettingsFile(file)), "cut");
}

// --- The store over one connection ---

class SqliteStore<S, E, C> implements Store<S, E, C> {
  private readonly db: DatabaseSync;
  private readonly rules: StoreRules<S, E, C>;
  private readonly now: () => Date;
  /** The version this code writes: a write finds the stored one equal to it, or writes nothing. */
  private readonly version: number;
  private readonly oneRecord: StatementSync;
  private readonly allRecords: StatementSync;
  private readonly settingRecords: StatementSync;
  private readonly putRecord: StatementSync;
  private readonly deleteRecord: StatementSync;
  private readonly allEvents: StatementSync;
  private readonly subjectEvents: StatementSync;
  private readonly lastSeq: StatementSync;
  private readonly addEvent: StatementSync;

  constructor(db: DatabaseSync, rules: StoreRules<S, E, C>, now: () => Date, version: number) {
    this.db = db;
    this.rules = rules;
    this.now = now;
    this.version = version;
    this.oneRecord = db.prepare("SELECT kind, id, json FROM records WHERE kind = ? AND id = ?");
    this.allRecords = db.prepare("SELECT kind, id, json FROM records ORDER BY kind, id");
    this.settingRecords = db.prepare("SELECT kind, id, json FROM records WHERE kind = 'settings' ORDER BY id");
    this.putRecord = db.prepare(
      "INSERT INTO records (kind, id, json) VALUES (?, ?, ?) ON CONFLICT (kind, id) DO UPDATE SET json = excluded.json",
    );
    this.deleteRecord = db.prepare("DELETE FROM records WHERE kind = ? AND id = ?");
    this.allEvents = db.prepare("SELECT seq, at, by, kind, id, command FROM events ORDER BY seq");
    this.subjectEvents = db.prepare("SELECT seq, at, by, kind, id, command FROM events WHERE kind = ? AND id = ? ORDER BY seq");
    this.lastSeq = db.prepare("SELECT coalesce(max(seq), 0) AS seq FROM events");
    this.addEvent = db.prepare("INSERT INTO events (seq, at, by, kind, id, command) VALUES (?, ?, ?, ?, ?, ?)");
  }

  /** One record's JSON text through the rules. Text that is not JSON, or that the rules refuse, is a `StoreRecordError`. */
  private parse(kind: Kind, id: string, json: string): unknown {
    try {
      return parseRecord(this.rules, kind, id, JSON.parse(json) as unknown);
    } catch (e) {
      throw new StoreRecordError({ kind, id }, e);
    }
  }

  private one(kind: Kind, id: string): unknown {
    const row = rows<RecordRow>(this.oneRecord, kind, id)[0];
    return row ? this.parse(kind, id, row.json) : null;
  }

  story(id: StoryId): S | null {
    return this.one("story", id) as S | null;
  }

  epic(file: EpicFile): E | null {
    return this.one("epic", file) as E | null;
  }

  all(): Records<S, E> {
    const records: Records<S, E> = { stories: {}, epics: {}, settings: {} };
    for (const row of rows<RecordRow>(this.allRecords)) {
      if (row.kind === "story") records.stories[storyId(row.id)] = this.parse("story", row.id, row.json) as S;
      else if (row.kind === "epic") records.epics[epicFile(row.id)] = this.parse("epic", row.id, row.json) as E;
      else records.settings[row.id] = this.parse("settings", row.id, row.json);
    }
    return records;
  }

  settings(): Record<string, unknown> {
    const out: Record<string, unknown> = {};
    for (const row of rows<RecordRow>(this.settingRecords)) out[row.id] = this.parse("settings", row.id, row.json);
    return out;
  }

  apply(command: C, by: string): { ok: true; event: StoreEvent<C> } | { ok: false; refusal: string } {
    const commandJson = toJson(command, "the command");
    this.db.exec("BEGIN IMMEDIATE");
    try {
      // Read under the write lock: a store that was upgraded after this handle opened it takes no write from this code.
      const stored = userVersion(this.db);
      if (stored !== this.version) throw new StoreVersionError(stored, this.version);
      const before = this.all();
      // Taken before the rules run, so a record the rules changed in place still counts as changed.
      const beforeJson: Record<Kind, Map<string, string>> = { story: new Map(), epic: new Map(), settings: new Map() };
      for (const kind of KINDS) {
        for (const [id, value] of Object.entries(before[GROUP[kind]])) beforeJson[kind].set(id, JSON.stringify(value));
      }
      const at = this.now().toISOString();
      const applied = this.rules.apply(before, command, { by, at });
      if (!applied.ok) {
        this.db.exec("ROLLBACK");
        return applied;
      }
      for (const kind of KINDS) {
        const after = applied.records[GROUP[kind]] as Record<string, unknown>;
        for (const [id, value] of Object.entries(after)) {
          const json = toJson(value, `the ${kind} ${id} the command made`);
          if (beforeJson[kind].get(id) === json) continue;
          // A changed record is checked the way a read will check it, so no command stores one a read refuses.
          this.parse(kind, id, json);
          this.putRecord.run(kind, id, json);
        }
        for (const id of beforeJson[kind].keys()) {
          if (!Object.hasOwn(after, id)) this.deleteRecord.run(kind, id);
        }
      }
      const seq = rows<{ seq: number }>(this.lastSeq)[0]!.seq + 1;
      const { subject } = applied;
      this.addEvent.run(seq, at, by, subject.kind, subject.id, commandJson);
      this.db.exec("COMMIT");
      return { ok: true, event: { seq, at, by, subject: subjectAt(subject.kind, subject.id), command } };
    } catch (e) {
      if (this.db.isTransaction) this.db.exec("ROLLBACK");
      throw e;
    }
  }

  events(of?: Subject): StoreEvent<C>[] {
    const found = of ? rows<EventRow>(this.subjectEvents, of.kind, of.id) : rows<EventRow>(this.allEvents);
    return found.map((row) => toEvent<C>(row));
  }

  dump(): StoreDump {
    // One read transaction, so the records and the events are of the same moment.
    this.db.exec("BEGIN");
    try {
      const dump: StoreDump = { version: userVersion(this.db), stories: {}, epics: {}, events: [] };
      for (const row of rows<RecordRow>(this.allRecords)) (dump[GROUP[row.kind]] ??= {})[row.id] = JSON.parse(row.json) as unknown;
      dump.events = rows<EventRow>(this.allEvents).map((row) => toEvent<unknown>(row));
      return dump;
    } finally {
      if (this.db.isTransaction) this.db.exec("COMMIT");
    }
  }

  close(): void {
    if (this.db.isOpen) this.db.close();
  }
}

// --- Making and opening ---

type DumpRows = { records: RecordRow[]; events: EventRow[] };

/**
 * A dump as the rows to write, checked first: it is at the code's version, the rules accept every record, and each
 * event has its fields and a `seq` of its own. Throws on the first thing wrong, before any file is touched.
 */
function dumpRows<S, E, C>(rules: StoreRules<S, E, C>, dump: StoreDump, version: number): DumpRows {
  if (dump.version !== version) throw new StoreVersionError(dump.version, version, "the dump");
  const out: DumpRows = { records: [], events: [] };
  for (const kind of KINDS) {
    for (const [id, value] of Object.entries(dump[GROUP[kind]] ?? {})) {
      try {
        parseRecord(rules, kind, id, value);
      } catch (e) {
        throw new StoreRecordError({ kind, id }, e);
      }
      out.records.push({ kind, id, json: toJson(value, `the dump's ${kind} ${id}`) });
    }
  }
  const seen = new Set<number>();
  for (const event of dump.events) {
    const subject = event.subject as Subject | undefined;
    const good =
      Number.isSafeInteger(event.seq) &&
      event.seq >= 1 &&
      typeof event.at === "string" &&
      typeof event.by === "string" &&
      subject !== undefined &&
      KINDS.includes(subject.kind) &&
      typeof subject.id === "string";
    if (!good || !subject || (subject.kind === "settings" && subject.id !== SETTINGS_SUBJECT.id)) throw new Error(`the dump's event ${JSON.stringify(event)} is not an event`);
    if (seen.has(event.seq)) throw new Error(`the dump has two events with seq ${event.seq}`);
    seen.add(event.seq);
    out.events.push({ seq: event.seq, at: event.at, by: event.by, kind: subject.kind, id: subject.id, command: toJson(event.command, `the command of the dump's event ${event.seq}`) });
  }
  return out;
}

/** Writes the tables, the version and a dump's rows to an empty database, in one transaction. */
function fill(db: DatabaseSync, dump: DumpRows | null, version: number): void {
  inWrite(db, () => {
    db.exec(SCHEMA);
    setUserVersion(db, version);
    if (!dump) return;
    const putRecord = db.prepare("INSERT INTO records (kind, id, json) VALUES (?, ?, ?)");
    for (const r of dump.records) putRecord.run(r.kind, r.id, r.json);
    const putEvent = db.prepare("INSERT INTO events (seq, at, by, kind, id, command) VALUES (?, ?, ?, ?, ?, ?)");
    for (const e of dump.events) putEvent.run(e.seq, e.at, e.by, e.kind, e.id, e.command);
  });
}

function clock(opts: StoreOptions): () => Date {
  return opts.now ?? (() => new Date());
}

/**
 * Opens the store at `file`. Throws `StoreMissingError` when there is no file, and never makes one. Throws
 * `StoreVersionError` when the store is at another version than the code; the version is read before anything is
 * set or written, so the file is left as it was. The open store reads the version again inside each write's
 * transaction, so a command sent after another process upgraded the file throws the same error and writes nothing.
 */
export function openStore<S, E, C>(file: string, rules: StoreRules<S, E, C>, opts: StoreOptions = {}): Store<S, E, C> {
  const expected = opts.version ?? STORE_VERSION;
  const db = openExisting(file);
  try {
    waitWhenBusy(db);
    const stored = userVersion(db);
    if (stored !== expected) throw new StoreVersionError(stored, expected);
    tuneFile(db);
    return new SqliteStore(db, rules, clock(opts), expected);
  } catch (e) {
    db.close();
    throw e;
  }
}

/**
 * Makes the store at `file` from `dump` and returns it open. Refuses a file that exists. The rules parse every
 * record of the dump first; then the tables, the version, the records and the events (each keeping its `seq`) are
 * written in one transaction. When that fails, the file is removed again.
 */
export function createStore<S, E, C>(file: string, rules: StoreRules<S, E, C>, dump: StoreDump, opts: StoreOptions = {}): Store<S, E, C> {
  const exists = (): Error => new Error(`there is already a store at ${file}; createStore never replaces one`);
  if (existsSync(file)) throw exists();
  const version = opts.version ?? STORE_VERSION;
  const checked = dumpRows(rules, dump, version);
  mkdirSync(dirname(file), { recursive: true });
  try {
    // Made exclusively, so of two processes creating the store at once only one goes on.
    closeSync(openSync(file, "wx"));
  } catch (e) {
    if ((e as NodeJS.ErrnoException).code === "EEXIST") throw exists();
    throw e;
  }
  let db: DatabaseSync | null = null;
  try {
    db = new DatabaseSync(file);
    tuneFile(db);
    fill(db, checked, version);
    return new SqliteStore(db, rules, clock(opts), version);
  } catch (e) {
    if (db?.isOpen) db.close();
    for (const suffix of ["", "-wal", "-shm"]) rmSync(file + suffix, { force: true });
    throw e;
  }
}

/** The same store on an in-memory database, holding `dump`'s records and events, or empty when `dump` is `null`. */
export function memoryStore<S, E, C>(rules: StoreRules<S, E, C>, dump: StoreDump | null, opts: StoreOptions = {}): Store<S, E, C> {
  const version = opts.version ?? STORE_VERSION;
  const checked = dump ? dumpRows(rules, dump, version) : null;
  const db = new DatabaseSync(":memory:");
  try {
    fill(db, checked, version);
    return new SqliteStore(db, rules, clock(opts), version);
  } catch (e) {
    db.close();
    throw e;
  }
}

/** The version the store at `file` is at. Throws `StoreMissingError` when there is no file; writes nothing. */
export function storeVersion(file: string): number {
  const db = openExisting(file);
  try {
    waitWhenBusy(db);
    return userVersion(db);
  } finally {
    db.close();
  }
}

/**
 * Upgrades the store at `file` to the code's version: each step from the stored version up runs in turn, and the
 * new version is set, all in one transaction. A step that throws, or a version with no step, leaves the store as it
 * was. Returns the version it found and the version it left; a store already at the code's version is left alone.
 * Throws `StoreVersionError` when the store is newer than the code, and `StoreUpgradeStepError` when a version on the
 * way has no step.
 */
export function upgradeStore(file: string, opts: UpgradeOptions = {}): UpgradeResult {
  const to = opts.version ?? STORE_VERSION;
  const steps = opts.steps ?? UPGRADE_STEPS;
  const lines: string[] = [];
  const after: (() => void)[] = [];
  const db = openExisting(file);
  try {
    waitWhenBusy(db);
    const out = inWrite(db, () => {
      const from = userVersion(db);
      if (from > to) throw new StoreVersionError(from, to);
      if (from === to) return { from, to, lines };
      const handle = upgradeHandle(db, {
        settingsFile: opts.settingsFile === undefined ? oldSettingsFile(file) : opts.settingsFile,
        cutFolder: opts.cutFolder === undefined ? oldCutFolder(file) : opts.cutFolder,
        lines,
        after,
      });
      for (let version = from; version < to; version++) {
        const step = steps[version];
        if (!step) throw new StoreUpgradeStepError(version);
        step(handle);
      }
      setUserVersion(db, to);
      return { from, to, lines };
    });
    if (!opts.copy) for (const run of after) run();
    return out;
  } finally {
    db.close();
  }
}

/**
 * A read of the store at `file` for a reader whose code is newer than the store: a copy of it in a temp folder
 * (`VACUUM INTO`, which only reads `file`), upgraded to the code's version (`upgradeStore`) and opened, its `apply`
 * refused. Closing the store removes the copy. Throws, and leaves no copy, where `upgradeStore` throws: a store newer
 * than the code, or one no upgrade step reaches the code's version from. `upgraded` is given what `upgradeStore`
 * returned for the copy, before the copy is opened: for a caller that reports the upgrade (`migrate`'s dry run).
 */
export function openUpgradedCopy<S, E, C>(
  file: string,
  rules: StoreRules<S, E, C>,
  opts: StoreOptions & UpgradeOptions & { upgraded?: (result: UpgradeResult) => void } = {},
): Store<S, E, C> {
  const dir = mkdtempSync(join(tmpdir(), "backlog-store-read-"));
  const remove = () => rmSync(dir, { recursive: true, force: true });
  try {
    const copy = join(dir, "store.db");
    const db = openExisting(file);
    try {
      waitWhenBusy(db);
      db.exec(`VACUUM INTO '${copy.replaceAll("'", "''")}'`);
    } finally {
      db.close();
    }
    const result = upgradeStore(copy, {
      ...opts,
      settingsFile: opts.settingsFile === undefined ? oldSettingsFile(file) : opts.settingsFile,
      cutFolder: opts.cutFolder === undefined ? oldCutFolder(file) : opts.cutFolder,
      copy: true,
    });
    opts.upgraded?.(result);
    const store = openStore(copy, rules, opts);
    return {
      story: (id) => store.story(id),
      epic: (epic) => store.epic(epic),
      all: () => store.all(),
      settings: () => store.settings(),
      apply: () => ({ ok: false, refusal: `the store at ${file} was opened for reading only, from an upgraded copy, since it is older than this code` }),
      events: (of) => store.events(of),
      dump: () => store.dump(),
      close: () => {
        store.close();
        remove();
      },
    };
  } catch (e) {
    remove();
    throw e;
  }
}

function upgradeHandle(db: DatabaseSync, opts: { settingsFile: string | null; cutFolder: string | null; lines: string[]; after: (() => void)[] }): StoreUpgrade {
  return {
    settingsFile: opts.settingsFile,
    cutFolder: opts.cutFolder,
    log: (line) => opts.lines.push(line),
    afterCommit: (run) => opts.after.push(run),
    records() {
      const out = { stories: {}, epics: {}, settings: {} } as { stories: Record<string, unknown>; epics: Record<string, unknown>; settings: Record<string, unknown> };
      for (const row of rows<RecordRow>(db.prepare("SELECT kind, id, json FROM records ORDER BY kind, id"))) {
        out[GROUP[row.kind]][row.id] = JSON.parse(row.json) as unknown;
      }
      return out;
    },
    put(subject, value) {
      db.prepare("INSERT INTO records (kind, id, json) VALUES (?, ?, ?) ON CONFLICT (kind, id) DO UPDATE SET json = excluded.json").run(
        subject.kind,
        subject.id,
        toJson(value, `the ${subject.kind} ${subject.id} an upgrade step wrote`),
      );
    },
    remove(subject) {
      db.prepare("DELETE FROM records WHERE kind = ? AND id = ?").run(subject.kind, subject.id);
    },
    events() {
      return rows<EventRow>(db.prepare("SELECT seq, at, by, kind, id, command FROM events ORDER BY seq")).map((row) => ({ seq: row.seq, by: row.by, command: JSON.parse(row.command) as unknown }));
    },
    putEvent(seq, by, command) {
      db.prepare("UPDATE events SET by = ?, command = ? WHERE seq = ?").run(by, toJson(command, `the command of event ${seq} an upgrade step wrote`), seq);
    },
    sql(text) {
      db.exec(text);
    },
  };
}
