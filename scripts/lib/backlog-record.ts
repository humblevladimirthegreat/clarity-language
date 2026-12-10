/**
 * The records the backlog store keeps, each one zod schema that parses it on every read. A story's record nests its
 * lifecycle (`lifeSchema`, `run-queue-life.ts`) beside what its file no longer holds: its priority with who set it and
 * when, `skipRetro`, and when it was created. An epic's record is its priority and when it was created. The commands
 * that change records are `backlog-commands.ts`.
 */
import { z } from "zod";

import { priorityProblem } from "./backlog-schemas.ts";
import { lifeSchema } from "./run-queue-life.ts";

/** Who may write the store: a person at the CLI, the runner UI, an agent, the runner, the runner for a carryover story, the auditor, the watcher. */
export const WHOS = ["user", "ui", "agent", "runner", "runner-carryover", "auditor", "watcher"] as const;
export type Who = (typeof WHOS)[number];
export const whoSchema = z.enum(WHOS);

/** A priority as a number a file could write: a plain decimal (`2`, `1.5`, `-1`). */
export const priorityValueSchema = z.number().refine((value) => priorityProblem(value) === null, { message: "priority must be a plain decimal number, such as 2 or 1.5" });

/** A priority: its number, who set it, and when (an ISO time). */
export const prioritySchema = z.strictObject({ value: priorityValueSchema, by: whoSchema, at: z.string() });
export type Priority = z.infer<typeof prioritySchema>;

/**
 * A story's record: its lifecycle, its priority (null when it has none), whether its retro is skipped, and when it was
 * created (an ISO time; null when unknown). `staged` holds the priorities set for stories whose files are not on main
 * yet, by story id: they wait on the record of the story whose run branch holds those files, and become records of
 * their own when that story is done. So a done story stages none.
 */
export const storyRecordSchema = z
  .strictObject({
    life: lifeSchema,
    priority: prioritySchema.nullable(),
    skipRetro: z.boolean(),
    created: z.string().nullable(),
    staged: z.record(z.string(), prioritySchema).default(() => ({})),
  })
  .superRefine((record, ctx) => {
    const staged = Object.keys(record.staged);
    if (record.life.status === "done" && staged.length) ctx.addIssue({ code: "custom", path: ["staged"], message: `a done story stages no priority, and this one stages ${staged.join(", ")}` });
  });
export type StoryRecord = z.infer<typeof storyRecordSchema>;

/** An epic's record: its priority (null when it has none) and when it was created (an ISO time; null when unknown). */
export const epicRecordSchema = z.strictObject({ priority: prioritySchema.nullable(), created: z.string().nullable() });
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
