// Launch requests: how the runner, under the run key `transport` `session`, has a driver session start each of its
// agents as a subagent (docs/meta/procedures/queues.md#the-driver-session). The runner's side (`conduct` for a phase
// owner, `runAgent` for the others) writes a request into the main checkout's tmp/state/queues/launches/ and waits for
// its response. The driver command (scripts/launch-driver.ts) claims a request, prints it for the driver session, and
// writes the response once the agent has finished. Each of the driver's waits keeps a heartbeat, so the runner never
// leaves a request for a driver that is gone: it refuses to write one, and fails a launch whose driver goes quiet.
import { closeSync, existsSync, mkdirSync, openSync, readdirSync, readFileSync, renameSync, rmSync, writeFileSync } from "node:fs";
import { join } from "node:path";

import { z } from "zod";

import { tmpRel } from "../../src/tmp-paths.ts";

/** The schema every request and response carries. */
export const LAUNCH_SCHEMA = 1;
/** How long a request may wait unclaimed before the runner takes it back and fails the launch: 10 minutes. */
export const TAKE_LIMIT_MS = 10 * 60_000;
/** A heartbeat older than this is a driver session gone: 10 minutes, well above the gap between two of its waits. */
export const HEARTBEAT_STALE_MS = 10 * 60_000;
/** How often the runner looks for a response, and the driver's wait for a request. */
export const POLL_MS = 2_000;
/**
 * `conduct`'s exit when its launch request was given up on the driver session's side (`LaunchOutcome`): the runner
 * stops itself on it, not the story.
 */
export const DRIVER_EXIT = 3;
/** What a runner stop on a missing driver session asks of the user, before a resume. */
export const DRIVER_FIX = "open the driver session and keep its `npm run launch-driver -- wait` running (queues.md#the-driver-session)";
/** How long a runner's start or resume waits for a driver session's heartbeat before it refuses: 5 minutes. */
export const DRIVER_WAIT_MS = 5 * 60_000;
/** A request id: the story, the role, a phase or tag, and a random part; what file names and prompts carry. */
export const REQUEST_ID = /^[a-z0-9][a-z0-9._-]*$/i;

/** The folder of launch requests, responses, claims and the heartbeat, under the main checkout `mainRoot`. */
export function launchesDir(mainRoot: string): string {
  return join(mainRoot, tmpRel("state", "queues", "launches"));
}

/**
 * A launch request: everything a `claude -p` launch's flags and environment carry. `role` is the runner's step
 * (`phase-owner`, `run-merger`, `retro`, `auditor`, `optimization-applier`) and `agent` the agent file the subagent runs.
 * `prompt` is what the driver passes as the Agent tool's prompt, word for word, and `description` its description.
 * `cwd` is the checkout the agent works in, which its prompt names, and `addDirs` the folders a `-p` launch adds.
 * `contextThreshold` and `fableOverride` stand in for `PHASE_OWNER_CONTEXT` and `FABLE_OVERRIDE`: the hooks read them
 * from this file (null threshold: the role gets no context warning). `result` is the result or report file the runner
 * reads once the agent has finished. `resume` is the agent id of an earlier launch to go on with, by `SendMessage` from
 * the session that started it, else as a fresh agent on `prompt`. `runs` is the launch log and `line` the `session` key
 * its line had at the launch; `headStart` is `cwd`'s HEAD then and `start` the launch's time, which `done` measures from.
 */
export const launchRequestSchema = z.strictObject({
  schema: z.literal(LAUNCH_SCHEMA),
  id: z.string().regex(REQUEST_ID),
  role: z.string().min(1),
  agent: z.string().min(1),
  story: z.string().min(1),
  phase: z.string().nullable(),
  description: z.string().min(1),
  prompt: z.string().min(1),
  cwd: z.string().min(1),
  addDirs: z.array(z.string()),
  model: z.string().min(1),
  effort: z.string().min(1),
  contextThreshold: z.number().int().positive().nullable(),
  fableOverride: z.boolean(),
  result: z.string().min(1),
  resume: z.string().nullable(),
  runs: z.string().min(1),
  line: z.string().min(1),
  headStart: z.string().nullable(),
  start: z.string().min(1),
});
export type LaunchRequest = z.infer<typeof launchRequestSchema>;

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

