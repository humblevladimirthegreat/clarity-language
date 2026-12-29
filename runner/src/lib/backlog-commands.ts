/**
 * The commands that change the backlog's records (`backlog-record.ts`), and the one pure function that applies them.
 * A command is one step of the runner or of a person: a story planned, a phase ended, a priority set. `applyCommand`
 * takes every record and a command and gives back the records after it, or a refusal that changes nothing. A story's
 * lifecycle moves only by the table of `story-states.ts` (`moveLife`), each event with a transition of
 * `run-queue-life.ts`; the result is parsed by the record schema,
 * and then the rules across stories are checked (`backlogProblems`), refusing only a problem the command added.
 * `backlogRules` is what a store is opened with: the two parsers and `applyCommand`.
 */
import { z } from "zod";

import { assertNever, invariant } from "./assert.ts";
import { epicFileText, HOLD_WHYS, JOURNAL_STEPS, type JournalStep, mergeChangesSchema, newParkSchema, type Park, phaseCostSchema, phaseNameSchema, phaseStep, resizeShape, stepCostSchema, stepReadingSchema, storyIdText } from "./backlog-schemas.ts";
import { type EpicFile, epicFile, phaseName, type StoryId, storyId } from "./plan-paths.ts";
import type { Subject } from "./backlog-store-for.ts";
import {
  type Cloud,
  cloudHeldSchema,
  abortMarkSchema,
  cutMarkSchema,
  type EpicRecord,
  forcedSchema,
  type SessionBuild,
  LANDING_STEPS,
  newEpicRecord,
  newStoryRecord,
  parseEpic,
  parseStory,
  type Priority,
  priorityValueSchema,
  type StoryRecord,
  type Who,
  WHOS,
  whoSchema,
} from "./backlog-record.ts";
import {
  addCost,
  addFinished,
  addMergeWait,
  addSession, correctSession,
  addSpent,
  answerDecision,
  answeredIn,
  asOpen,
  backlogProblems,
  beginStep,
  clearPark,
  clearStop,
  holdFor,
  inSession,
  type Life,
  lifeSchema,
  liftHold,
  markDone,
  markStarted,
  markTrimmed,
  narrow,
  newPark,
  parkOf,
  recordStop,
  setPark,
  setRefill,
  type StoryRun,
  type StorySpec,
  takeUp,
  toDone,
  toFinishing,
  toPhase,
  toPlanned,
  toRunning,
  toTodo,
  withGateOwed,
} from "./run-queue-life.ts";
import { parseSetting } from "./run-queue-settings.ts";
import { moveLife, type StoryEvent } from "./story-states.ts";
import { applySettings, isSettingsKind, rowsOfSettings, SETTINGS_COMMANDS, settingsOfRows } from "./runner-settings-commands.ts";

// ---------------------------------------------------------------------------
// The commands

/** What a command is about: a story, by its id, or an epic, by its file name with `.md`. */
const subjectSchema = z.discriminatedUnion("kind", [
  z.strictObject({ kind: z.literal("story"), id: storyIdText }),
  z.strictObject({ kind: z.literal("epic"), id: epicFileText }),
]);
export type BacklogSubject = z.infer<typeof subjectSchema>;

/** The story a command is about, by its id. */
const id = storyIdText;
/** The phase a running story runs next, as a fresh phase; null leaves its phase as it is, to be resumed. */
const next = phaseNameSchema.nullable();

/** The events of a story's run that a `moved` carries. */
export const MOVES = ["restart", "rebase-started", "rebased", "phase-launched", "gate-started", "fix-launched", "optimize-over"] as const;

/**
 * Every change to the backlog's records, one variant per step. A time a step records is the time the command is
 * applied at, never a field, but for `taken-up`, whose time is the order stamp the runner gave the story.
 */
