/**
 * The runner UI's JSON API (runner/src/runner-ui.ts serves it, the page in runner/src/runner-ui/ codes against it): a zod schema
 * for each GET body the page reads and for each write's body, `POST /api/control/<action>`. No Node import, so the
 * page's own compile (`tsc -p runner/src/runner-ui`) takes it: the server types each body it answers as this module's
 * type, and the page reads this module's types, so a field renamed on one side fails the compile of the other.
 *
 * A GET body's schema states what the page reads; the server may send more (its producers' own types are wider), and
 * a parse keeps only what the schema names. A write's schema checks its body before the server acts on it: the first
 * issue's message is the 400's, each field's own words.
 */
import { z } from "zod";

import { END_STEPS, RUN_STEPS } from "./story-stage.ts";
import { BLOCK_KINDS } from "./block-kinds.ts";

// ---- Shared parts ----

/** A story's stop: why a step failed. */
export const stopSchema = z.object({ reason: z.string() });

/** A decision's answer: its text, whether it accepted the recommendation, and when it was given. */
export const decisionAnswerSchema = z.object({ text: z.string(), accepted: z.boolean(), at: z.string() });

/** One decision of a park: its number, its Markdown as written, its recommendation and confidence, and its answer once given. */
export const decisionSchema = z.object({
  n: z.number(),
  text: z.string(),
  recommendation: z.string().nullable(),
  confidence: z.enum(["high", "medium", "low"]).nullable(),
  answer: decisionAnswerSchema.optional(),
});
export type Decision = z.infer<typeof decisionSchema>;

/** A park: when it was raised and by whom (a phase, named, or an older story's planner), its decisions, and when the last answer lifted it. */
export const parkSchema = z.object({
  at: z.string(),
  by: z.enum(["planner", "phase"]),
  phase: z.string().optional(),
  decisions: z.array(decisionSchema),
  lifted: z.string().optional(),
});
export type Park = z.infer<typeof parkSchema>;

/** A dollar spend, and how many steps were recorded with no cost. */
export const spentSchema = z.object({ usd: z.number(), unpriced: z.number(), cells: z.record(z.string(), z.number()).optional() });

// ---- GET /api/status ----

/**
 * A story in the cloud, with whether its watcher is alive; `seen` is what the watcher last read from its branch
 * (`step` is the end step a `finishing` story goes on at). A held record (`held` set) has not fired yet: `session`,
 * `url` and `fired` are null until its watcher fires it. `park` is the story's park in the store, when the record
 * carries it.
 */
export const cloudViewSchema = z.object({
  id: z.string(),
  session: z.string().nullable(),
  url: z.string().nullable(),
  fired: z.string().nullable(),
  watcher: z.number().nullable(),
  watching: z.boolean(),
  seen: z
    .object({ tip: z.string(), status: z.string(), phase: z.string().nullable(), stop: z.string().nullable(), step: z.enum(END_STEPS).nullable().optional(), at: z.string() })
    .optional(),
  stop: z.string().optional(),
  held: z.object({ by: z.array(z.string()), why: z.string(), since: z.string(), ceiling: z.number().nullable() }).optional(),
  park: parkSchema.optional(),
});
export type CloudView = z.infer<typeof cloudViewSchema>;

/**
 * A story a session build has claimed (runner/src/lib/run-story-claim.ts's `ClaimView`): its sessions, when it was
 * claimed and its last activity (ISO times; `active` null when no transcript is found), whether it is stale, its run
 * branch's tip (null when the branch is missing), `forced` when the claim overrode the slot checks, `stopped` and
 * `stop` once the session stopped or the doctor found its worktree or branch missing, and `landing` the landing step
 * it is at.
 */
export const sessionBuildViewSchema = z.object({
  id: z.string(),
  sessions: z.array(z.string()),
  claimed: z.string(),
  worktree: z.string(),
  active: z.string().nullable(),
  stale: z.boolean(),
  tip: z.string().nullable(),
  forced: z.object({ by: z.array(z.string()), why: z.string() }).optional(),
  stopped: z.string().optional(),
  stop: z.string().optional(),
  landing: z.string().optional(),
});
export type SessionBuildView = z.infer<typeof sessionBuildViewSchema>;

/** Where a cut sends the rest (`backlog cut --rest`): a new story, an idea, or nowhere. */
export const CUT_REST_VIEWS = ["story", "idea", "drop"] as const;

/**
 * A story's cut as the page reads it (`backlog cut`, the record's `cut`): its reason, where the rest goes, who cut it
 * and when, `now` for a cut that ends the phase under way at once, and the phase the runner cut it at once it did.
 */
