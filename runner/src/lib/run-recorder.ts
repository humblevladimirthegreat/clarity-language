/**
 * Records a scene of the test world (`run-queue-world.ts`) as a recorded run (runner/docs/run-recordings.md). `record`
 * puts itself between the runner and the world: each thing the runner does is an act, and each answer the world gives,
 * each command another writer sends the store and each file the scene writes is an event. What the world answers
 * without being asked to by a hook goes unwritten, since a replay's world answers the same.
 */
import { mock } from "node:test";
import { isDeepStrictEqual } from "node:util";

import { QueueRun, type Deps } from "../run-queue.ts";
import type { Command } from "./backlog-commands.ts";
import type { Who } from "./backlog-record.ts";
import { type GitResult, type GitRun } from "./git-run.ts";
import { seedDump } from "./backlog-store-seed.ts";
import type { World } from "./run-queue-world.ts";
import { type Act, type Event, type RunRecording, type Step } from "./run-recording-schema.ts";
import { checkAct, checkoutName, Died, filesSince, filesUnder, isGitWrite, launchFields, marked, orphanLocks, recordAct } from "./run-recording-world.ts";
import { sendCommand } from "./run-queue-store.ts";

export type Recorder = {
  w: World;
  /** The lines so far. */
  lines: Step[];
  /** Starts the runner, as a fresh process; its exit code once it ends, or `died` when `dieAt` ended it. */
  launch(opts?: { resume?: boolean; ceiling?: number }): Promise<number | "died">;
  /** Sends the store a command as `by`, the user unless given. */
  command(command: Command, by?: Who): void;
  /** The world's own calls behind the runner's: one replaced here answers in its place. */
  stands: Deps;
  /** Runs `write`, the user's own writing of files, and records what it wrote. */
  files(write: () => void): void;
  /** Asks the runner to stop, as a signal does. */
  signal(): void;
  /** The clock reads `at` from here on. */
  time(at: string): void;
  /** Kills the runner's process at the next act `at` picks, once it is done, or begun when it takes time. */
  dieAt(at: (act: Act) => boolean): void;
  /** Settles once an act `at` picks has been taken since the call. */
  reached(at: (act: Act) => boolean): Promise<void>;
  /** The waits begun so far are over (`tickNow`, `pollNow`). */
  poll(of: "slots" | "marks"): Promise<void>;
};

/** Yields until every task the runner queued has had its turn. */
export async function settled(): Promise<void> {
  for (let i = 0; i < 5; i++) await new Promise((resolve) => setImmediate(resolve));
}

/** A promise that never settles: what a dead process's call comes to. */
const never = <T>(): Promise<T> => new Promise<T>(() => {});

