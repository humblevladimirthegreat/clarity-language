// Launch requests: how the runner, under the run key `transport` `session`, has a driver session start each of its
// agents as a subagent (docs/meta/procedures/driver-session.md#the-driver-session). The runner's side (`conduct` for a phase
// owner, `runAgent` for the others) writes a request into the main checkout's tmp/state/queues/launches/ and waits for
// its response, the agent's prompt in a file beside the request. The driver command (scripts/launch-driver.ts) claims
// a request, prints it for the driver session with a one-line prompt that points to that file, and
// writes the response once the agent has finished. Each of the driver's waits keeps a heartbeat, so the runner never
// leaves a request for a driver that is gone: it refuses to write one, and fails a launch whose driver goes quiet.
import { closeSync, existsSync, mkdirSync, openSync, readdirSync, readFileSync, renameSync, rmSync, writeFileSync } from "node:fs";
import { join } from "node:path";

import { z } from "zod";

import { invariant } from "../../src/assert.ts";
import { tmpRel } from "../../src/tmp-paths.ts";
import { type Beat, beatAge, newBeat } from "./heartbeat.ts";
import { type Machine, realMachine } from "./live-process.mjs";

/** The schema every request and response carries. */
export const LAUNCH_SCHEMA = 1;
/** How long a request may wait unclaimed before the runner takes it back and fails the launch: 10 minutes. */
export const TAKE_LIMIT_MS = 10 * 60_000;
/** A heartbeat older than this is a driver session gone: 10 minutes, well above the gap between two of its waits. */
export const HEARTBEAT_STALE_MS = 10 * 60_000;
/** How often the runner looks for a response, and the driver's wait for a request. */
export const POLL_MS = 2_000;
/**
 * `conduct`'s exit when its launch request was given up on the driver session's side (`LaunchOutcome`): no fault of
 * the story's, so the runner records no stop, waits in the story's slot for a driver and launches the phase again as
 * its rest (stops.md#an-ended-phase).
 */
export const DRIVER_EXIT = 3;
/** A request id: the story, the role, a phase or tag, and a random part; what file names and prompts carry. */
export const REQUEST_ID = /^[a-z0-9][a-z0-9._-]*$/i;
/** The error a cancelled launch's response holds: what the driver passes to `done --error`, and the runner writes for one never claimed. */
export const CANCEL_ERROR = "cancelled";
/** How long the runner waits for the driver to answer the cancels of a story's launches before it gives up: 10 minutes. */
export const CANCEL_WAIT_MS = 10 * 60_000;

/** The folder of launch requests, responses, claims and the heartbeat, under the main checkout `mainRoot`. */
export function launchesDir(mainRoot: string): string {
  return join(mainRoot, tmpRel("state", "queues", "launches"));
}

/** The fields every launch request holds, whether the runner is building it or it is stored in its file. */
const requestFields = {
  schema: z.literal(LAUNCH_SCHEMA),
  id: z.string().regex(REQUEST_ID),
  role: z.string().min(1),
  agent: z.string().min(1),
  story: z.string().min(1),
  phase: z.string().nullable(),
  description: z.string().min(1),
  cwd: z.string().min(1),
  addDirs: z.array(z.string()),
  model: z.string().min(1),
  effort: z.string().min(1),
  contextThreshold: z.number().int().positive().nullable(),
  modelOverrides: z.record(z.string(), z.string()),
  result: z.string().min(1),
  resume: z.string().nullable(),
  runs: z.string().min(1),
  line: z.string().min(1),
  headStart: z.string().nullable(),
  start: z.string().min(1),
};

/**
 * A launch request as the runner builds it: everything a `claude -p` launch's flags and environment carry. `role` is
 * the runner's step (`phase-owner`, `run-merger`, `retro`, `auditor`, `optimization-applier`) and `agent` the agent
 * file the subagent runs. `prompt` is the agent's whole prompt, which `requestLaunch` writes to a file of its own
 * (`promptPath`), so the driver passes only a pointer to it (`driverPrompt`); `description` is the Agent tool's.
 * `cwd` is the checkout the agent works in, which its prompt names, and `addDirs` the folders a `-p` launch adds.
 * `contextThreshold` and `modelOverrides` (alias to alias, `{}` for none) stand in for `PHASE_OWNER_CONTEXT` and
 * `MODEL_OVERRIDES`: the hooks read them from this file (null threshold: the role gets no context warning). `result` is the result or report file the runner
 * reads once the agent has finished. `resume` is the agent id of an earlier launch to go on with, by `SendMessage` from
 * the session that started it, else as a fresh agent on `prompt`. `runs` is the launch log and `line` the `session` key
 * its line had at the launch; `headStart` is `cwd`'s HEAD then and `start` the launch's time, which `done` measures from.
 */