export const cutViewSchema = z.object({
  reason: z.string(),
  rest: z.enum(CUT_REST_VIEWS),
  by: z.string(),
  at: z.string(),
  now: z.literal(true).optional(),
  phase: z.string().optional(),
});
export type CutView = z.infer<typeof cutViewSchema>;

/** What an abort leaves of the story (`backlog abort`): todo again, removed, turned down, or cut back to an idea. */
export const ABORT_THEN_VIEWS = ["requeue", "remove", "turn-down", "to-idea"] as const;

/**
 * A story in one of the runner's slots (or idle): `status` is its story file's status, null when no
 * story file names the id; `done` is how many of its Done items its handoff
 * lists as holding, of how many, null with no handoff; `park` is the park it waits on, its own or its epic's (`on`),
 * null with none; `reload`, `global` and `skipRetro` its front matter's marks, `areas` its own or its epic's; `since` when it entered its current
 * stage, an ISO time, null when nothing records it; `paused` whether the user paused it (`backlog pause`), `pauseNow`
 * whether that pause has `now` (`--now`), `endedNow` whether its `running` phase ended partway (as a lowering with
 * `now` ends it), which the stage words show (`storyStage`); `cut` its
 * cut, null with none, and `landable` the value of its run worktree's handoff's **Landable cut:** line, null with no
 * handoff or no such line, which the **Cut** and **Abort** controls show.
 */
export const statusSlotSchema = z.object({
  id: z.string(),
  epic: z.string().nullable(),
  status: z.string().nullable(),
  step: z.enum(RUN_STEPS).nullable(),
  phase: z.string().nullable(),
  size: z.number().nullable(),
  cap: z.number(),
  done: z.object({ hold: z.number(), total: z.number() }).nullable(),
  rest: z.boolean(),
  stop: stopSchema.nullable(),
  held: z.object({ by: z.string(), paths: z.array(z.string()) }).nullable(),
  park: z.object({ on: z.enum(["story", "epic"]), park: parkSchema }).nullable(),
  reload: z.boolean(),
  global: z.boolean(),
  areas: z.array(z.string()),
  skipRetro: z.boolean(),
  since: z.string().nullable(),
  paused: z.boolean(),
  pauseNow: z.boolean(),
  endedNow: z.boolean(),
  /** Why it waits in its slot before an agent launch, in the words after *waiting* (`for the driver session`), null when it does not. */
  wait: z.string().nullable(),
  cut: cutViewSchema.nullable(),
  landable: z.string().nullable(),
});
export type StatusSlot = z.infer<typeof statusSlotSchema>;

/** One of the backlog doctor's lines: a mismatch between the store and the files or git, and the command that settles it. */
export const doctorLineSchema = z.object({ check: z.string(), subject: z.string(), problem: z.string(), fix: z.string(), severity: z.enum(["stop", "note"]) });
export type DoctorLine = z.infer<typeof doctorLineSchema>;

const activitySchema = z.object({ word: z.string(), since: z.string().nullable(), title: z.string().nullable(), label: z.string().nullable() });
const lastCallSchema = z.object({ word: z.string(), label: z.string().nullable(), at: z.string().nullable(), passed: z.boolean().nullable() }).nullable();
const holderSchema = z.object({ project: z.string().nullable(), checkout: z.string().nullable(), command: z.string().nullable(), since: z.string().nullable(), pid: z.number() });

/**
 * A slot's live readouts (runner/src/lib/live-stats.ts's `SlotLive`): `activity` its owner's open call (`thinking` with
 * none) with its label, its last closed call (`last`: its word, label, when it closed and whether it passed) and its
 * open subagent's call and last call (`sub`), null when no transcript is found; `step` its owner's last text block and
 * when it was written, null with none; `lastCheck` its latest finished check, a
 * subagent's with its type in `agent`; `quietSince` the last write of its transcripts once it is 15 minutes old and no
 * checkout holds or waits on a lock, else null; `context` its owner's latest context, threshold and whether the hook
 * warned it; `memory` its checkouts' memory in kB in the latest load sample, null with none fresh; `waits` the lock
 * waits under way, each with the lock's holders; `phaseWaits` the phase's heavy-lock and test-slot waits so far and its
 * time holding the heavy lock, exclusive (`heldMs`) and shared (`sharedMs`), null when all are zero or no phase start
 * is recorded.
 */
