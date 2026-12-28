import assert from "node:assert/strict";
import { rmSync } from "node:fs";
import { join } from "node:path";
import { afterEach, beforeEach, describe, it } from "node:test";
import type { MainCheckout } from "./checkouts.ts";

import { forgetStore } from "./backlog-store-for.ts";
import { replay } from "./git-replay.ts";
import { seedCloud } from "./backlog-store-seed.ts";
import { GB, PLANNER, SCENES, SETTINGS, TWO, setUp, story, type StatusWorld, write } from "./git-scenes/runner-status.ts";
import { type RunnerSettings } from "./run-queue-settings.ts";
import { cloudLogPath } from "./run-story-record.ts";
import { logStamp } from "./run-queue-args.ts";
import { holderOf } from "./live-process.mjs";
import { lockPath, type RunnerLock, runnerLogPath, writeLock } from "./runner-lock.ts";
import { listLogs, readLog, runnerLine, type RunnerStatus } from "./runner-status.ts";
import { tempCheckout } from "./temp-checkout.ts";

/** The status cases outside a repo, replayed once for the tests below. */
let replayed: ReturnType<typeof replay<typeof SCENES.scenes, "statuses">> | null = null;
const statuses = () => (replayed ??= replay(SCENES, "statuses"));
const cases = () => statuses().result.cases;

const COMMON_DIR = "rev-parse --path-format=absolute --git-common-dir";