export const commandSchema = z.discriminatedUnion("kind", [
  /** A todo story planned, or a planned one planned again: its phases, whether the plan is small, the carryover story handed back. */
  z.strictObject({ kind: z.literal("planned"), id, phases: z.array(phaseNameSchema), small: z.boolean(), carryover: z.string().optional() }),
  /**
   * A step of a story's run that leaves nothing else on its record: the runner sends it just before the step, so a
   * runner started after a crash knows where this one was (`story-states.json`).
   */
  z.strictObject({ kind: z.literal("moved"), id, event: z.enum(MOVES) }),
  /** A planned story's plan cut by an older runner's plan budget check. */
  z.strictObject({ kind: z.literal("plan-trimmed"), id }),
  /** A planned story started. */
  z.strictObject({ kind: z.literal("run-started"), id }),
  /** A running story's phase started, so a later pass resumes it; `session` is the claude session it started. */
  z.strictObject({ kind: z.literal("phase-started"), id, session: z.string().optional() }),
  /**
   * A running story's phase ended: the step's whole usage entry (none after a handoff, whose gate a `spend-recorded`
   * came before), the phase's cost when the window measured it, the phase's name when it ended finished, the phase to
   * run next, and `gateOwed` when its owner handed off but a pause now ended its gate (the life's `gateOwed`, which any
   * other `phase-ended` and a `phase-skipped` take off).
   */
  z.strictObject({ kind: z.literal("phase-ended"), id, spent: stepCostSchema.optional(), cost: phaseCostSchema.optional(), finished: phaseNameSchema.optional(), next, gateOwed: z.literal(true).optional() }),
  /** A phase the plan no longer lists counted as finished, and the phase to run next. */
  z.strictObject({ kind: z.literal("phase-skipped"), id, finished: phaseNameSchema, next }),
  /** A running story's phases done, its merge to start. */
  z.strictObject({ kind: z.literal("finishing"), id }),
  /**
   * Step `step` of a finishing story's end about to run, with the commit ids of `main` and the branch tip and when it
   * began (`at`): its journal entry, which replaces the one before. Refused for a step before the recorded one.
   */
  z.strictObject({ kind: z.literal("step-begun"), id, step: z.enum(JOURNAL_STEPS), main: z.string().min(1), tip: z.string().min(1), at: z.iso.datetime() }),
  /** `ms` that a pass of a finishing story's merge waited for the merge lock, added to the passes' sum (`mergeWaitMs`). */
  z.strictObject({ kind: z.literal("merge-waited"), id, ms: z.number().nonnegative() }),
  /**
   * A finishing story merged, with what its merge changed on `main` when git said (`changes`). Each priority it staged
   * becomes that story's own. With `optimize`, its slot goes on to the optimize its retro asks for, which one write
   * then says with the end, so that no crash between the two loses it.
   */
  z.strictObject({ kind: z.literal("done"), id, changes: mergeChangesSchema.optional(), optimize: z.literal(true).optional() }),
  /** A story finished outside the runner, from any open status, for `reason` (`backlog done`). Its staged priorities become their stories' own, as on `done`. */
  z.strictObject({ kind: z.literal("marked-done"), id, reason: z.string().trim().min(1) }),
  /** One step's whole usage entry, outside a phase: planning, a rebase, the retro. */
  z.strictObject({ kind: z.literal("spend-recorded"), id, spent: stepCostSchema }),
  /** A claude session the story started, outside a phase. */
  z.strictObject({ kind: z.literal("session-added"), id, session: z.string() }),
  /**
   * A session the record names by mistake (`from`) replaced by the one that ran (`to`), and with `spent` that entry's
   * `usd` set to `to`'s priced cost (`correctSession`): a correction sent by hand, as when a claim guessed the newest
   * transcript.
   */
  z.strictObject({ kind: z.literal("session-corrected"), id, from: z.string().min(1), to: z.string().min(1), spent: z.strictObject({ id: z.string().min(1), usd: z.number() }).optional() }),
  /** A refill story's outcome: the stories it wrote, and how many of those it labelled `auto`. */
  z.strictObject({ kind: z.literal("refill-recorded"), id, written: z.number(), auto: z.number() }),
  /** An open story held for story `for` to merge, on `paths`. */
  z.strictObject({ kind: z.literal("held"), id, for: z.string().min(1), paths: z.array(z.string()), why: z.enum(HOLD_WHYS) }),
  z.strictObject({ kind: z.literal("hold-lifted"), id }),
  /** An open story stopped. */
  z.strictObject({ kind: z.literal("stopped"), id, reason: z.string() }),
  z.strictObject({ kind: z.literal("stop-cleared"), id }),
  /** A story or an epic parked on the user's decisions, none answered yet; refused while it has a park. Its stop and hold stay. */
  z.strictObject({ kind: z.literal("parked"), subject: subjectSchema, park: newParkSchema }),
  /**
   * Decision `n` of a story's or an epic's park answered at `at`: its text, and whether it accepts the recommendation.
   * Refused with no park, no decision `n`, or one answered already. The last answer lifts a story's park and removes an
   * epic's.
   */
  z.strictObject({ kind: z.literal("decision-answered"), subject: subjectSchema, n: z.number().int().min(1), text: z.string(), accepted: z.boolean(), at: z.iso.datetime() }),
  /** A story's lifted park removed, as the runner takes the story up; refused on a park not lifted. */
  z.strictObject({ kind: z.literal("park-cleared"), id }),
  /** An open story taken up by the runner, with the order stamp `at`; a story taken up before keeps its stamp. */
  z.strictObject({ kind: z.literal("taken-up"), id, at: z.iso.datetime() }),
  /** A cloud run's log lines, of which the story keeps the last `max`. */
  /** A story's or an epic's priority set, or taken away (`null`); an epic's only by `EPIC_PRIORITY_WRITERS`. */
  z.strictObject({ kind: z.literal("priority-set"), subject: subjectSchema, value: priorityValueSchema.nullable() }),
  /**
   * A priority for story `story`, whose file is only on story `id`'s run branch so far: kept on `id`'s record until
   * `id` is done. `null` takes the staged one away.
   */
  z.strictObject({ kind: z.literal("priority-staged"), id, story: storyIdText, value: priorityValueSchema.nullable() }),
  z.strictObject({ kind: z.literal("skip-retro-set"), id, on: z.boolean() }),
  /** Story `id` marked last (`on`), so the runner starts it only when no other story can start, or the mark taken off; off leaves no key. */
  z.strictObject({ kind: z.literal("last-set"), id, on: z.boolean() }),
  /** Story `id` cut (`backlog cut`): its record's `cut` set to `mark`, replacing one there. */
  z.strictObject({ kind: z.literal("cut-set"), id, mark: cutMarkSchema }),
  /** Story `id`'s cut taken off; one with none stays so. */
  z.strictObject({ kind: z.literal("cut-cleared"), id }),
  /**
   * Story `id` paused (`on`, `backlog pause`), its record's `paused` set with who and when, and `now` with `--now`,
   * replacing a pause there; or the pause taken off, which leaves no key.
   */
  z.strictObject({ kind: z.literal("pause-set"), id, on: z.boolean(), now: z.literal(true).optional() }),
  /** Story `id`'s abort recorded for the runner to carry out (`backlog abort`): its record's `abort` set to `mark`, replacing one there. */
  z.strictObject({ kind: z.literal("abort-set"), id, mark: abortMarkSchema }),
  /**
   * Story `id` aborted (`backlog abort`): its run is gone, so its life goes back to `todo` (`toTodo`) with its stop
   * lifted, and its cut, pause and abort marks go. Its priority and history stay.
   */
  z.strictObject({ kind: z.literal("aborted"), id }),
  /**
   * Story `id`'s `size` changed (`resizeShape`, `backlog-resize.ts`): its record's `sizes` gains the change, with who
   * made it and when.
   */
  z.strictObject({ kind: z.literal("resize"), id, ...resizeShape }),
  /** A story's or an epic's record deleted: a story turned down, an epic closed. One with no record stays so. */
  z.strictObject({ kind: z.literal("removed"), subject: subjectSchema }),
  /**
   * A story launched into the cloud: its record gets a `cloud` with no session yet. With `held`, the launch waits on
   * the slot checks: `held` is set or replaced, and a session that fired before, its stop and its landing step go.
   * With none, a story that is in the cloud already stays as it is.
   */
  z.strictObject({ kind: z.literal("cloud-launched"), id, held: cloudHeldSchema.optional() }),
  /** A launched story's routine fired: its session, the session's URL, and when (an ISO time). A hold, a stop and a landing step go. */
  z.strictObject({ kind: z.literal("cloud-fired"), id, session: z.string(), url: z.string(), fired: z.string() }),
  /** A stop the watcher of a story in the cloud met: the branch's, or a failed landing's. */
  z.strictObject({ kind: z.literal("cloud-stopped"), id, reason: z.string() }),
  /** A step of the landing of a story in the cloud ended. */
  z.strictObject({ kind: z.literal("cloud-landing"), id, step: z.enum(LANDING_STEPS) }),
  /**
   * A step of the landing of a story in the cloud about to run, with the commit ids of `main` and the branch tip and
   * when it began (`at`): the landing's journal entry, which replaces the one before. The last step done stays.
   */
  z.strictObject({ kind: z.literal("cloud-landing-begun"), id, step: z.enum(LANDING_STEPS), main: z.string().min(1), tip: z.string().min(1), at: z.iso.datetime() }),
  /** A story's time in the cloud over: its `cloud` goes, and its run fields are the store's again. One not in the cloud stays so. */
  z.strictObject({ kind: z.literal("cloud-ended"), id }),
  /**
   * The run on a cloud story's branch at `tip`, copied into its record by the watcher: `life` whole, but for `spent`,
   * where the store's own entries follow the branch's, and for a park the store holds too (the same `at`), whose
   * answers and `lifted` the store keeps. A tip copied before is refused, so a second copy changes nothing.
   */
  z.strictObject({ kind: z.literal("cloud-copied"), id, tip: z.string().min(1), life: lifeSchema }),
  /**
   * A story claimed by a session build (`run-story --session`), at the time the command is applied: its record gets
   * a `sessionBuild` part with the session, the run worktree, the window reading (null when it failed) and a forced
   * claim's `forced`. The life moves to the one phase the session runs, started: a todo story is planned as phase `1`
   * and taken up, a planned one starts, and a running one keeps its phase. Refused on a story in the cloud or claimed.
   */
  z.strictObject({ kind: z.literal("session-claimed"), id, session: z.string().min(1), worktree: z.string().min(1), reading: stepReadingSchema.nullable(), forced: forcedSchema.optional() }),
  /** A stopped claim taken on by a new session (`--session --again`): the session is added, `reading` is the fresh one, and `stopped` goes. */
  z.strictObject({ kind: z.literal("session-joined"), id, session: z.string().min(1), reading: stepReadingSchema.nullable() }),
  /** A claimed build's spend since its last entry (§9): the entry goes into `spent`, and its `after` becomes the claim's `reading`. */
  z.strictObject({ kind: z.literal("session-spent"), id, spent: stepCostSchema }),
  /** A claimed story's session stopped with work left (`--session --stop`): the claim stays, with `stopped` set. */
  z.strictObject({ kind: z.literal("session-stopped"), id }),
  /** A stop the landing of a claimed story met. */
  z.strictObject({ kind: z.literal("session-landing-failed"), id, reason: z.string() }),
  /** A step of the landing of a claimed story ended. */
  z.strictObject({ kind: z.literal("session-landing"), id, step: z.enum(LANDING_STEPS) }),
  /** A step of the landing of a claimed story about to run: the landing's journal entry, as `cloud-landing-begun`. */
  z.strictObject({ kind: z.literal("session-landing-begun"), id, step: z.enum(LANDING_STEPS), main: z.string().min(1), tip: z.string().min(1), at: z.iso.datetime() }),
  /**
   * A claim over (`--session --release`, or a landing's end): the `sessionBuild` part goes, the life stays at its phase,
   * or with `reset` (a release of a claim with no commits) goes back to `todo` (`toTodo`). One not claimed stays so.
   */
  z.strictObject({ kind: z.literal("session-ended"), id, reset: z.literal(true).optional() }),
  ...SETTINGS_COMMANDS,
]);
export type Command = z.infer<typeof commandSchema>;