export const slotLiveSchema = z.object({
  activity: activitySchema.extend({ last: lastCallSchema, sub: activitySchema.extend({ type: z.string(), last: lastCallSchema }).nullable() }).nullable(),
  step: z.object({ text: z.string(), at: z.string().nullable() }).nullable(),
  lastCheck: z.object({ word: z.string(), passed: z.boolean().nullable(), at: z.string(), agent: z.string().nullable() }).nullable(),
  quietSince: z.string().nullable(),
  context: z.object({ tokens: z.number(), limit: z.number(), warned: z.boolean() }).nullable(),
  memory: z.object({ kb: z.number(), at: z.string(), parts: z.array(z.object({ checkout: z.string(), kb: z.number() })) }).nullable(),
  waits: z.array(z.object({ lock: z.enum(["heavy lock", "test slot", "merge lock"]), since: z.string(), checkout: z.string().nullable(), holders: z.array(holderSchema) })),
  phaseWaits: z.object({ heavyMs: z.number(), testMs: z.number(), heldMs: z.number(), sharedMs: z.number() }).nullable(),
});
export type SlotLiveView = z.infer<typeof slotLiveSchema>;

/**
 * `/api/status`: the runner's status (runner/src/lib/runner-status.ts) and the doctor's lines. `idle` holds each story set down between steps with no stop recorded;
 * `lockError` is why the runner lock is not usable, null when it is or there is none; `load` the last load sample
 * (`units` the unit worktrees with a process running and their memory in kB, null on an older sample; `advice` whether
 * to raise, hold or lower `parallel`, from the last day of the load log and the heavy-run log or from the mark, `since`; `guard` the memory guard's stops of the last 24 hours, or from the mark, null with none); `otherRunners` the machine's other runners (runner/src/lib/machine-runners.ts); `usage` the
 * newest usage reading on disk (`today` the 7-day points used since 06:00 local time), null with none; `staleCode` the stale-code note while the runner runs; `stopAfterFired`
 * the `stopAfter` story the runner saw under way; `backupBehind` the events of the backlog's store's snapshot that
 * `origin` lacks and the time of the oldest, null unless past the backup's limits; `reloadCommand` the shell command the launcher runs at the runner's next reload;
 * `waitingCommands` the commands at reload set with `run-queue --at-reload`, each with its writer (`session`, null for the user) and reason;
 * `session` each story a session build has claimed; `live` each slot story's live readouts. Each `cloud` entry says whether this run's runner launched it (`byRunner`). Each `cloud` and `session` entry carries its `story`: the facts a
 * slot reads from its file and the store (its epic, marks, areas, stage time), null when its file is not in the backlog;
 * its stop and hold are its record's or its claim's, so the story's own are left null.
 */
export const statusBodySchema = z.object({
  running: z.boolean(),
  pid: z.number().nullable(),
  started: z.string().nullable(),
  stories: z.array(statusSlotSchema),
  idle: z.array(statusSlotSchema),
  settings: z.record(z.string(), z.unknown()).nullable(),
  reload: z.object({ by: z.string(), reason: z.string(), at: z.string() }).nullable(),
  lockError: z.string().nullable(),
  merged: z.array(z.string()),
  parallel: z.number(),
  stops: z.array(stopSchema.extend({ id: z.string() })),
  canResume: z.boolean(),
  cloud: z.array(cloudViewSchema.extend({ story: statusSlotSchema.nullable(), byRunner: z.boolean() })),
  /** The open stories in the cloud the runner counts against `cloudCap`: held launches and launches by hand included, a done story's leftover record not. */
  cloudCount: z.number(),
  /** The settings' `cloudCap`, 0 when off. */
  cloudCap: z.number(),
  /** Why the runner's cloud launches stopped, while the runner runs and the stop stands; null otherwise. */
  cloudStop: z.string().nullable(),
  sessionBuilds: z.array(sessionBuildViewSchema.extend({ story: statusSlotSchema.nullable() })),
  load: z
    .object({
      at: z.string(),
      line: z.string(),
      overloaded: z.array(z.string()),
      units: z.object({ running: z.number(), kb: z.number() }).nullable(),
      advice: z.object({
        since: z.string().nullable(),
        verdict: z.enum(["raise", "hold", "lower"]),
        line: z.string(),
        rows: z.array(
          z.object({ stories: z.number(), others: z.number(), seconds: z.number(), overShare: z.number(), memorySamples: z.number(), guardStops: z.number(), slotBusy: z.number(), waitP90Ms: z.number(), waitRuns: z.number() }),
        ),
        /** The samples taken with no story under way, on their own line (`no story under way: …`). */
        idleLine: z.string(),
        heavyLine: z.string(),
        failures: z.boolean(),
      }),
      guard: z.object({ stops: z.number(), reasons: z.string(), last: z.string() }).nullable(),
      /** The machine's or the runner's stops with a story under way (runner/src/lib/machine-stops.ts); `to` null while one is open. */
      machineStops: z.array(z.object({ from: z.string(), to: z.string().nullable(), stories: z.array(z.string()) })),
    })
    .nullable(),
  otherRunners: z.array(z.object({ project: z.string(), root: z.string(), host: z.string().nullable(), started: z.string().nullable(), stories: z.array(z.object({ id: z.string(), stage: z.string() })), idle: z.string().nullable() })),
  usage: z.object({ at: z.string(), fiveHour: z.number().nullable(), sevenDay: z.number().nullable(), today: z.number().nullable() }).nullable(),
  staleCode: z.object({ by: z.string(), files: z.array(z.string()), line: z.string() }).nullable(),
  stopAfterFired: z.string().nullable(),
  slotHold: z.string().nullable(),
  /** Why the runner idles with no story in its slots while it runs (`parallel 0 starts no story`), null otherwise. */
  idleReason: z.string().nullable(),
  backupBehind: z.object({ events: z.number(), oldest: z.string() }).nullable(),
  reloadCommand: z.object({ command: z.string(), setAt: z.string() }).nullable(),
  waitingCommands: z.array(z.object({ n: z.number(), command: z.string(), session: z.string().nullable(), reason: z.string(), after: z.string().nullable(), setAt: z.string() })),
  doctor: z.array(doctorLineSchema),
  /** Each slot story's live readouts by its id (`slotLiveSchema`), empty while the runner is not running. */
  live: z.record(z.string(), slotLiveSchema),
  /** Whether the server runs in its read-only mode (`--read-only`), which refuses every write: the page shows a banner and disables its write controls. */
  readOnly: z.boolean(),
});
export type StatusBody = z.infer<typeof statusBodySchema>;