export const launchRequestSchema = z.strictObject({ ...requestFields, prompt: z.string().min(1) });
export type LaunchRequest = z.infer<typeof launchRequestSchema>;

/**
 * A launch request as its file holds it: the prompt's file `promptFile` in place of the prompt. A request written by
 * a runner from before prompt files (a runner not yet reloaded) holds `prompt` itself instead; `wait` writes that to
 * the prompt file when it claims the request (`withPromptFile`).
 */
export const storedRequestSchema = z
  .strictObject({ ...requestFields, promptFile: z.string().min(1).optional(), prompt: z.string().min(1).optional() })
  .refine((r) => (r.promptFile === undefined) !== (r.prompt === undefined), "a request holds exactly one of `promptFile` and `prompt`");
export type StoredRequest = z.infer<typeof storedRequestSchema>;

/**
 * A launch's response, which `done` writes: the subagent's agent id, the driver session's id when its transcript
 * was found, when the agent ended, and the error the driver saw it end in (null when it finished).
 */
export const launchResponseSchema = z.strictObject({
  schema: z.literal(LAUNCH_SCHEMA),
  id: z.string().regex(REQUEST_ID),
  agent: z.string().min(1),
  driverSession: z.string().nullable(),
  end: z.string().min(1),
  error: z.string().nullable(),
});
export type LaunchResponse = z.infer<typeof launchResponseSchema>;

/**
 * The driver's heartbeat by the date alone: the `wait` that beat, and when. A runner or a `conduct` loaded before the
 * steady clock came in reads this file by the same strict schema, so nothing may be added to it: the rest of the beat
 * is in a file of its own (`beatSchema`).
 */
const datedBeatSchema = z.strictObject({ pid: z.number().int(), at: z.string().min(1) });
/** The driver's whole heartbeat (`Beat`), with the holder's start and the steady clock's stamp. */
const beatSchema: z.ZodType<Beat> = z.strictObject({
  ...datedBeatSchema.shape,
  start: z.number().int().optional(),
  boot: z.string().optional(),
  host: z.string().optional(),
  stamp: z.strictObject({ at: z.number(), boot: z.string().optional() }).optional(),
});

const requestFile = (dir: string, id: string) => join(dir, `${id}.request.json`);
const claimFile = (dir: string, id: string) => join(dir, `${id}.claim.json`);
const responseFile = (dir: string, id: string) => join(dir, `${id}.response.json`);
/** The runner's cancel of a claimed request (`cancelStoryLaunches`), and the mark of the wait that printed it (`takeCancel`). */
const cancelFile = (dir: string, id: string) => join(dir, `${id}.cancel.json`);
const toldFile = (dir: string, id: string) => join(dir, `${id}.cancel-told.json`);
/** Every file of request `id` but its response: what a withdrawal or a read response removes. */
const requestFiles = (dir: string, id: string) => [requestFile(dir, id), promptPath(dir, id), claimFile(dir, id), cancelFile(dir, id), toldFile(dir, id)];

/** Where request `id`'s prompt goes, beside its request file in the launches folder `dir` (`launchesDir`). */
export function promptPath(dir: string, id: string): string {
  return join(dir, `${id}.prompt.md`);
}
/** The driver's heartbeat: its date (`datedBeatSchema`), and the whole of it (`beatSchema`). */
const heartbeatFile = (dir: string) => join(dir, "driver.json");
const wholeBeatFile = (dir: string) => join(dir, "driver-beat.json");
const minutes = (ms: number): string => `${Math.round(ms / 60_000)} min`;

/** Writes `value` as JSON to `file` whole: a reader never sees half of it. */
function writeAtomic(file: string, value: unknown): void {
  const temp = `${file}.${process.pid}.tmp`;
  writeFileSync(temp, `${JSON.stringify(value, null, 2)}\n`);
  renameSync(temp, file);
}

