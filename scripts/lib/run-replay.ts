/**
 * Replays a recorded run (docs/meta/run-recordings.md) against this runner: a test world holding the recording's
 * start, whose runner gets each event in turn and whose every act is held to the next one recorded. No process starts.
 */
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { isDeepStrictEqual } from "node:util";

import { assertNever } from "../../src/assert.js";
import { QueueRun, type Deps } from "../run-queue.ts";
import type { Command } from "./backlog-commands.ts";
import { seedDump } from "./backlog-store-seed.ts";
import type { GitResult } from "./git-run.ts";
import { sendCommand } from "./run-queue-store.ts";
import { installPackages, world } from "./run-queue-world.ts";
import type { AgentRun, PhaseRun, Reading } from "./run-queue-procs.ts";
import { settled } from "./run-recorder.ts";
import { type Act, type Event, linesOf, type RunRecording, type Step } from "./run-recording-schema.ts";
import { actKey, checkoutName, Died, isGitWrite, launchFields, marked, orphanLocks, recordAct, unmarked, writeFiles } from "./run-recording-world.ts";

/** Where a replay first differs: the recording's line there (its number in `linesOf`, from 1) and what the runner did; null for nothing. */
export type Difference = { line: number; recorded: Step | null; did: Act | null };

const isAct = (line: Step | undefined): line is Act => line !== undefined && "act" in line;
type EventOf<K extends Event["event"]> = Extract<Event, { event: K }>;

/** The readings a runner takes when it likes: an event that changes one is due as soon as it is asked for. */
const READINGS = new Set<string>(["git-says", "usage", "costs", "driver", "code-changed"]);