// ---- GET /api/backlog ----

/** A story's cloud run: under way, stopped on its branch, held until the slot checks let it fire, or none. */
export const cloudStateSchema = z.enum(["running", "stopped", "held"]).nullable();
export type CloudState = z.infer<typeof cloudStateSchema>;

/**
 * One open story of the backlog: `park` the park on the story itself (its epic's is on the epic's item); `decisions` the
 * open decisions of its file's own **Open decisions** when it has no park of its own, else empty; `cloudSafe`
 * whether the cloud launch may take it, `cloudReady` whether it is ready but for its priority or its epic's;
 * `cloudBlock` the slot check's reason a
 * cloud launch would hold on now, or null when it would fire at once; `capSplitFrom` the story it was split from at the
 * phase cap, else null.
 */
export const backlogStorySchema = z.object({
  id: z.string(),
  status: z.string(),
  priority: z.number().nullable(),
  effort: z.string().nullable(),
  model: z.string().nullable(),
  size: z.number().nullable(),
  phase: z.string().nullable(),
  rest: z.boolean(),
  stop: stopSchema.nullable(),
  park: parkSchema.nullable(),
  decisions: z.array(decisionSchema),
  ready: z.boolean(),
  blocks: z.array(z.object({ kind: z.enum(BLOCK_KINDS), text: z.string(), on: z.string().optional() })),
  spent: spentSchema,
  cloudSafe: z.boolean(),
  reload: z.boolean(),
  global: z.boolean(),
  areas: z.array(z.string()),
  skipRetro: z.boolean(),
  /** Whether its record marks it last: the runner starts it only when no other story can start (`slots.md#last-stories`). */
  last: z.boolean(),
  /** Its record's cut (`backlog cut`), null with none. */
  cut: cutViewSchema.nullable(),
  /** Whether its record pauses it (`backlog pause`). */
  paused: z.boolean(),
  cloudReady: z.boolean(),
  cloud: cloudStateSchema,
  cloudBlock: z.string().nullable(),
  capSplitFrom: z.string().nullable(),
});
export type BacklogStoryView = z.infer<typeof backlogStorySchema>;

/**
 * One top-level item, an epic or a lone story: `refill` a standing epic's refill view (its open full refill's id, why a
 * new full refill is refused, its last refill's outcome, its tagged items' summary `urgent`, null with none, and
 * `urgentRefill`, its open urgent refill's id and why a new one is refused, null with no **Source:** line, and `passes`,
 * how old the last passes of its checks are, null with no **Passes:** line), null for any other item; `park` an epic's park while it stands;
 * `spent` an epic's spend over every story of the epic, done ones included, null for a lone story.
 */