/** Writes `text` to `file` whole. */
function writeTextAtomic(file: string, text: string): void {
  const temp = `${file}.${process.pid}.tmp`;
  writeFileSync(temp, text);
  renameSync(temp, file);
}

/** `file` parsed by `schema`; throws naming the file when it is not JSON or not of that shape. */
function readJson<T>(file: string, schema: z.ZodType<T>): T {
  const parsed = schema.safeParse(JSON.parse(readFileSync(file, "utf8")));
  if (!parsed.success) throw new Error(`${file} is not a launch file of schema ${LAUNCH_SCHEMA}: ${parsed.error.issues[0]?.message ?? "bad shape"}`);
  return parsed.data;
}

/**
 * What a request's prompt puts before the prompt a `claude -p` launch gets: its request id, in the sentence the hooks
 * find it by (`scripts/hooks/launch-of.mjs`), and the checkout `cwd` the agent works in. What a driver worktree asks of
 * the agent is its agent file's rule (**Driver worktree**), not the prompt's.
 */
export function launchNote(cwd: string, id: string): string {
  return `Your launch request is \`${id}\`. Driver worktree: \`${cwd}\`.\n\n`;
}

/**
 * The one line the driver passes as the Agent tool's prompt: the request id first, in the sentence the hooks find it
 * by in the transcript's head, then the prompt file to read and follow.
 */
export function driverPrompt(id: string, promptFile: string): string {
  return `Your launch request is \`${id}\`. Read \`${promptFile}\` and follow it word for word as your task.`;
}

/** A request id for story `story`'s `role`, with its phase or tag: readable in a prompt, unique by its random part. */
export function requestId(story: string, role: string, part: string | null, random: string): string {
  return [story, role, part, random].filter((p): p is string => !!p).join("-").replace(/[^a-z0-9._-]/gi, "-");
}

// ── The driver's side ──

/** Records that the driver is alive now: `wait` calls it at each poll. */
export function beat(dir: string, now: Date, pid = process.pid, machine: Machine = realMachine): void {
  mkdirSync(dir, { recursive: true });
  const whole = newBeat(now, pid, machine);
  writeAtomic(heartbeatFile(dir), { pid: whole.pid, at: whole.at });
  writeAtomic(wholeBeatFile(dir), whole);
}

/**
 * How old the driver's heartbeat is at `now`, in ms, or `restarted` when the machine has restarted since (`beatAge`);
 * null when no driver has ever beaten in `dir`. Only the age counts, never whether the process that beat is alive: it
 * is one `wait`, which ends as it hands the session a request, and the session lives on until its next `wait` beats.
 */
export function heartbeatAge(dir: string, now: number, machine: Machine = realMachine): number | "restarted" | null {
  const file = heartbeatFile(dir);
  if (!existsSync(file)) return null;
  // The whole beat is written last and read first, so where the two differ the dated one is the newer: a `wait` of
  // older code beat since, which writes no other, or this beat is between its two writes. Its date then says its age.
  const wholeFile = wholeBeatFile(dir);
  const whole = existsSync(wholeFile) ? readJson(wholeFile, beatSchema) : null;
  const dated = readJson(file, datedBeatSchema);
  const last: Beat = whole !== null && whole.pid === dated.pid && whole.at === dated.at ? whole : dated;
  return beatAge(wholeFile, last, now, () => now - Date.parse(last.at), machine);
}

/**
 * Why no driver session is there to take a request in `dir` at `now`: none has ever beaten here, its heartbeat is
 * older than `staleMs`, or the machine has restarted since it; null while one is there. The runner checks it at its
 * start and before each phase, and `requestLaunch` before it writes a request and while one is claimed.
 */
export function driverQuiet(dir: string, now: number, staleMs = HEARTBEAT_STALE_MS, machine: Machine = realMachine): string | null {
  const age = heartbeatAge(dir, now, machine);
  if (age === null) return "no driver session has run `npm run launch-driver -- wait` here";
  if (age === "restarted") return "the machine has restarted since the driver session's last heartbeat";
  return age > staleMs ? `the driver session's heartbeat is ${minutes(age)} old` : null;
}

/** The requests in `dir` that no driver has claimed and that have no response, oldest first. */
export function openRequests(dir: string): StoredRequest[] {
  if (!existsSync(dir)) return [];
  return readdirSync(dir)
    .filter((name) => name.endsWith(".request.json"))
    .map((name) => name.slice(0, -".request.json".length))
    .filter((id) => !existsSync(claimFile(dir, id)) && !existsSync(responseFile(dir, id)))
    .map((id) => readJson(requestFile(dir, id), storedRequestSchema))
    .sort((a, b) => a.start.localeCompare(b.start));
}

