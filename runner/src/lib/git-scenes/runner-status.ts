/**
 * The git scenes of the runner's status (`runnerStatus`, `runner-status.ts`; `runner-status.test.ts`)
 * (`git-scene.ts`): a checkout's backlog, store, runner lock and logs, written in the run. Outside a repo, git finds no
 * main checkout, so the checkout is its own: each status case is built there in turn. In a new repo, a claimed story's
 * view asks for its run branch and the backup refs; in a repo whose store snapshots run ahead of origin's, the
 * backup count.
 */
import { mkdirSync, readdirSync, rmSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";

import { loadBacklog, STORY_STATUSES, type Story, type StoryState } from "../backlog.ts";
import { storyFileText, type StoryFile } from "../backlog-files.ts";
import { phaseStep, type Park } from "../backlog-schemas.ts";
import { forgetStore, storeFor } from "../backlog-store-for.ts";
import { seedCloud, seedDump, seedRoot, seedSessionBuild, seedSettings, seedState } from "../backlog-store-seed.ts";
import { mainCheckout, type MainCheckout } from "../checkouts.ts";
import { defineScenes, type Ignore } from "../git-scene.ts";
import type { GitRun } from "../git-run.ts";
import { machineLoadLog, type LoadSample } from "../machine-load.ts";
import { DONE_STORIES_DIR, STORIES_DIR, phaseName, storyId } from "../plan-paths.ts";
import { worktreePath } from "../run-queue-procs.ts";
import { NO_RUN_KEYS, NO_STANDING, type RunnerSettings } from "../run-queue-settings.ts";
import { holderOf } from "../live-process.mjs";
import { DRIVER_WAIT, lockPath, optimizeLogPath, runnerLogPath, writeLock } from "../runner-lock.ts";
import { announceRunner } from "../machine-runners.ts";
import { runnerFacts, runnerStatus, type RunnerStatus } from "../runner-status.ts";
import { writeWatcherPid } from "../run-story-record.ts";

/** A plan of one phase with that phase to run, which a `planned` or `running` story's state must hold. */
export const PLAN = { phases: ["1"], phase: "1" };

export const SETTINGS: RunnerSettings = { ...NO_STANDING, ...NO_RUN_KEYS, ceiling: 40, stories: 2 };

/** The state `s-run` is put with: the second of three phases, started before. */
const RUN = { phases: ["1", "2", "3"], phase: "2", rest: true };

/**
 * The environment of a status of the checkout at `root`: a machine's folder of its own in there, and the unit cap, so the
 * workers line does not ask git, in this process's own checkout, for the main checkout's `.env`.
 */
export const worldEnv = (root: string): NodeJS.ProcessEnv => ({ MAX_WORKERS: "4", STORY_RUNNER_MACHINE: join(root, "tmp", "machine") });

export const GB = 1024 * 1024;

/** A clock five minutes after the scenes' last load sample, so the advice on `parallel` reads them in its window. */
const SAMPLED = new Date("2026-12-06T10:10:00.000Z");

export function story(id: string, status: Story["status"], epic: string | null): Story {
  return { id: storyId(id), status, epic, priority: 1, size: 3, defer_until: null, after: [], related: [], body: "" };
}

export function write(file: string, text: string): void {
  mkdirSync(dirname(file), { recursive: true });
  writeFileSync(file, text);
}

/** A load sample with 12.5 GB of 32 available, no swap and load 3.4 on 12 cores. */
function sample(t: string, overload: LoadSample["overload"] = []): LoadSample {
  return { t, memTotalKb: 32 * GB, memAvailableKb: 12.5 * GB, swapTotalKb: 0, swapFreeKb: 0, load1: 3.4, cores: 12, stories: ["s-run"], slotsHeld: 1, overload };
}

/** A park a phase raised, with two decisions: the first open, the second answered. */
export const TWO: Park = {
  at: "2026-12-04T00:00:00Z",
  by: "phase",
  phase: phaseName("2"),
  decisions: [
    { n: 1, text: "Which form?", recommendation: "the short one", confidence: "medium" },
    { n: 2, text: "Keep the old name?", recommendation: "keep it", confidence: "high", answer: { text: "", accepted: true, at: "2026-12-04T01:00:00Z" } },
  ],
};

/** A park the planner raised, its one decision answered, so it is lifted. */
const LIFTED: Park = {
  at: "2026-12-01T00:00:00Z",
  by: "planner",
  decisions: [{ n: 1, text: "Which form?", recommendation: null, confidence: null, answer: { text: "the short one", accepted: false, at: "2026-12-02T00:00:00Z" } }],
  lifted: "2026-12-02T00:00:00Z",
};

/** A park the planner raised, with one open decision. */
export const PLANNER: Park = { at: "2026-12-04T00:00:00Z", by: "planner", decisions: [{ n: 1, text: "Split the epic?", recommendation: null, confidence: null }] };

/** Not a git answer: the runner of a world whose cases reach no git, which fails the case on any call. */
const noGit: GitRun = (_cwd, ...args) => {
  throw new Error(`no git call expected, got git ${args.join(" ")}`);
};

/** The backlog of a checkout, its store seeded with every story put so far, each one's state and the runner settings; its status asks `git`, logging each call. */
export class StatusWorld {
  stories: Story[] = [];
  states: Record<string, StoryState> = {};
  settings: RunnerSettings | null = null;
  readonly calls: string[] = [];
  readonly git: GitRun;

  constructor(
    readonly root: MainCheckout,
    git: GitRun = noGit,
  ) {
    this.git = (cwd, ...args) => {
      this.calls.push(args.join(" "));
      return git(cwd, ...args);
    };
  }

  /** Seeds the store with the world's stories, states and runner settings. */
  reseed(): void {
    seedRoot(this.root, this.stories, this.states);
    seedSettings(this.root, this.settings);
  }

  /**
   * Puts story `s` in the backlog: its file, with no state in it and in `done/` for a done story, and its record in
   * the store, with `state` as its lifecycle. A story put again replaces the one before.
   */
  put(s: Story, state?: StoryState): void {
    const done = s.status === "done";
    write(join(this.root, done ? DONE_STORIES_DIR : STORIES_DIR, `${s.id}.md`), storyFileText({ ...s, done } as unknown as StoryFile));
    this.stories = [...this.stories.filter((x) => x.id !== s.id), s];
    if (state) this.states[s.id] = state;
    else delete this.states[s.id];
    this.reseed();
  }

  /** Gives the story `id`, put before, `state` as its lifecycle in the store. */
  setState(id: string, state: StoryState): void {
    this.states[id] = state;
    this.reseed();
  }

  /**
   * Sets `park` on story `id`'s record, or on epic `epic`'s (made with no priority when it has none). A later `put`
   * or `setState` seeds the store again, so a park is set last.
   */
  parkIn(subject: { id: string } | { epic: string }, park: Park): void {
    const dump = storeFor(this.root).dump();
    if ("id" in subject) {
      const record = storeFor(this.root).story(storyId(subject.id))!;
      dump.stories[subject.id] = { ...record, life: { ...record.life, park } };
    } else dump.epics[subject.epic] = { ...(dump.epics[subject.epic] ?? { priority: null, created: null }), park };
    seedDump(this.root, dump);
  }

  writeSamples(...samples: LoadSample[]): void {
    write(machineLoadLog(this.root, worldEnv(this.root)), samples.map((x) => `${JSON.stringify(x)}\n`).join(""));
  }

  /** The status with `env` and `opts` (pid 0) and no backup snapshot. */
  status(opts: Parameters<typeof runnerStatus>[3] = {}, env: NodeJS.ProcessEnv = worldEnv(this.root)): RunnerStatus {
    return runnerStatus(this.root, env, 0, { git: this.git, backupBehind: () => null, ...opts });
  }
}

/** The world every case starts from: a running story, a stopped one, a settled one and a done one, the lock, the settings and the logs. */
export function setUp(root: MainCheckout, git?: GitRun): StatusWorld {
  const w = new StatusWorld(root, git);
  w.put(story("s-run", "running", "e.md"), RUN);
  w.put(story("s-stop", "planned", null), { ...PLAN, stop: { reason: "a failed check", at: "2026-12-01T00:00:00Z" } });
  w.put({ ...story("s-settled", "todo", null), body: "The spec.\n\n**Design authority:** *none*.\n" });
  w.put(story("s-done", "done", null));
  writeLock(root, { ...holderOf(process.pid), started: "2026-12-06T10:00:00.000Z", merged: ["a", "b"], stories: ["s-run", "s-stop"] });
  w.settings = SETTINGS;
  w.reseed();
  write(runnerLogPath(root), "runner line\n");
  write(optimizeLogPath("s-a", root), "optimize\n");
  // A run worktree's `.git` is a file, as `runCheckout` checks.
  write(join(worktreePath("s-run", root), ".git"), "gitdir: /nonexistent\n");
  const wt = join(worktreePath("s-run", root), "tmp", "logs");
  write(join(wt, "conduct-s-run-phase-P1.log"), "conductor\n");
  write(join(wt, "agent-x.log"), "agent\n");
  write(join(wt, "conduct-other-phase-P1.log"), "not this worktree's\n");
  w.parkIn({ id: "s-settled" }, LIFTED);
  return w;
}

/** What `act` throws: its name and message. */
function thrown(act: () => unknown): { name: string; message: string } {
  try {
    act();
  } catch (error) {
    if (!(error instanceof Error)) throw error;
    return { name: error.name, message: error.message };
  }
  throw new Error("expected a throw");
}

/** Writes a runner lock of this process, started 2026-12-06 10:00, at s-run with nothing merged, and `lock` over it. */
const writeLockOf = (w: StatusWorld, lock: Partial<Parameters<typeof writeLock>[1]>): void =>
  writeLock(w.root, { ...holderOf(process.pid), started: "2026-12-06T10:00:00.000Z", merged: [], stories: ["s-run"], ...lock });

/** The status cases outside a repo, each on the world `setUp` makes. */
const CASES = {
  base: (w: StatusWorld) => w.status(),
  cloud: (w: StatusWorld) => {
    seedCloud(w.root, "s-cloud", { session: "sess", url: "https://example.invalid/s", fired: "2026-12-06T09:00:00Z" });
    writeWatcherPid(w.root, "s-cloud", process.pid);
    seedCloud(w.root, "s-lost", { session: "s2", url: "https://example.invalid/t", fired: "2026-12-06T09:30:00Z", tip: "abc", copied: "2026-12-06T09:40:00Z" });
    // The copy of the branch left the lifecycle; the record keeps its `cloud`.
    seedState(w.root, "s-lost", PLAN, "running");
    return w.status();
  },
  badRecord: (w: StatusWorld) => {
    const good = seedRoot(w.root, w.stories, w.states).dump();
    seedDump(w.root, { stories: { ...good.stories, "s-bad": { life: "nope" } } });
    // No story file is the record's, so no slot and no backlog story asks for it: the status still refuses.
    return thrown(() => w.status());
  },
  finishingStep: (w: StatusWorld) => {
    w.put(story("s-run", "finishing", "e.md"), RUN);
    writeLockOf(w, { steps: { "s-run": "retro" } });
    return w.status();
  },
  stageTime: (w: StatusWorld) => {
    const store = storeFor(w.root);
    const applied = [store.apply({ kind: "held", id: "s-run", for: "s-stop", paths: ["a.ts"], why: "drift" }, "runner").ok];
    const heldAt = store.events({ kind: "story", id: storyId("s-run") }).at(-1)!.at;
    applied.push(store.apply({ kind: "skip-retro-set", id: "s-run", on: true }, "ui").ok);
    const marked = w.status().stories[0]!.since;
    writeLockOf(w, { steps: { "s-run": "retro" }, stepAt: { "s-run": "2999-01-01T00:00:00.000Z" } });
    const later = w.status().stories[0]!.since;
    writeLockOf(w, { steps: { "s-run": "retro" }, stepAt: { "s-run": "2000-01-01T00:00:00.000Z" } });
    return { applied, heldAt, marked, later, earlier: w.status().stories[0]!.since };
  },
  byStage: (w: StatusWorld) => {
    w.put(story("s-run", "finishing", "e.md"), RUN);
    writeLockOf(w, { steps: { "s-run": "retro" } });
    w.put(story("s-idle", "finishing", null), { phases: ["1"], phase: "1", spent: [{ step: "retro", points: 0 }] });
    seedCloud(w.root, "s-cloud", { session: "s3", url: "https://example.invalid/c", fired: "2026-12-06T09:00:00Z", tip: "abc", copied: "2026-12-06T09:40:00Z" });
    seedState(w.root, "s-cloud", { phases: ["1", "2", "3"], phase: "3", spent: [{ step: "retro", points: 0 }] }, "finishing");
    return w.status();
  },
  idleBetween: (w: StatusWorld) => {
    w.put(story("s-idle", "finishing", "e.md"), { phases: ["1"], phase: "1", spent: [{ step: phaseStep(phaseName("1")), points: 1 }] });
    w.put(story("s-later", "running", null), { phases: ["1", "2"], phase: "2" });
    w.put(story("s-gone", "finishing", null), { stop: { reason: "a failed verify", at: "2026-12-01T00:00:00Z" } });
    const s = w.status();
    w.setState("s-idle", { phases: ["1"], phase: "1", spent: [{ step: "retro", points: 0 }, { step: "optimize", points: 0 }] });
    writeLock(w.root, { pid: 0, started: null, merged: [], stories: [] });
    return { s, stopped: w.status() };
  },
  /**
   * A pause with `now` on the slot's story and on an idle one, and two idle stories whose phase ended partway: one
   * cut off in its phase, the other's gate owed.
   */
  endedNow: (w: StatusWorld) => {
    w.put(story("s-paused", "running", null), { phases: ["1", "2"], phase: "2" });
    w.put(story("s-cut", "running", null), { phases: ["1", "2"], phase: "2" });
    w.put(story("s-owed", "running", null), { phases: ["1", "2"], phase: "2" });
    const dump = storeFor(w.root).dump();
    for (const [id, ended] of [["s-cut", { place: "cut-off" }], ["s-owed", { gateOwed: true }]] as const) {
      const record = storeFor(w.root).story(storyId(id))!;
      dump.stories[id] = { ...record, life: { ...record.life, ...ended } };
    }
    seedDump(w.root, dump);
    const store = storeFor(w.root);
    const applied = ["s-run", "s-paused"].map((id) => store.apply({ kind: "pause-set", id, on: true, now: true }, "ui").ok);
    return { applied, s: w.status() };
  },
  skippedRetro: (w: StatusWorld) => {
    w.put(story("s-small", "finishing", "e.md"), { phases: ["1"], phase: "1", spent: [{ step: phaseStep(phaseName("1")), points: 1 }, { step: "retro", points: 0, usd: 0, skipped: "small: $3.10, no incident" }] });
    return w.status();
  },
  parkedStory: (w: StatusWorld) => {
    w.put(story("s-idle", "running", null), { phases: ["1", "2"], phase: "2" });
    w.parkIn({ id: "s-run" }, TWO);
    w.parkIn({ id: "s-idle" }, TWO);
    return w.status();
  },
  parkedEpic: (w: StatusWorld) => {
    w.parkIn({ epic: "e.md" }, PLANNER);
    // A stopped story parked as well is in both lists.
    w.parkIn({ id: "s-stop" }, PLANNER);
    return w.status();
  },
  held: (w: StatusWorld) => {
    w.setState("s-stop", { ...PLAN, held: { by: "s-run", paths: ["scripts/a.ts", "src/"], why: "footprint", at: "2026-12-06T11:00:00Z" } });
    w.settings = { ...SETTINGS, parallel: 2 };
    w.reseed();
    return w.status();
  },
  load: (w: StatusWorld) => {
    w.writeSamples(sample("2026-12-06T10:00:00.000Z", ["load"]), sample("2026-12-06T10:05:00.000Z"));
    return w.status({ claims: { now: SAMPLED } });
  },
  overloaded: (w: StatusWorld) => {
    // The sample two hours before is the last of a runner that died.
    w.writeSamples(sample("2026-12-06T08:05:00.000Z"), { ...sample("2026-12-06T10:05:00.000Z", ["swap-in"]), units: 2, checkoutKb: { main: GB, "run/r": GB, "unit/r.U1": GB, "unit/r.U2": 2 * GB } });
    return w.status({ claims: { now: SAMPLED } });
  },
  staleCode: (w: StatusWorld) => {
    writeLockOf(w, { merged: ["a"], stale: { by: "s-a", files: ["scripts/lib/x.ts", "runner/src/run-queue.ts"] } });
    w.writeSamples(sample("2026-12-06T10:05:00.000Z"));
    return w.status({ claims: { now: SAMPLED } });
  },
  backupCount: (w: StatusWorld) => {
    w.writeSamples(sample("2026-12-06T10:05:00.000Z"));
    const asked: string[] = [];
    const s = w.status({ backupBehind: (r) => (asked.push(r), { events: 52, oldest: "2026-12-06T09:00:00.000Z" }), claims: { now: SAMPLED } });
    const under = w.status({ backupBehind: () => ({ events: 49, oldest: "2026-12-06T09:00:00.000Z" }), claims: { now: new Date("2026-12-07T08:59:00.000Z") } }).backupBehind;
    const old = w.status({ backupBehind: () => ({ events: 1, oldest: "2026-12-06T09:00:00.000Z" }), claims: { now: new Date("2026-12-07T09:00:00.000Z") } }).backupBehind;
    return { s, asked, under, old };
  },
  fired: (w: StatusWorld) => {
    const none = w.status().stopAfterFired;
    writeLockOf(w, { stopAfter: "s-run" });
    const running = w.status().stopAfterFired;
    writeLock(w.root, { pid: 0, started: null, merged: [], stories: [], stopAfter: "s-run" });
    return [none, running, w.status().stopAfterFired];
  },
  idleWait: (w: StatusWorld) => {
    writeLockOf(w, { waits: { "s-run": DRIVER_WAIT } });
    const waiting = w.status();
    writeLockOf(w, { stories: [], idle: "parallel 0 starts no story" });
    const idle = w.status();
    writeLock(w.root, { pid: 0, started: null, merged: [], stories: [], idle: "parallel 0 starts no story" });
    return { waiting, idle, stopped: w.status().idleReason };
  },
  /** The machine's other runners: one at two stories, one that idles; and what this clone's own runner tells them. */
  otherRunners: (w: StatusWorld) => {
    const started = "2026-12-06T09:00:00.000Z";
    const env = worldEnv(w.root);
    const announced = (project: string, facts: ReturnType<typeof runnerFacts>) => {
      const mainRoot = join(w.root, "tmp", "clones", project);
      write(join(mainRoot, ".runner", "project.json"), JSON.stringify({ name: project }));
      return announceRunner({ mainRoot, started, facts: () => facts, env });
    };
    const leave = [
      announced("acme", { stories: [{ id: "login-form", stage: "P2" }, { id: "search", stage: "retro" }], idle: null }),
      announced("tools", { stories: [], idle: "parallel 0 starts no story" }),
      announceRunner({ mainRoot: w.root, started, facts: () => runnerFacts(w.root), env }),
    ];
    const s = w.status();
    const own = runnerFacts(w.root);
    writeLockOf(w, { stories: [], idle: "no ready story" });
    const idle = runnerFacts(w.root);
    for (const take of leave) take();
    return { s, own, idle, left: w.status().otherRunners };
  },
  reload: (w: StatusWorld) => {
    w.put({ ...story("s-run", "running", "e.md"), reload: true, skipRetro: true }, RUN);
    return w.status();
  },
  noSettings: (w: StatusWorld) => {
    w.settings = null;
    rmSync(lockPath(w.root));
    w.setState("s-stop", PLAN);
    return w.status();
  },
  badLock: (w: StatusWorld) => {
    write(lockPath(w.root), "{\n");
    return w.status();
  },
  givenBacklog: (w: StatusWorld) => {
    const loaded = loadBacklog(w.root, new Date());
    const given = { ...loaded, stories: loaded.stories.map((x) => (x.id === "s-run" ? { ...x, epic: "given.md" } : x)) };
    return { given: w.status({ backlog: given }), loaded: w.status() };
  },
};

/** Each status in turn, on a world of one story per status: with a stop on each, then without. */
function eachStatus(w: StatusWorld): { stopped: RunnerStatus; s: RunnerStatus } {
  // What each status's record may hold: a plan on every one but `todo` (a done one keeps no phase), a stop on every one but `done`.
  const plans: Record<Story["status"], StoryState> = { todo: {}, planned: PLAN, running: PLAN, finishing: PLAN, done: { phases: PLAN.phases } };
  const stop = { reason: "a failed verify", at: "2026-12-01T00:00:00Z" };
  for (const status of STORY_STATUSES) w.put(story(`s-${status}`, status, null), status === "done" ? plans.done : { ...plans[status], stop });
  const stopped = w.status();
  for (const status of STORY_STATUSES) w.setState(`s-${status}`, plans[status]);
  return { stopped, s: w.status() };
}

/** Empties the checkout at `root`, keeping an empty `.git` folder as a main checkout's, and forgets its store. */
function emptied(root: string): MainCheckout {
  forgetStore(root);
  for (const entry of readdirSync(root)) rmSync(join(root, entry), { recursive: true, force: true });
  mkdirSync(join(root, ".git"));
  return mainCheckout(root);
}

type Cases = { [K in keyof typeof CASES]: { result: ReturnType<(typeof CASES)[K]>; calls: string[] } };

const TMP: Ignore = { path: "tmp", why: "the runner lock and the watcher's pid file hold this process's pid" };

/** A snapshot's events file holding events 1 to `n`, one a day from 2026-11-01. */
function eventsText(n: number): string {
  const events = Array.from({ length: n }, (_, i) => ({ seq: i + 1, at: `2026-11-0${i + 1}T09:00:00.000Z`, by: "user", subject: { kind: "story", id: "s" }, command: { kind: "priority-set" } }));
  return `${JSON.stringify(events, null, 2)}\n`;
}

export const SCENES = defineScenes("runner-status", {
  /** Each case outside a repo, on the world `setUp` makes in the emptied folder; and each status in turn on an empty world. */
  statuses: {
    repo: null,
    ignore: [TMP],
    run: (c) => {
      const cases = {} as Record<string, { result: unknown; calls: string[] }>;
      for (const [name, act] of Object.entries(CASES)) {
        const w = setUp(emptied(c.root), c.git);
        cases[name] = { result: (act as (w: StatusWorld) => unknown)(w), calls: w.calls };
      }
      const each = eachStatus(new StatusWorld(emptied(c.root), c.git));
      forgetStore(c.root);
      return { cases: cases as Cases, each };
    },
  },
  /**
   * A new repo with no commit: a claimed story, whose view reads its transcripts by the repo's main checkout and asks
   * for its run branch, which is not there, and no backup refs.
   */
  claimed: {
    repo: {},
    ignore: [TMP],
    run: (c) => {
      const w = setUp(mainCheckout(c.root), c.git);
      w.put(story("s-session", "running", "e.md"), PLAN);
      seedSessionBuild(w.root, "s-session", { stop: "its worktree is missing" });
      seedCloud(w.root, "s-cloud", { session: "sess", url: "https://example.invalid/s", fired: "2026-12-06T09:00:00Z" });
      const projects = join(c.root, "tmp", "projects");
      mkdirSync(projects, { recursive: true });
      const s = runnerStatus(w.root, worldEnv(w.root), 0, { claims: { projects }, git: w.git });
      forgetStore(c.root);
      return { s, calls: w.calls };
    },
  },
  /**
   * A repo whose store snapshot (`refs/backlog/state`) holds three events past origin's (`refs/backlog/origin`), the
   * oldest of them older than a day.
   */
  behind: {
    repo: { files: { "events/2026-11.json": eventsText(1) } },
    ignore: [TMP],
    setup: (s) => {
      s.git("update-ref", "refs/backlog/origin", "HEAD");
      s.commit({ "events/2026-11.json": eventsText(4) }, "snapshot");
      s.git("update-ref", "refs/backlog/state", "HEAD");
    },
    run: (c) => {
      const w = setUp(mainCheckout(c.root), c.git);
      const s = runnerStatus(w.root, worldEnv(w.root), 0, { git: w.git, gitInput: c.gitInput });
      forgetStore(c.root);
      return { behind: s.backupBehind, calls: w.calls };
    },
  },
});