export const backlogItemSchema = z.object({
  kind: z.enum(["epic", "story"]),
  name: z.string(),
  priority: z.number().nullable(),
  standing: z.boolean(),
  parallel: z.boolean(),
  refill: z
    .object({
      open: z.string().nullable(),
      refusal: z.string().nullable(),
      last: z.object({ at: z.string(), written: z.number(), auto: z.number() }).nullable(),
      urgent: z.object({ count: z.number(), oldest: z.string(), days: z.number() }).nullable(),
      urgentRefill: z.object({ open: z.string().nullable(), refusal: z.string().nullable() }).nullable(),
      passes: z.object({ never: z.array(z.string()), oldest: z.object({ check: z.string(), date: z.string(), days: z.number() }).nullable() }).nullable(),
    })
    .nullable(),
  noPriority: z.boolean(),
  park: parkSchema.nullable(),
  spent: spentSchema.nullable(),
  stories: z.array(backlogStorySchema),
});
export type BacklogItemView = z.infer<typeof backlogItemSchema>;

/**
 * `/api/backlog`: the open top-level items by priority, the ledger's open opportunities, and `next`, what the runner
 * starts when each story in a slot ends: `ends` null for a pick now, `id` null for a case that starts nothing, and
 * `why` the reason when it starts nothing for want of room (`parallel 0 starts no story`; `nextViews` in run-queue-status.ts).
 */
export const backlogBodySchema = z.object({
  items: z.array(backlogItemSchema),
  opportunities: z.array(z.string()),
  next: z.array(z.object({ ends: z.string().nullable(), id: z.string().nullable(), back: z.literal(true).optional(), why: z.string().optional() })),
});
export type BacklogView = z.infer<typeof backlogBodySchema>;

// ---- GET /api/story, /api/live, /api/logs, /api/log ----

/**
 * A story's retro report (`runner/src/lib/story-retro.ts`): its tips file's path and text as the retro wrote it, the commit that added
 * it, and how the checkout's copy stands now.
 */
export const storyRetroSchema = z.object({ path: z.string(), body: z.string(), commit: z.string().nullable(), now: z.enum(["same", "trimmed", "deleted", "uncommitted"]) });

/**
 * `/api/story?id=ID`: the story's path, its front matter (with its record's `status`, `priority` and `skipRetro`), its Markdown body,
 * and its retro report, null when it has none.
 */
export const storyBodySchema = z.object({ path: z.string(), front: z.record(z.string(), z.unknown()), body: z.string(), retro: storyRetroSchema.nullable() });
export type StoryRetro = z.infer<typeof storyRetroSchema>;
export type StoryBody = z.infer<typeof storyBodySchema>;

/** One turn of a live session. */
export const liveTurnSchema = z.object({ at: z.string().nullable(), kind: z.enum(["text", "tool", "result"]), text: z.string(), error: z.boolean().optional() });
export type LiveTurn = z.infer<typeof liveTurnSchema>;

/** A slot's live session: its story, role and phase, its `claude -p` session, when it started, its last turns, and a note on them. */
export const liveSessionSchema = z.object({
  id: z.string(),
  role: z.string().nullable(),
  phase: z.string().nullable(),
  session: z.string().nullable(),
  start: z.string().nullable(),
  turns: z.array(liveTurnSchema),
  note: z.string().nullable(),
});
export type LiveSession = z.infer<typeof liveSessionSchema>;

/** `/api/live`: the live session of each story in a slot of the running runner. */
export const liveBodySchema = z.array(liveSessionSchema);

/** One log `/api/logs` lists: its name (what `/api/log` takes), kind, label, size in bytes and when it last changed. */
export const logEntrySchema = z.object({ name: z.string(), kind: z.enum(["runner", "optimize", "cloud", "phase"]), label: z.string(), size: z.number(), mtime: z.string() });
export type LogEntry = z.infer<typeof logEntrySchema>;

/** `/api/logs`. */
export const logsBodySchema = z.array(logEntrySchema);

/** `/api/log?name=NAME&from=BYTE`: the log's text from byte `from` to its end, and its size. */
export const logBodySchema = z.object({ text: z.string(), from: z.number(), size: z.number() });
export type LogBody = z.infer<typeof logBodySchema>;

// ---- GET /api/done ----

/** One kind's lines (`code`, `test`, `generated` …): added, removed and moved. */
export const kindCountSchema = z.object({ added: z.number(), removed: z.number(), moved: z.number() });

/**
 * Change stats, a merge's (`changes` of a done record) or a step's run line's: files changed, lines added, removed and
 * modified, commits, and lines by kind; each null when its source does not keep it.
 */
export const changeStatsSchema = z.object({
  files: z.number().nullable(),
  added: z.number().nullable(),
  removed: z.number().nullable(),
  modified: z.number().nullable(),
  commits: z.number().nullable(),
  lines: z.record(z.string(), kindCountSchema).nullable(),
});
export type ChangeStats = z.infer<typeof changeStatsSchema>;