/** Creates `file` with a stamp of `pid` at `now`, only when it is not there yet: true when this call made it. */
function stampOnce(file: string, now: Date, pid: number): boolean {
  let fd: number;
  try {
    fd = openSync(file, "wx");
  } catch (e) {
    // Two processes may race for one file: the one whose create fails has lost it.
    if ((e as NodeJS.ErrnoException).code === "EEXIST") return false;
    throw e;
  }
  writeFileSync(fd, `${JSON.stringify({ pid, at: now.toISOString() })}\n`);
  closeSync(fd);
  return true;
}

/**
 * Claims request `id` for this driver process: true when this call took it, false when another already had. The runner
 * claims one too, when it cancels a request no driver has taken (`cancelStoryLaunches`).
 */
export function claim(dir: string, id: string, now: Date, pid = process.pid): boolean {
  return stampOnce(claimFile(dir, id), now, pid);
}

/**
 * The cancels in `dir` no wait has printed yet, oldest first: claimed requests with no response that the runner has
 * cancelled (`cancelStoryLaunches`), whose agents the driver is to stop.
 */
export function pendingCancels(dir: string): StoredRequest[] {
  if (!existsSync(dir)) return [];
  return readdirSync(dir)
    .filter((name) => name.endsWith(".cancel.json"))
    .map((name) => name.slice(0, -".cancel.json".length))
    .filter((id) => existsSync(requestFile(dir, id)) && !existsSync(toldFile(dir, id)) && !existsSync(responseFile(dir, id)))
    .map((id) => readJson(requestFile(dir, id), storedRequestSchema))
    .sort((a, b) => a.start.localeCompare(b.start));
}

/** Takes the cancel of request `id` for this driver process, as `claim` takes a request: true when this call took it, so one wait prints it. */
export function takeCancel(dir: string, id: string, now: Date, pid = process.pid): boolean {
  return stampOnce(toldFile(dir, id), now, pid);
}

/** Why the driver may not answer a request: the driver's mistake to name, not a bug. */
export class LaunchRefusal extends Error {}

/**
 * Request `id` as its file holds it, when the driver may answer it; throws a `LaunchRefusal` when there is no such
 * request (the runner took it back, or it never was), when it has a response already, or when it was never claimed.
 */
export function answerableRequest(dir: string, id: string): StoredRequest {
  const file = requestFile(dir, id);
  if (!existsSync(file)) throw new LaunchRefusal(`no launch request ${id} in ${dir}: the runner took it back or it never was`);
  if (existsSync(responseFile(dir, id))) throw new LaunchRefusal(`launch request ${id} has a response already`);
  if (!existsSync(claimFile(dir, id))) throw new LaunchRefusal(`launch request ${id} was never claimed: run \`wait\` to take it`);
  return readJson(file, storedRequestSchema);
}

/** Writes the response of a request the driver may answer (`answerableRequest`, whose refusals it throws). */
export function writeResponse(dir: string, response: LaunchResponse): void {
  answerableRequest(dir, response.id);
  writeAtomic(responseFile(dir, response.id), launchResponseSchema.parse(response));
}

/**
 * A claimed request with its prompt in its file: one that holds `prompt` itself (a runner from before prompt files)
 * gets it written to `promptPath`, which `finishLaunch` removes; the request file is left as it is.
 */
export function withPromptFile(dir: string, request: StoredRequest): StoredRequest & { promptFile: string } {
  if (request.promptFile !== undefined) return { ...request, promptFile: request.promptFile };
  const { prompt, ...rest } = request;
  invariant(prompt !== undefined, `launch request ${request.id} holds neither \`promptFile\` nor \`prompt\``);
  const promptFile = promptPath(dir, request.id);
  writeTextAtomic(promptFile, prompt);
  return { ...rest, promptFile };
}

/**
 * What `wait` prints for a claimed request: the lines the driver session starts its agent from, the prompt a one-line
 * pointer to its file (`driverPrompt`), so the whole prompt never passes through the driver's context.
 */