/** Every command's `kind`, in the union's order. */
export const COMMAND_KINDS: readonly Command["kind"][] = commandSchema.options.map((option) => option.shape.kind.value);

/**
 * What `command` is about, as the store keys it: its `subject`, or the story it names, the id parsed into its brand.
 * Throws on an id the brand refuses, which a command `commandSchema` passed never holds.
 */
export function subjectOf(command: Command): Subject {
  if (isSettingsKind(command.kind)) return { kind: "settings", id: "runner" };
  if (!("subject" in command)) return { kind: "story", id: storyId((command as { id: string }).id) };
  const { subject } = command;
  return subject.kind === "story" ? { kind: "story", id: storyId(subject.id) } : { kind: "epic", id: epicFile(subject.id) };
}

// ---------------------------------------------------------------------------
// Applying one

/** Every record of the backlog, stories by id and epics by file name. */
export type BacklogRecords = { stories: Record<StoryId, StoryRecord>; epics: Record<EpicFile, EpicRecord>; settings: Record<string, unknown> };

/** The records after a command with what it was about, or why it was refused. */
export type BacklogApplied = { ok: true; records: BacklogRecords; subject: Subject } | { ok: false; refusal: string };

/** Who applies a command and when (an ISO time), checked. */
type Ctx = { by: Who; at: string };

/** No transition reads a run's story file, so a record's life is wrapped with this in its place. */
const NO_SPEC = Object.freeze({}) as unknown as StorySpec;

function runOf(id: string, record: StoryRecord): StoryRun {
  return { id, spec: NO_SPEC, life: record.life };
}

/** Story `id`'s record, or the one a story with none reads as. */
function storyOf(records: BacklogRecords, id: string, at: string): StoryRecord {
  return Object.hasOwn(records.stories, id) ? records.stories[storyId(id)]! : newStoryRecord(at);
}

function withStory(records: BacklogRecords, id: string, record: StoryRecord): BacklogRecords {
  return { ...records, stories: { ...records.stories, [storyId(id)]: record } };
}

/** The record of the epic in file `name`, or the one an epic with none reads as. */
function epicOf(records: BacklogRecords, name: string, at: string): EpicRecord {
  return Object.hasOwn(records.epics, name) ? records.epics[epicFile(name)]! : newEpicRecord(at);
}

