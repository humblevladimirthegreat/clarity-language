// The watcher of a story run in the cloud (`watchStory`): a held launch, the polls of the branch, each new tip's copy
// into the store, and its stops.
import assert from "node:assert/strict";
import type { spawn } from "node:child_process";
import { mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { afterEach, beforeEach, describe, it } from "node:test";
import type { StoryState } from "./backlog.ts";
import { forgetStore, storeFor } from "./backlog-store-for.ts";
import { SEED_AT, seedCloud } from "./backlog-store-seed.ts";
import { type MainCheckout, mainCheckout } from "./checkouts.ts";
import { replayAsync } from "./git-replay.ts";
import { FIRED, heldBy, RECORD_FILE, SCENES, SPENT, STOP, stored } from "./git-scenes/run-story-watch.ts";
import { cloudOf, cloudViews } from "./run-story-cloud.ts";
import { landByHand } from "./run-story-land.ts";
import { watcherPid, writeWatcherPid } from "./run-story-record.ts";
import { inEpic, type Known, PHASES, put, RETRO, watchFakes } from "./run-story-watch-fakes.ts";
import { restartWatcher, watchStory } from "./run-story-watch.ts";
import { STORE_RESTART_ENV } from "./run-story-restart.ts";
import { tempCheckout } from "./temp-checkout.ts";
import { storyId } from "./plan-paths.ts";
import { runnerFile } from "./tsx-child.ts";

describe("run-story watcher", () => {
  let root: MainCheckout;
  let known: Known = new Map();

  const SESSION = { session: "session_w", url: "https://claude.ai/code/session_w" };

  beforeEach(() => {
    root = tempCheckout("run-story-watch-");
    known = new Map();
    put(root, known, []);
    seedCloud(root, "w", { fired: FIRED });
  });

  /** The roots of the scenes a test replayed, each with a store of its own. */
  const replayed: string[] = [];

  afterEach(() => {
    forgetStore(root);
    for (const at of replayed.splice(0)) forgetStore(at);
    rmSync(root, { recursive: true, force: true });
  });

  const noMainRewrite = (calls: string[][]): void => {
    for (const args of calls) assert.ok(args[0] !== "pull" && args[0] !== "rebase", `git ${args.join(" ")}`);
  };

  /** A branch of `w` at `tip`, running phase P1 of its plan, with `more` in its state. */
  const running = (tip: string, more: StoryState = {}) => ({ tip, status: "running" as const, state: { phases: PHASES, phase: "1", ...more } });

  /** Replays scene `name` (`git-scenes/run-story-watch.ts`): what its run gave, and its root (`at`). */
  const scene = async <K extends keyof typeof SCENES.scenes>(name: K) => {
    const { result, root: at } = await replayAsync(SCENES, name);
    replayed.push(at);
    return { result, at: mainCheckout(at) };
  };

  /** What the watcher read of the branch's files: its fetches and its `show` calls. */
  const reads = (calls: string[][]): string[][] => calls.filter((a) => a[0] === "fetch" || a[0] === "show");

  it("stays held while its sibling is under way, checking locally, and rewrites by when it changes", async () => {
    const held = heldBy(root, known);
    const w = watchFakes({ tips: [null], branches: {}, ends: 3, onPause: (n) => n === 1 && put(root, known, [inEpic("y", { status: "running" })]) });
    await assert.rejects(watchStory(root, "w", w.deps), /end/);
    assert.deepEqual([w.fires, w.gitCalls], [[], []], "nothing fetched, pushed or fired");
    assert.deepEqual(cloudOf(root, "w"), { session: null, url: null, fired: null, held: { ...held, by: ["x", "y"] } });
    assert.equal(w.lines.filter((l) => /still held, now for x, y \(same epic as x\)/.test(l)).length, 1, "logged once, when by changed");
  });

  it("fires once its sibling is done: main and the branch pushed, the stored ceiling, the session filled, then the branch watch", async () => {
    const { result, at } = await scene("fires");
    assert.deepEqual(result.fires, ["w --ceiling 30"]);
    assert.deepEqual(result.calls.filter((a) => a[0] === "push"), [["push", "origin", "main"], ["push", "origin", `${result.pushed}:refs/heads/run/w`]]);
    // The branch loop runs: it copies the record the launch pushed.
    assert.deepEqual(cloudOf(at, "w"), { ...SESSION, fired: "2026-12-07T12:00:00.000Z", tip: result.pushed, copied: SEED_AT });
    assert.ok(result.lines.some((l) => /watching run\/w on origin every 0s, session https:\/\/claude.ai\/code\/session_w/.test(l)));
    noMainRewrite(result.calls);
  });

  it("writes stop and exits 3 without firing when the held story turns not ready", async () => {
    const held = heldBy(root, known);
    const w = watchFakes({ tips: [null], branches: {}, ends: 5, onPause: () => put(root, known, [inEpic("w", { after: ["ghost"] })]) });
    assert.equal(await watchStory(root, "w", w.deps), 3);
    assert.deepEqual([w.fires, w.gitCalls], [[], []], "nothing fetched, pushed or fired");
    assert.ok(w.lines.some((l) => /held record STOPPED, not fired: .*after ghost \(no such story\)/.test(l)));
    const cloud = cloudOf(root, "w")!;
    assert.deepEqual([cloud.held, cloud.fired], [held, null]);
    assert.match(cloud.stop ?? "", /after ghost \(no such story\)/);
  });

  it("writes a failed fire into stop, exits 3 and never retries it", async () => {
    const { result, at } = await scene("fireFails");
    assert.equal(result.code, 3);
    assert.equal(result.fires.length, 1);
    assert.ok(!result.calls.some((a) => a[0] === "ls-remote"));
    assert.ok(result.lines.some((l) => /held record STOPPED: the fire failed: routine fire refused: HTTP 500; never retried/.test(l)));
    const cloud = cloudOf(at, "w")!;
    assert.equal(cloud.fired, null);
    assert.match(cloud.stop ?? "", /the fire failed: routine fire refused: HTTP 500/);
  });

  it("exits 0 once a cancel has taken the held story out of the cloud", async () => {
    heldBy(root, known);
    const w = watchFakes({ tips: [null], branches: {}, ends: 5, onPause: () => seedCloud(root, "w", null) });
    assert.equal(await watchStory(root, "w", w.deps), 0);
    assert.deepEqual([w.fires, w.gitCalls], [[], []]);
    assert.ok(w.lines.some((l) => /no cloud entry in the store any more/.test(l)));
  });

  it("ends with 0 at its next poll once its pid file names another live watcher, held or watching the branch, and leaves that one's file", async () => {
    for (const fired of [false, true]) {
      if (fired) seedCloud(root, "w", { fired: "2026-12-07T11:59:00.000Z", session: "session_w", url: "https://claude.ai/code/session_w" });
      else heldBy(root, known);
      const w = watchFakes({ tips: [null], branches: {}, ends: 5, onPause: () => writeWatcherPid(root, "w", process.pid) });
      assert.equal(await watchStory(root, "w", w.deps), 0, fired ? "fired" : "held");
      assert.ok(w.lines.some((l) => l === `watch: w its pid file names watcher ${process.pid}, which is alive; this one, pid 777, ends`), w.lines.join("\n"));
      assert.equal(watcherPid(root, "w"), process.pid, "the replacing watcher's pid file stays");
      assert.deepEqual(w.fires, []);
    }
  });

  it("--land refuses a held launch: not fired yet", async () => {
    heldBy(root, known);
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
    const { result, at } = await scene("copies");
    const aaa = result.tips["aaa"]!;
    assert.equal(result.calls.filter((a) => a[0] === "ls-remote").length, 4);
    assert.equal(result.calls.filter((a) => a[0] === "fetch").length, 1);
    assert.deepEqual(result.pids, [777, 777, 777, 777]);
    assert.equal(result.pidAfter, null, "the pid file goes when the watcher ends");
    const record = storeFor(at).story(storyId("w"))!;
    assert.deepEqual(record.cloud, { ...SESSION, fired: "2026-12-07T11:45:00.000Z", tip: aaa, copied: SEED_AT });
    assert.deepEqual(record.life, { status: "running", phases: PHASES, phase: "1", rest: false, finished: [] });
    const events = storeFor(at).events().slice(result.before);
    assert.deepEqual(events.map((e) => [e.by, e.command.kind]), [["watcher", "cloud-copied"]]);
    assert.deepEqual(cloudViews(at)[0]?.seen, { tip: aaa, status: "running", step: null, phase: "1", stop: null, at: SEED_AT });
    assert.equal(result.lines.filter((l) => /status running, phase P1/.test(l)).length, 1);
    assert.equal(result.lines.filter((l) => /no run\/w on origin yet/.test(l)).length, 1);
    assert.equal(result.merged.length, 0);
  });

  it("copies one tip once: a watcher started again leaves the store's records and its event count as they were, and reads nothing", async () => {
    const { result, at } = await scene("again");
    const aaa = result.tips["aaa"]!;
    assert.equal(cloudOf(at, "w")?.tip, aaa);
    assert.deepEqual(stored(at), result.after);
    assert.deepEqual(reads(result.again.calls), [], "the tip the store holds is not read again");
    assert.deepEqual(result.again.lines.filter((l) => / cloud: /.test(l)), [], "nor its log lines logged twice");
    assert.equal(result.again.lines.filter((l) => l === `watch: w run/w at ${aaa.slice(0, 12)}: status running, phase P1`).length, 1, "it says what the store holds");
  });

  it("keeps a spent entry the landing added to the store through the next tip's copy, after the branch's own", async () => {
    const { result, at } = await scene("spent");
    const record = storeFor(at).story(storyId("w"))!;
    assert.equal(record.cloud?.tip, result.tips["bbb"]);
    assert.deepEqual(record.life.spent, [SPENT.P1, SPENT.P2, SPENT.landing]);
  });

  it("writes the session's log lines that are new at each tip into its own log, and all of them once the earlier ones are gone", async () => {
    const { result, at } = await scene("logs");
    const cloud = result.lines.filter((l) => / cloud: /.test(l));
    assert.deepEqual(cloud, ["one", "two", "three", "two", "five", "six"].map((l) => `watch: w cloud: ${l}`));
    assert.equal(cloudOf(at, "w")?.tip, result.tips["ddd"]);
    assert.equal(result.calls.filter((a) => a[0] === "fetch").length, 4, "one fetch a new tip");
  });

  it("bug O: reads the tip from ls-remote's stdout only: an SSH warning on stderr with no branch is no tip", async () => {
    const { result } = await scene("sshWarning");
    assert.deepEqual(result.calls.map((a) => a[0]), ["ls-remote", "ls-remote"], "nothing fetched");
    assert.equal(result.lines.filter((l) => /no run\/w on origin yet; waiting/.test(l)).length, 1);
  });

  it("bug J: records a stop and exits 3 when the branch is still not pushed 30 minutes after the fire", async () => {
    const { result, at } = await scene("neverPushed");
    assert.equal(result.code, 3);
    assert.equal(result.calls.filter((a) => a[0] === "ls-remote").length, 5, "polls at 0, 10, 20 and 30 minutes wait; the one at 40 stops");
    assert.ok(result.lines.some((l) => /STOPPED: no run\/w on origin 30 minutes after the fire .*; session https:\/\/claude.ai\/code\/session_w/.test(l)));
    assert.match(cloudOf(at, "w")!.stop ?? "", /no run\/w on origin 30 minutes after the fire/);
  });

  it("records a stop for a record that is no lifecycle of its status (naming zod's issue paths), a tip that holds no record file, and one whose file is no branch file, and copies nothing", async () => {
    const { result } = await scene("badRecords");
    const problems: Record<string, RegExp[]> = {
      invalid: [/origin\/run\/w at [0-9a-f]{12}: docs\/plans\/run-state\/w\/record\.json is not the story's record: the branch file's record is not valid: .*spent\.0\.points: /, /[ ;.]phase: /],
      none: [/origin\/run\/w has no docs\/plans\/run-state\/w\/record\.json: /],
      garbled: [/origin\/run\/w at [0-9a-f]{12}: docs\/plans\/run-state\/w\/record\.json is not the story's record: the text is no branch file: /],
    };
    for (const [name, wanted] of Object.entries(problems)) {
      const c = result.cases[name]!;
      assert.equal(c.code, 3, name);
      assert.ok(reads(c.calls).some((a) => a[0] === "show" && a[1] === `${result.tips[name]}:${RECORD_FILE}`), name);
      const logged = c.lines.find((l) => /STOPPED/.test(l)) ?? "";
      assert.match(logged, /; session https:\/\/claude.ai\/code\/session_w$/);
      assert.deepEqual([c.record?.cloud?.tip, c.record?.life, c.merged], [undefined, { status: "todo" }, []], "nothing copied");
      for (const problem of wanted) {
        assert.match(logged, problem);
        assert.match(c.record?.cloud?.stop ?? "", problem);
      }
    }
  });

  it("logs a failed fetch and reads the tip again at the next poll", async () => {
    const { result, at } = await scene("fetchFails");
    assert.ok(result.lines.some((l) => /watch: w git fetch origin run\/w failed: fatal: '.*' does not appear to be a git repository/.test(l)));
    assert.deepEqual([result.fetches, cloudOf(at, "w")?.tip, cloudOf(at, "w")?.stop], [2, result.tips["aaa"], undefined]);
  });

  it("exits 3 on a stop recorded on the branch, keeping the story in the cloud with the stop", async () => {
    const { result, at } = await scene("stopOnBranch");
    assert.equal(result.code, 3);
    assert.ok(result.lines.some((l) => /STOPPED: phase P1 BLOCKED; session https:\/\/claude.ai\/code\/session_w/.test(l)));
    assert.equal(result.merged.length, 0);
    const record = storeFor(at).story(storyId("w"))!;
    assert.deepEqual([record.cloud?.tip, record.life], [result.tips["aaa"], { status: "running", phases: PHASES, phase: "1", rest: false, finished: [], stop: STOP }]);
    assert.equal(cloudViews(at)[0]?.seen?.stop, "phase P1 BLOCKED");
    assert.match(record.cloud?.stop ?? "", /^stopped on run\/w: phase P1 BLOCKED$/);
  });

  it("a watcher started again stops on the stop the store's copy holds, reading nothing", async () => {
    const { result, at } = await scene("stopInStore");
    assert.equal(result.code, 3);
    assert.deepEqual(reads(result.calls), []);
    assert.ok(result.lines.some((l) => /STOPPED: phase P1 BLOCKED; session https:\/\/claude.ai\/code\/session_w/.test(l)));
    assert.match(cloudOf(at, "w")!.stop ?? "", /stopped on run\/w: phase P1 BLOCKED/);
  });

  it("exits 3 on a park recorded on the branch, naming its open decisions, and lands nothing", async () => {
    const { result, at } = await scene("park");
    assert.equal(result.code, 3);
    assert.ok(result.lines.some((l) => /PARKED: parked by phase in phase P1, decisions open: 2; session /.test(l)), result.lines.join("\n"));
    assert.equal(result.merged.length, 0);
    assert.match(cloudOf(at, "w")?.stop ?? "", /^parked on run\/w: parked by phase in phase P1, decisions open: 2$/);
  });

  it("bug M: passes over a stop older than the session, the lost session's, and waits, showing no stop in seen or in the seen line", async () => {
    const { result, at } = await scene("oldStop");
    const aaa = result.tips["aaa"]!;
    assert.equal(cloudOf(at, "w")!.stop, undefined);
    assert.deepEqual(cloudViews(at)[0]?.seen, { tip: aaa, status: "running", step: null, phase: "1", stop: null, at: SEED_AT });
    assert.deepEqual(
      result.lines.filter((l) => /status running, phase P1|the session ended/.test(l)),
      [`watch: w run/w at ${aaa.slice(0, 12)}: status running, phase P1`],
    );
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
      assert.deepEqual(spawned[0]!.args, ["--import", "tsx", runnerFile("run-story.ts"), "--watch", "w"]);
      assert.equal(spawned[0]!.options.detached, true);
      assert.equal(spawned[0]!.options.env?.[STORE_RESTART_ENV], "3:4");
      assert.equal(watcherPid(root, "w"), 4242);
    } finally {
      rmSync(dir, { recursive: true, force: true });
    }
  });
});