export function requestText(request: StoredRequest & { promptFile: string }): string {
  return [
    `launch-driver: request ${request.id}`,
    `  agent: ${request.agent}`,
    `  model: ${request.model}`,
    `  effort: ${request.effort}`,
    `  description: ${request.description}`,
    `  resume: ${request.resume ?? "none"}`,
    `  prompt: ${driverPrompt(request.id, request.promptFile)}`,
  ].join("\n");
}

/**
 * What `wait` prints for a cancel it took (`takeCancel`): the request, the description the driver gave its agent, and
 * what the driver does: stop that agent with the TaskStop tool, then answer the request with `done --error cancelled`.
 */
export function cancelText(request: StoredRequest): string {
  return [
    `launch-driver: cancel ${request.id}`,
    `  description: ${request.description}`,
    `  stop: the agent this session started for ${request.id}, with TaskStop`,
    `  then: npm run -s launch-driver -- done ${request.id} --agent <its agent id> --error ${CANCEL_ERROR}`,
  ].join("\n");
}

// ── The runner's side ──

/** What a wait reaches outside: the date, for what it writes, a pause, and the machine, whose steady clock its lengths of time are read from. */
export type LaunchClock = { now: () => number; sleep: (ms: number) => Promise<void>; machine: Machine };

/** The real clock, pause and machine. */
export const realClock: LaunchClock = { now: () => Date.now(), machine: realMachine, sleep: (ms) => new Promise<void>((resolve) => setTimeout(resolve, ms)) };

/**
 * How a launch request ended: its response, or why the runner gave it up. Every way to give one up is the driver
 * session's (none there, a request it never took, a heartbeat gone quiet), never the story's: the runner records no
 * stop on one, and the story waits in its slot for a driver, then runs the step again (driver-session.md#the-driver-session).
 */
export type LaunchOutcome = { ok: true; response: LaunchResponse } | { ok: false; reason: string };

/** Takes request `id` back: its request, prompt, claim and cancel files go, so no driver starts it later. */
function withdraw(dir: string, id: string): void {
  for (const file of requestFiles(dir, id)) rmSync(file, { force: true });
}

/**
 * Writes `request` into `dir`, its prompt to its own file (`promptPath`) and the request file naming it, and waits
 * for its response. Refuses at once, writing nothing, when no driver's
 * heartbeat is younger than `staleMs`. Takes the request back and fails when no driver claims it within `takeMs` of
 * its writing, or when, claimed, the driver's heartbeat goes older than `staleMs`: the agent is taken to have died with
 * its session. On a response, removes the request's files and returns it.
 */
export async function requestLaunch(
  dir: string,
  request: LaunchRequest,
  o: { clock?: LaunchClock; takeMs?: number; staleMs?: number; pollMs?: number } = {},
): Promise<LaunchOutcome> {
  const clock = o.clock ?? realClock;
  const takeMs = o.takeMs ?? TAKE_LIMIT_MS;
  const staleMs = o.staleMs ?? HEARTBEAT_STALE_MS;
  const quiet = (): string | null => driverQuiet(dir, clock.now(), staleMs, clock.machine);
  const gone = quiet();
  if (gone !== null) return { ok: false, reason: `launch ${request.id} not written: ${gone} (driver-session.md#the-driver-session)` };
  mkdirSync(dir, { recursive: true });
  const { prompt, ...fields } = launchRequestSchema.parse(request);
  const promptFile = promptPath(dir, request.id);
  // The prompt first: a driver that sees the request file can read its prompt.
  writeTextAtomic(promptFile, prompt);
  writeAtomic(requestFile(dir, request.id), { ...fields, promptFile } satisfies StoredRequest);
  const written = clock.machine.steady();
  for (;;) {
    const response = responseFile(dir, request.id);
    if (existsSync(response)) {
      const read = readJson(response, launchResponseSchema);
      for (const file of [...requestFiles(dir, request.id), response]) rmSync(file, { force: true });
      return { ok: true, response: read };
    }
    if (!existsSync(claimFile(dir, request.id))) {
      if (clock.machine.steady() - written > takeMs) {
        withdraw(dir, request.id);
        return { ok: false, reason: `launch ${request.id} was not taken within ${minutes(takeMs)}: no driver session claimed it` };
      }
    } else {
      const lost = quiet();
      if (lost !== null) {
        withdraw(dir, request.id);
        return { ok: false, reason: `launch ${request.id} was claimed, but ${lost}: its agent is taken to have ended with it` };
      }
    }
    await clock.sleep(o.pollMs ?? POLL_MS);
  }
}