function withEpic(records: BacklogRecords, name: string, record: EpicRecord): BacklogRecords {
  return { ...records, epics: { ...records.epics, [epicFile(name)]: record } };
}

/** Who may set an epic's priority or take it away: the user, by a message, at the CLI or in the runner UI (`backlog.md#who-sets-a-priority`). */
export const EPIC_PRIORITY_WRITERS: readonly Who[] = ["user", "ui"];

/** Why `by` may not set epic `name`'s priority to `value`, with what the user does instead. */
function epicPriorityRefusal(by: Who, name: string, value: number | null): string {
  return `${by} may not set an epic's priority, only the user may: ask them to send \`authorize backlog priority ${name} ${value ?? "none"}\` as a message of its own, to run \`npm run backlog -- priority ${name} ${value ?? "none"}\` in their own terminal, or to set it in the runner UI`;
}

/**
 * `records` with story `id` done by `c`, `change` its transition to `done`. A staged story's file is on main now, so each
 * priority `id` staged goes on that story's own record.
 */
function finished(records: BacklogRecords, id: string, at: string, c: Command, change: (run: StoryRun) => StoryRun): BacklogRecords {
  const record = storyOf(records, id, at);
  const stories: Record<StoryId, StoryRecord> = { ...records.stories, [storyId(id)]: { ...record, life: changedLife(id, record, c, change), staged: {} } };
  for (const [staged, priority] of Object.entries(record.staged)) stories[storyId(staged)] = { ...storyOf(records, storyId(staged), at), priority };
  return { ...records, stories };
}

/** The life of story `id`'s `record` after `c`, moved by the table (`moveLife`) on the event `c` is, `change` its transition. */
function changedLife(id: string, record: StoryRecord, c: Command, change?: (run: StoryRun) => StoryRun): Life {
  const event = eventOf(record.life, c);
  invariant(event !== null, `the command ${c.kind} moves no story`);
  return moveLife(runOf(id, record), event, change).life;
}

/** `records` with story `id`'s life changed by `c` (`changedLife`); the rest of its record stays. */
function withLife(records: BacklogRecords, id: string, at: string, c: Command, change?: (run: StoryRun) => StoryRun): BacklogRecords {
  const record = storyOf(records, id, at);
  return withStory(records, id, { ...record, life: changedLife(id, record, c, change) });
}

/** The event the journal's step `step` is, as it is about to run. */
const STEP_EVENTS: { readonly [S in JournalStep]: StoryEvent } = {
  audit: "audit-begun",
  retro: "retro-begun",
  // An older runner's step, after the retro and before the rebase: none begins it any more.
  optimize: "rebase-begun",
  rebase: "rebase-begun",
  verify: "verify-begun",
  merge: "merge-begun",
  fold: "fold-begun",
  cleanup: "cleanup-begun",
};

/** What a phase's end (`c`) is to the story `life` is of: finished, and then its last or not; its gate put off; cut off; or left unfinished. */
function phaseEndEvent(life: Life, c: Extract<Command, { kind: "phase-ended" | "phase-skipped" }>): StoryEvent {
  if (c.finished !== undefined && life.status === "running") {
    return [...life.finished, c.finished].includes(c.next ?? life.phase) ? "last-phase-finished" : "phase-finished";
  }
  if (c.kind === "phase-ended" && c.gateOwed) return "gate-put-off";
  return c.kind === "phase-ended" && c.spent && cutShort(life, c.spent) ? "phase-cut-off" : "phase-left";
}

/** Whether `spent` is the entry of the phase `life` is at, or of its fix, marked `interrupted`: the phase ended partway. */
function cutShort(life: Life, spent: { step: string; interrupted?: true | undefined }): boolean {
  if (life.status !== "running" || spent.interrupted !== true || life.finished.includes(life.phase)) return false;
  return spent.step === phaseStep(life.phase) || spent.step === phaseStep(life.phase, true);
}

/**
 * What `c` is to a story whose life is `life`, by the table's events (`story-states.json`); null for a command that
 * leaves every life as it is: an epic's, the settings', and one about a part of a record beside its life.
 */
export function eventOf(life: Life, c: Command): StoryEvent | null {
  switch (c.kind) {
    case "moved":
      return c.event;
    case "planned":
    case "run-started":
    case "stopped":
    case "aborted":
    case "park-cleared":
      return c.kind;
    case "phase-started":
      return "owner-returned";
    case "phase-ended":
    case "phase-skipped":
      return phaseEndEvent(life, c);
    case "finishing":
      return "phases-over";
    case "step-begun":
      return STEP_EVENTS[c.step];
    case "done":
      return c.optimize ? "merged-to-optimize" : "merged";
    case "marked-done":
      return "done-by-hand";
    case "spend-recorded":
      if (cutShort(life, c.spent)) return "phase-cut-off";
      if (life.status === "done" && life.place === "optimizing" && c.spent.step === "optimize") return "optimize-over";
      // The owner returned with no report: its cost is all that is written of the phase.
      return life.status === "running" && life.place === "phase-over" && c.spent.step === phaseStep(life.phase) ? "phase-left" : "noted";
    case "stop-cleared":
      return "resumed";
    case "parked":
      return c.subject.kind === "story" ? "parked" : null;
    case "decision-answered":
      if (c.subject.kind !== "story") return null;
      return parkOf(life)?.decisions.some((d) => d.answer === undefined && d.n !== c.n) ? "answered" : "last-answered";
    case "taken-up":
      return life.takenUp === undefined ? "taken-up" : "noted";
    case "session-claimed":
      return "claimed";
    case "session-ended":
      return c.reset ? "given-back" : "released";
    case "cloud-copied":
      return "copied";
    case "cut-set":
    case "abort-set":
      return "mark-set";
    case "cut-cleared":
      return "mark-lifted";
    case "pause-set":
      return c.on ? "mark-set" : "mark-lifted";
    case "plan-trimmed":
    case "merge-waited":
    case "session-added":
    case "session-corrected":
    case "refill-recorded":
    case "held":
    case "hold-lifted":
    case "session-joined":
    case "session-spent":
      return "noted";
    case "priority-set":
    case "priority-staged":
    case "resize":
    case "skip-retro-set":
    case "last-set":
    case "removed":
    case "cloud-launched":
    case "cloud-fired":
    case "cloud-stopped":
    case "cloud-landing":
    case "cloud-landing-begun":
    case "cloud-ended":
    case "session-stopped":
    case "session-landing-failed":
    case "session-landing":
    case "session-landing-begun":
    case "settings-set":
    case "settings-stop":
    case "settings-mark":
    case "settings-reload":
    case "settings-merge-counted":
    case "settings-parallel":
    case "settings-launch":
      return null;
    default:
      return assertNever(c, "command");
  }
}

