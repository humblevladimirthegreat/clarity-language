/**
 * The records the backlog store keeps, each one zod schema that parses it on every read. A story's record nests its
 * lifecycle (`lifeSchema`, `run-queue-life.ts`) beside what its file no longer holds: its priority with who set it and
 * when, `skipRetro`, and when it was created. An epic's record is its priority, when it was created, and its park. The commands
 * that change records are `backlog-commands.ts`.
 */
import { z } from "zod";

import { journalEntrySchema, parkSchema, priorityProblem, resizeShape, stepReadingSchema } from "./backlog-schemas.ts";
import { lifeSchema } from "./run-queue-life.ts";

/**
 * Who may write the store: a person at the CLI, the runner UI, an agent, the runner, the runner for a carryover story,
 * the auditor, the watcher, and a session's claim's own commands (`session`, `run-story --session`).
 */
export const WHOS = ["user", "ui", "agent", "runner", "runner-carryover", "auditor", "watcher", "session"] as const;
export type Who = (typeof WHOS)[number];
export const whoSchema = z.enum(WHOS);

/** A priority as a number a file could write: a plain decimal (`2`, `1.5`, `-1`). */
export const priorityValueSchema = z.number().refine((value) => priorityProblem(value) === null, { message: "priority must be a plain decimal number, such as 2 or 1.5" });

/** A priority: its number, who set it, and when (an ISO time). */
export const prioritySchema = z.strictObject({ value: priorityValueSchema, by: whoSchema, at: z.string() });
export type Priority = z.infer<typeof prioritySchema>;

/** The steps of a cloud story's landing, in order; its record keeps the last one done, so that a retry goes on after it. */
export const LANDING_STEPS = ["merged", "pushed", "branch-deleted"] as const;
export type LandingStep = (typeof LANDING_STEPS)[number];

/**
 * A launch that waits on the slot checks: the stories it waits for (`by`), the check's reason (`why`), since when (an
 * ISO time), and the ceiling the later fire uses. Not a life's `held`, which only an older runner wrote.
 */
export const cloudHeldSchema = z.strictObject({ by: z.array(z.string()), why: z.string(), since: z.string(), ceiling: z.number().nullable() });
export type CloudHeld = z.infer<typeof cloudHeldSchema>;

/**
 * What a story's record says of its run in the cloud: the session's id and URL and when it was fired (an ISO time),
 * each null until the routine fires; `held` while the launch waits, so a held launch has `held` and no session; the
 * branch tip last copied into the record (`tip`) and when (`copied`); a stop its watcher met, the branch's or a failed
 * landing's (`stop`); the landing's last step done (`landing`); and its journal entry (`landingBegun`), the step about
 * to run with the commit ids of `main` and the branch tip when it began.
 */
export const cloudSchema = z.strictObject({
  session: z.string().nullable(),
  url: z.string().nullable(),
  fired: z.string().nullable(),
  held: cloudHeldSchema.optional(),
  tip: z.string().optional(),
  copied: z.string().optional(),
  stop: z.string().optional(),
  landing: z.enum(LANDING_STEPS).optional(),
  landingBegun: journalEntrySchema(LANDING_STEPS).optional(),
});
export type Cloud = z.infer<typeof cloudSchema>;

/** A claim forced past the slot checks (`--session --force`): the stories it was claimed beside (`by`) and the user's reason (`why`). */
export const forcedSchema = z.strictObject({ by: z.array(z.string()), why: z.string().trim().min(1) });
export type Forced = z.infer<typeof forcedSchema>;

/**
 * What a story's record says of its build in a session build (`run-story --session`): the ids of every session that
 * worked on it, in order; when it was claimed (an ISO time); the 7-day window reading its next `spent` entry starts
 * from (`reading`: the claim's, `--again`'s or the last entry's `after`; null when the reading failed); the run
 * worktree's path; a forced claim's `forced`; when its session stopped with work left (`stopped`, cleared by
 * `--again`); a stop its landing met (`stop`); and the landing's last step done and journal entry, as on `cloudSchema`.
 */
