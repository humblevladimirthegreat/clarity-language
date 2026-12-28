/**
 * The format of a recorded run (runner/docs/run-recordings.md): a JSON Lines file whose first line says what it shows,
 * whose second is how things stood at the start, and whose other lines are each an event the runner met or an act it
 * took. `run-recordings/schema.json` is this schema as JSON Schema, for a reader in another language
 * (`npm run record-runs`).
 */
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { z } from "zod";

/** The folder of the recordings: `scenes/` from the test world, `real/` from the store, and `schema.json`. */
export const RECORDINGS_DIR = join(import.meta.dirname, "run-recordings");

const text = z.string();
const story = z.string().describe("A story's id.");
const checkout = z.string().describe("`main` for the main checkout, `run/<story>` for a story's run worktree.");
const call = z.number().int().min(1).describe("Ties a call that takes time to the `answered` event that ends it.");
const fields = z.record(z.string(), z.unknown());
const files = z.array(z.strictObject({ in: checkout, path: text, text: text.nullable() })).describe("Files written meanwhile by whoever the event is about, each with its whole text; null for one deleted.");

const headerSchema = z.strictObject({
  recording: z.literal(1).describe("The version of the format."),
  name: text,
  shows: text.describe("What the recording shows, in a sentence."),
  from: z.enum(["scene", "store"]).describe("`scene`: made up for a test. `store`: a real run, its `record` acts as the store logged them."),
  left_out: z.array(text).optional().describe("What a real run's recording leaves out or replaces."),
});

const startSchema = z.strictObject({
  start: z.strictObject({
    time: text,
    settings: fields.describe("The runner's settings, by key."),
    project: fields.describe("The project's settings, as its settings file holds them: the checks, and whatever else is not the default."),
    stories: fields.describe("Each story's record, by id."),
    epics: fields.describe("Each epic's record, by file name."),
    files: z.array(z.strictObject({ path: text, text })).describe("The files of the main checkout."),
  }),
});

const eventSchema = z.discriminatedUnion("event", [
  z.strictObject({ event: z.literal("launch"), resume: z.boolean(), ceiling: z.number().optional() }).describe("The runner is started."),
  z.strictObject({ event: z.literal("died") }).describe("The runner's process dies here, its last act done and nothing after it. Its locks name a dead process."),
  z.strictObject({ event: z.literal("answered"), call, result: fields, files: files.optional() }).describe("A call ends, with what it came to."),
  z.strictObject({ event: z.literal("git-answered"), ok: z.boolean(), out: text, reason: text.optional() }).describe("What the `git` act just before came to, when that is not a plain success."),
  z.strictObject({ event: z.literal("git-says"), in: checkout, asked: z.array(text), ok: z.boolean().optional(), out: text.optional(), reason: text.optional() }).describe("From here on git answers this question so; with no `ok`, as a quiet repository would again."),
  z.strictObject({ event: z.literal("usage"), used: z.number().nullable(), resets: z.number().optional() }).describe("From here on the 7-day window reads so, in percent; null for a reading that fails."),
  z.strictObject({ event: z.literal("costs"), story, usd: z.record(z.string(), z.number()) }).describe("From here on the story's sessions have cost this, by session."),
  z.strictObject({ event: z.literal("driver"), missing: text.nullable() }).describe("From here on no driver session is there, and why; null once one is."),
  z.strictObject({ event: z.literal("signal") }).describe("A signal asks the runner to stop."),
  z.strictObject({ event: z.literal("code-changed"), files: z.array(text) }).describe("From here on these files have changed on main since the launch."),
  z.strictObject({ event: z.literal("time"), at: text }).describe("From here on the clock reads so."),
  z.strictObject({ event: z.literal("poll-due"), of: z.enum(["slots", "marks"]) }).describe("A wait is over: `slots`, between looks at what may start; `marks`, between looks at what the user asked of a step under way."),
  z.strictObject({ event: z.literal("command"), by: text, command: fields }).describe("Someone other than the runner changes the store. A cloud launch the runner waits for writes under the name `runner`."),
  z.strictObject({ event: z.literal("files"), files }).describe("The user, or another session, writes files."),
]);