/** `run` after `event`, a `moved`'s: a phase or a fix that a crash cut off leaves its rest to run, and a fix ends an owed gate. */
function movedRun(run: StoryRun, event: (typeof MOVES)[number]): StoryRun {
  const { life } = run;
  if (life.status !== "running") return run;
  const running = narrow(run, "running");
  if (event === "fix-launched") return withGateOwed(running, false);
  return event === "restart" && (life.place === "phase" || life.place === "fix") ? markStarted(running) : run;
}

/** `records` with a mark of story `id` set or taken off by `change`, as `c` asks: its life stays where it is. */
function withMarks(records: BacklogRecords, id: string, at: string, c: Command, change: (record: StoryRecord) => StoryRecord): BacklogRecords {
  const after = withLife(records, id, at, c);
  return withStory(after, id, change(after.stories[storyId(id)]!));
}

/** `of` without key `key`. */
function without<K extends string, T>(of: Record<K, T>, key: string): Record<K, T> {
  return Object.fromEntries(Object.entries<T>(of).filter(([k]) => k !== key)) as Record<K, T>;
}

/**
 * Whether each kind changes a story's run fields (its `life`) or removes its record. While a story is in the cloud its
 * session owns those, so such a command is taken only from the watcher, which carries the session's changes over; while
 * a session build has claimed it, only from the claim's own commands (`session`).
 */
const OWNED_BY_SESSION: { readonly [K in Command["kind"]]: boolean } = {
  moved: true,
  planned: true,
  "plan-trimmed": true,
  "run-started": true,
  "phase-started": true,
  "phase-ended": true,
  "phase-skipped": true,
  finishing: true,
  "step-begun": true,
  "merge-waited": true,
  done: true,
  "marked-done": true,
  "spend-recorded": true,
  "session-added": true,
  "session-corrected": true,
  "refill-recorded": true,
  held: true,
  "hold-lifted": true,
  stopped: true,
  "stop-cleared": true,
  parked: true,
  "decision-answered": false,
  "park-cleared": true,
  "taken-up": true,
  removed: true,
  "priority-set": false,
  "priority-staged": false,
  "skip-retro-set": false,
  "last-set": false,
  "cut-set": false,
  "cut-cleared": false,
  "pause-set": false,
  "abort-set": false,
  aborted: true,
  resize: false,
  "cloud-launched": false,
  "cloud-fired": false,
  "cloud-stopped": false,
  "cloud-landing": false,
  "cloud-landing-begun": false,
  "cloud-ended": false,
  "cloud-copied": false,
  "session-claimed": false,
  "session-joined": false,
  "session-spent": false,
  "session-stopped": false,
  "session-landing-failed": false,
  "session-landing": false,
  "session-landing-begun": false,
  "session-ended": false,
  "settings-set": false,
  "settings-stop": false,
  "settings-mark": false,
  "settings-reload": false,
  "settings-merge-counted": false,
  "settings-parallel": false,
  "settings-launch": false,
};

/** Story `id`'s record with its `cloud`. Throws when the story is not in the cloud. */
function inCloud(records: BacklogRecords, id: string): StoryRecord & { cloud: Cloud } {
  const record = Object.hasOwn(records.stories, id) ? records.stories[storyId(id)] : undefined;
  if (record?.cloud === undefined) throw new Error("the story is not in the cloud");
  return { ...record, cloud: record.cloud };
}

/** `records` with the `cloud` of story `id`, which must be in the cloud, changed by `change`; the rest of its record stays. */
function withCloud(records: BacklogRecords, id: string, change: (cloud: Cloud) => Cloud): BacklogRecords {
  const record = inCloud(records, id);
  return withStory(records, id, { ...record, cloud: change(record.cloud) });
}

/** The `cloud` of a story launched and not fired yet. */
const NOT_FIRED: Cloud = Object.freeze({ session: null, url: null, fired: null });

/**
 * `cloud` without a launch's hold, a stop, a landing step and the landing's journal entry: what a held launch or a fire
 * keeps of the run before it.
 */
function cleared(cloud: Cloud): Cloud {
  const { held: _held, stop: _stop, landing: _landing, landingBegun: _begun, ...kept } = cloud;
  return kept;
}

/**
 * The park a cloud copy writes: the branch's `copied`, with the answers and `lifted` of the store's park `kept` when it
 * is the same park (the same `at`), since only the store takes the user's answers. A new park replaces the store's.
 */
function copiedPark(copied: Park, kept: Park | undefined): Park {
  if (kept === undefined || kept.at !== copied.at) return copied;
  const decisions = copied.decisions.map((d) => {
    const answer = kept.decisions.find((k) => k.n === d.n)?.answer ?? d.answer;
    return answer === undefined ? d : { ...d, answer };
  });
  const lifted = kept.lifted ?? copied.lifted;
  return { ...copied, decisions, ...(lifted === undefined ? {} : { lifted }) };
}

/**
 * The branch's `copied` life with the end fields the store sets while the story is in the cloud, taken from its own
 * `kept` life where `copied` has none: the journal entry of the end step about to run (`end`, while finishing). A
 * value the branch carries is its own and stays.
 */
function withStoreEnd(copied: Life, kept: Life): Life {
  if (copied.status !== "finishing") return copied;
  const end = copied.end ?? (kept.status === "finishing" ? kept.end : undefined);
  return end === undefined ? copied : { ...copied, end };
}