/**
 * The requests of story `story` in `dir` that have no response, oldest first. One whose files go between the listing
 * and the read (its response read meanwhile) is left out.
 */
function storyRequests(dir: string, story: string): StoredRequest[] {
  if (!existsSync(dir)) return [];
  const requests: StoredRequest[] = [];
  for (const name of readdirSync(dir).filter((n) => n.endsWith(".request.json"))) {
    const id = name.slice(0, -".request.json".length);
    if (existsSync(responseFile(dir, id))) continue;
    try {
      const request = readJson(requestFile(dir, id), storedRequestSchema);
      if (request.story === story) requests.push(request);
    } catch (e) {
      // fallback: a request whose waiter read its response and removed its files meanwhile is no longer under way
      if ((e as NodeJS.ErrnoException).code !== "ENOENT") throw e;
    }
  }
  return requests.sort((a, b) => a.start.localeCompare(b.start));
}

/**
 * How the cancels of a story's launches ended (`cancelStoryLaunches`): `ended` once none is under way, `answered` the
 * requests no driver had claimed, which the runner answered itself, and `line` what happened, for the runner's log.
 */
export type CancelOutcome = { ended: boolean; answered: StoredRequest[]; line: string };

/**
 * Cancels every launch request of story `story` in `dir` still under way (any role: phase owner, fix, run merger) and
 * waits until each has ended; a request with a response is left alone. One no driver has claimed the runner claims
 * itself and answers at once, its response's error `CANCEL_ERROR` and its agent the request's `line`, so its waiter's
 * line keeps its key; the caller ends that line (`answered`). One a driver has claimed gets a cancel file, which the
 * driver's `wait` prints (`pendingCancels`, `cancelText`) and the driver answers with `done --error cancelled` once it
 * has stopped the agent. The wait ends when each such request has a response or is gone, or, after `waitMs`, with
 * `ended` false and the requests no driver answered in its line.
 */
export async function cancelStoryLaunches(
  dir: string,
  story: string,
  o: { clock?: LaunchClock; waitMs?: number; pollMs?: number; pid?: number } = {},
): Promise<CancelOutcome> {
  const clock = o.clock ?? realClock;
  const waitMs = o.waitMs ?? CANCEL_WAIT_MS;
  const open = storyRequests(dir, story);
  if (open.length === 0) return { ended: true, answered: [], line: `no launch of story ${story} was under way` };
  const answered: StoredRequest[] = [];
  const cancelled: string[] = [];
  for (const request of open) {
    const now = new Date(clock.now());
    if (claim(dir, request.id, now, o.pid)) {
      try {
        writeResponse(dir, { schema: LAUNCH_SCHEMA, id: request.id, agent: request.line, driverSession: null, end: now.toISOString(), error: CANCEL_ERROR });
        answered.push(request);
      } catch (e) {
        // fallback: a request its waiter took back meanwhile (its take limit passed) is no longer under way
        if (!(e instanceof LaunchRefusal)) throw e;
      }
    } else {
      stampOnce(cancelFile(dir, request.id), now, o.pid ?? process.pid);
      cancelled.push(request.id);
    }
  }
  const until = clock.machine.steady() + waitMs;
  let left = cancelled;
  for (;;) {
    left = left.filter((id) => existsSync(requestFile(dir, id)) && !existsSync(responseFile(dir, id)));
    if (left.length === 0 || clock.machine.steady() >= until) break;
    await clock.sleep(o.pollMs ?? POLL_MS);
  }
  // A cancel file written after its request's waiter had read the response and removed its files.
  for (const id of cancelled) if (!existsSync(requestFile(dir, id))) for (const file of [cancelFile(dir, id), toldFile(dir, id)]) rmSync(file, { force: true });
  if (left.length > 0) return { ended: false, answered, line: `story ${story}'s launches did not end: the driver session answered no cancel of ${left.join(", ")} within ${minutes(waitMs)}` };
  const parts = [...(cancelled.length ? [`cancelled ${cancelled.join(", ")}`] : []), ...(answered.length ? [`answered ${answered.map((r) => r.id).join(", ")}, which no driver had taken`] : [])];
  return { ended: true, answered, line: `story ${story}'s launches ended: ${parts.join("; ") || "none was left under way"}` };
}