/** Records the scene `play` acts out on world `w`, as recording `name`, which shows `shows`. */
export async function record(w: World, name: string, shows: string, play: (r: Recorder) => Promise<void>, from: Pick<RunRecording["header"], "from" | "left_out"> = { from: "scene" }): Promise<RunRecording> {
  const { root } = w;
  const base = { ...w.deps };
  const lines: Step[] = [];
  const watchers: { at: (act: Act) => boolean; found: () => void }[] = [];
  let calls = 0;
  let turn = Promise.resolve();
  let generation = 0;
  let asked = false;
  let clock = base.now();
  let death: ((act: Act) => boolean) | null = null;
  let dying = false;
  let dead: () => void = () => {};
  w.endIdle = false;

  // The world's store runs on its own clock, so its records are seeded again on the recording's.
  const { stories, epics, settings, events } = w.store.dump();
  w.store = seedDump(root, { stories, epics, ...(settings ? { settings } : {}), events }, { now: () => clock });
  const start = { time: clock.toISOString(), settings: marked(root, settings ?? {}), project: w.project, stories: marked(root, stories), epics: marked(root, epics), files: filesSince(root, new Map()).map(({ path, text }) => ({ path, text: text! })) };

  const event = (line: Event): void => void lines.push(marked(root, line));
  /**
   * Whether someone else is writing to the store: the user, or a stand-in before it first waits (an auditor, a cloud
   * launch). Any other write is the runner's, whatever name it goes under: it carries an abort out as its author.
   */
  let others = false;
  const byOthers = <T>(write: () => T): T => {
    others = true;
    try {
      return write();
    } finally {
      others = false;
    }
  };
  const apply = w.store.apply.bind(w.store);
  w.store.apply = (command, by) => {
    if (dying) throw new Died();
    const result = apply(command, by);
    // A `moved` is no act of its own: the place follows from the acts around it, by the table (`story-states.json`).
    if (!result.ok || command.kind === "moved") return result;
    if (!others) now(recordAct(command, by));
    else event({ event: "command", by, command });
    return result;
  };

  /** Writes `line`, and says whether the runner's process ends at it. */
  const act = (line: Act): boolean => {
    const taken = marked(root, line);
    lines.push(taken);
    for (const watcher of watchers.splice(0)) (watcher.at(taken) ? watcher.found() : watchers.push(watcher));
    if (!death?.(taken)) return false;
    death = null;
    dying = true;
    return true;
  };
  const died = (): void => {
    event({ event: "died" });
    generation++;
    dead();
  };
  /** An act that ends at once: a runner that dies at it is thrown out of its call. */
  const now = (line: Act): void => {
    if (dying) throw new Died();
    if (!act(line)) return;
    died();
    throw new Died();
  };
  /** An act that takes time: `run` does it, and its result, by `kept`, is the event that ends it. */
  const timed = async <T>(line: (call: number) => Act, run: () => Promise<T>, kept: (result: T) => Record<string, unknown>): Promise<T> => {
    if (dying) throw new Died();
    const own = generation;
    const call = ++calls;
    const before = filesUnder(root);
    if (act(line(call))) {
      died();
      return never<T>();
    }
    const result = await byOthers(run);
    // One answer at a time, each once the runner has nothing left to do but wait, as a replay gives them.
    await (turn = turn.then(settled));
    if (own !== generation) return never<T>();
    const files = filesSince(root, before);
    event({ event: "answered", call, result: kept(result), ...(files.length ? { files } : {}) });
    return result;
  };
  /** A reading the runner takes: an event when it differs from the last. */
  const seen = new Map<string, unknown>();
  const reading = <T>(key: string, value: T, quiet: T, line: (value: T) => Event): T => {
    if (dying) throw new Died();
    if (!isDeepStrictEqual(seen.has(key) ? seen.get(key) : quiet, value)) event(line(value));
    seen.set(key, value);
    return value;
  };

  /** Whether a hook of the scene, not the world, gave the last git answer. */
  let hooked = false;
  const git = (run: GitRun): GitRun => (cwd, ...args) => {
    if (dying) throw new Died();
    const hook = w.gitHook;
    hooked = false;
    w.gitHook = (at, words) => {
      const answer = hook?.(at, words) ?? null;
      hooked = answer !== null;
      return answer;
    };
    const where = checkoutName(root, cwd);
    const said = (r: GitResult) => ({ ok: r.ok, out: r.out, ...(r.ok ? {} : { reason: r.reason }) });
    try {
      if (isGitWrite(args)) {
        const dies = act({ act: "git", in: where, args });
        const result = run(cwd, ...args);
        if (hooked) event({ event: "git-answered", ...said(result) });
        if (dies) {
          died();
          throw new Died();
        }
        return result;
      }
      const result = run(cwd, ...args);
      return reading<GitResult | null>(`git ${where} ${JSON.stringify(args)}`, hooked ? result : null, null, (r) => ({ event: "git-says", in: where, asked: args, ...(r ? said(r) : {}) })) ?? result;
    } finally {
      w.gitHook = hook;
    }
  };

  const depsOf = (own: number): Deps => {
    const wait = (of: "tick" | "stopPoll", ms: number): Promise<void> => (own === generation ? (of === "tick" ? base.tick(ms) : base.stopPoll()).then(() => (own === generation ? undefined : never<void>())) : never<void>());
    return {
      ...base,
      now: () => clock,
      usage: (cwd, label) => reading("usage", base.usage(cwd, label), { used: 0, resetsAt: 1 }, (r) => ({ event: "usage", used: r?.used ?? null, ...(r ? { resets: r.resetsAt } : {}) })),
      costs: (cwd, id) => {
        const costs = base.costs(cwd, id);
        reading(`costs ${id}`, Object.fromEntries([...costs].map(([session, cost]) => [session, cost.usd])), {}, (usd) => ({ event: "costs", story: id, usd }));
        return costs;
      },
      makeWorktree: (id) => {
        now({ act: "worktree", story: id });
        return base.makeWorktree(id);
      },
      agent: (launch) => timed((call) => ({ act: "agent", call, story: launch.id, role: launch.role, in: checkoutName(root, launch.cwd), launch: launchFields(launch) }), () => base.agent(launch), ({ log: _log, ...run }) => run),
      phase: (cwd, id, phase, launch) =>
        timed((call) => ({ act: "phase", call, story: id, phase, launch: launchFields(launch) }), () => base.phase(cwd, id, phase, launch), ({ report, line: _line, ...run }) => ({ ...run, report: report !== null })),
      git: mock.fn(git(base.git)),
      gitRaw: mock.fn(git(base.gitRaw)),
      check: (command, spec, run) => timed((call) => checkAct(root, command, run, call), () => base.check(command, spec, run), (exit) => ({ exit })),
      failures: async (command, spec, run) => {
        const listed = await base.failures(command, spec, run);
        if (listed) throw new Error("a recording holds no answer of `checks.failures`: give the format an event for it first");
        return listed;
      },
      setup: (setup, checkout, log) => timed((call) => ({ act: "install", call, in: checkoutName(root, checkout) }), () => base.setup(setup, checkout, log), (ok) => ({ ok })),
      runLogged: (cwd, log, command, args) => timed((call) => ({ act: "process", call, in: checkoutName(root, cwd), command: [command, ...args] }), () => base.runLogged(cwd, log, command, args), (exit) => ({ exit })),
      capture: (cwd, command, args) => timed((call) => ({ act: "process", call, in: checkoutName(root, cwd), command: [command, ...args] }), () => base.capture(cwd, command, args), (r) => r),
      tick: (ms) => wait("tick", ms),
      stopPoll: () => wait("stopPoll", 0),
      stopRequested: () => asked,
      endPhase: (id, transport) => timed((call) => ({ act: "end-step", call, story: id, transport }), () => base.endPhase(id, transport), ({ ended }) => ({ ended })),
      changedSinceLaunch: () => reading("code", base.changedSinceLaunch?.() ?? [], [], (files) => ({ event: "code-changed", files })),
      driver: () => reading<string | null>("driver", base.driver(), null, (missing) => ({ event: "driver", missing })),
      step: (id, step) => now({ act: "step", story: id, step: step ?? null }),
      hold: (reason) => now({ act: "waiting", for: "hold", on: reason !== null }),
      idle: (reason) => now({ act: "waiting", for: "idle", on: reason !== null }),
      wait: (id, reason) => now({ act: "waiting", for: "slot", story: id, on: reason !== null }),
      ...(base.cloud ? { cloud: { ...base.cloud, launch: (...args: Parameters<typeof base.cloud.launch>) => timed((call) => ({ act: "cloud", call, story: args[0], ceiling: args[1] }), () => base.cloud!.launch(...args), (r) => ({ ...r })) } } : {}),
    };
  };

  const r: Recorder = {
    w,
    lines,
    launch: async ({ resume = false, ceiling } = {}) => {
      dying = false;
      asked = false;
      const own = ++generation;
      event({ event: "launch", resume, ...(ceiling === undefined ? {} : { ceiling }) });
      const ended = new Promise<"died">((resolve) => {
        dead = () => {
          orphanLocks(root);
          resolve("died");
        };
      });
      const run = new QueueRun(depsOf(own), { resume, ...(ceiling === undefined ? {} : { defaultCeiling: ceiling }) }).run();
      // A dead runner's own error is its process's end, which `died` says.
      run.catch(() => {});
      const code = await Promise.race([ended, run]).catch((e: unknown) => {
        if (e instanceof Died || dying) return "died" as const;
        throw e;
      });
      if (code !== "died") act({ act: "exit", code });
      return code;
    },
    command: (command, by = "user") => void byOthers(() => sendCommand(root, command, by)),
    stands: base,
    files: (write) => {
      const before = filesUnder(root);
      write();
      event({ event: "files", files: filesSince(root, before) });
    },
    signal: () => {
      asked = true;
      event({ event: "signal" });
    },
    time: (at) => {
      clock = new Date(at);
      event({ event: "time", at });
    },
    dieAt: (at) => void (death = at),
    reached: (at) => new Promise<void>((found) => watchers.push({ at, found })).then(settled),
    poll: async (of) => {
      event({ event: "poll-due", of });
      if (of === "slots") w.tickNow();
      else w.pollNow();
      await settled();
    },
  };
  await play(r);
  return { header: { recording: 1, name, shows, ...from }, start, lines };
}

/** Starts the runner and has it stop, by a signal, once it idles: how most scenes end. Its exit code. */
export async function runToIdle(r: Recorder, opts: { resume?: boolean; ceiling?: number } = {}): Promise<number | "died"> {
  return await endAtIdle(r, r.launch(opts));
}

/** Has the runner `run` started stop, by a signal, once it next idles, with `then` done meanwhile. Its exit code. */
export async function endAtIdle(r: Recorder, run: Promise<number | "died">, then: () => unknown = () => {}): Promise<number | "died"> {
  let ended = false;
  const end = run.then(() => void (ended = true));
  const idle = r.reached((a) => a.act === "waiting" && a.for === "idle" && a.on);
  await then();
  await Promise.race([end, idle]);
  if (!ended) {
    r.signal();
    await r.poll("slots");
  }
  return await run;
}
