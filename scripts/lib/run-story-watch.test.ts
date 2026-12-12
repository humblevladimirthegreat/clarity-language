// The watcher of a story run in the cloud (`watchStory`): a held launch, the polls of the branch, each new tip's copy
// into the store, and its stops.
import assert from "node:assert/strict";
import type { spawn } from "node:child_process";
import { appendFileSync, mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { afterEach, beforeEach, describe, it } from "node:test";
import type { StoryState } from "./backlog.ts";
import type { CloudHeld } from "./backlog-record.ts";
import { branchFileText } from "./backlog-store-branch.ts";
import { forgetStore, storeFor } from "./backlog-store-for.ts";
import { SEED_AT, seedCloud, seedState } from "./backlog-store-seed.ts";
import type { MainCheckout } from "./checkouts.ts";
import type { Life } from "./run-queue-life.ts";
import { git as realGit } from "./git-run.ts";
import { cloudOf, cloudViews } from "./run-story-cloud.ts";
import { landByHand } from "./run-story-land.ts";
import { watcherPid } from "./run-story-record.ts";
import { FAKE_COMMIT, inEpic, type Known, PHASES, put, putEpic, RETRO, type StorySpec, watchFakes } from "./run-story-watch-fakes.ts";
import { restartWatcher, watchStory } from "./run-story-watch.ts";
import { STORE_RESTART_ENV } from "./run-story-restart.ts";
import { tempCheckout } from "./temp-checkout.ts";
import { testBareRepo, testRepo } from "./test-repo.ts";
import { phaseName, storyId } from "./plan-paths.ts";
import { phaseStep } from "./backlog-schemas.ts";

describe("run-story watcher", () => {
  let root: MainCheckout;
  let known: Known = new Map();

  const SESSION = { session: "session_w", url: "https://claude.ai/code/session_w" };
  const FIRED = "2026-12-07T10:00:00.000Z";
  const RECORD_FILE = "docs/plans/run-state/w/record.json";

  beforeEach(() => {
    root = tempCheckout("run-story-watch-");
    known = new Map();
    put(root, known, []);
    seedCloud(root, "w", { fired: FIRED });
  });

  afterEach(() => {
    forgetStore(root);
    rmSync(root, { recursive: true, force: true });
  });

  const noMainRewrite = (calls: string[][]): void => {
    for (const args of calls) assert.ok(args[0] !== "pull" && args[0] !== "rebase", `git ${args.join(" ")}`);
  };

  /** Story `w` held for its sibling `x` of the ready epic `e.md`, with `--ceiling 30`; `x` with `xSpec`. */
  const heldBy = (xSpec: StorySpec = { status: "running" }): CloudHeld => {
    putEpic(root);
    put(root, known, [inEpic("w"), inEpic("x", xSpec)]);
    const held = { by: ["x"], why: "same epic as x", since: "2026-12-07T09:00:00.000Z", ceiling: 30 };
    seedCloud(root, "w", { held });
    return held;
  };

  /** A branch of `w` at `tip`, running phase P1 of its plan, with `more` in its state. */
  const running = (tip: string, more: StoryState = {}) => ({ tip, status: "running" as const, state: { phases: PHASES, phase: "1", ...more } });

  /** The store's records and how many events it holds. */
  const stored = () => ({ stories: storeFor(root).dump().stories, events: storeFor(root).events().length });

  /** What the watcher read of the branch's files: its fetches and its `show` calls. */
  const reads = (calls: string[][]): string[][] => calls.filter((a) => a[0] === "fetch" || a[0] === "show");

  it("stays held while its sibling is under way, checking locally, and rewrites by when it changes", async () => {
    const held = heldBy();
    const w = watchFakes({ tips: [null], branches: {}, ends: 3, onPause: (n) => n === 1 && put(root, known, [inEpic("y", { status: "running" })]) });
    await assert.rejects(watchStory(root, "w", w.deps), /end/);
    assert.deepEqual([w.fires, w.gitCalls], [[], []], "nothing fetched, pushed or fired");
    assert.deepEqual(cloudOf(root, "w"), { session: null, url: null, fired: null, held: { ...held, by: ["x", "y"] } });
    assert.equal(w.lines.filter((l) => /still held, now for x, y \(same epic as x\)/.test(l)).length, 1, "logged once, when by changed");
  });

  it("fires once its sibling is done: main and the branch pushed, the stored ceiling, the session filled, then the branch watch", async () => {
    heldBy({ status: "done" });
    const w = watchFakes({ tips: [null], branches: {}, ahead: 1 });
    await assert.rejects(watchStory(root, "w", w.deps), /end/);
    assert.deepEqual(w.fires, ["w --ceiling 30"]);
    assert.deepEqual(w.gitCalls.filter((a) => a[0] === "push"), [["push", "origin", "main"], ["push", "origin", `${FAKE_COMMIT}:refs/heads/run/w`]]);
    assert.deepEqual(cloudOf(root, "w"), { ...SESSION, fired: "2026-12-07T12:00:00.000Z" });
    assert.ok(w.gitCalls.some((a) => a[0] === "ls-remote"), "the branch loop runs");
    assert.ok(w.lines.some((l) => /watching run\/w on origin every 0s, session https:\/\/claude.ai\/code\/session_w/.test(l)));
    noMainRewrite(w.gitCalls);
  });

  it("writes stop and exits 3 without firing when the held story turns not ready", async () => {
    const held = heldBy();
    const w = watchFakes({ tips: [null], branches: {}, ends: 5, onPause: () => put(root, known, [inEpic("w", { after: ["ghost"] })]) });
    assert.equal(await watchStory(root, "w", w.deps), 3);
    assert.deepEqual(w.fires, []);
    assert.ok(!w.gitCalls.some((a) => a[0] === "ls-remote"));
    assert.ok(w.lines.some((l) => /held record STOPPED, not fired: .*after ghost \(no such story\)/.test(l)));
    const cloud = cloudOf(root, "w")!;
    assert.deepEqual([cloud.held, cloud.fired], [held, null]);
    assert.match(cloud.stop ?? "", /after ghost \(no such story\)/);
  });

  it("writes a failed fire into stop, exits 3 and never retries it", async () => {
    heldBy({ status: "done" });
    const w = watchFakes({ tips: [null], branches: {}, ends: 5, fire: () => ({ ok: false, message: "routine fire refused: HTTP 500" }) });
    assert.equal(await watchStory(root, "w", w.deps), 3);
    assert.equal(w.fires.length, 1);
    assert.ok(!w.gitCalls.some((a) => a[0] === "ls-remote"));
    assert.ok(w.lines.some((l) => /held record STOPPED: the fire failed: routine fire refused: HTTP 500; never retried/.test(l)));
    const cloud = cloudOf(root, "w")!;
    assert.equal(cloud.fired, null);
    assert.match(cloud.stop ?? "", /the fire failed: routine fire refused: HTTP 500/);
  });

  it("exits 0 once a cancel has taken the held story out of the cloud", async () => {
    heldBy();
    const w = watchFakes({ tips: [null], branches: {}, ends: 5, onPause: () => seedCloud(root, "w", null) });
    assert.equal(await watchStory(root, "w", w.deps), 0);
    assert.deepEqual([w.fires, w.gitCalls], [[], []]);
    assert.ok(w.lines.some((l) => /no cloud entry in the store any more/.test(l)));
  });

  it("--land refuses a held launch: not fired yet", async () => {
    heldBy();
    const w = watchFakes({ tips: ["aaa"], branches: { aaa: { tip: "aaa", status: "finishing", state: RETRO } } });
    assert.equal(await landByHand(root, "w", w.deps), 2);
    assert.ok(w.lines.some((l) => /w not landed: not fired yet/.test(l)));
    assert.deepEqual([w.merged, w.worktrees, w.gitCalls], [[], [], []]);
    assert.ok(cloudOf(root, "w")?.held);
  });

  it("exits 2 for a story that is not in the cloud, writing no pid", async () => {
    seedCloud(root, "w", null);
    const w = watchFakes({ tips: ["aaa"], branches: { aaa: running("aaa") } });
    assert.equal(await watchStory(root, "w", w.deps), 2);
    assert.deepEqual([w.gitCalls, watcherPid(root, "w")], [[], null]);
  });

  it("keeps its pid in the pid file while it runs, waits for the branch, and copies a new tip once, as the watcher", async () => {
    seedCloud(root, "w", { fired: "2026-12-07T11:45:00.000Z" });
    const before = stored().events;
    const pids: (number | null)[] = [];
    const w = watchFakes({ tips: [null, "aaa", "aaa", "aaa"], branches: { aaa: running("aaa") }, ends: 4, onPause: () => void pids.push(watcherPid(root, "w")) });
    await assert.rejects(watchStory(root, "w", w.deps), /end/);
    assert.equal(w.gitCalls.filter((a) => a[0] === "ls-remote").length, 4);
    assert.equal(w.gitCalls.filter((a) => a[0] === "fetch").length, 1);
    assert.deepEqual(pids, [777, 777, 777, 777]);
    assert.equal(watcherPid(root, "w"), null, "the pid file goes when the watcher ends");
    const record = storeFor(root).story(storyId("w"))!;
    assert.deepEqual(record.cloud, { ...SESSION, fired: "2026-12-07T11:45:00.000Z", tip: "aaa", copied: SEED_AT });
    assert.deepEqual(record.life, { status: "running", phases: PHASES, phase: "1", rest: false, finished: [] });
    const events = storeFor(root).events().slice(before);
    assert.deepEqual(events.map((e) => [e.by, e.command.kind]), [["watcher", "cloud-copied"]]);
    assert.deepEqual(cloudViews(root)[0]?.seen, { tip: "aaa", status: "running", step: null, phase: "1", stop: null, at: SEED_AT });
    assert.equal(w.lines.filter((l) => /status running, phase P1/.test(l)).length, 1);
    assert.equal(w.lines.filter((l) => /no run\/w on origin yet/.test(l)).length, 1);
    assert.equal(w.merged.length, 0);
  });

  it("copies one tip once: a watcher started again leaves the store's records and its event count as they were, and reads nothing", async () => {
    const branches = { aaa: running("aaa") };
    const first = watchFakes({ tips: ["aaa"], branches, files: { aaa: { log: "plan written\n" } }, ends: 2 });
    await assert.rejects(watchStory(root, "w", first.deps), /end/);
    const after = stored();
    assert.equal(cloudOf(root, "w")?.tip, "aaa");
    const again = watchFakes({ tips: ["aaa"], branches, files: { aaa: { log: "plan written\n" } }, ends: 2 });
    await assert.rejects(watchStory(root, "w", again.deps), /end/);
    assert.deepEqual(stored(), after);
    assert.deepEqual(reads(again.gitCalls), [], "the tip the store holds is not read again");
    assert.deepEqual(again.lines.filter((l) => / cloud: /.test(l)), [], "nor its log lines logged twice");
    assert.equal(again.lines.filter((l) => /run\/w at aaa: status running, phase P1/.test(l)).length, 1, "it says what the store holds");
  });

  it("keeps a spent entry the landing added to the store through the next tip's copy, after the branch's own", async () => {
    const P1 = { id: "runner-1", step: phaseStep(phaseName("1")), points: 2 };
    const landing = { id: "watcher-1", step: "rebase" as const, points: 1 };
    seedState(root, "w", { phases: PHASES, phase: "2", spent: [P1, landing] }, "running");
    seedCloud(root, "w", { fired: FIRED, tip: "aaa", copied: SEED_AT });
    const P2 = { id: "runner-2", step: phaseStep(phaseName("2")), points: 3 };
    const w = watchFakes({ tips: ["bbb"], branches: { bbb: { tip: "bbb", status: "running", state: { phases: PHASES, phase: "2", spent: [P1, P2] } } }, ends: 2 });
    await assert.rejects(watchStory(root, "w", w.deps), /end/);
    const record = storeFor(root).story(storyId("w"))!;
    assert.equal(record.cloud?.tip, "bbb");
    assert.deepEqual(record.life.spent, [P1, P2, landing]);
  });

  it("writes the session's log lines that are new at each tip into its own log, and all of them once the earlier ones are gone", async () => {
    const branches = { aaa: running("aaa"), bbb: running("bbb"), ccc: running("ccc"), ddd: running("ddd") };
    // The session keeps the log's last lines: at `bbb` the first is gone, at `ccc` nothing of `bbb`'s is left, `ddd` holds no log.
    const files = { aaa: { log: "one\ntwo\n" }, bbb: { log: "two\nthree\ntwo\n" }, ccc: { log: "five\nsix\n" } };
    const w = watchFakes({ tips: ["aaa", "bbb", "bbb", "ccc", "ddd"], branches, files, ends: 5 });
    await assert.rejects(watchStory(root, "w", w.deps), /end/);
    const cloud = w.lines.filter((l) => / cloud: /.test(l));
    assert.deepEqual(cloud, ["one", "two", "three", "two", "five", "six"].map((l) => `watch: w cloud: ${l}`));
    assert.equal(cloudOf(root, "w")?.tip, "ddd");
    assert.equal(w.gitCalls.filter((a) => a[0] === "fetch").length, 4, "one fetch a new tip");
  });

  it("bug O: reads the tip from ls-remote's stdout only: an SSH warning on stderr with no branch is no tip", async () => {
    const origin = testBareRepo();
    const clone = testRepo();
    // The ext transport runs this command as the connection, which, like ssh, prints a warning on stderr. Quoted, as
    // `git remote add` writes it: the `;` would start a comment in a bare value.
    const warns = `ext::sh -c echo% Warning:% Permanently% added% 'github.com'% to% the% list% of% known% hosts.>&2;git% %s% ${origin}`;
    appendFileSync(join(clone, ".git/config"), `[protocol "ext"]\n\tallow = always\n[remote "origin"]\n\turl = "${warns}"\n`);
    seedCloud(root, "w", { fired: "2026-12-07T11:50:00.000Z" });
    const w = watchFakes({ tips: [null], branches: {}, ends: 2, lsRemote: (args) => realGit(clone, ...args) });
    await assert.rejects(watchStory(root, "w", w.deps), /end/);
    assert.deepEqual(w.gitCalls.map((a) => a[0]), ["ls-remote", "ls-remote"], "nothing fetched");
    assert.equal(w.lines.filter((l) => /no run\/w on origin yet; waiting/.test(l)).length, 1);
  });

  it("bug J: records a stop and exits 3 when the branch is still not pushed 30 minutes after the fire", async () => {
    let minutes = 0;
    const fired = Date.parse(FIRED);
    const w = watchFakes({ tips: [null], branches: {}, ends: 10, onPause: () => void (minutes += 10), now: () => new Date(fired + minutes * 60_000) });
    assert.equal(await watchStory(root, "w", w.deps), 3);
    assert.equal(w.gitCalls.filter((a) => a[0] === "ls-remote").length, 5, "polls at 0, 10, 20 and 30 minutes wait; the one at 40 stops");
    assert.ok(w.lines.some((l) => /STOPPED: no run\/w on origin 30 minutes after the fire .*; session https:\/\/claude.ai\/code\/session_w/.test(l)));
    assert.match(cloudOf(root, "w")!.stop ?? "", /no run\/w on origin 30 minutes after the fire/);
  });

  it("records a stop naming the record file and zod's issue paths for a record that is no lifecycle of its status, and copies nothing", async () => {
    const state = { phase: 3, spent: [{ step: "retro", points: "2" }] } as unknown as StoryState;
    const w = watchFakes({ tips: ["aaa"], branches: { aaa: { tip: "aaa", status: "running", state } }, ends: 2 });
    assert.equal(await watchStory(root, "w", w.deps), 3);
    const logged = w.lines.find((l) => /STOPPED/.test(l)) ?? "";
    assert.match(logged, /origin\/run\/w at aaa: docs\/plans\/run-state\/w\/record\.json is not the story's record: the branch file's record is not valid: /);
    assert.match(logged, /spent\.0\.points: /);
    assert.match(logged, /[ ;.]phase: /);
    assert.match(logged, /; session https:\/\/claude.ai\/code\/session_w$/);
    assert.equal(w.merged.length, 0);
    const record = storeFor(root).story(storyId("w"))!;
    assert.deepEqual([record.cloud?.tip, record.life], [undefined, { status: "todo" }]);
    const stop = record.cloud?.stop ?? "";
    assert.match(stop, /origin\/run\/w at aaa: docs\/plans\/run-state\/w\/record\.json is not the story's record: /);
    assert.match(stop, /spent\.0\.points: /);
  });

  it("--land records a stop with zod's issue paths for a record that is no lifecycle of its status", async () => {
    const state = { phase: 3, spent: [{ step: "retro", points: "2" }] } as unknown as StoryState;
    const w = watchFakes({ tips: ["aaa"], branches: { aaa: { tip: "aaa", status: "finishing", state } }, ends: 2 });
    assert.equal(await landByHand(root, "w", w.deps), 3);
    const stop = cloudOf(root, "w")!.stop ?? "";
    assert.match(stop, /record is not valid: /);
    assert.match(stop, /spent\.0\.points: /);
    assert.match(stop, /[ ;.]phase: /);
    assert.equal(w.merged.length, 0);
  });

  it("records a stop for a tip that holds no record file, and for one whose file is no branch file", async () => {
    const cases: [string | null, RegExp][] = [
      [null, /origin\/run\/w has no docs\/plans\/run-state\/w\/record\.json: /],
      ["{ not json", /origin\/run\/w at aaa: docs\/plans\/run-state\/w\/record\.json is not the story's record: the text is no branch file: /],
    ];
    const stops: string[] = [];
    for (const [record, problem] of cases) {
      seedCloud(root, "w", { fired: FIRED });
      const w = watchFakes({ tips: ["aaa"], branches: { aaa: running("aaa") }, files: { aaa: { record } }, ends: 2 });
      assert.equal(await watchStory(root, "w", w.deps), 3, String(record));
      assert.ok(reads(w.gitCalls).some((a) => a[0] === "show" && a[1] === `aaa:${RECORD_FILE}`), String(record));
      assert.match(w.lines.find((l) => /STOPPED/.test(l)) ?? "", problem);
      assert.equal(cloudOf(root, "w")!.tip, undefined, "nothing copied");
      stops.push(cloudOf(root, "w")!.stop ?? "");
    }
    cases.forEach(([, problem], i) => assert.match(stops[i]!, problem));
  });

  it("logs a failed fetch and reads the tip again at the next poll", async () => {
    const w = watchFakes({ tips: ["aaa"], branches: { aaa: running("aaa") }, ends: 3 });
    const git = w.deps.git;
    let fetches = 0;
    w.deps.git = (cwd, ...args) => (args[0] === "fetch" && ++fetches === 1 ? { ok: false, out: "fatal: unable to access origin", reason: "other" } : git(cwd, ...args));
    await assert.rejects(watchStory(root, "w", w.deps), /end/);
    assert.ok(w.lines.some((l) => /watch: w git fetch origin run\/w failed: fatal: unable to access origin/.test(l)));
    assert.deepEqual([fetches, cloudOf(root, "w")?.tip, cloudOf(root, "w")?.stop], [2, "aaa", undefined]);
  });

  it("exits 3 on a stop recorded on the branch, keeping the story in the cloud with the stop", async () => {
    const stop = { reason: "phase P1 BLOCKED", at: "2026-12-07T11:00:00.000Z" };
    const w = watchFakes({ tips: ["aaa"], branches: { aaa: running("aaa", { stop }) }, ends: 5 });
    assert.equal(await watchStory(root, "w", w.deps), 3);
    assert.ok(w.lines.some((l) => /STOPPED: phase P1 BLOCKED; session https:\/\/claude.ai\/code\/session_w/.test(l)));
    assert.equal(w.merged.length, 0);
    const record = storeFor(root).story(storyId("w"))!;
    assert.deepEqual([record.cloud?.tip, record.life], ["aaa", { status: "running", phases: PHASES, phase: "1", rest: false, finished: [], stop }]);
    assert.equal(cloudViews(root)[0]?.seen?.stop, "phase P1 BLOCKED");
    assert.match(record.cloud?.stop ?? "", /^stopped on run\/w: phase P1 BLOCKED$/);
  });

  it("exits 3 on a park recorded on the branch, naming its open decisions, and lands nothing", async () => {
    const decisions = [
      { n: 1, text: "Which reading?", recommendation: "the first", confidence: "high" as const, answer: { text: "the first", accepted: true, at: "2026-12-07T11:10:00.000Z" } },
      { n: 2, text: "Which order?", recommendation: null, confidence: null },
    ];
    const park = { at: "2026-12-07T11:00:00.000Z", by: "phase" as const, phase: phaseName("1"), decisions };
    const life: Life = { status: "running", phases: PHASES, phase: phaseName("1"), rest: false, finished: [], park };
    const record = branchFileText("w", { life, priority: null, skipRetro: false, created: null, staged: {} });
    const w = watchFakes({ tips: ["aaa"], branches: { aaa: running("aaa") }, files: { aaa: { record } }, ends: 5 });
    assert.equal(await watchStory(root, "w", w.deps), 3);
    assert.ok(w.lines.some((l) => /PARKED: parked by phase in phase P1, decisions open: 2; session /.test(l)), w.lines.join("\n"));
    assert.equal(w.merged.length, 0);
    assert.match(cloudOf(root, "w")?.stop ?? "", /^parked on run\/w: parked by phase in phase P1, decisions open: 2$/);
  });

  it("a watcher started again stops on the stop the store's copy holds, reading nothing", async () => {
    const stop = { reason: "phase P1 BLOCKED", at: "2026-12-07T11:00:00.000Z" };
    seedState(root, "w", { phases: PHASES, phase: "1", stop }, "running");
    seedCloud(root, "w", { fired: FIRED, tip: "aaa", copied: SEED_AT });
    const w = watchFakes({ tips: ["aaa"], branches: { aaa: running("aaa", { stop }) }, ends: 5 });
    assert.equal(await watchStory(root, "w", w.deps), 3);
    assert.deepEqual(reads(w.gitCalls), []);
    assert.ok(w.lines.some((l) => /STOPPED: phase P1 BLOCKED; session https:\/\/claude.ai\/code\/session_w/.test(l)));
    assert.match(cloudOf(root, "w")!.stop ?? "", /stopped on run\/w: phase P1 BLOCKED/);
  });

  it("bug M: passes over a stop older than the session, the lost session's, and waits, showing no stop in seen", async () => {
    const stop = { reason: "the session ended", at: "2026-12-07T09:00:00.000Z" };
    const w = watchFakes({ tips: ["aaa"], branches: { aaa: running("aaa", { stop }) }, ends: 2 });
    await assert.rejects(watchStory(root, "w", w.deps), /end/);
    assert.equal(cloudOf(root, "w")!.stop, undefined);
    assert.deepEqual(cloudViews(root)[0]?.seen, { tip: "aaa", status: "running", step: null, phase: "1", stop: null, at: SEED_AT });
  });

  it("logs no stop in the seen line for a stop older than the session", async () => {
    const stop = { reason: "the session ended", at: "2026-12-07T09:00:00.000Z" };
    const w = watchFakes({ tips: ["aaa"], branches: { aaa: running("aaa", { stop }) }, ends: 2 });
    await assert.rejects(watchStory(root, "w", w.deps), /end/);
    const seen = w.lines.filter((l) => /run\/w at aaa: status running, phase P1/.test(l));
    assert.deepEqual(seen, ["watch: w run/w at aaa: status running, phase P1"]);
    assert.ok(!w.lines.some((l) => /the session ended/.test(l)), w.lines.join("\n"));
  });
});

describe("the watcher's default restart", () => {
  it("starts a detached watcher of the story, with the restart mark in its environment, and records its pid", () => {
    const dir = mkdtempSync(join(tmpdir(), "watch-restart-"));
    try {
      const root = dir as MainCheckout;
      const spawned: { command: string; args: readonly string[]; options: { detached?: boolean; env?: NodeJS.ProcessEnv } }[] = [];
      const fake = ((command: string, args: readonly string[], options: { detached?: boolean; env?: NodeJS.ProcessEnv }) => {
        spawned.push({ command, args, options });
        return { pid: 4242, unref: () => {} };
      }) as unknown as typeof spawn;
      assert.equal(restartWatcher(root, "w", "3:4", fake), 4242);
      assert.equal(spawned.length, 1);
      assert.deepEqual(spawned[0]!.args, ["scripts/run-story.ts", "--watch", "w"]);
      assert.equal(spawned[0]!.options.detached, true);
      assert.equal(spawned[0]!.options.env?.[STORE_RESTART_ENV], "3:4");
      assert.equal(watcherPid(root, "w"), 4242);
    } finally {
      rmSync(dir, { recursive: true, force: true });
    }
  });
});
