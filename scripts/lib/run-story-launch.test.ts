import assert from "node:assert/strict";
import type { spawn } from "node:child_process";
import { EventEmitter } from "node:events";
import { mkdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { afterEach, beforeEach, describe, it } from "node:test";
import type { Checkout, MainCheckout } from "./checkouts.ts";

import { loadBacklog, type Story, type StoryState } from "./backlog.ts";
import { forgetStore } from "./backlog-store-for.ts";
import { seedCloud, seedSessionBuild } from "./backlog-store-seed.ts";
import { EPICS_DIR } from "./plan-paths.ts";
import { replay, replayAsync } from "./git-replay.ts";
import { launchBlock, startWatcher } from "./run-story-launch.ts";
import { cloudLogPath, landingLockPath, watcherPid, writeWatcherPid } from "./run-story-record.ts";
import { tempCheckout } from "./temp-checkout.ts";
import { inEpic, type Known, lone, put, SCENES, storyFile } from "./git-scenes/run-story-launch.ts";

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
      assert.deepEqual(result[id], { code: 2, lines, calls: [["status", "--porcelain", "--", file]], fires: [], spawns: [], cloud: false, watcher: null }, id);
    }
    assert.deepEqual([result.clean.code, result.clean.fires, result.clean.calls[0]], [0, ["clean"], ["status", "--porcelain", "--", storyFile("clean")]], "a committed story launches");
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

  it("bug P: counts the stories the runner counts as under way: one held off its slot, at todo or past it, and one --resume carries", () => {
    for (const name of ["f.md", "g.md", "h.md"]) writeFileSync(join(root, EPICS_DIR, name), `# ${name}\n\n**Status:** READY\n\n## Problem\n`);
    const held = { held: { by: "x", paths: ["src/a.ts"], why: "footprint" as const, at: "2026-12-07" } };
    // Each candidate `c<n>` shares its epic with one story under way, `x` (a lone story the runner carries on) apart.
    const plan = { phases: ["P1", "P2"], phase: "P2" };
    const states: Record<string, StoryState> = { h1: held, h2: { ...plan, ...held }, s3: { stop: { reason: "window", at: "2026-12-05" } }, s4: { ...plan, stop: { reason: "a dirty worktree", at: "2026-12-05" } } };
    const under = [lone("x", { status: "running" }), inEpic("h1"), inEpic("h2", { epic: "f.md", status: "running" }), inEpic("s3", { epic: "g.md" }), inEpic("s4", { epic: "h.md", status: "running" })];
    put(root, known, [...under, inEpic("c1"), inEpic("c2", { epic: "f.md" }), inEpic("c3", { epic: "g.md" }), inEpic("c4", { epic: "h.md" })], states);
    const backlog = loadBacklog(root, new Date());
    const holdOf = (id: string) => {
      const block = launchBlock(root, backlog, id);
      return block !== null && "hold" in block ? block.hold.by : block;
    };
    assert.deepEqual(holdOf("c2"), ["h2"], "held past todo");
    assert.deepEqual(holdOf("c3"), ["s3"], "stopped at todo");
    assert.deepEqual(holdOf("c4"), ["s4"], "stopped past todo");
    assert.deepEqual(holdOf("c1"), ["h1"], "held at todo with no stop");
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
    writeFileSync(file, `${process.pid}\nsince 2026-12-07T10:00:00Z\n`);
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

  it("bug H: the pid file names the launch's own pid until the watcher's is known: held, again, or fired", async () => {
    const { result, root } = await replayAsync(SCENES, "pidFile");
    forgetStore(root);
    const spawned = (held: boolean) => ({ code: 0, seen: [[true, process.pid]], after: 4242, held });
    assert.deepEqual(result, { held: spawned(true), again: spawned(false), fired: spawned(false) });
  });
});