/**
 * One step of a done story's breakdown, from its `spent` entry, its run line, or both (matched by step and order): its
 * step and the run line's tag, its dollars (the entry's, else the line's `cost_usd`), window points and model, the line's
 * wall time, lock waits, time holding the heavy lock exclusive and shared, peak context (`warned` when the context hook warned its phase owner) with each agent type's
 * peak, its change stats, whether the entry is `shared`, and a skipped step's reason. A field its sources do not keep is null.
 */
export const doneStepSchema = z.object({
  step: z.string(),
  tag: z.string().nullable(),
  usd: z.number().nullable(),
  /** The step's dollars by cell: its entry's (`stepCells`), else its run line's (`lineCells`); null with no dollars. */
  cells: z.record(z.string(), z.number()).nullable(),
  points: z.number().nullable(),
  model: z.string().nullable(),
  wallMs: z.number().nullable(),
  heavyWaitMs: z.number().nullable(),
  testWaitMs: z.number().nullable(),
  heavyHeldMs: z.number().nullable(),
  sharedHeldMs: z.number().nullable(),
  peak: z.number().nullable(),
  warned: z.boolean(),
  agents: z.array(z.object({ type: z.string(), peak: z.number() })),
  changes: changeStatsSchema.nullable(),
  shared: z.boolean(),
  skipped: z.string().nullable(),
});
export type DoneStep = z.infer<typeof doneStepSchema>;

/**
 * One row of the **Done** panel (runner/src/lib/runner-done.ts builds it): the story, its label (`refill`, `cloud` or
 * `session`, null when its sources cannot tell), its epic's file name without `.md`, its done time and whether the
 * runner merged it (a `done` event, not `marked-done`), the phases it ran and its first estimate, its spend, its merge's
 * change stats, when it was taken up, its lock waits and its time holding the heavy lock exclusive and shared (each
 * null when unrecorded), its file's model and effort (null with
 * no file), its largest peak context and whether a phase owner was warned, its stops, and its steps in the order they ran.
 */
export const doneRowSchema = z.object({
  id: z.string(),
  label: z.enum(["refill", "cloud", "session"]).nullable(),
  epic: z.string().nullable(),
  doneAt: z.string(),
  merged: z.boolean(),
  phases: z.object({ ran: z.number().nullable(), first: z.number().nullable() }),
  spent: spentSchema.nullable(),
  changes: changeStatsSchema.nullable(),
  takenUp: z.string().nullable(),
  waits: z.object({ heavy: z.number().nullable(), test: z.number().nullable(), merge: z.number().nullable() }),
  held: z.object({ heavy: z.number().nullable(), shared: z.number().nullable() }),
  model: z.string().nullable(),
  effort: z.string().nullable(),
  peak: z.number().nullable(),
  warned: z.boolean(),
  stops: z.number(),
  steps: z.array(doneStepSchema),
});
export type DoneRow = z.infer<typeof doneRowSchema>;

/** `/api/done`: the stories most recently done, newest first. */
export const doneBodySchema = z.array(doneRowSchema);
export type DoneBody = z.infer<typeof doneBodySchema>;

/** Every write's answer, and every refusal's: whether it was done, and the message in the runner's own words. */
export const replyBodySchema = z.object({ ok: z.boolean(), message: z.string() });
export type ReplyBody = z.infer<typeof replyBodySchema>;

// ---- POST /api/control/<action> ----

/** A story id `/api/story` reads, or a story's or epic's name a write names: a file name, so no path can leave its folders. */
export const STORY_ID = /^[a-z0-9][a-z0-9._-]*$/i;

/** The write routes, `POST /api/control/<action>`. */
export const ACTIONS = ["settings", "stop", "reload", "reload-command", "reload-command-remove", "advice-mark", "start", "resume", "resume-story", "pause", "pause-all-now", "cut", "abort", "priority", "skip-retro", "last", "stop-after", "force-next", "focus-epic", "refill", "decide", "cloud", "cancel", "release", "move-story", "story-flag", "story-agent"] as const;
export type Action = (typeof ACTIONS)[number];

/** Whether `name` is one of the write routes. */
export function isAction(name: string): name is Action {
  return (ACTIONS as readonly string[]).includes(name);
}

/** A file name (`STORY_ID`), with `error` for anything else. */
const fileName = (error: string) => z.string({ error }).regex(STORY_ID, { error });

/** `true` or `false`, named `key` when it is neither. */
const flag = (key: string) => z.boolean({ error: `${key} must be true or false` });

/** The story flags the runner UI sets: each a frontmatter key that is `true` when set and left out otherwise. */
export const STORY_FLAGS = ["global", "reload", "cloud"] as const;
export type StoryFlag = (typeof STORY_FLAGS)[number];