/** A claim on a request, and the heartbeat: which process of the driver wrote it, and when. */
const stampSchema = z.strictObject({ pid: z.number().int(), at: z.string().min(1) });

const requestFile = (dir: string, id: string) => join(dir, `${id}.request.json`);
const claimFile = (dir: string, id: string) => join(dir, `${id}.claim.json`);
const responseFile = (dir: string, id: string) => join(dir, `${id}.response.json`);
const heartbeatFile = (dir: string) => join(dir, "driver.json");
const minutes = (ms: number): string => `${Math.round(ms / 60_000)} min`;

/** Writes `value` as JSON to `file` whole: a reader never sees half of it. */
function writeAtomic(file: string, value: unknown): void {
  const temp = `${file}.${process.pid}.tmp`;
  writeFileSync(temp, `${JSON.stringify(value, null, 2)}\n`);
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
 * find it by (`scripts/hooks/launch-of.mjs`, which reads only the transcript's head, hence first), and that the agent
 * is a subagent working in checkout `cwd`.
 */
export function launchNote(cwd: string, id: string): string {
  return (
    `Your launch request is \`${id}\`. You run as a subagent of the runner's driver session, not as a \`claude -p\`` +
    ` process: your checkout is \`${cwd}\`, so start every Bash command with \`cd ${cwd} && \`, read every path this prompt` +
    " names under it, and give every Read and Edit a path under it. The end of your turn ends you: wait for what you start" +
    " as your agent file's rule for a subagent says, or, with none, in the foreground.\n\n"
  );
}

/** A request id for story `story`'s `role`, with its phase or tag: readable in a prompt, unique by its random part. */
export function requestId(story: string, role: string, part: string | null, random: string): string {
  return [story, role, part, random].filter((p): p is string => !!p).join("-").replace(/[^a-z0-9._-]/gi, "-");
}

// ── The driver's side ──

/** Records that the driver is alive now: `wait` calls it at each poll. */
export function beat(dir: string, now: Date, pid = process.pid): void {
  mkdirSync(dir, { recursive: true });
  writeAtomic(heartbeatFile(dir), { pid, at: now.toISOString() });
}

/** How old the driver's heartbeat is at `now`, in ms; null when no driver has ever beaten in `dir`. */
export function heartbeatAge(dir: string, now: number): number | null {
  const file = heartbeatFile(dir);
  if (!existsSync(file)) return null;
  return now - Date.parse(readJson(file, stampSchema).at);
}

/**
 * Why no driver session is there to take a request in `dir` at `now`: none has ever beaten here, or its heartbeat is
 * older than `staleMs`; null while one is there. The runner checks it at its start and before each phase, and
 * `requestLaunch` before it writes a request and while one is claimed.
 */
export function driverQuiet(dir: string, now: number, staleMs = HEARTBEAT_STALE_MS): string | null {
  const age = heartbeatAge(dir, now);
  if (age === null) return "no driver session has run `npm run launch-driver -- wait` here";
  return age > staleMs ? `the driver session's heartbeat is ${minutes(age)} old` : null;
}

/** The requests in `dir` that no driver has claimed and that have no response, oldest first. */
export function openRequests(dir: string): LaunchRequest[] {
  if (!existsSync(dir)) return [];
  return readdirSync(dir)
    .filter((name) => name.endsWith(".request.json"))
    .map((name) => name.slice(0, -".request.json".length))
    .filter((id) => !existsSync(claimFile(dir, id)) && !existsSync(responseFile(dir, id)))
    .map((id) => readJson(requestFile(dir, id), launchRequestSchema))
    .sort((a, b) => a.start.localeCompare(b.start));
}

/** Claims request `id` for this driver process: true when this call took it, false when another already had. */
export function claim(dir: string, id: string, now: Date, pid = process.pid): boolean {
  let fd: number;
  try {
    fd = openSync(claimFile(dir, id), "wx");
  } catch (e) {
    // Two waits may race for one request: the one whose create fails has lost it.
    if ((e as NodeJS.ErrnoException).code === "EEXIST") return false;
    throw e;
  }
  writeFileSync(fd, `${JSON.stringify({ pid, at: now.toISOString() })}\n`);
  closeSync(fd);
  return true;
}

/** Why the driver may not answer a request: the driver's mistake to name, not a bug. */
export class LaunchRefusal extends Error {}

/**
 * Request `id` as its file holds it, when the driver may answer it; throws a `LaunchRefusal` when there is no such
 * request (the runner took it back, or it never was), when it has a response already, or when it was never claimed.
 */
export function answerableRequest(dir: string, id: string): LaunchRequest {
  const file = requestFile(dir, id);
  if (!existsSync(file)) throw new LaunchRefusal(`no launch request ${id} in ${dir}: the runner took it back or it never was`);
  if (existsSync(responseFile(dir, id))) throw new LaunchRefusal(`launch request ${id} has a response already`);
  if (!existsSync(claimFile(dir, id))) throw new LaunchRefusal(`launch request ${id} was never claimed: run \`wait\` to take it`);
  return readJson(file, launchRequestSchema);
}

/** Writes the response of a request the driver may answer (`answerableRequest`, whose refusals it throws). */
export function writeResponse(dir: string, response: LaunchResponse): void {
  answerableRequest(dir, response.id);
  writeAtomic(responseFile(dir, response.id), launchResponseSchema.parse(response));
}

/** What `wait` prints for a claimed request: the lines the driver session starts its agent from. */
export function requestText(request: LaunchRequest): string {
  return [
    `launch-driver: request ${request.id}`,
    `  agent: ${request.agent}`,
    `  model: ${request.model}`,
    `  effort: ${request.effort}`,
    `  description: ${request.description}`,
    `  resume: ${request.resume ?? "none"}`,
    "  prompt:",
    request.prompt,
  ].join("\n");
}

// ── The runner's side ──

/** What the runner's wait reaches outside: the clock and a pause. */
export type LaunchClock = { now: () => number; sleep: (ms: number) => Promise<void> };

/** The real clock and pause. */
const realClock: LaunchClock = { now: () => Date.now(), sleep: (ms) => new Promise<void>((resolve) => setTimeout(resolve, ms)) };

/**
 * How a launch request ended: its response, or why the runner gave it up. Every way to give one up is the driver
 * session's (none there, a request it never took, a heartbeat gone quiet), never the story's: the runner stops itself
 * on one, not the story (queues.md#stops).
 */
export type LaunchOutcome = { ok: true; response: LaunchResponse } | { ok: false; reason: string };

/** Takes request `id` back: its request and claim files go, so no driver starts it later. */
function withdraw(dir: string, id: string): void {
  for (const file of [requestFile(dir, id), claimFile(dir, id)]) rmSync(file, { force: true });
}

/**
 * Writes `request` into `dir` and waits for its response. Refuses at once, writing nothing, when no driver's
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
  const quiet = (): string | null => driverQuiet(dir, clock.now(), staleMs);
  const gone = quiet();
  if (gone !== null) return { ok: false, reason: `launch ${request.id} not written: ${gone} (queues.md#the-driver-session)` };
  mkdirSync(dir, { recursive: true });
  writeAtomic(requestFile(dir, launchRequestSchema.parse(request).id), request);
  const written = clock.now();
  for (;;) {
    const response = responseFile(dir, request.id);
    if (existsSync(response)) {
      const read = readJson(response, launchResponseSchema);
      for (const file of [requestFile(dir, request.id), claimFile(dir, request.id), response]) rmSync(file, { force: true });
      return { ok: true, response: read };
    }
    if (!existsSync(claimFile(dir, request.id))) {
      if (clock.now() - written > takeMs) {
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
 * Waits for a driver session in `dir`, as a runner's start or resume under the session transport does: null as soon as
 * one is there (`driverQuiet`), else, once `waitMs` has passed with none, why not. `onWait` is told the reason once,
 * when the first look finds none.
 */
export async function awaitDriver(
  dir: string,
  o: { clock?: LaunchClock; waitMs?: number; staleMs?: number; pollMs?: number; onWait?: (reason: string) => void } = {},
): Promise<string | null> {
  const clock = o.clock ?? realClock;
  const until = clock.now() + (o.waitMs ?? DRIVER_WAIT_MS);
  let quiet = driverQuiet(dir, clock.now(), o.staleMs);
  if (quiet === null) return null;
  o.onWait?.(quiet);
  while (clock.now() < until) {
    await clock.sleep(o.pollMs ?? POLL_MS);
    quiet = driverQuiet(dir, clock.now(), o.staleMs);
    if (quiet === null) return null;
  }
  return quiet;
}