/** Why a command that changes a cloud story's run fields is refused from anyone but its watcher. */
export const CLOUD_OWNED = "the story is in the cloud, and its session owns its run";

/** Why a command that changes a claimed story's run fields is refused from anyone but the claim's own commands. */
export const SESSION_OWNED = "the story is claimed by a session build, and that session owns its run";

/** Story `id`'s record with its `sessionBuild` part. Throws when no sessionBuild session has claimed it. */
function claimed(records: BacklogRecords, id: string): StoryRecord & { sessionBuild: SessionBuild } {
  const record = Object.hasOwn(records.stories, id) ? records.stories[storyId(id)] : undefined;
  if (record?.sessionBuild === undefined) throw new Error("the story is not claimed by a session build");
  return { ...record, sessionBuild: record.sessionBuild };
}

/** `records` with the `sessionBuild` part of story `id`, which must be claimed, changed by `change`; the rest of its record stays. */
function withClaim(records: BacklogRecords, id: string, change: (part: SessionBuild) => SessionBuild): BacklogRecords {
  const record = claimed(records, id);
  return withStory(records, id, { ...record, sessionBuild: change(record.sessionBuild) });
}

/** A claimed story's run: moved to the one phase the session runs, started, taken up at `at` unless it was before, with `session`. */
function claimRun(run: StoryRun, session: string, at: string): StoryRun {
  let open = asOpen(run);
  if (open.life.status === "todo") open = toPlanned(narrow(open, "todo"), { phases: [phaseName("1")], small: false });
  if (open.life.status === "planned") open = toRunning(narrow(open, "planned"));
  if (open.life.status === "running") open = markStarted(narrow(open, "running"));
  if (open.life.takenUp === undefined) open = takeUp(open, at);
  return addSession(inSession(open, true), session);
}

