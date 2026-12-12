import assert from "node:assert/strict";
import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { afterEach, beforeEach, describe, it } from "node:test";
import type { MainCheckout } from "./checkouts.ts";

import { loadBacklog, STORY_STATUSES, type Story, type StoryState } from "./backlog.ts";
import { storyFileText, type StoryFile } from "./backlog-files.ts";
import type { Park } from "./backlog-schemas.ts";
import { forgetStore, storeFor } from "./backlog-store-for.ts";
import { seedCloud, seedDump, seedSessionBuild, seedRoot, seedSettings, seedState } from "./backlog-store-seed.ts";
import { machineLoadLog, type LoadSample } from "./machine-load.ts";
import { DONE_STORIES_DIR, STORIES_DIR, phaseName, storyId } from "./plan-paths.ts";
import { worktreePath } from "./run-queue-procs.ts";
import { NO_RUN_KEYS, NO_STANDING, type RunnerSettings } from "./run-queue-settings.ts";
import { workersLine } from "./run-queue-slots.ts";
import { lockPath, optimizeLogPath, runnerLogPath, writeLock } from "./runner-lock.ts";
import { cloudLogPath, writeWatcherPid } from "./run-story-record.ts";
import { listLogs, readLog, runnerLine, runnerStatus, type RunnerStatus } from "./runner-status.ts";
import { gitCalls, gitFail, mockGit, type GitMock } from "./git-mock.ts";
import { tempCheckout } from "./temp-checkout.ts";
import { phaseStep } from "./backlog-schemas.ts";

let root: MainCheckout;

/** What the store of `root` is seeded with: every story put so far, and each one's state. */
let world: { stories: Story[]; states: Record<string, StoryState>; settings: RunnerSettings | null } = { stories: [], states: {}, settings: null };

/** Seeds the store of `root` with the world's stories, states and runner settings. */
function reseed(): void {
  seedRoot(root, world.stories, world.states);
  seedSettings(root, world.settings);
}

/** A plan of one phase with that phase to run, which a `planned` or `running` story's state must hold. */
const PLAN = { phases: ["1"], phase: "1" };

const SETTINGS: RunnerSettings = { ...NO_STANDING, ...NO_RUN_KEYS, ceiling: 40, stories: 2 };

function story(id: string, status: Story["status"], epic: string | null): Story {
  return { id: storyId(id), status, epic, priority: 1, size: 3, defer_until: null, after: [], related: [], body: "" };
}

function write(file: string, text: string): void {
  mkdirSync(dirname(file), { recursive: true });
  writeFileSync(file, text);
}

const GB = 1024 * 1024;

/** A load sample with 12.5 GB of 32 available, no swap and load 3.4 on 12 cores. */
function sample(t: string, overload: LoadSample["overload"] = []): LoadSample {
  return { t, memTotalKb: 32 * GB, memAvailableKb: 12.5 * GB, swapTotalKb: 0, swapFreeKb: 0, load1: 3.4, cores: 12, stories: ["s-run"], slotsHeld: 1, overload };
}

function writeSamples(...samples: LoadSample[]): void {
  write(machineLoadLog(root), samples.map((x) => `${JSON.stringify(x)}\n`).join(""));
}

/**
 * Puts story `s` in the backlog of `root`: its file, with no state in it and in `done/` for a done story, and its
 * record in the store, with `state` as its lifecycle. A story put again replaces the one before.
 */
function put(s: Story, state?: StoryState): void {
  const done = s.status === "done";
  write(join(root, done ? DONE_STORIES_DIR : STORIES_DIR, `${s.id}.md`), storyFileText({ ...s, done } as unknown as StoryFile));
  world.stories = [...world.stories.filter((x) => x.id !== s.id), s];
  if (state) world.states[s.id] = state;
  else delete world.states[s.id];
  reseed();
}

/** Gives the story `id`, put before, `state` as its lifecycle in the store. */
function setState(id: string, state: StoryState): void {
  world.states[id] = state;
  reseed();
}

/** The state `s-run` is put with: the second of three phases, started before. */
const RUN = { phases: ["1", "2", "3"], phase: "2", rest: true };