/** Replays `recording`: the first difference, or null when the runner took every act recorded, in order, and no other. */
export async function replayRun(recording: RunRecording, opts: { fixed?: boolean } = {}): Promise<Difference | null> {
  const lines = linesOf(recording, opts.fixed);
  const w = world([]);
  const { root } = w;
  const { start } = recording;
  let clock = new Date(start.time);
  writeFiles(root, start.files.map((f) => ({ in: "main", ...f })));
  w.store = seedDump(root, unmarked(root, { stories: start.stories, epics: start.epics, settings: start.settings }), { now: () => clock });
  const base = { ...w.deps };

  let next = 0;
  let generation = 0;
  let dying = false;
  let asked = false;
  let difference: Difference | null = null;
  let differs: () => void = () => {};
  const stopped = new Promise<void>((resolve) => (differs = resolve));
  const pending = new Map<number, (event: EventOf<"answered">) => void>();
  const waits: Record<"slots" | "marks", (() => void)[]> = { slots: [], marks: [] };
  let dead: () => void = () => {};
  let usage: Reading | null = { used: 0, resetsAt: 1 };
  let driver: string | null = null;
  let changed: string[] = [];
  const costs = new Map<string, Record<string, number>>();
  const says = new Map<string, GitResult>();
  const question = (where: string, args: readonly string[]): string => `${where} ${JSON.stringify(args)}`;

  /** Takes in an event that changes only what a later question is answered. */
  const learn = (e: Event): void => {
    switch (e.event) {
      case "git-says":
        if (e.ok === undefined) says.delete(question(e.in, e.asked));
        else says.set(question(e.in, e.asked), result(e.ok, e.out ?? "", e.reason));
        return;
      case "usage":
        usage = e.used === null ? null : { used: e.used, resetsAt: e.resets ?? 1 };
        return;
      case "costs":
        costs.set(e.story, e.usd);
        return;
      case "driver":
        driver = e.missing;
        return;
      case "code-changed":
        changed = unmarked(root, e.files);
        return;
      default:
        throw new Error(`replay: ${e.event} is no reading`);
    }
  };
  const result = (ok: boolean, out: string, reason?: string): GitResult => {
    const text = unmarked(root, out);
    return ok ? { ok, out: text } : { ok, out: text, reason: (reason ?? "other") as Extract<GitResult, { ok: false }>["reason"] };
  };
  /** Takes in the readings that come next, which the runner may ask for from here on. */
  const readings = (): void => {
    for (let line = lines[next]; line !== undefined && !isAct(line) && READINGS.has(line.event); line = lines[next]) {
      next++;
      learn(line);
    }
  };
  const fail = (did: Act | null): never => {
    difference ??= { line: next + 1, recorded: lines[next] ?? null, did };
    dying = true;
    generation++;
    differs();
    throw new Died();
  };
  const die = (): void => {
    dying = true;
    generation++;
    dead();
  };
  /** Holds the runner's act to the recording; gives the recorded act, and whether the process dies at it. */
  const take = (did: Act): { line: Act; dies: boolean } => {
    if (dying) throw new Died();
    readings();
    const taken = marked(root, did);
    const line = lines[next];
    if (!isAct(line) || !isDeepStrictEqual(actKey(line), JSON.parse(JSON.stringify(actKey(taken))))) return fail(taken);
    next++;
    const then = lines[next];
    const dies = then !== undefined && !isAct(then) && then.event === "died";
    if (dies) next++;
    return { line, dies };
  };
  const now = (did: Act): void => {
    if (!take(did).dies) return;
    die();
    throw new Died();
  };
  const timed = async <T>(did: Act, end: (e: EventOf<"answered">) => T): Promise<T> => {
    const { line, dies } = take(did);
    if (dies) die();
    const own = generation;
    if (dies) return new Promise<T>(() => {});
    const answered = await new Promise<EventOf<"answered">>((resolve) => pending.set((line as { call: number }).call, resolve));
    return own === generation ? end(answered) : new Promise<T>(() => {});
  };
  const asking = <T>(value: () => T): T => {
    if (dying) throw new Died();
    readings();
    return value();
  };

  /** Whether a recorded change to the store is being given; any other is the runner's act, whatever name it goes under. */
  let given = false;
  const apply = w.store.apply.bind(w.store);
  w.store.apply = (command, by) => {
    if (dying) throw new Died();
    const applied = apply(command, by);
    if (applied.ok && !given && command.kind !== "moved") now(recordAct(command, by));
    return applied;
  };
  w.gitHook = (cwd, args) => {
    const where = checkoutName(root, cwd);
    if (!isGitWrite(args)) return asking(() => says.get(question(where, marked(root, args))) ?? null);
    const { dies } = take({ act: "git", in: where, args });
    const then = lines[next];
    const answer = then !== undefined && !isAct(then) && then.event === "git-answered" ? result(then.ok, then.out, then.reason) : null;
    if (answer) next++;
    const after = lines[next];
    if (!dies && !(after !== undefined && !isAct(after) && after.event === "died")) return answer;
    // The command is done before the process dies: the world makes its writes with the hook out of the way.
    if (!dies) next++;
    const hook = w.gitHook;
    w.gitHook = null;
    if (!answer) {
      // The process dies at this command, so nobody is left to read how it went.
      void base.git(cwd, ...args);
    }
    w.gitHook = hook;
    die();
    throw new Died();
  };

  const wait = (of: "slots" | "marks"): Promise<void> => new Promise((resolve) => waits[of].push(resolve));
  const report = (cwd: string, id: string, phase: string): string => readFileSync(join(cwd, "tmp", "state", "full-runs", `${id}-phase-${phase}.md`), "utf8");
  const deps: Deps = {
    ...base,
    now: () => clock,
    usage: () => asking(() => usage),
    costs: (_cwd, id) => asking(() => new Map(Object.entries(costs.get(id) ?? {}).map(([session, usd]) => [session, { usd, cells: {} }]))),
    makeWorktree: (id) => {
      now({ act: "worktree", story: id });
      return base.makeWorktree(id);
    },
    agent: (launch) => timed({ act: "agent", call: 1, story: launch.id, role: launch.role, in: checkoutName(root, launch.cwd), launch: launchFields(launch) }, (e) => ({ ...(e.result as Omit<AgentRun, "log">), log: "log" })),
    phase: (cwd, id, phase, launch) =>
      timed({ act: "phase", call: 1, story: id, phase, launch: launchFields(launch) }, (e) => ({ ...(e.result as Omit<PhaseRun, "report" | "line">), report: e.result["report"] === true ? report(cwd, id, phase) : null, line: `conduct: ${e.result["ok"] === true ? "ok" : "FAIL"}` })),
    npmExit: (cwd, script, ...args) => timed({ act: "check", call: 1, in: checkoutName(root, cwd), script, args }, (e) => e.result["exit"] as number),
    npm: async (cwd, script, ...args) => (await deps.npmExit(cwd, script, ...args)) === 0,
    npmCi: (checkout) =>
      timed({ act: "install", call: 1, in: checkoutName(root, checkout) }, (e) => {
        if (e.result["ok"] === true) installPackages(checkout);
        return e.result["ok"] === true;
      }),
    runLogged: (cwd, _log, command, args) => timed({ act: "process", call: 1, in: checkoutName(root, cwd), command: [command, ...args] }, (e) => e.result["exit"] as number | null),
    capture: (cwd, command, args) => timed({ act: "process", call: 1, in: checkoutName(root, cwd), command: [command, ...args] }, (e) => unmarked(root, e.result) as { code: number | null; stdout: string; stderr: string }),
    tick: () => wait("slots"),
    stopPoll: () => wait("marks"),
    stopRequested: () => asked,
    endPhase: (id, transport) => timed({ act: "end-step", call: 1, story: id, transport }, (e) => ({ ended: e.result["ended"] === true, line: `story ${id}'s step ended` })),
    changedSinceLaunch: () => asking(() => changed),
    driver: () => asking(() => driver),
    step: (id, step) => now({ act: "step", story: id, step: step ?? null }),
    hold: (reason) => now({ act: "waiting", for: "hold", on: reason !== null }),
    idle: (reason) => now({ act: "waiting", for: "idle", on: reason !== null }),
    wait: (id, reason) => now({ act: "waiting", for: "slot", story: id, on: reason !== null }),
    cloud: { ...base.cloud!, launch: (id, ceiling) => timed({ act: "cloud", call: 1, story: id, ceiling }, (e) => unmarked(root, e.result) as Awaited<ReturnType<NonNullable<Deps["cloud"]>["launch"]>>) },
  };

  const launch = (e: EventOf<"launch">): void => {
    dying = false;
    asked = false;
    generation++;
    pending.clear();
    waits.slots = [];
    waits.marks = [];
    dead = () => orphanLocks(root);
    const own = generation;
    const run = new QueueRun(deps, { resume: e.resume, ...(e.ceiling === undefined ? {} : { defaultCeiling: e.ceiling }) }).run();
    run.then(
      (code) => {
        if (own === generation) take({ act: "exit", code });
      },
      (error: unknown) => {
        if (error instanceof Died || own !== generation) return;
        failure = error;
        differs();
      },
    ).catch(() => {}); // fallback: `take` has kept the difference, and `stopped` has ended the replay
  };
  /** An error the runner itself ended with. */
  let failure: unknown = null;
  /** Gives the runner an event it did not ask for. */
  const deliver = (e: Event): void => {
    switch (e.event) {
      case "launch":
        return launch(e);
      case "answered": {
        writeFiles(root, e.files ?? []);
        const end = pending.get(e.call);
        if (!end) return void fail(null);
        pending.delete(e.call);
        return end(e);
      }
      case "poll-due":
        return waits[e.of].splice(0).forEach((end) => end());
      case "signal":
        asked = true;
        return;
      case "time":
        clock = new Date(e.at);
        return;
      case "command":
        given = true;
        sendCommand(root, unmarked(root, e.command) as Command, e.by as Parameters<typeof sendCommand>[2]);
        given = false;
        return;
      case "files":
        return writeFiles(root, e.files);
      case "died":
      case "git-answered":
        return void fail(null);
      case "git-says":
      case "usage":
      case "costs":
      case "driver":
      case "code-changed":
        return learn(e);
      default:
        return assertNever(e);
    }
  };

  const play = async (): Promise<void> => {
    while (next < lines.length && !difference && !failure) {
      const line = lines[next]!;
      if (isAct(line)) fail(null);
      next++;
      deliver(line as Event);
      // Only what lets the runner go on needs its turn before the next event.
      if (["launch", "answered", "poll-due"].includes((line as Event).event)) await settled();
    }
  };
  await Promise.race([play().catch((e: unknown) => { if (!(e instanceof Died)) throw e; }), stopped]);
  if (failure) throw failure;
  return difference;
}

/** A difference in words: the line, what the recording has there and what the runner did. */
export function differenceLine(name: string, { line, recorded, did }: Difference): string {
  const words = (step: Step | null): string => (step === null ? "nothing" : JSON.stringify(step).slice(0, 600));
  return `${name}, step ${line}: the recording has ${words(recorded)}, and the runner did ${words(did)}`;
}