describe("runner-status", () => {
  describe("runnerStatus", () => {
    it("reads the lock, a slot per story under way, the settings and the stops", () => {
      const { result: s, calls } = cases().base;
      // Its git finds no main checkout, for the load log and for the usage; no claim asks for a branch tip.
      assert.deepEqual(calls, [COMMON_DIR, COMMON_DIR]);
      const { running, pid, started, merged, stories, settings, reload, stops, canResume, parallel, cloud, load, staleCode, lockError } = s;
      assert.deepEqual({ running, pid, started, merged, settings, reload, stops, canResume, parallel, cloud, load, staleCode, lockError }, {
        running: true,
        pid: process.pid,
        started: "2026-12-06T10:00:00.000Z",
        merged: ["a", "b"],
        settings: SETTINGS,
        reload: null,
        stops: [{ id: "s-stop", reason: "a failed check" }],
        canResume: true,
        parallel: 1,
        cloud: [],
        load: null,
        staleCode: null,
        lockError: null,
      });
      assert.deepEqual(stories, [
        { id: "s-run", epic: "e.md", status: "running", step: null, phase: "2", size: 3, cap: 6, done: null, rest: true, stop: null, held: null, park: null, reload: false, global: false, areas: [], skipRetro: false, paused: false, pauseNow: false, endedNow: false, since: null, wait: null },
        { id: "s-stop", epic: null, status: "planned", step: null, phase: "1", size: 3, cap: 6, done: null, rest: false, stop: { reason: "a failed check" }, held: null, park: null, reload: false, global: false, areas: [], skipRetro: false, paused: false, pauseNow: false, endedNow: false, since: null, wait: null },
      ]);
      // The whole text: no load, stale-code, backup, lock, stop or session line follows the lock line.
      assert.match(runnerLine(s), new RegExp(`^running, pid ${process.pid} since .+, at s-run \\(P2 of ~3 \\(rest\\)\\), at s-stop \\(stopped at taking up\\), 2 stories merged in this run$`));
    });

    it("lists a story in the cloud, with its watcher, after the lock line", () => {
      const s = cases().cloud.result;
      assert.deepEqual(s.cloud.map((v) => [v.id, v.watcher, v.watching]), [["s-cloud", process.pid, true], ["s-lost", null, false]]);
      assert.deepEqual(s.cloud[1]!.seen, { tip: "abc", status: "running", step: null, phase: "1", stop: null, at: "2026-12-06T09:40:00Z" });
      assert.deepEqual(runnerLine(s).split("\n").slice(1), [
        `cloud: s-cloud https://example.invalid/s, fired 2026-12-06T09:00:00Z, watcher ${process.pid}, branch not seen`,
        "cloud: s-lost https://example.invalid/t, fired 2026-12-06T09:30:00Z, watcher not watched, branch P1",
      ]);
    });

    it("names the memory guard's stops of the last 24 hours after the load and the advice, and nothing with none", () => {
      const { result: s } = cases().base;
      const advice = { since: null, verdict: "hold" as const, line: "hold: calm", rows: [], idleLine: "no story under way: calm", heavyLine: "", failures: false };
      const load = { at: "2026-12-06T10:00:00.000Z", line: "memory 20.0 GB available of 31 GB", overloaded: [], units: null, advice, guard: null, machineStops: [] };
      const lines = (guard: typeof load.guard | { stops: number; reasons: string; last: string }) => runnerLine({ ...s, cloud: [], load: { ...load, guard } }).split("\n").filter((l) => /^(load at|parallel|no story|memory guard)/.test(l));
      assert.deepEqual(lines(null).map((l) => l.split(" ")[0]), ["load", "parallel:", "no"]);
      const [, , , guardLine] = lines({ stops: 2, reasons: "floor 2", last: "2026-12-06T09:30:00.000Z" });
      assert.match(guardLine ?? "", /^memory guard: 2 stops \(floor 2\) in the last 24 h, the last at \d\d:\d\d$/);
      // With the advice's mark set, the stops are counted from it, and the line says so.
      const marked = runnerLine({ ...s, cloud: [], load: { ...load, advice: { ...advice, since: "2026-12-06T09:00:00.000Z" }, guard: { stops: 1, reasons: "floor 1", last: "2026-12-06T09:30:00.000Z" } } });
      assert.match(marked, /^memory guard: 1 stop \(floor 1\) since \d\d:\d\d, the last at \d\d:\d\d$/m);
    });

    it("lists a claimed story in the Session block after the cloud lines, and not as idle", () => {
      const { s, calls } = replay(SCENES, "claimed").result;
      assert.deepEqual(calls, [COMMON_DIR, "rev-parse --verify --quiet --short refs/heads/run/s-session", COMMON_DIR, COMMON_DIR, "for-each-ref --format=%(refname) %(objectname) refs/backlog/state refs/backlog/origin"]);
      // The repo has no backup snapshot, so the count finds none.
      assert.equal(s.backupBehind, null);
      // A claimed story carries its file's facts, as a slot does, for its card's badges.
      assert.deepEqual(s.sessionBuilds.map((v) => [v.id, v.story?.id, v.story?.status]), [["s-session", "s-session", "running"]]);
      assert.deepEqual(s.idle, []);
      const lines = runnerLine(s).split("\n");
      assert.match(lines.at(-2)!, /^cloud: s-cloud /);
      assert.match(lines.at(-1)!, /^session: s-session sessions session_s-session, claimed .+, stop: its worktree is missing$/);
    });

    it("throws the store's error, naming the record, when a record does not parse", () => {
      const { name, message } = cases().badRecord.result;
      assert.equal(name, "StoreRecordError");
      assert.match(message, /^the stored story s-bad is not valid: /);
    });

    it("shows a finishing story's end step from the lock", () => {
      const s = cases().finishingStep.result;
      assert.equal(s.stories[0]!.step, "retro");
      assert.match(runnerLine(s), /, at s-run \(retro\), /);
    });

    it("gives a story's stage time: its last command that moves it on, or the lock's later step time", () => {
      const { applied, heldAt, marked, later, earlier } = cases().stageTime.result;
      assert.deepEqual(applied, [true, true]);
      assert.equal(marked, heldAt, "the skip-retro mark leaves the stage as it was");
      assert.equal(later, "2999-01-01T00:00:00.000Z");
      assert.equal(earlier, heldAt, "an earlier step time loses to a later command");
    });

    it("shows each story by its stage alone: no --status line holds the status finishing", () => {
      const s = cases().byStage.result;
      const line = runnerLine(s);
      assert.match(line, /, at s-run \(retro\), idle with no slot: s-idle \(awaiting slot at merge\), 0 stories merged/);
      assert.match(line, /\ncloud: s-cloud .+, branch merging$/);
      assert.doesNotMatch(line.replace(/s-[a-z]+/g, "<id>"), /finishing/);
    });

    it("lists a story set down between steps with no stop as idle, at the end step it goes on at", () => {
      const { s, stopped } = cases().idleBetween.result;
      assert.deepEqual(s.idle.map((x) => [x.id, x.step, x.phase]), [["s-idle", "retro", "1"], ["s-later", null, "2"]]);
      assert.match(runnerLine(s), /, idle with no slot: s-idle \(awaiting slot at retro\), s-later \(awaiting slot at P2\), 2 stories merged/);
      assert.equal(stopped.idle[0]!.step, "merge");
      assert.match(runnerLine(stopped), /^not running, idle with no slot: s-idle \(awaiting launch at merge\), /);
    });

    it("reads a pause's now and a phase ended partway (cut off, or its gate owed) into the stage", () => {
      const { applied, s } = cases().endedNow.result;
      assert.deepEqual(applied, [true, true]);
      assert.deepEqual([...s.stories, ...s.idle].map((x) => [x.id, x.pauseNow, x.endedNow]), [["s-run", true, false], ["s-stop", false, false], ["s-cut", false, true], ["s-owed", false, true], ["s-paused", true, false]]);
      assert.match(runnerLine(s), /, at s-run \(P2, pausing now\), at s-stop \(stopped at taking up\), idle with no slot: s-cut \(idle in P2 \(now\)\), s-owed \(idle in P2 \(now\)\), s-paused \(paused in P2 \(now\)\), 2 stories merged/);
    });

    it("lists an idle finishing story with a skipped retro entry at merge, not retro or optimize", () => {
      const s = cases().skippedRetro.result;
      assert.deepEqual(s.idle.map((x) => [x.id, x.step]), [["s-small", "merge"]]);
      assert.match(runnerLine(s), /idle with no slot: s-small \(awaiting slot at merge\)/);
    });

    it("takes each status in turn: a stop shows on every open story, and only a running or finishing one is idle", () => {
      const { stopped, s } = statuses().result.each;
      assert.deepEqual(stopped.stops.map((x) => x.id).sort(), ["s-finishing", "s-planned", "s-running", "s-todo"]);
      assert.deepEqual(stopped.idle, []);
      assert.deepEqual(s.stops, []);
      assert.deepEqual(s.idle.map((x) => [x.id, x.status, x.step]).sort(), [["s-finishing", "finishing", "retro"], ["s-running", "running", null]]);
      assert.match(runnerLine(s), /^not running, idle with no slot: s-finishing \(awaiting launch at retro\), s-running \(awaiting launch at P1\)$/);
    });

    it("shows a parked story's park on its slot and in the parked list, and an idle parked story not as idle", () => {
      const s = cases().parkedStory.result;
      assert.deepEqual(s.stories[0]!.park, { on: "story", park: TWO });
      assert.deepEqual(s.idle, []);
      assert.deepEqual(s.parked.map((p) => [p.id, p.on, p.park]), [["s-idle", "story", TWO], ["s-run", "story", TWO]]);
      assert.match(runnerLine(s), /, at s-run \(P2 of ~3 \(rest\)\), parked \(phase, phase P2\), at s-stop \(stopped at taking up\), parked: s-idle \(phase, phase P2\), s-run \(phase, phase P2\), 2 stories merged/);
    });

    it("shows a parked epic in the parked list, and on its story's slot as its epic's, and a parked stopped story in the stops and the parked list", () => {
      const s = cases().parkedEpic.result;
      assert.deepEqual(s.stops, [{ id: "s-stop", reason: "a failed check" }]);
      assert.deepEqual(s.stories[1]!.park, { on: "story", park: PLANNER });
      assert.deepEqual(s.stories[0]!.park, { on: "epic", park: PLANNER });
      assert.deepEqual(s.parked.map((p) => p.id), ["s-stop", "e.md"]);
      assert.match(runnerLine(s), /, at s-run \(P2 of ~3 \(rest\)\), parked \(planner\) on its epic, at s-stop \(stopped at taking up\), parked \(planner\), parked: s-stop \(planner\), epic e\.md \(planner\), 2 stories merged/);
    });

    it("shows a held slot, and the workers line when parallel is 2", () => {
      const s = cases().held.result;
      assert.deepEqual(s.stories[1]!.held, { by: "s-run", paths: ["scripts/a.ts", "src/"] });
      assert.match(runnerLine(s), /, at s-stop \(held\), held for s-run: scripts\/a\.ts, src\/, 2 stories merged in this run; parallel 2: up to 8 workers at once \(MAX_WORKERS 4 per slot\)$/);
      assert.equal(runnerLine({ ...s, running: false }), "not running; parallel 2: up to 8 workers at once (MAX_WORKERS 4 per slot)");
      assert.match(runnerLine({ ...s, host: "box" }), /^running, pid \d+ on host box \(not checked from here\) since /, "a runner on another machine says where");
    });

    it("shows the load log's last sample on its own line after the lock line, the advice on parallel after it, and the samples with no story under way last", () => {
      const s = cases().load.result;
      const idleLine = "no story under way: no time measured in 24h";
      const advice = { since: null, verdict: "hold", line: "hold: no time measured at 1 story in 24h, needs 2h 00m", rows: [{ stories: 1, others: 0, seconds: 0, overShare: 0, memorySamples: 0, guardStops: 0, slotBusy: 0, waitP90Ms: 0, waitRuns: 0 }], idleLine, heavyLine: "no heavy runs in 24h", failures: false };
      assert.deepEqual(s.load, { at: "2026-12-06T10:05:00.000Z", line: "memory 12.5 GB available of 32 GB, no swap, load 3.4 on 12 cores", overloaded: [], units: null, advice, guard: null, machineStops: [] });
      assert.match(runnerLine(s), new RegExp(`^running, pid [^\\n]+\\nload at \\d\\d:\\d\\d: memory 12\\.5 GB available of 32 GB, no swap, load 3\\.4 on 12 cores\\nparallel: hold: no time measured at 1 story in 24h, needs 2h 00m\\n${idleLine}$`));
    });

    it("lists the machine's other runners with what each is at, a line for each, and tells them what this one is at", () => {
      const { s, own, idle, left } = cases().otherRunners.result;
      const started = "2026-12-06T09:00:00.000Z";
      const clone = (project: string) => join(statuses().root, "tmp", "clones", project);
      assert.deepEqual(s.otherRunners, [
        { project: "acme", root: clone("acme"), host: null, started, stories: [{ id: "login-form", stage: "P2" }, { id: "search", stage: "retro" }], idle: null },
        { project: "tools", root: clone("tools"), host: null, started, stories: [], idle: "parallel 0 starts no story" },
      ]);
      const since = logStamp(new Date(started));
      assert.deepEqual(runnerLine(s).split("\n").slice(1), [
        `other runner: acme (${clone("acme")}), running since ${since}: at login-form (P2), search (retro)`,
        `other runner: tools (${clone("tools")}), running since ${since}: parallel 0 starts no story`,
      ]);
      assert.deepEqual(own, { stories: [{ id: "s-run", stage: "P2 (rest)" }, { id: "s-stop", stage: "stopped at taking up" }], idle: null });
      assert.deepEqual([idle, left], [{ stories: [], idle: "no ready story" }, []]);
    });

    it("names the signal an overloaded sample tripped, and the units running and their memory from a sample that scanned the checkouts", () => {
      const s = cases().overloaded.result;
      assert.deepEqual([s.load?.overloaded, s.load?.units, s.load?.advice.line], [["swap-in"], { running: 2, kb: 3 * GB }, "hold: no time measured at 1 story in 24h, needs 2h 00m"]);
      assert.match(runnerLine(s).split("\n")[2]!, /^load at \d\d:\d\d: .+; overloaded: swap-in$/);
    });

    it("names a stop of the machine or the runner, with its start and length, right after the lock line, and one still open", () => {
      const s = cases().overloaded.result;
      const from = "2026-12-06T08:05:00.000Z";
      assert.deepEqual(s.load?.machineStops, [{ from, to: "2026-12-06T10:05:00.000Z", stories: ["s-run"] }]);
      const stamp = logStamp(new Date(from));
      assert.equal(runnerLine(s).split("\n")[1], `the machine or the runner stopped for 2h 00m from ${stamp}, with s-run under way`);
      const open = { ...s, load: { ...s.load!, machineStops: [{ from, to: null, stories: ["s-run"] }] } };
      assert.equal(runnerLine(open, new Date("2026-12-06T11:10:00.000Z")).split("\n")[1], `the machine or the runner has been stopped for 3h 05m, since ${stamp}, with s-run under way`);
    });

    it("shows the lock's stale-code note on its own line after the lock line, before the load line", () => {
      const s = cases().staleCode.result;
      const line = "runner code changed since launch (by s-a: scripts/lib/x.ts, runner/src/run-queue.ts); reload to pick it up";
      assert.deepEqual(s.staleCode, { by: "s-a", files: ["scripts/lib/x.ts", "runner/src/run-queue.ts"], line });
      const lines = runnerLine(s).split("\n");
      assert.equal(lines[1], line);
      assert.match(lines.slice(2).join("\n"), /^load at [^\n]+\nparallel: [^\n]+\nno story under way: [^\n]+$/);
    });

    it("gives the events origin lacks past the backup's limits, on their own line before the load line, and none under them", () => {
      const { s, asked, under, old } = cases().backupCount.result;
      assert.deepEqual(asked, [statuses().root]);
      const lines = runnerLine(s).split("\n");
      assert.equal(lines[1], `backlog backup: origin lacks 52 events, the oldest from ${logStamp(new Date("2026-12-06T09:00:00.000Z"))}`);
      assert.match(lines.slice(2).join("\n"), /^load at [^\n]+\nparallel: [^\n]+\nno story under way: [^\n]+$/);
      assert.doesNotMatch(runnerLine({ ...s, backupBehind: null }), /backlog backup/);
      assert.deepEqual([under, old], [null, { events: 1, oldest: "2026-12-06T09:00:00.000Z" }]);
    });

    it("reads the events origin lacks with the git it is given", () => {
      const { behind, calls } = replay(SCENES, "behind").result;
      assert.deepEqual(behind, { events: 3, oldest: "2026-11-02T09:00:00.000Z" });
      assert.ok(calls.some((c) => c.startsWith("ls-tree ")), calls.join("; "));
    });

    it("carries the lock's fired mark while the runner runs, and null for a lock without one or no runner", () => {
      assert.deepEqual(cases().fired.result, [null, "s-run", null]);
    });

    it("names a story that waits in its slot on its slot, and why the runner idles on its own line after the lock line, only while it runs", () => {
      const { waiting, idle, stopped } = cases().idleWait.result;
      assert.deepEqual([waiting.stories[0]!.wait, waiting.idleReason], ["for the driver session", null]);
      assert.match(runnerLine(waiting), /^running, [^\n]+, at s-run \(P2 of ~3 \(rest\)\), waiting for the driver session, 0 stories merged in this run$/);
      assert.deepEqual([idle.stories, idle.idleReason], [[], "parallel 0 starts no story"]);
      assert.deepEqual(runnerLine(idle).split("\n").slice(1), ["idle: parallel 0 starts no story"]);
      assert.equal(stopped, null);
    });

    describe("stop lines", () => {
      const NOW = new Date("2026-12-06T12:00:00.000Z");
      const stopLines = (keys: Partial<RunnerSettings>, running = true, fired: string | null = null): string[] => {
        const s = cases().base.result;
        return runnerLine({ ...s, settings: { ...SETTINGS, ...keys }, running, stopAfterFired: fired }, NOW).split("\n").slice(1);
      };

      it("words each stop by the runner's state, the stories under way and the fired mark", () => {
        assert.deepEqual(stopLines({ stopAt: "2026-12-06T08:00:00.000Z", stopAfter: "s-run" }).map((l) => l.replace(/ \d{4}.*/, "")), ["stopping at", "stopping after s-run"]);
        assert.match(stopLines({ stopAt: "2026-12-06T08:00:00.000Z" }, false)[0]!, /^stop at \d{4}-\d\d-\d\d \d\d:\d\d /);
        assert.deepEqual(stopLines({ stopAfter: "s-gone" }, true, "s-gone"), ["stopping after s-gone"]);
      });
    });

    it("marks a slot whose story sets reload in its front matter, or whose record sets skipRetro", () => {
      const s = cases().reload.result;
      assert.deepEqual(s.stories.map((x) => [x.id, x.reload, x.skipRetro]), [["s-run", true, true], ["s-stop", false, false]]);
    });

    it("reports no settings in the store, and no lock as not running", () => {
      const s = cases().noSettings.result;
      const { running, pid, stories, merged, settings, reload, canResume, lockError } = s;
      assert.deepEqual({ running, pid, stories, merged, settings, reload, canResume, lockError }, { running: false, pid: null, stories: [], merged: [], settings: null, reload: null, canResume: false, lockError: null });
      // With no runner, the story its file still says is running is idle: the next launch takes it up.
      assert.equal(runnerLine(s), "not running, idle with no slot: s-run (awaiting launch at P2)");
    });

    it("reports a runner lock that does not parse, on its own line after the lock line", () => {
      const s = cases().badLock.result;
      assert.deepEqual([s.running, s.pid], [false, null]);
      assert.match(s.lockError ?? "", /runner\.lock is not usable: pid: /);
      assert.equal(runnerLine(s).split("\n")[1], `runner lock: unusable: ${s.lockError}`);
    });

    it("reads the stories from a backlog it is given, not one it loads from the root", () => {
      const { given, loaded } = cases().givenBacklog.result;
      assert.equal(given.stories[0]!.epic, "given.md");
      assert.equal(loaded.stories[0]!.epic, "e.md");
    });
  });

  describe("the cloud against cloudCap", () => {
    let root: MainCheckout;
    let w: StatusWorld;
    const URL = "https://example.invalid/s";
    const FIRED = "2026-12-06T09:00:00Z";
    const held = { by: ["s-run"], why: "epic e.md under way", since: "2026-12-06T09:30:00.000Z", ceiling: null };
    /** The world `setUp` makes, with `cloudCap` set, a story the runner launched, one launched by hand and one the runner launched whose launch is held. */
    const cloudWorld = (cloudCap: number, lock: Partial<RunnerLock>): void => {
      w.settings = { ...SETTINGS, cloudCap };
      for (const id of ["s-auto", "s-hand", "s-wait"]) w.put(story(id, "todo", null));
      seedCloud(root, "s-auto", { session: "s1", url: URL, fired: FIRED });
      seedCloud(root, "s-hand", { session: "s2", url: URL, fired: FIRED });
      seedCloud(root, "s-wait", { held });
      writeLock(root, { ...holderOf(process.pid), started: "2026-12-06T10:00:00.000Z", merged: [], stories: ["s-run"], ...lock });
    };
    const cloudLinesOf = (s: RunnerStatus): string[] => runnerLine(s).split("\n").filter((l) => l.startsWith("cloud: "));
    beforeEach(() => {
      root = tempCheckout("runner-status-");
      // Outside a repo git finds no main checkout, for the load log and the usage, as the replayed cases' git does.
      w = setUp(root, () => ({ ok: false, out: "fatal: not a git repository", reason: "other" }));
    });
    afterEach(() => {
      forgetStore(root);
      rmSync(root, { recursive: true, force: true });
    });

    it("prints the lines it printed before while cloudCap is 0 and the runner launched none", () => {
      cloudWorld(0, {});
      const s = w.status();
      assert.deepEqual([s.cloudCap, s.cloudStop, s.cloud.map((c) => c.byRunner)], [0, null, [false, false, false]]);
      assert.deepEqual(cloudLinesOf(s), [
        `cloud: s-auto ${URL}, fired ${FIRED}, watcher not watched, branch not seen`,
        `cloud: s-hand ${URL}, fired ${FIRED}, watcher not watched, branch not seen`,
        "cloud: s-wait held for s-run (epic e.md under way) since 2026-12-06T09:30:00.000Z, watcher not watched",
      ]);
    });

    it("counts each open story in the cloud against cloudCap as the runner does, marks the runner's launches and names why they stopped", () => {
      // A story the runner launched that has landed (`s-gone`) is in the lock, not in the cloud; one whose record is left behind (`s-left`, no file) is listed, not counted.
      cloudWorld(2, { cloudLaunched: ["s-auto", "s-gone", "s-wait"], cloudStop: { seq: 1, why: "the fire failed: HTTP 500" } });
      seedCloud(root, "s-left", { session: "s3", url: URL, fired: FIRED });
      const s = w.status();
      assert.deepEqual([s.cloudCount, s.cloudCap, s.cloudStop], [3, 2, "the fire failed: HTTP 500"]);
      assert.deepEqual(s.cloud.map((c) => [c.id, c.byRunner]), [["s-auto", true], ["s-hand", false], ["s-left", false], ["s-wait", true]]);
      assert.deepEqual(runnerLine(s).split("\n").slice(1), [
        "cloud: 3 stories of cloudCap 2, full",
        "cloud: the runner's launches stopped: the fire failed: HTTP 500; set cloudCap to start them again",
        `cloud: s-auto ${URL}, fired ${FIRED}, watcher not watched, branch not seen, launched by the runner`,
        `cloud: s-hand ${URL}, fired ${FIRED}, watcher not watched, branch not seen`,
        `cloud: s-left ${URL}, fired ${FIRED}, watcher not watched, branch not seen`,
        "cloud: s-wait held for s-run (epic e.md under way) since 2026-12-06T09:30:00.000Z, watcher not watched, launched by the runner",
      ]);
    });

    it("counts an empty cloud while cloudCap is above 0, and marks none and names no stop once the runner stops", () => {
      w.settings = { ...SETTINGS, cloudCap: 3 };
      w.reseed();
      assert.deepEqual(cloudLinesOf(w.status()), ["cloud: 0 stories of cloudCap 3"]);
      cloudWorld(3, { cloudLaunched: ["s-auto"], cloudStop: { seq: 1, why: "the .env lacks CLOUD_TOKEN" } });
      rmSync(lockPath(root));
      const s = w.status();
      assert.deepEqual([s.running, s.cloudStop, s.cloud.map((c) => c.byRunner)], [false, null, [false, false, false]]);
      assert.deepEqual(cloudLinesOf(s)[0], "cloud: 3 stories of cloudCap 3, full");
      assert.equal(cloudLinesOf(s).some((l) => l.includes("launched by the runner") || l.includes("stopped")), false);
    });
  });

  describe("listLogs and readLog", () => {
    let root: MainCheckout;
    beforeEach(() => {
      root = tempCheckout("runner-status-");
      setUp(root);
    });
    afterEach(() => {
      forgetStore(root);
      rmSync(root, { recursive: true, force: true });
    });

    it("lists the three kinds, the runner's first, and no other log", () => {
      const logs = listLogs(root);
      assert.equal(logs[0]!.name, "runner");
      assert.deepEqual(logs.map((l) => [l.name, l.kind]).sort(), [["optimize/s-a", "optimize"], ["phase/s-run/P1", "phase"], ["runner", "runner"]]);
    });

    it("lists and reads a cloud story's watcher log, a story optimize-x's once, as cloud/optimize-x", () => {
      write(cloudLogPath(root, "s-cloud"), "watching\n");
      write(cloudLogPath(root, "optimize-x"), "watching\n");
      const logs = listLogs(root).map((l) => [l.name, l.kind, l.label]);
      assert.deepEqual(logs.filter(([, kind]) => kind !== "phase").sort(), [
        ["cloud/optimize-x", "cloud", "cloud optimize-x"],
        ["cloud/s-cloud", "cloud", "cloud s-cloud"],
        ["optimize/s-a", "optimize", "optimize s-a"],
        ["runner", "runner", "runner"],
      ]);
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
  });
});