function setUp(): void {
  root = tempCheckout("runner-status-");
  put(story("s-run", "running", "e.md"), RUN);
  put(story("s-stop", "planned", null), { ...PLAN, stop: { reason: "a failed check", at: "2026-12-01T00:00:00Z" } });
  put({ ...story("s-settled", "todo", null), body: "The spec.\n\n**Design authority:** *none*.\n" });
  put(story("s-done", "done", null));
  writeLock(root, { pid: process.pid, started: "2026-12-06T10:00:00.000Z", merged: ["a", "b"], stories: ["s-run", "s-stop"] });
  world.settings = SETTINGS;
  reseed();
  write(runnerLogPath(root), "runner line\n");
  write(optimizeLogPath("s-a", root), "optimize\n");
  // A run worktree's `.git` is a file, as `runCheckout` checks.
  write(join(worktreePath("s-run", root), ".git"), "gitdir: /nonexistent\n");
  const wt = join(worktreePath("s-run", root), "tmp", "logs");
  write(join(wt, "conduct-s-run-phase-P1.log"), "conductor\n");
  write(join(wt, "agent-x.log"), "agent\n");
  write(join(wt, "conduct-other-phase-P1.log"), "not this worktree's\n");
  parkIn({ id: "s-settled" }, LIFTED);
}

/**
 * Sets `park` on story `id`'s record, or on epic `epic`'s (made with no priority when it has none), in the store
 * seeded for `root`. A later `put` or `setState` seeds the store again, so a park is set last.
 */
function parkIn(subject: { id: string } | { epic: string }, park: Park): void {
  const dump = storeFor(root).dump();
  if ("id" in subject) {
    const record = storeFor(root).story(storyId(subject.id))!;
    dump.stories[subject.id] = { ...record, life: { ...record.life, park } };
  } else dump.epics[subject.epic] = { ...(dump.epics[subject.epic] ?? { priority: null, created: null }), park };
  seedDump(root, dump);
}