/** The story frontmatter keys the runner UI's agent selects set: each the phase owners' effort or model. */
export const STORY_AGENT_KEYS = ["effort", "model"] as const;
export type StoryAgentKey = (typeof STORY_AGENT_KEYS)[number];

/** When a stop takes effect: at once, after the stories under way, or none (`run-queue --stop`). */
export const STOP_WHENS = ["now", "after-story", "clear"] as const;

/** A priority write's priority: a number (`priorityProblem` checks its range), or null or absent for none. */
const priorityField = z.number({ error: "priority must be a number, or null for none" }).nullable().optional();

/** A `priority` write for one kind: the name's message names the kind. */
const priorityOf = <K extends "story" | "epic">(kind: K) => z.object({ kind: z.literal(kind), name: fileName(`name must be a ${kind}'s file name`), priority: priorityField });

/**
 * `decide`: `{ target, n, answer }` (the user's text for decision `n`), `{ target, n, accept: true }` (its
 * recommendation) or `{ target, all: true }` (every recommendation), as `{ target, n, answer }` with `n` `all` for the
 * last and `answer` `{ accept: true }` or `{ text }`.
 */
const decideSchema = z
  .object({
    target: fileName("target must be a story's id or an epic's file name"),
    n: z.unknown().optional(),
    all: z.unknown().optional(),
    accept: z.unknown().optional(),
    answer: z.unknown().optional(),
  })
  .transform((b, ctx): { target: string; n: number | "all"; answer: { accept: true } | { text: string } } => {
    if (b.all === true) return { target: b.target, n: "all", answer: { accept: true } };
    if (typeof b.n !== "number") {
      ctx.addIssue({ code: "custom", message: "n must be a decision's number, or all true" });
      return z.NEVER;
    }
    if (b.accept === true) return { target: b.target, n: b.n, answer: { accept: true } };
    if (typeof b.answer === "string") return { target: b.target, n: b.n, answer: { text: b.answer } };
    ctx.addIssue({ code: "custom", message: "answer must be a string, or accept true" });
    return z.NEVER;
  });