const actSchema = z.discriminatedUnion("act", [
  z.strictObject({ act: z.literal("record"), by: text.optional(), command: fields }).describe("Changes a story's record or a setting in the store; `by` is whose name it writes under, when not its own."),
  z.strictObject({ act: z.literal("worktree"), story }).describe("Makes the story's run worktree and branch from main."),
  z.strictObject({ act: z.literal("phase"), call, story, phase: text, launch: fields }).describe("Starts a phase owner."),
  z.strictObject({ act: z.literal("agent"), call, story, role: text, in: checkout, launch: fields }).describe("Starts another agent."),
  z.strictObject({ act: z.literal("check"), call, in: checkout, script: text, args: z.array(text) }).describe("Runs a check, or a script of the runner's own, whose command line is `npm run -s <script> -- <args>`. A check of any other command line is a `process`."),
  z.strictObject({ act: z.literal("install"), call, in: checkout }).describe("Installs the packages."),
  z.strictObject({ act: z.literal("process"), call, in: checkout, command: z.array(text) }).describe("Runs another process."),
  z.strictObject({ act: z.literal("end-step"), call, story, transport: text }).describe("Ends the story's step under way at once."),
  z.strictObject({ act: z.literal("cloud"), call, story, ceiling: z.number() }).describe("Launches the story in the cloud."),
  z.strictObject({ act: z.literal("git"), in: checkout, args: z.array(text) }).describe("Runs a git command that changes something."),
  z.strictObject({ act: z.literal("waiting"), for: z.enum(["idle", "slot", "hold"]), story: story.optional(), on: z.boolean() }).describe("Shows that it waits, or no longer: idle with nothing to run; a story in its slot; or a free slot held."),
  z.strictObject({ act: z.literal("step"), story, step: text.nullable() }).describe("Shows which step a story is in."),
  z.strictObject({ act: z.literal("exit"), code: z.number() }).describe("The runner ends."),
]);

const stepSchema = z.union([eventSchema, actSchema]);

const faultSchema = z
  .strictObject({ fault: text.describe("What is wrong, and why."), today: z.number().int().min(0).describe("How many lines after this one are today's fault."), should: z.array(stepSchema).describe("The lines that belong in their place.") })
  .describe("A known fault, written by hand.");

export const lineSchema = z.union([headerSchema, startSchema, stepSchema, faultSchema]);

export type Header = z.infer<typeof headerSchema>;
export type Start = z.infer<typeof startSchema>["start"];
export type Event = z.infer<typeof eventSchema>;
export type Act = z.infer<typeof actSchema>;
export type Fault = z.infer<typeof faultSchema>;
export type Step = Event | Act;
export type RunFiles = z.infer<typeof files>;
export type RunRecording = { header: Header; start: Start; lines: (Step | Fault)[] };

/** A recording's text parsed, each line held to the schema; throws naming the line that is not one. */
export function parseRecording(source: string, name: string): RunRecording {
  const read = <T>(schema: z.ZodType<T>, line: string | undefined, n: number): T => {
    const parsed = schema.safeParse(JSON.parse(line ?? "null"));
    if (!parsed.success) throw new Error(`${name}, line ${n}: ${z.prettifyError(parsed.error)}`);
    return parsed.data;
  };
  const [first, second, ...rest] = source.trimEnd().split("\n");
  const body = z.union([stepSchema, faultSchema]);
  return { header: read(headerSchema, first, 1), start: read(startSchema, second, 2).start, lines: rest.map((line, i) => read(body, line, i + 3)) };
}

/** A recording as the text of its file. */
export function recordingText({ header, start, lines }: RunRecording): string {
  return [header, { start }, ...lines].map((line) => `${JSON.stringify(line)}\n`).join("");
}

/** The recording in `file`, a path from the recordings' folder. */
export function readRecordingFile(file: string): RunRecording {
  return parseRecording(readFileSync(join(RECORDINGS_DIR, file), "utf8"), file);
}

/**
 * The lines a runner is held to: with `fixed`, those each fault says it should give in place of today's; else today's.
 */
export function linesOf(recording: RunRecording, fixed = false): Step[] {
  const out: Step[] = [];
  let skip = 0;
  for (const line of recording.lines) {
    if (skip > 0) skip--;
    else if (!("fault" in line)) out.push(line);
    else if (fixed) {
      out.push(...line.should);
      skip = line.today;
    }
  }
  return out;
}

/** The schema as JSON Schema, the text of `schema.json`. */
export function jsonSchemaText(): string {
  return `${JSON.stringify(z.toJSONSchema(lineSchema), null, 2)}\n`;
}