/** A park a phase raised, with two decisions: the first open, the second answered. */
const TWO: Park = {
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
const PLANNER: Park = { at: "2026-12-04T00:00:00Z", by: "planner", decisions: [{ n: 1, text: "Split the epic?", recommendation: null, confidence: null }] };

function tearDown(): void {
  forgetStore(root);
  if (root) rmSync(root, { recursive: true, force: true });
  world = { stories: [], states: {}, settings: null };
}

/** A mocked git outside a repo: `rev-parse` fails, so the main checkout is `root` itself. */
function noRepo(): GitMock {
  return mockGit({ "rev-parse": gitFail("fatal: not a git repository") });
}

/**
 * An environment that sets the unit cap, so the workers line does not ask git, in this process's own checkout, for
 * the main checkout's `.env`.
 */
const ENV: NodeJS.ProcessEnv = { MAX_WORKERS: "4" };

/** The status of `root` with `env` and `opts` (pid 0), its git `noRepo()`'s unless `opts` gives one, and no backup snapshot. */
function status(opts: Parameters<typeof runnerStatus>[3] = {}, env: NodeJS.ProcessEnv = ENV): RunnerStatus {
  return runnerStatus(root, env, 0, { git: noRepo(), backupBehind: () => null, ...opts });
}

describe("runner-status", () => {
  describe("runnerStatus", () => {
    beforeEach(setUp);
    afterEach(tearDown);

    it("reads the lock, a slot per story under way, the settings and the stops", () => {
      const run = noRepo();
      const s = status({ git: run });
      // Its git finds the main checkout, for the load log and for the usage; no claim asks for a branch tip.
      assert.deepEqual(gitCalls(run), Array(2).fill("rev-parse --path-format=absolute --git-common-dir"));
      assert.equal(s.running, true);
      assert.equal(s.pid, process.pid);
      assert.equal(s.started, "2026-12-06T10:00:00.000Z");
      assert.deepEqual(s.merged, ["a", "b"]);
      assert.deepEqual(s.stories, [
        { id: "s-run", epic: "e.md", status: "running", step: null, phase: "2", size: 3, cap: 6, done: null, rest: true, stop: null, held: null, park: null, reload: false, global: false, areas: [], skipRetro: false, since: null },
        { id: "s-stop", epic: null, status: "planned", step: null, phase: "1", size: 3, cap: 6, done: null, rest: false, stop: { reason: "a failed check" }, held: null, park: null, reload: false, global: false, areas: [], skipRetro: false, since: null },
      ]);
      assert.match(runnerLine(s), new RegExp(`^running, pid ${process.pid} since .+, at s-run \\(P2 of ~3 \\(rest\\)\\), at s-stop \\(stopped at taking up\\), 2 stories merged in this run$`));
      assert.deepEqual(s.settings, SETTINGS);
      assert.equal(s.reload, null, "no reload is pending");
      assert.deepEqual(s.stops, [{ id: "s-stop", reason: "a failed check" }]);
      assert.equal(s.canResume, true);
      assert.equal(s.parallel, 1);
      assert.deepEqual(s.cloud, []);
    });

    it("lists a story in the cloud, with its watcher, after the lock line", () => {
      seedCloud(root, "s-cloud", { session: "sess", url: "https://example.invalid/s", fired: "2026-12-06T09:00:00Z" });
      writeWatcherPid(root, "s-cloud", process.pid);
      seedCloud(root, "s-lost", { session: "s2", url: "https://example.invalid/t", fired: "2026-12-06T09:30:00Z", tip: "abc", copied: "2026-12-06T09:40:00Z" });
      // The copy of the branch left the lifecycle; the record keeps its `cloud`.
      seedState(root, "s-lost", PLAN, "running");
      const s = status();
      assert.deepEqual(s.cloud.map((v) => [v.id, v.watcher, v.watching]), [["s-cloud", process.pid, true], ["s-lost", null, false]]);
      assert.deepEqual(s.cloud[1]!.seen, { tip: "abc", status: "running", step: null, phase: "1", stop: null, at: "2026-12-06T09:40:00Z" });
      const lines = runnerLine(s).split("\n");
      assert.equal(lines.length, 3);
      assert.match(lines[0]!, /^running, pid /);
      assert.equal(lines[1], `cloud: s-cloud https://example.invalid/s, fired 2026-12-06T09:00:00Z, watcher ${process.pid}, branch not seen`);
      assert.equal(lines[2], "cloud: s-lost https://example.invalid/t, fired 2026-12-06T09:30:00Z, watcher not watched, branch P1 mapping");
    });

    it("lists a claimed story in the Session block after the cloud lines, and not as idle", () => {
      put(story("s-session", "running", "e.md"), PLAN);
      seedSessionBuild(root, "s-session", { stop: "its worktree is missing" });
      seedCloud(root, "s-cloud", { session: "sess", url: "https://example.invalid/s", fired: "2026-12-06T09:00:00Z" });
      // A claim's view reads its transcripts by the repo's main checkout, so the checkout is a repo: git's answers
      // in a new one, with no run branch and no backup refs.
      const commonDir = "rev-parse --path-format=absolute --git-common-dir";
      const run = mockGit({ [commonDir]: `${root}/.git`, "rev-parse --verify": gitFail("", "other"), "for-each-ref": "" });
      const projects = mkdtempSync(join(tmpdir(), "runner-status-projects-"));
      const s = runnerStatus(root, ENV, 0, { claims: { projects }, git: run });
      rmSync(projects, { recursive: true, force: true });
      assert.deepEqual(gitCalls(run), [
        commonDir,
        "rev-parse --verify --quiet --short refs/heads/run/s-session",
        commonDir,
        commonDir,
        "for-each-ref --format=%(refname) %(objectname) refs/backlog/state refs/backlog/origin",
      ]);
      // The repo has no backup snapshot, so the count finds none.
      assert.equal(s.backupBehind, null);
      assert.deepEqual(s.sessionBuilds.map((v) => v.id), ["s-session"]);
      // A claimed story carries its file's facts, as a slot does, for its card's badges.
      assert.deepEqual([s.sessionBuilds[0]!.story?.id, s.sessionBuilds[0]!.story?.status], ["s-session", "running"]);
      assert.deepEqual(s.idle, []);
      const lines = runnerLine(s).split("\n");
      assert.match(lines.at(-2)!, /^cloud: s-cloud /);
      assert.match(lines.at(-1)!, /^session: s-session sessions session_s-session, claimed .+, stop: its worktree is missing$/);
    });

    it("prints no Session line with no claim", () => {
      assert.doesNotMatch(runnerLine(status()), /\nhere: /);
    });

    it("throws the store's error, naming the record, when a record does not parse", () => {
      const good = seedRoot(root, world.stories, world.states).dump();
      seedDump(root, { stories: { ...good.stories, "s-bad": { life: "nope" } } });
      // No story file is the record's, so no slot and no backlog story asks for it: the status still refuses.
      assert.throws(() => status(), { name: "StoreRecordError", message: /^the stored story s-bad is not valid: / });
    });

    it("shows a finishing story's end step from the lock", () => {
      put(story("s-run", "finishing", "e.md"), RUN);
      writeLock(root, { pid: process.pid, started: "2026-12-06T10:00:00.000Z", merged: [], stories: ["s-run"], steps: { "s-run": "retro" } });
      const s = status();
      assert.equal(s.stories[0]!.step, "retro");
      assert.match(runnerLine(s), /, at s-run \(retro\), /);
    });

    it("gives a story's stage time: its last command that moves it on, or the lock's later step time", () => {
      const store = storeFor(root);
      assert.equal(store.apply({ kind: "held", id: "s-run", for: "s-stop", paths: ["a.ts"], why: "drift" }, "runner").ok, true);
      const heldAt = store.events({ kind: "story", id: storyId("s-run") }).at(-1)!.at;
      assert.equal(store.apply({ kind: "skip-retro-set", id: "s-run", on: true }, "ui").ok, true);
      assert.equal(status().stories[0]!.since, heldAt, "the skip-retro mark leaves the stage as it was");
      writeLock(root, { pid: process.pid, started: "2026-12-06T10:00:00.000Z", merged: [], stories: ["s-run"], steps: { "s-run": "retro" }, stepAt: { "s-run": "2999-01-01T00:00:00.000Z" } });
      assert.equal(status().stories[0]!.since, "2999-01-01T00:00:00.000Z");
      writeLock(root, { pid: process.pid, started: "2026-12-06T10:00:00.000Z", merged: [], stories: ["s-run"], steps: { "s-run": "retro" }, stepAt: { "s-run": "2000-01-01T00:00:00.000Z" } });
      assert.equal(status().stories[0]!.since, heldAt, "an earlier step time loses to a later command");
      assert.match(readFileSync(lockPath(root), "utf8"), /\nstep s-run retro 2000-01-01T00:00:00\.000Z\n/);
    });

    it("shows each story by its stage alone: no --status line holds the status finishing", () => {
      put(story("s-run", "finishing", "e.md"), RUN);
      writeLock(root, { pid: process.pid, started: "2026-12-06T10:00:00.000Z", merged: [], stories: ["s-run"], steps: { "s-run": "retro" } });
      put(story("s-idle", "finishing", null), { phases: ["1"], phase: "1", spent: [{ step: "retro", points: 0 }] });
      seedCloud(root, "s-cloud", { session: "s3", url: "https://example.invalid/c", fired: "2026-12-06T09:00:00Z", tip: "abc", copied: "2026-12-06T09:40:00Z" });
      seedState(root, "s-cloud", { phases: ["1", "2", "3"], phase: "3", spent: [{ step: "retro", points: 0 }] }, "finishing");
      const s = status();
      const off = { ...s.stories[0]!, id: "s-off", status: "planned" as const, step: null, phase: null, held: { by: "s-run", paths: ["src/"] } };
      const line = runnerLine({ ...s, held: [off] });
      assert.match(line, /, at s-run \(retro\), s-off held off a slot for s-run: src\/, idle with no slot: s-idle \(goes on at optimize\), 0 stories merged/);
      assert.match(line, /\ncloud: s-cloud .+, branch optimizing$/);
      assert.doesNotMatch(line.replace(/s-[a-z]+/g, "<id>"), /finishing/);
    });

    it("lists a story set down between steps with no stop as idle, at the end step it goes on at", () => {
      put(story("s-idle", "finishing", "e.md"), { phases: ["1"], phase: "1", spent: [{ step: phaseStep(phaseName("1")), points: 1 }] });
      put(story("s-later", "running", null), { phases: ["1", "2"], phase: "2" });
      put(story("s-gone", "finishing", null), { stop: { reason: "a failed verify", at: "2026-12-01T00:00:00Z" } });
      const s = status();
      assert.deepEqual(s.idle.map((x) => [x.id, x.step, x.phase]), [["s-idle", "retro", "1"], ["s-later", null, "2"]]);
      assert.match(runnerLine(s), /, idle with no slot: s-idle \(goes on at retro\), s-later \(goes on at P2\), 2 stories merged/);
      setState("s-idle", { phases: ["1"], phase: "1", spent: [{ step: "retro", points: 0 }, { step: "optimize", points: 0 }] });
      writeLock(root, { pid: 0, started: null, merged: [], stories: [] });
      const stopped = status();
      assert.equal(stopped.idle[0]!.step, "merge");
      assert.match(runnerLine(stopped), /^not running, idle with no slot: s-idle \(goes on at merge on the next launch\), /);
    });

    it("lists an idle finishing story with a skipped retro entry at merge, not retro or optimize", () => {
      put(story("s-small", "finishing", "e.md"), { phases: ["1"], phase: "1", spent: [{ step: phaseStep(phaseName("1")), points: 1 }, { step: "retro", points: 0, usd: 0, skipped: "small: $3.10, no incident" }] });
      const s = status();
      assert.deepEqual(s.idle.map((x) => [x.id, x.step]), [["s-small", "merge"]]);
      assert.match(runnerLine(s), /idle with no slot: s-small \(goes on at merge\)/);
    });

    it("takes each status in turn: a stop shows on every open story, and only a running or finishing one is idle", () => {
      tearDown();
      root = tempCheckout("runner-status-");
      // What each status's record may hold: a plan on every one but `todo` (a done one keeps no phase), a stop on every one but `done`.
      const plans: Record<Story["status"], StoryState> = { todo: {}, planned: PLAN, running: PLAN, finishing: PLAN, done: { phases: PLAN.phases } };
      const stop = { reason: "a failed verify", at: "2026-12-01T00:00:00Z" };
      for (const status of STORY_STATUSES) put(story(`s-${status}`, status, null), status === "done" ? plans.done : { ...plans[status], stop });
      const stopped = status();
      assert.deepEqual(stopped.stops.map((x) => x.id).sort(), ["s-finishing", "s-planned", "s-running", "s-todo"]);
      assert.deepEqual(stopped.idle, []);
      for (const status of STORY_STATUSES) setState(`s-${status}`, plans[status]);
      const s = status();
      assert.deepEqual(s.stops, []);
      assert.deepEqual(s.idle.map((x) => [x.id, x.status, x.step]).sort(), [["s-finishing", "finishing", "retro"], ["s-running", "running", null]]);
      assert.match(runnerLine(s), /^not running, idle with no slot: s-finishing \(goes on at retro on the next launch\), s-running \(goes on at P1 on the next launch\)$/);
    });

    it("shows a parked story's park on its slot and in the parked list, and an idle parked story not as idle", () => {
      put(story("s-idle", "running", null), { phases: ["1", "2"], phase: "2" });
      parkIn({ id: "s-run" }, TWO);
      parkIn({ id: "s-idle" }, TWO);
      const s = status();
      assert.deepEqual(s.stories[0]!.park, { on: "story", park: TWO });
      assert.deepEqual(s.idle, []);
      assert.deepEqual(s.parked.map((p) => [p.id, p.on, p.park]), [["s-idle", "story", TWO], ["s-run", "story", TWO]]);
      assert.match(runnerLine(s), /, at s-run \(P2 of ~3 \(rest\)\), parked \(phase, phase P2\), at s-stop \(stopped at taking up\), parked: s-idle \(phase, phase P2\), s-run \(phase, phase P2\), 2 stories merged/);
    });

    it("shows a parked epic in the parked list, and on its story's slot as its epic's", () => {
      parkIn({ epic: "e.md" }, PLANNER);
      const s = status();
      assert.deepEqual(s.stories[0]!.park, { on: "epic", park: PLANNER });
      assert.deepEqual(s.parked, [{ id: "e.md", on: "epic", park: PLANNER }]);
      assert.match(runnerLine(s), /, at s-run \(P2 of ~3 \(rest\)\), parked \(planner\) on its epic, .*, parked: epic e\.md \(planner\), 2 stories merged/);
    });

    it("shows a story both parked and stopped in the stops and in the parked list", () => {
      parkIn({ id: "s-stop" }, PLANNER);
      const s = status();
      assert.deepEqual(s.stories[1]!.stop, { reason: "a failed check" });
      assert.deepEqual(s.stories[1]!.park, { on: "story", park: PLANNER });
      assert.deepEqual(s.stops, [{ id: "s-stop", reason: "a failed check" }]);
      assert.deepEqual(s.parked, [{ id: "s-stop", on: "story", park: PLANNER }]);
      assert.match(runnerLine(s), /, at s-stop \(stopped at taking up\), parked \(planner\), parked: s-stop \(planner\), /);
    });

    it("shows a held slot, and the workers line when parallel is 2", () => {
      setState("s-stop", { ...PLAN, held: { by: "s-run", paths: ["scripts/a.ts", "src/"], why: "footprint", at: "2026-12-06T11:00:00Z" } });
      world.settings = { ...SETTINGS, parallel: 2 };
      reseed();
      const s = status();
      assert.deepEqual(s.stories[1]!.held, { by: "s-run", paths: ["scripts/a.ts", "src/"] });
      assert.equal(s.parallel, 2);
      assert.equal(s.workers, "parallel 2: up to 8 workers at once (MAX_WORKERS 4 per slot)");
      assert.match(runnerLine(s), /, at s-stop \(held\), held for s-run: scripts\/a\.ts, src\/, 2 stories merged in this run; parallel 2: up to 8 workers at once \(MAX_WORKERS 4 per slot\)$/);
    });

    it("shows the workers line for any parallel above 1", () => {
      const s = status();
      const three = { ...s, parallel: 3, workers: workersLine(3, 4) };
      assert.match(runnerLine(three), /, 2 stories merged in this run; parallel 3: up to 12 workers at once \(MAX_WORKERS 4 per slot\)$/);
      assert.equal(runnerLine({ ...three, running: false }), "not running; parallel 3: up to 12 workers at once (MAX_WORKERS 4 per slot)");
    });

    it("shows the load log's last sample on its own line after the lock line", () => {
      writeSamples(sample("2026-12-06T10:00:00.000Z", ["load"]), sample("2026-12-06T10:05:00.000Z"));
      const s = status();
      assert.deepEqual(s.load, { at: "2026-12-06T10:05:00.000Z", line: "memory 12.5 GB available of 32 GB, no swap, load 3.4 on 12 cores", overloaded: [], units: null });
      const lines = runnerLine(s).split("\n");
      assert.equal(lines.length, 2);
      assert.match(lines[0]!, /^running, pid /);
      assert.match(lines[1]!, /^load at \d\d:\d\d: memory 12\.5 GB available of 32 GB, no swap, load 3\.4 on 12 cores$/);
    });

    it("gives the units running and their memory from a sample that scanned the checkouts", () => {
      writeSamples({ ...sample("2026-12-06T10:05:00.000Z"), units: 2, checkoutKb: { main: GB, "run/r": GB, "unit/r.U1": GB, "unit/r.U2": 2 * GB } });
      assert.deepEqual(status().load?.units, { running: 2, kb: 3 * GB });
    });

    it("names the signal an overloaded sample tripped", () => {
      writeSamples(sample("2026-12-06T10:05:00.000Z", ["swap-in"]));
      const s = status();
      assert.deepEqual(s.load?.overloaded, ["swap-in"]);
      assert.match(runnerLine(s).split("\n")[1]!, /^load at \d\d:\d\d: .+; overloaded: swap-in$/);
    });

    it("gives no load with no sample file", () => {
      const s = status();
      assert.equal(s.load, null);
      assert.equal(runnerLine(s).split("\n").length, 1);
    });

    it("shows the lock's stale-code note on its own line after the lock line, before the load line", () => {
      writeLock(root, { pid: process.pid, started: "2026-12-06T10:00:00.000Z", merged: ["a"], stories: ["s-run"], stale: { by: "s-a", files: ["scripts/lib/x.ts", "scripts/run-queue.ts"] } });
      writeSamples(sample("2026-12-06T10:05:00.000Z"));
      const s = status();
      const line = "runner code changed since launch (by s-a: scripts/lib/x.ts, scripts/run-queue.ts); reload to pick it up";
      assert.deepEqual(s.staleCode, { by: "s-a", files: ["scripts/lib/x.ts", "scripts/run-queue.ts"], line });
      const lines = runnerLine(s).split("\n");
      assert.equal(lines.length, 3);
      assert.match(lines[0]!, /^running, pid /);
      assert.equal(lines[1], line);
      assert.match(lines[2]!, /^load at /);
    });

    it("counts the snapshots origin lacks, and shows them on their own line before the load line when above 0", () => {
      writeSamples(sample("2026-12-06T10:05:00.000Z"));
      const asked: string[] = [];
      const s = status({ backupBehind: (r) => (asked.push(r), 2) });
      assert.deepEqual(asked, [root]);
      assert.equal(s.backupBehind, 2);
      const lines = runnerLine(s).split("\n");
      assert.equal(lines.length, 3);
      assert.equal(lines[1], "backlog backup: origin is 2 snapshots behind");
      assert.match(lines[2]!, /^load at /);
      assert.equal(runnerLine({ ...s, backupBehind: 1 }).split("\n")[1], "backlog backup: origin is 1 snapshot behind");
    });

    it("counts the snapshots origin lacks with the git it is given", () => {
      const run = mockGit({ "rev-parse": gitFail("fatal: not a git repository"), "for-each-ref": "refs/backlog/state c2\nrefs/backlog/origin c1\n", "rev-list": "3\n" });
      assert.equal(runnerStatus(root, ENV, 0, { git: run }).backupBehind, 3);
      assert.ok(gitCalls(run).includes("rev-list --count c2 --not c1"), gitCalls(run).join("; "));
    });

    it("gives no backup line when origin lacks no snapshot, or the clone has none", () => {
      const s = status();
      for (const backupBehind of [null, 0]) assert.doesNotMatch(runnerLine({ ...s, backupBehind }), /backlog backup/);
    });

    it("gives no stale-code note and no line for a lock without one", () => {
      const s = status();
      assert.equal(s.staleCode, null);
      assert.doesNotMatch(runnerLine(s), /runner code changed/);
    });

    it("carries the lock's fired mark while the runner runs, and null for a lock without one or no runner", () => {
      assert.equal(status().stopAfterFired, null);
      writeLock(root, { pid: process.pid, started: "2026-12-06T10:00:00.000Z", merged: [], stories: ["s-run"], stopAfter: "s-run" });
      assert.equal(status().stopAfterFired, "s-run");
      writeLock(root, { pid: 0, started: null, merged: [], stories: [], stopAfter: "s-run" });
      assert.equal(status().stopAfterFired, null);
    });

    describe("stop lines", () => {
      const NOW = new Date("2026-12-06T12:00:00.000Z");
      const stopLines = (keys: Partial<RunnerSettings>, running = true, fired: string | null = null): string[] => {
        const s = status();
        return runnerLine({ ...s, settings: { ...SETTINGS, ...keys }, running, stopAfterFired: fired }, NOW).split("\n").slice(1);
      };

      it("shows a future stopAt as stop at", () => {
        assert.match(stopLines({ stopAt: "2026-12-06T18:00:00.000Z" })[0]!, /^stop at \d{4}-\d\d-\d\d \d\d:\d\d /);
      });

      it("shows a passed stopAt as stopping at while the runner runs, stop at otherwise", () => {
        assert.match(stopLines({ stopAt: "2026-12-06T08:00:00.000Z" })[0]!, /^stopping at /);
        assert.match(stopLines({ stopAt: "2026-12-06T08:00:00.000Z" }, false)[0]!, /^stop at /);
      });

      it("shows a stopAfter waiting, under way and fired", () => {
        assert.deepEqual(stopLines({ stopAfter: "s-later" }), ["stop after s-later (waiting)"]);
        assert.deepEqual(stopLines({ stopAfter: "s-run" }), ["stopping after s-run"]);
        assert.deepEqual(stopLines({ stopAfter: "s-gone" }, true, "s-gone"), ["stopping after s-gone"]);
      });

      it("shows no line with neither key set", () => {
        assert.deepEqual(stopLines({}), []);
      });
    });

    it("marks a slot whose story sets reload in its front matter", () => {
      put({ ...story("s-run", "running", "e.md"), reload: true }, RUN);
      const s = status();
      assert.deepEqual(s.stories.map((x) => [x.id, x.reload]), [["s-run", true], ["s-stop", false]]);
    });

    it("marks a slot whose story's record sets skipRetro", () => {
      put({ ...story("s-run", "running", "e.md"), skipRetro: true }, RUN);
      const s = status();
      assert.deepEqual(s.stories.map((x) => [x.id, x.skipRetro]), [["s-run", true], ["s-stop", false]]);
    });

    it("reports no settings in the store, and no lock as not running", () => {
      world.settings = null;
      rmSync(join(root, "tmp", "state", "queues", "runner.lock"));
      setState("s-stop", PLAN);
      const s = status();
      assert.equal(s.running, false);
      assert.equal(s.pid, null);
      assert.deepEqual(s.stories, []);
      // With no runner, the story its file still says is running is idle: the next launch takes it up.
      assert.equal(runnerLine(s), "not running, idle with no slot: s-run (goes on at P2 on the next launch)");
      assert.deepEqual(s.merged, []);
      assert.equal(s.settings, null);
      assert.equal(s.reload, null);
      assert.equal(s.canResume, false);
    });

    it("reports a runner lock that does not parse, on its own line after the lock line", () => {
      write(lockPath(root), "{\n");
      const s = status();
      assert.equal(s.running, false);
      assert.equal(s.pid, null);
      assert.match(s.lockError ?? "", /runner\.lock is not usable: pid: /);
      const lines = runnerLine(s).split("\n");
      assert.match(lines[0]!, /^not running/);
      assert.equal(lines[1], `runner lock: unusable: ${s.lockError}`);
    });

    it("gives no lock error for a lock that reads, or for no lock", () => {
      assert.equal(status().lockError, null);
      rmSync(lockPath(root));
      const s = status();
      assert.equal(s.lockError, null);
      assert.doesNotMatch(runnerLine(s), /runner lock/);
    });

    it("reads the stories from a backlog it is given, not one it loads from the root", () => {
      const loaded = loadBacklog(root, new Date());
      const given = { ...loaded, stories: loaded.stories.map((x) => (x.id === "s-run" ? { ...x, epic: "given.md" } : x)) };
      assert.equal(status({ backlog: given }).stories[0]!.epic, "given.md");
      assert.equal(status().stories[0]!.epic, "e.md");
    });
  });

  describe("listLogs and readLog", () => {
    beforeEach(setUp);
    afterEach(tearDown);

    it("lists the three kinds, the runner's first, and no other log", () => {
      const logs = listLogs(root);
      assert.equal(logs[0]!.name, "runner");
      assert.deepEqual(logs.map((l) => l.name).sort(), ["optimize/s-a", "phase/s-run/P1", "runner"]);
      assert.deepEqual(logs.map((l) => l.kind).sort(), ["optimize", "phase", "runner"]);
    });

    it("lists and reads a cloud story's watcher log", () => {
      write(cloudLogPath(root, "s-cloud"), "watching\n");
      const log = listLogs(root).find((l) => l.name === "cloud/s-cloud");
      assert.equal(log?.kind, "cloud");
      assert.equal(log?.label, "cloud s-cloud");
      assert.deepEqual(readLog(root, "cloud/s-cloud", 0), { text: "watching\n", from: 0, size: 9 });
    });

    it("refuses any name the list does not give", () => {
      assert.equal(readLog(root, "../x", 0), null);
      assert.equal(readLog(root, runnerLogPath(root), 0), null);
      assert.equal(readLog(root, "phase/s-run/agent-x", 0), null);
      assert.equal(readLog(root, "optimize/../../runner", 0), null);
    });

    it("reads from an offset, the tail past max, and from 0 past the end", () => {
      write(runnerLogPath(root), "0123456789");
      assert.deepEqual(readLog(root, "runner", 4), { text: "456789", from: 4, size: 10 });
      assert.deepEqual(readLog(root, "runner", 0, 3), { text: "789", from: 7, size: 10 });
      assert.deepEqual(readLog(root, "runner", 50), { text: "0123456789", from: 0, size: 10 });
      assert.deepEqual(readLog(root, "phase/s-run/P1", 0), { text: "conductor\n", from: 0, size: 10 });
    });

    it("lists a story optimize-x's watcher log once, as cloud/optimize-x", () => {
      write(cloudLogPath(root, "optimize-x"), "watching\n");
      assert.deepEqual(listLogs(root).map((l) => l.name).sort(), ["cloud/optimize-x", "optimize/s-a", "phase/s-run/P1", "runner"]);
    });
  });
});