/** Each write's body schema, by action. */
const ACTION_SCHEMAS = {
  /**
   * The run keys `ceiling`, `stories`, `skipRetro`, `transport` and `stopAt` (an ISO timestamp) and the standing keys `parallel`,
   * `prioritize`, `modelOverrides`, `haltOnPark`, `autoReload`, `phaseCap`, `contextThreshold` and `cloudCap`: an absent key keeps the stored value and `null` clears it. Each is taken as given: the store
   * checks the values and names a bad one (a 409). `modelOverrides` is the page's field, `FROM=TO` pairs separated by
   * spaces (blank for none), which the server parses pair by pair as the run-queue flags do, refusing the first bad one.
   */
  settings: z.object({
    ceiling: z.unknown().optional(),
    stories: z.unknown().optional(),
    skipRetro: z.unknown().optional(),
    transport: z.unknown().optional(),
    stopAt: z.unknown().optional(),
    parallel: z.unknown().optional(),
    prioritize: z.unknown().optional(),
    modelOverrides: z.string({ error: "modelOverrides must be FROM=TO pairs separated by spaces, or null to clear it" }).nullable().optional(),
    haltOnPark: z.unknown().optional(),
    autoReload: z.unknown().optional(),
    phaseCap: z.unknown().optional(),
    contextThreshold: z.unknown().optional(),
    cloudCap: z.unknown().optional(),
  }),
  stop: z.object({ when: z.enum(STOP_WHENS, { error: `when must be one of ${STOP_WHENS.join(", ")}` }) }),
  /** `on: false` takes a reload back; absent asks for one. */
  reload: z.object({ on: flag("on").optional() }),
  /** A string, or `null` or blank to clear it. */
  "reload-command": z.object({ command: z.string({ error: "command must be a string, or null to clear it" }).nullable() }),
  /** The number of a waiting command to take back, whoever set it, as `run-queue --at-reload-remove` does. */
  "reload-command-remove": z.object({ n: z.number({ error: "n must be a waiting command's number" }).int().positive() }),
  /** `on: true` sets the mark the advice on `parallel` measures from to now; `on: false` clears it. */
  "advice-mark": z.object({ on: flag("on") }),
  start: z.object({}),
  resume: z.object({}),
  /** Clears one stopped story's stop, as `npm run backlog -- resume <id>` does. */
  "resume-story": z.object({ id: fileName("id must be a story's id") }),
  /**
   * Sets `parallel` to 0 as `npm run run-queue -- --parallel 0 --now` does: a live runner ends at once the steps of the
   * stories in its slots, which give up their slots with no pause mark (the runner card's **Pause all now**).
   */
  "pause-all-now": z.object({}),
  /**
   * Pauses a story under way (`on`), ending its step under way at once with `now: true`, or takes its pause off, as
   * `npm run backlog -- pause <id> [--now]` / `unpause <id>` do.
   */
  pause: z.object({ id: fileName("id must be a story's id"), on: flag("on"), now: flag("now").optional() }),
  /**
   * Cuts a story, as `npm run backlog -- cut <id> "<reason>" [--now] [--rest …]` does, or takes its cut off with
   * `clear: true`, which needs no reason.
   */
  cut: z
    .object({
      id: fileName("id must be a story's id"),
      reason: z.string({ error: "reason must be a string" }).optional(),
      now: flag("now").optional(),
      rest: z.enum(CUT_REST_VIEWS, { error: `rest must be one of ${CUT_REST_VIEWS.join(", ")}` }).optional(),
      clear: flag("clear").optional(),
    })
    .refine((b) => b.clear === true || (b.reason ?? "").trim() !== "", { error: "a cut needs a reason, or clear true" }),
  /** Aborts a story, as `npm run backlog -- abort <id> "<reason>" [--requeue | --remove | --turn-down | --to-idea] [--force] [--retro]` does. */
  abort: z.object({
    id: fileName("id must be a story's id"),
    reason: z.string({ error: "reason must be a string" }).trim().min(1, { error: "an abort needs a reason" }),
    then: z.enum(ABORT_THEN_VIEWS, { error: `then must be one of ${ABORT_THEN_VIEWS.join(", ")}` }).optional(),
    force: flag("force").optional(),
    retro: flag("retro").optional(),
  }),
  priority: z.discriminatedUnion("kind", [priorityOf("story"), priorityOf("epic")], { error: "kind must be story or epic" }),
  "skip-retro": z.object({ name: fileName("name must be a story's file name"), on: flag("on") }),
  /** Marks a story last (`on`), so the runner starts it only when no other story can start, or takes the mark off. */
  last: z.object({ name: fileName("name must be a story's file name"), on: flag("on") }),
  "stop-after": z.object({ name: fileName("name must be a story's file name"), on: flag("on") }),
  "force-next": z.object({ name: fileName("name must be a story's file name"), on: flag("on") }),
  /** Sets the standing key `focusEpic` to epic `epic` (`on`), moving it from any other, or clears it while it names `epic`. */
  "focus-epic": z.object({ epic: fileName("epic must be an epic's file name"), on: flag("on") }),
  /** Writes standing epic `epic`'s refill story; `urgent: true` writes its urgent refill, which takes only the tagged items. */
  refill: z.object({ epic: fileName("epic must be an epic's file name"), urgent: flag("urgent").optional() }),
  decide: decideSchema,
  cloud: z.object({ id: fileName("id must be a story's id"), again: flag("again").optional() }),
  cancel: z.object({ id: fileName("id must be a story's id") }),
  /** Drops a session build's claim on a story, as `npm run run-story -- <id> --session --release` does. */
  release: z.object({ id: fileName("id must be a story's id") }),
  /** Moves a story into epic `epic` (its file name), or makes it a lone story with `epic` null. */
  "move-story": z.object({ id: fileName("id must be a story's id"), epic: fileName("epic must be an epic's file name, or null for a lone story").nullable() }),
  /** Sets (`on`) or clears one of a story's frontmatter flags. */
  "story-flag": z.object({ id: fileName("id must be a story's id"), flag: z.enum(STORY_FLAGS, { error: `flag must be one of ${STORY_FLAGS.join(", ")}` }), on: flag("on") }),
  /** Sets a story's `effort` or `model` (`key`) to `value`, or clears its `model` with `value` null; the server checks the word. */
  "story-agent": z.object({
    id: fileName("id must be a story's id"),
    key: z.enum(STORY_AGENT_KEYS, { error: `key must be one of ${STORY_AGENT_KEYS.join(", ")}` }),
    value: z.string({ error: "value must be a word, or null to clear a model" }).nullable(),
  }),
} satisfies Record<Action, z.ZodType>;

/** Write `A`'s body as its schema gives it. */
export type ActionBody<A extends Action> = z.output<(typeof ACTION_SCHEMAS)[A]>;

/** A write whose body parsed: its action and its body, a union the server switches on. */
export type ActionRequest = { [A in Action]: { action: A; body: ActionBody<A> } }[Action];

/** Write `action`'s body parsed by its schema, or the first issue's message, the 400's. */
export function parseAction(action: Action, body: unknown): ActionRequest | string {
  const parsed = ACTION_SCHEMAS[action].safeParse(body);
  if (!parsed.success) return parsed.error.issues[0]?.message ?? `the ${action} body is not valid`;
  return { action, body: parsed.data } as ActionRequest;
}
