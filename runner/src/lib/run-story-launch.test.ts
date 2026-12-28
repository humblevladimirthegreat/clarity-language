import assert from "node:assert/strict";
import type { spawn } from "node:child_process";
import { EventEmitter } from "node:events";
import { mkdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { afterEach, beforeEach, describe, it } from "node:test";
import type { MainCheckout } from "./checkouts.ts";

import { loadBacklog, type Story, type StoryState } from "./backlog.ts";
import { forgetStore, storeFor } from "./backlog-store-for.ts";
import { seedCloud, seedSessionBuild } from "./backlog-store-seed.ts";
import type { GitResult } from "./git-run.ts";
import { EPICS_DIR, storyId } from "./plan-paths.ts";
import { replay, replayAsync } from "./git-replay.ts";
import { cloudOf } from "./run-story-cloud.ts";
import type { Routine } from "./run-story-fire.ts";
import { launch, launchBlock, launchByHand, type LaunchDeps, runnerLaunch, startWatcher } from "./run-story-launch.ts";
import { cloudLogPath, landingLockPath, watcherPid, writeWatcherPid } from "./run-story-record.ts";
import { holderOf } from "./live-process.mjs";
import { holderLines } from "./runner-lock.ts";
import { tempCheckout } from "./temp-checkout.ts";
import { inEpic, type Known, launchArgs, lone, put, SCENES, storyFile } from "./git-scenes/run-story-launch.ts";

describe("run-story launch checks", () => {
  let root: MainCheckout;
  let known: Known = new Map();

  beforeEach(() => {
    root = tempCheckout("run-story-launch-");
    known = new Map();
    const epic = join(root, EPICS_DIR, "e.md");
    mkdirSync(join(epic, ".."), { recursive: true });
    writeFileSync(epic, "# e.md\n\n**Status:** READY\n\n## Problem\n");
    put(root, known, []);
  });

  afterEach(() => {
    forgetStore(root);
    rmSync(root, { recursive: true, force: true });
  });

  const stories = (...list: Story[]): void => put(root, known, list);

  it("bug J: refuses a story file with uncommitted changes, edited or never committed, naming it, before any push or fire", async () => {
    const { result, root } = await replayAsync(SCENES, "uncommitted");
    forgetStore(root);
    for (const id of ["edited", "fresh"] as const) {
      const file = storyFile(id);
      const lines = [`run-story: ${id} not launched: ${file} has uncommitted changes, which the cloud would not see: commit it, then launch again`];
      assert.deepEqual(result[id], { code: 2, lines, calls: [["status", "--porcelain=v1", "-z", "--", file]], fires: [], spawns: [], cloud: false, watcher: null }, id);
    }
    assert.deepEqual([result.clean.code, result.clean.fires, result.clean.calls[0]], [0, ["clean"], ["status", "--porcelain=v1", "-z", "--", storyFile("clean")]], "a committed story launches");
  });

  it("bug L: does not count a done story still marked as in the cloud as under way", () => {
    stories(inEpic("a"), inEpic("b", { status: "done" }));
    seedCloud(root, "b");
    assert.equal(launchBlock(root, loadBacklog(root, new Date()), "a"), null);
  });

  it("refuses a claimed story, and holds a same-epic sibling's launch while the claim stands", () => {
    stories(inEpic("a", { status: "running" }), inEpic("b"));
    seedSessionBuild(root, "a");
    const backlog = loadBacklog(root, new Date());
    assert.deepEqual(launchBlock(root, backlog, "a"), { refuse: "a is claimed by a session build already" });
    assert.deepEqual(launchBlock(root, backlog, "b"), { hold: { why: "same epic as a", by: ["a"] } });
  });

  it("refuses a refill, marked cloud-safe or not, naming the refill", () => {
    stories(lone("safe", { kind: "refill" }), lone("unsafe", { kind: "refill", cloud: false }));
    const backlog = loadBacklog(root, new Date());
    for (const id of ["safe", "unsafe"]) assert.deepEqual(launchBlock(root, backlog, id), { refuse: `${id}: a refill never runs in the cloud` }, id);
  });

  it("lets --again launch a story the watcher's copy left past todo, and refuses it without --again", () => {
    stories(lone("r", { status: "running" }));
    seedCloud(root, "r", { stop: "the session was lost" });
    const backlog = loadBacklog(root, new Date());
    assert.equal(launchBlock(root, backlog, "r", { again: true }), null);
    assert.deepEqual(launchBlock(root, backlog, "r"), { refuse: "r is already in the cloud" });
  });

  it("launches a released claim's story from its local run/<id>, pushing the branch with its handoff", async () => {
    const none = replay(SCENES, "noBranch");
    forgetStore(none.root);
    assert.deepEqual(none.result, { refuse: "status running" });
    const { result, root } = await replayAsync(SCENES, "released");
    forgetStore(root);
    // The pushed run/x is built on the local tip, which holds the handoff.
    assert.deepEqual(result, { block: null, code: 0, fires: ["x"], local: result.local, pushedOn: result.local });
  });

  it("bug P: counts the stories the runner counts as under way: one past todo, and one --resume carries", () => {
    for (const name of ["f.md", "g.md", "h.md"]) writeFileSync(join(root, EPICS_DIR, name), `# ${name}\n\n**Status:** READY\n\n## Problem\n`);
    // Each candidate `c<n>` shares its epic with one story under way, `x` (a lone story the runner carries on) apart.
    const plan = { phases: ["P1", "P2"], phase: "P2" };
    const states: Record<string, StoryState> = { h2: plan, s3: { stop: { reason: "window", at: "2026-12-05" } }, s4: { ...plan, stop: { reason: "a dirty worktree", at: "2026-12-05" } } };
    const under = [lone("x", { status: "running" }), inEpic("h2", { epic: "f.md", status: "running" }), inEpic("s3", { epic: "g.md" }), inEpic("s4", { epic: "h.md", status: "running" })];
    put(root, known, [...under, inEpic("c2", { epic: "f.md" }), inEpic("c3", { epic: "g.md" }), inEpic("c4", { epic: "h.md" })], states);
    const backlog = loadBacklog(root, new Date());
    const holdOf = (id: string) => {
      const block = launchBlock(root, backlog, id);
      return block !== null && "hold" in block ? block.hold.by : block;
    };
    assert.deepEqual(holdOf("c2"), ["h2"], "past todo");
    assert.deepEqual(holdOf("c3"), ["s3"], "stopped at todo");
    assert.deepEqual(holdOf("c4"), ["s4"], "stopped past todo");
  });

  it("bug O: logs a failed spawn of the watcher to its log, without an unhandled error", () => {
    stories(lone("a"));
    seedCloud(root, "a");
    writeWatcherPid(root, "a", process.pid);
    const child = Object.assign(new EventEmitter(), { pid: undefined, unref: () => undefined });
    const failing = (() => child) as unknown as typeof spawn;
    assert.equal(startWatcher(root, "a", failing), null);
    assert.doesNotThrow(() => child.emit("error", Object.assign(new Error("spawn tsx ENOENT"), { code: "ENOENT" })));
    assert.match(readFileSync(cloudLogPath(root, "a"), "utf8"), /watcher of a not started: spawn tsx ENOENT/);
    assert.equal(watcherPid(root, "a"), null, "no pid file names a watcher that never started");
  });

  /** Writes a landing lock for story `id` held by this live process, as `takeLandingLock` writes one. */
  const landing = (id: string): void => {
    const file = landingLockPath(root, id);
    mkdirSync(dirname(file), { recursive: true });
    writeFileSync(file, `${process.pid}\nsince 2026-12-07T10:00:00Z\n${holderLines(holderOf(process.pid))}`);
  };

  it("bug H: starts no watcher for a story whose landing is under way", () => {
    stories(lone("a"));
    seedCloud(root, "a");
    writeWatcherPid(root, "a", 4141);
    landing("a");
    const spawns: string[][] = [];
    const fakeSpawn = (_command: string, args: string[]) => void spawns.push(args);
    assert.equal(startWatcher(root, "a", fakeSpawn as unknown as typeof spawn), null);
    assert.deepEqual(spawns, []);
    assert.equal(watcherPid(root, "a"), 4141, "the pid file is left as it was");
  });

  /**
   * The launch's deps on a fake git that answers each call by `answer` (its arguments kept in `calls`): a fire that
   * fails, a spawn that only notes its arguments, and the routine's keys, or `routine`'s message naming the missing key.
   */
  const fakes = (answer: (args: string[]) => GitResult, routine: Routine | string = { id: "trig_1", token: "sk-secret" }) => {
    const calls: string[][] = [];
    const spawns: string[][] = [];
    const lines: string[] = [];
    const run = (_cwd: string, ...args: string[]): GitResult => {
      calls.push(args);
      return answer(args);
    };
    const fakeSpawn = (_command: string, args: string[]) => {
      spawns.push(args);
      return { pid: 4242, unref: () => undefined, on: () => undefined };
    };
    const deps: LaunchDeps = {
      fire: async () => ({ ok: false, message: "no fire in this test" }),
      git: run,
      status: run,
      spawn: fakeSpawn as unknown as typeof spawn,
      now: () => new Date("2026-12-07T10:00:00Z"),
      log: (line) => void lines.push(line),
      routine: () => routine,
    };
    return { deps, calls, spawns, lines };
  };
  const clean = (): GitResult => ({ ok: true, out: "" });
  /** The writers of story `id`'s events in the store, in order, with each command's kind. */
  const writes = (id: string): string[] => storeFor(root).events({ kind: "story", id: storyId(id) }).map((e) => `${(e.command as { kind: string }).kind} ${e.by}`);

  it("D3: the runner's launch passes over a story the slot checks keep back, writing nothing, where a launch by hand holds it", async () => {
    stories(inEpic("a", { status: "running" }), inEpic("b"));
    const runner = fakes(clean);
    assert.deepEqual(await runnerLaunch(root, "b", 40, runner.deps), { kind: "passed", why: "same epic as a", by: ["a"] });
    assert.deepEqual([cloudOf(root, "b"), watcherPid(root, "b"), runner.spawns, writes("b"), runner.lines], [null, null, [], [], []], "nothing written, no watcher");
    const hand = fakes(clean);
    assert.deepEqual(await launchByHand(root, { id: "b", again: false, ceiling: 40 }, hand.deps), { kind: "held", why: "same epic as a", by: ["a"] });
    assert.deepEqual([cloudOf(root, "b")?.held?.by, hand.spawns.length], [["a"], 1], "by hand: held, its watcher started");
  });

  it("D4: the runner's launch comes back refused for its story, or stopped with why, as the command line's exit codes are", async () => {
    stories(lone("dirty"), lone("keyless"), lone("unpushed"), lone("unsafe", { cloud: false }));
    const dirty = fakes(() => ({ ok: true, out: ` M ${storyFile("dirty")}\0` }));
    assert.deepEqual(await runnerLaunch(root, "dirty", 40, dirty.deps), { kind: "refused", why: `${storyFile("dirty")} has uncommitted changes, which the cloud would not see: commit it, then launch again` });
    assert.deepEqual(await runnerLaunch(root, "unsafe", 40, fakes(clean).deps), { kind: "refused", why: 'unsafe is not marked cloud-safe ("cloud": true in its frontmatter)' });
    const keyless = fakes(clean, "no CLOUD_ROUTINE_TOKEN in .env");
    assert.deepEqual(await runnerLaunch(root, "keyless", 40, keyless.deps), { kind: "stopped", why: "no CLOUD_ROUTINE_TOKEN in .env", code: 2 });
    assert.equal(await launch(root, launchArgs("keyless"), fakes(clean, "no CLOUD_ROUTINE_TOKEN in .env").deps), 2, "by hand: exit 2");
    const unpushed = fakes((args) => (args[0] === "fetch" ? { ok: false, out: "origin unreachable", reason: "other" } : clean()));
    assert.deepEqual(await runnerLaunch(root, "unpushed", 40, unpushed.deps), { kind: "stopped", why: "git fetch origin main failed: origin unreachable", code: 2 });
    assert.deepEqual(writes("unpushed"), ["cloud-launched runner", "cloud-ended runner"], "marked and taken out again, as the runner");
    assert.deepEqual([cloudOf(root, "unpushed"), writes("dirty"), writes("keyless")], [null, [], []], "a refusal and a missing key write nothing");
  });

  it("bug H: the pid file names the launch's own pid until the watcher's is known: held, again, or fired", async () => {
    const { result, root } = await replayAsync(SCENES, "pidFile");
    forgetStore(root);
    const spawned = (held: boolean) => ({ code: 0, seen: [[true, process.pid]], after: 4242, held });
    assert.deepEqual(result, { held: spawned(true), again: spawned(false), fired: spawned(false) });
  });
});