/** The records after `c`, unchecked. Throws when a transition does: a story in the wrong status, a hold for itself. */
function changed(records: BacklogRecords, c: Command, ctx: Ctx): BacklogRecords {
  const life = (story: string, change?: (run: StoryRun) => StoryRun): BacklogRecords => withLife(records, story, ctx.at, c, change);
  switch (c.kind) {
    case "moved":
      return life(c.id, (r) => movedRun(r, c.event));
    case "planned":
      return life(c.id, (r) => toPlanned(narrow(r, "todo", "planned"), { phases: c.phases, small: c.small, carryover: c.carryover }));
    case "plan-trimmed":
      return life(c.id, (r) => markTrimmed(narrow(r, "planned")));
    case "run-started":
      return life(c.id, (r) => toRunning(narrow(r, "planned")));
    case "phase-started":
      return life(c.id, (r) => {
        const started = markStarted(narrow(r, "running"));
        return c.session === undefined ? started : addSession(started, c.session);
      });
    case "phase-ended":
      return life(c.id, (r) => {
        const at = narrow(r, "running");
        let run = withGateOwed(c.spent ? addSpent(at, c.spent, ctx.by) : at, c.gateOwed === true);
        if (c.cost) run = addCost(run, c.cost);
        if (c.finished !== undefined) run = addFinished(run, c.finished);
        return c.next === null ? run : toPhase(run, c.next);
      });
    case "phase-skipped":
      return life(c.id, (r) => {
        const run = addFinished(withGateOwed(narrow(r, "running"), false), c.finished);
        return c.next === null ? run : toPhase(run, c.next);
      });
    case "finishing":
      return life(c.id, (r) => toFinishing(narrow(r, "running")));
    case "step-begun":
      return life(c.id, (r) => beginStep(narrow(r, "finishing"), { step: c.step, main: c.main, tip: c.tip, at: c.at }));
    case "merge-waited":
      return life(c.id, (r) => addMergeWait(narrow(r, "finishing"), c.ms));
    case "done":
      return finished(records, c.id, ctx.at, c, (r) => toDone(narrow(r, "finishing"), c.changes));
    case "marked-done":
      return finished(records, c.id, ctx.at, c, (r) => markDone(asOpen(r)));
    case "spend-recorded":
      return life(c.id, (r) => addSpent(r, c.spent, ctx.by));
    case "session-added":
      return life(c.id, (r) => addSession(r, c.session));
    case "session-corrected":
      return life(c.id, (r) => correctSession(r, c.from, c.to, c.spent));
    case "refill-recorded":
      return life(c.id, (r) => setRefill(narrow(r, "running", "finishing"), { at: ctx.at.slice(0, 10), written: c.written, auto: c.auto }));
    case "held":
      return life(c.id, (r) => holdFor(asOpen(r), c.for, c.paths, c.why, new Date(ctx.at)));
    case "hold-lifted":
      return life(c.id, (r) => liftHold(asOpen(r)));
    case "stopped":
      return life(c.id, (r) => recordStop(asOpen(r), c.reason, new Date(ctx.at)));
    case "stop-cleared":
      return life(c.id, (r) => clearStop(asOpen(r)));
    case "parked": {
      const { kind, id: name } = c.subject;
      if (kind === "story") return life(name, (r) => setPark(asOpen(r), c.park));
      const epic = epicOf(records, name, ctx.at);
      if (epic.park !== undefined) throw new Error("the epic is parked already");
      return withEpic(records, name, { ...epic, park: newPark(c.park) });
    }
    case "decision-answered": {
      const { kind, id: name } = c.subject;
      const answer = { text: c.text, accepted: c.accepted, at: c.at };
      if (kind === "story") return life(name, (r) => answerDecision(asOpen(r), c.n, answer));
      const epic = Object.hasOwn(records.epics, name) ? records.epics[epicFile(name)]! : undefined;
      if (epic?.park === undefined) throw new Error("the epic is not parked");
      const park = answeredIn(epic.park, c.n, answer);
      // An epic's park goes with its last answer: its stories are ready again.
      const { park: _park, ...rest } = epic;
      return withEpic(records, name, park.lifted === undefined ? { ...rest, park } : rest);
    }
    case "park-cleared":
      return life(c.id, (r) => clearPark(asOpen(r)));
    case "taken-up":
      return life(c.id, (r) => (r.life.takenUp !== undefined ? r : takeUp(asOpen(r), c.at)));
    case "priority-set": {
      const priority: Priority | null = c.value === null ? null : { value: c.value, by: ctx.by, at: ctx.at };
      const { kind, id: name } = c.subject;
      if (kind === "story") return withStory(records, name, { ...storyOf(records, name, ctx.at), priority });
      if (!EPIC_PRIORITY_WRITERS.includes(ctx.by)) throw new Error(epicPriorityRefusal(ctx.by, name, c.value));
      return withEpic(records, name, { ...epicOf(records, name, ctx.at), priority });
    }
    case "priority-staged": {
      const record = storyOf(records, c.id, ctx.at);
      const staged = c.value === null ? without(record.staged, c.story) : { ...record.staged, [c.story]: { value: c.value, by: ctx.by, at: ctx.at } };
      return withStory(records, c.id, { ...record, staged });
    }
    case "resize": {
      const record = storyOf(records, c.id, ctx.at);
      const { kind: _kind, id: _id, ...change } = c;
      return withStory(records, c.id, { ...record, sizes: [...(record.sizes ?? []), { ...change, by: ctx.by, at: ctx.at }] });
    }
    case "skip-retro-set":
      return withStory(records, c.id, { ...storyOf(records, c.id, ctx.at), skipRetro: c.on });
    case "last-set": {
      const { last: _last, ...record } = storyOf(records, c.id, ctx.at);
      return withStory(records, c.id, c.on ? { ...record, last: true } : record);
    }
    case "cut-set":
      return withMarks(records, c.id, ctx.at, c, (record) => ({ ...record, cut: c.mark }));
    case "cut-cleared":
      return withMarks(records, c.id, ctx.at, c, ({ cut: _cut, ...record }) => record);
    case "pause-set":
      return withMarks(records, c.id, ctx.at, c, ({ paused: _paused, ...record }) => (c.on ? { ...record, paused: { by: ctx.by, at: ctx.at, ...(c.now ? { now: true as const } : {}) } } : record));
    case "abort-set":
      return withMarks(records, c.id, ctx.at, c, (record) => ({ ...record, abort: c.mark }));
    case "aborted": {
      const after = life(c.id, (r) => clearStop(toTodo(asOpen(r))));
      const { cut: _cut, paused: _paused, abort: _abort, ...record } = after.stories[storyId(c.id)]!;
      return withStory(after, c.id, record);
    }
    case "removed":
      return c.subject.kind === "story" ? { ...records, stories: without(records.stories, c.subject.id) } : { ...records, epics: without(records.epics, c.subject.id) };
    case "cloud-launched": {
      const record = storyOf(records, c.id, ctx.at);
      if (c.held === undefined) return withStory(records, c.id, { ...record, cloud: record.cloud ?? NOT_FIRED });
      return withStory(records, c.id, { ...record, cloud: { ...(record.cloud ? cleared(record.cloud) : {}), ...NOT_FIRED, held: c.held } });
    }
    case "cloud-fired":
      return withCloud(records, c.id, (cloud) => ({ ...cleared(cloud), session: c.session, url: c.url, fired: c.fired }));
    case "cloud-stopped":
      return withCloud(records, c.id, (cloud) => ({ ...cloud, stop: c.reason }));
    case "cloud-landing":
      return withCloud(records, c.id, (cloud) => ({ ...cloud, landing: c.step }));
    case "cloud-landing-begun":
      return withCloud(records, c.id, (cloud) => ({ ...cloud, landingBegun: { step: c.step, main: c.main, tip: c.tip, at: c.at } }));
    case "cloud-ended": {
      const { cloud: _cloud, ...record } = storyOf(records, c.id, ctx.at);
      return withStory(records, c.id, record);
    }
    case "cloud-copied": {
      if (ctx.by !== "watcher") throw new Error("only the watcher copies a cloud story's run");
      const record = inCloud(records, c.id);
      if (record.cloud.tip === c.tip) throw new Error(`tip ${c.tip} is copied already`);
      // The store's side adds entries of its own while the session runs (the landing's steps): they follow the branch's.
      const branch = c.life.spent ?? [];
      const own = (record.life.spent ?? []).filter((entry) => entry.id !== undefined && !branch.some((b) => b.id === entry.id));
      let life: Life = own.length ? { ...c.life, spent: [...branch, ...own] } : c.life;
      // The user answers a cloud story's park in the store: the answers stay through a copy of the same park.
      const storePark = parkOf(record.life);
      if (life.status !== "done" && life.park !== undefined && storePark !== undefined) life = { ...life, park: copiedPark(life.park, storePark) };
      // The store records the end's journal and a reload owed itself: a copy that lacks them keeps the store's.
      const copied = withStoreEnd(life, record.life);
      return withStory(records, c.id, { ...record, life: changedLife(c.id, record, c, (r) => ({ ...r, life: copied })), cloud: { ...record.cloud, tip: c.tip, copied: ctx.at } });
    }
    case "session-claimed": {
      const record = storyOf(records, c.id, ctx.at);
      if (record.cloud !== undefined) throw new Error("the story is in the cloud");
      if (record.sessionBuild !== undefined) throw new Error(`the story is claimed already, by session ${record.sessionBuild.sessions.at(-1)}`);
      const part: SessionBuild = { sessions: [c.session], claimed: ctx.at, reading: c.reading, worktree: c.worktree, ...(c.forced ? { forced: c.forced } : {}) };
      const after = life(c.id, (r) => claimRun(r, c.session, ctx.at));
      return withStory(after, c.id, { ...after.stories[storyId(c.id)]!, sessionBuild: part });
    }
    case "session-joined": {
      const after = life(c.id, (r) => addSession(r, c.session));
      return withClaim(after, c.id, ({ stopped: _stopped, ...part }) => ({ ...part, sessions: part.sessions.includes(c.session) ? part.sessions : [...part.sessions, c.session], reading: c.reading }));
    }
    case "session-spent": {
      claimed(records, c.id);
      const after = life(c.id, (r) => addSpent(r, { ...c.spent, sessionBuild: true }, ctx.by));
      return withClaim(after, c.id, (part) => ({ ...part, reading: c.spent.after ?? null }));
    }
    case "session-stopped":
      return withClaim(records, c.id, (part) => ({ ...part, stopped: ctx.at }));
    case "session-landing-failed":
      return withClaim(records, c.id, (part) => ({ ...part, stop: c.reason }));
    case "session-landing":
      return withClaim(records, c.id, (part) => ({ ...part, landing: c.step }));
    case "session-landing-begun":
      return withClaim(records, c.id, (part) => ({ ...part, landingBegun: { step: c.step, main: c.main, tip: c.tip, at: c.at } }));
    case "session-ended": {
      const { sessionBuild: _claim, ...record } = storyOf(records, c.id, ctx.at);
      const after = withStory(records, c.id, record);
      return withLife(after, c.id, ctx.at, c, (r) => (c.reset ? toTodo(asOpen(r)) : r.life.status === "done" ? r : inSession(asOpen(r), false)));
    }
    case "settings-set":
    case "settings-stop":
    case "settings-mark":
    case "settings-reload":
    case "settings-merge-counted":
    case "settings-parallel":
    case "settings-launch":
      return { ...records, settings: rowsOfSettings(applySettings(settingsOfRows(records.settings), c, ctx.by)) };
    default:
      return assertNever(c, "command");
  }
}