export const sessionBuildSchema = z.strictObject({
  sessions: z.array(z.string()).min(1),
  claimed: z.string(),
  reading: stepReadingSchema.nullable(),
  worktree: z.string(),
  forced: forcedSchema.optional(),
  stopped: z.string().optional(),
  stop: z.string().optional(),
  landing: z.enum(LANDING_STEPS).optional(),
  landingBegun: journalEntrySchema(LANDING_STEPS).optional(),
});
export type SessionBuild = z.infer<typeof sessionBuildSchema>;

/** One change of a story's `size` (`resizeShape`), with who made it and when (an ISO time). */
export const sizeChangeSchema = z.strictObject({ ...resizeShape, by: whoSchema, at: z.string() });
export type SizeChange = z.infer<typeof sizeChangeSchema>;

/**
 * What is done with the work a cut leaves (`queues.md#cutting-a-story`): `story`, a new story that takes it, split as
 * at the phase cap; `idea`, cut back to an idea (`ideas.md#dropping-and-cutting-back`); `drop`, nothing takes it.
 */
export const CUT_RESTS = ["story", "idea", "drop"] as const;
export type CutRest = (typeof CUT_RESTS)[number];

/**
 * A cut of a story under way (`backlog cut`): the user's reason, what takes the rest, who cut it and when (an ISO
 * time), `now` for a cut that ends the phase under way at once (`--now`), and the phase the runner cut the story at,
 * once it launched or stopped it.
 */
export const cutMarkSchema = z.strictObject({
  reason: z.string().trim().min(1),
  rest: z.enum(CUT_RESTS),
  by: whoSchema,
  at: z.iso.datetime(),
  now: z.literal(true).optional(),
  phase: z.string().min(1).optional(),
});
export type CutMark = z.infer<typeof cutMarkSchema>;

/**
 * A pause of a story under way (`backlog pause`): who paused it and when (an ISO time), and `now` when the step under
 * way ends at once (`--now`) rather than at its next boundary.
 */
export const pauseSchema = z.strictObject({ by: whoSchema, at: z.string(), now: z.literal(true).optional() });
export type Pause = z.infer<typeof pauseSchema>;

/**
 * What an abort leaves of a story (`backlog abort`): `requeue`, `todo` with its priority; `remove`, removed; `turn-down`,
 * turned down; `to-idea`, cut back to an idea (`ideas.md#dropping-and-cutting-back`).
 */
export const ABORT_THENS = ["requeue", "remove", "turn-down", "to-idea"] as const;
export type AbortThen = (typeof ABORT_THENS)[number];

/**
 * An abort waiting for the runner (`backlog abort` of a story a live runner holds, or one with `--retro`): the user's
 * reason, what it leaves of the story, `force` when the story may be removed though another names it in `after`,
 * `retro` when the runner runs the story's retro first, and who aborted it and when (an ISO time).
 */
export const abortMarkSchema = z.strictObject({
  reason: z.string().trim().min(1),
  then: z.enum(ABORT_THENS),
  force: z.literal(true).optional(),
  retro: z.literal(true).optional(),
  by: whoSchema,
  at: z.iso.datetime(),
});
export type AbortMark = z.infer<typeof abortMarkSchema>;

/**
 * A story's record: its lifecycle, its priority (null when it has none), whether its retro is skipped, and when it was
 * created (an ISO time; null when unknown). `staged` holds the priorities set for stories whose files are not on main
 * yet, by story id: they wait on the record of the story whose run branch holds those files, and become records of
 * their own when that story is done. So a done story stages none. `cloud` is on the record while the story is in the
 * cloud, where its session owns its lifecycle; a record with no `cloud` key is a story that is not there.
 * `sessionBuild` is on it while a session build has claimed the story, which then owns its lifecycle the same
 * way. A record holds at most one of the two. `sizes` holds each change of the story's `size` made with `resize`, oldest
 * first (`backlog-sizes.ts`); a record with none has no key. `last` marks a story the runner starts only when no other
 * story can start (`pickStory`, `queues.md#last-stories`); a record with no key is not marked. `cut` is a cut of the
 * story (`CutMark`), and `paused` its pause (`Pause`), which holds it at its next step boundary with its slot freed;
 * `abort` is an abort the runner is still to carry out (`AbortMark`). All three sit outside `life`, so the runner's
 * writes of the life never touch them, and a record with no key has none.
 */