/** `after` with each record that `before` does not hold as the same value parsed by its schema. Throws what the parsers throw. */
function parsed(before: BacklogRecords, after: BacklogRecords): BacklogRecords {
  const stories = Object.fromEntries(Object.entries(after.stories).map(([name, record]) => [name, Object.hasOwn(before.stories, name) && before.stories[storyId(name)] === record ? record : parseStory(name, record)]));
  const epics = Object.fromEntries(Object.entries(after.epics).map(([name, record]) => [name, Object.hasOwn(before.epics, name) && before.epics[epicFile(name)] === record ? record : parseEpic(name, record)]));
  return { stories, epics, settings: after.settings };
}

/** What is wrong across the open stories of `records`. */
function problems(records: BacklogRecords): string[] {
  return backlogProblems(Object.entries(records.stories).map(([name, record]) => runOf(name, record)));
}

/** zod's issues as `path: message`, the path's parts joined with dots. */
function issueLines(issues: readonly { path: PropertyKey[]; message: string }[]): string {
  return issues.map((i) => `${i.path.map(String).join(".") || "(root)"}: ${i.message}`).join("; ");
}

/** How a refusal names the runner's settings, the subject of every settings command. */
const SETTINGS_NAME = "the runner's settings";

/** What a value that did not parse as a command was about, as far as it says. */
function named(command: unknown): string {
  const c = typeof command === "object" && command !== null ? (command as { kind?: unknown; id?: unknown; subject?: { kind?: unknown; id?: unknown } | null }) : {};
  if (typeof c.kind === "string" && isSettingsKind(c.kind)) return `${SETTINGS_NAME}: `;
  if (typeof c.id === "string") return `story ${c.id}: `;
  if (typeof c.subject === "object" && c.subject !== null && typeof c.subject.id === "string") return `${c.subject.kind === "epic" ? "epic" : "story"} ${c.subject.id}: `;
  return "";
}

/**
 * `records` after `command`, applied by `ctx.by` at `ctx.at` (an ISO time), with what the command was about; or why it
 * is refused, naming the story or epic. Pure: `records` is left as it was, and nothing is thrown but a bug's TypeError, ReferenceError or RangeError. Refused are a value
 * that is no command, a `by` that is none of `WHOS`, an `at` that is no time, a command on a story in the cloud that
 * only its session's watcher may send (`OWNED_BY_SESSION`), one on a claimed story that only the claim's own commands
 * may send, a transition that throws, a record its schema refuses, and
 * a problem across the open stories that was not there before.
 */
export function applyCommand(records: BacklogRecords, command: Command, ctx: { by: string; at: string }): BacklogApplied {
  const read = commandSchema.safeParse(command);
  if (!read.success) return { ok: false, refusal: `${named(command)}not a command: ${issueLines(read.error.issues)}` };
  const c = read.data;
  const subject = subjectOf(c);
  const name = subject.kind === "settings" ? SETTINGS_NAME : `${subject.kind} ${subject.id}`;
  const refuse = (why: string): BacklogApplied => ({ ok: false, refusal: `${name}: ${c.kind} refused: ${why.startsWith(`${name}: `) ? why.slice(name.length + 2) : why}` });
  const by = whoSchema.safeParse(ctx.by);
  if (!by.success) return refuse(`by ${JSON.stringify(ctx.by)} is not one of ${WHOS.join(", ")}`);
  if (!z.iso.datetime().safeParse(ctx.at).success) return refuse(`at ${JSON.stringify(ctx.at)} is not an ISO time`);
  const cloud = subject.kind === "story" && Object.hasOwn(records.stories, subject.id) && records.stories[subject.id]!.cloud !== undefined;
  if (cloud && OWNED_BY_SESSION[c.kind] && by.data !== "watcher") return refuse(CLOUD_OWNED);
  const inSession = subject.kind === "story" && Object.hasOwn(records.stories, subject.id) && records.stories[subject.id]!.sessionBuild !== undefined;
  if (inSession && OWNED_BY_SESSION[c.kind] && by.data !== "session") return refuse(SESSION_OWNED);
  let after: BacklogRecords;
  try {
    after = parsed(records, changed(records, c, { by: by.data, at: ctx.at }));
  } catch (e) {
    // A transition or schema refusing is an `Error`; a bug's TypeError, ReferenceError or RangeError is not a refusal.
    if (!(e instanceof Error) || e instanceof TypeError || e instanceof ReferenceError || e instanceof RangeError) throw e;
    return refuse(e.message);
  }
  const before = new Set(problems(records));
  const added = problems(after).filter((p) => !before.has(p));
  if (added.length) return refuse(added.join("; "));
  return { ok: true, records: after, subject };
}

/** What the backlog's store is opened with: the parser of each kind of record, and the function that applies a command. */
export const backlogRules = { story: parseStory, epic: parseEpic, setting: parseSetting, apply: applyCommand };