export const storyRecordSchema = z
  .strictObject({
    life: lifeSchema,
    priority: prioritySchema.nullable(),
    skipRetro: z.boolean(),
    last: z.boolean().optional(),
    created: z.string().nullable(),
    staged: z.record(z.string(), prioritySchema).default(() => ({})),
    cloud: cloudSchema.optional(),
    sessionBuild: sessionBuildSchema.optional(),
    sizes: z.array(sizeChangeSchema).optional(),
    cut: cutMarkSchema.optional(),
    paused: pauseSchema.optional(),
    abort: abortMarkSchema.optional(),
  })
  .superRefine((record, ctx) => {
    const staged = Object.keys(record.staged);
    if (record.cloud !== undefined && record.sessionBuild !== undefined) ctx.addIssue({ code: "custom", path: ["sessionBuild"], message: "a story in the cloud is not claimed by a session build too" });
    if (record.life.status === "done" && staged.length) ctx.addIssue({ code: "custom", path: ["staged"], message: `a done story stages no priority, and this one stages ${staged.join(", ")}` });
  });
export type StoryRecord = z.infer<typeof storyRecordSchema>;

/**
 * An epic's record: its priority (null when it has none), when it was created (an ISO time; null when unknown), and
 * the park its stories wait on while a decision is open. An epic's park goes with its last answer, so it is never lifted.
 */
export const epicRecordSchema = z.strictObject({ priority: prioritySchema.nullable(), created: z.string().nullable(), park: parkSchema.optional() });
export type EpicRecord = z.infer<typeof epicRecordSchema>;

/** zod's issues as `path: message`, the path's parts joined with dots. */
function issueLines(issues: readonly { path: PropertyKey[]; message: string }[]): string[] {
  return issues.map((i) => `${i.path.map(String).join(".") || "(root)"}: ${i.message}`);
}

/**
 * `value` parsed as story `id`'s record. Throws an Error naming the story and listing each issue as `path: message`:
 * zod's, and the two only the id can show, a hold for the story itself and a priority it stages for itself.
 */
export function parseStory(id: string, value: unknown): StoryRecord {
  const parsed = storyRecordSchema.safeParse(value);
  if (!parsed.success) throw new Error(`story ${id}: ${issueLines(parsed.error.issues).join("; ")}`);
  const record = parsed.data;
  const issues: string[] = [];
  if (record.life.status !== "done" && record.life.held?.by === id) issues.push(`life.held.by: ${id} is held for itself`);
  if (Object.hasOwn(record.staged, id)) issues.push(`staged.${id}: ${id} stages its own priority`);
  if (issues.length) throw new Error(`story ${id}: ${issues.join("; ")}`);
  return record;
}

/** `value` parsed as the record of the epic in file `file`. Throws an Error naming the epic and listing zod's issues as `path: message`. */
export function parseEpic(file: string, value: unknown): EpicRecord {
  const parsed = epicRecordSchema.safeParse(value);
  if (!parsed.success) throw new Error(`epic ${file}: ${issueLines(parsed.error.issues).join("; ")}`);
  return parsed.data;
}

/** The record a story file with none reads as: `todo`, no priority, its retro not skipped, created at `at`, its first write. */
export function newStoryRecord(at: string): StoryRecord {
  return { life: { status: "todo" }, priority: null, skipRetro: false, created: at, staged: {} };
}

/** The record an epic with none reads as: no priority, created at `at`, its first write. */
export function newEpicRecord(at: string): EpicRecord {
  return { priority: null, created: at };
}
