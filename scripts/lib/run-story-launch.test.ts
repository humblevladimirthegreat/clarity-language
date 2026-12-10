import assert from "node:assert/strict";
import { type spawn, spawnSync } from "node:child_process";
import { EventEmitter } from "node:events";
import { mkdirSync, mkdtempSync, readdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { afterEach, beforeEach, describe, it } from "node:test";
import { mainCheckout } from "./checkouts.ts";

import { loadBacklog, type Story, type StoryState } from "./backlog.ts";
import { type StoryFile, storyFileText } from "./backlog-files.ts";
import { forgetStore } from "./backlog-store-for.ts";
import { seedRoot } from "./backlog-store-seed.ts";
import { DONE_STORIES_DIR, EPICS_READY_DIR, STORIES_DIR } from "./plan-paths.ts";
import { type GitResult, git as realGit } from "./run-queue-procs.ts";
import type { FireResult } from "./run-story-fire.ts";
import { launch, launchBlock, type LaunchDeps, startWatcher } from "./run-story-launch.ts";
import { cloudLogPath, type CloudRecord, landingLockPath, readCloudRecord, removeCloudRecord, writeCloudRecord } from "./run-story-record.ts";

type StorySpec = Partial<Omit<Story, "id" | "body">> & { body?: string };

/** A lone story, ready and cloud-safe by default (todo, priority 1, `cloud: true`, a design authority line). */
function lone(id: string, spec: StorySpec = {}): Story {
  const { body, ...front } = spec;
  return { status: "todo", epic: null, priority: 1, after: [], related: [], size: 1, defer_until: null, cloud: true, ...front, id, body: body ?? "The spec.\n\n**Design authority:** *none*.\n" };
}

const inEpic = (id: string, spec: StorySpec = {}): Story => lone(id, { epic: "e.md", body: "The part.\n", ...spec });

/** The stories a test put under its root so far, each with the state its record was seeded with. */
type Known = Map<string, { story: Story; state: StoryState }>;

/**
 * Puts `list` among the stories of `root` that a test put before (`known`): each one's file, with no state in it, in
 * the folder its status belongs in, and the store of `root` seeded with a record per story so far, in its state of
 * `states`, else a plan of one phase for a story planned or running, and with each ready epic's file at priority 1.
 */
function put(root: string, known: Known, list: Story[], states: Record<string, StoryState> = {}): void {
  for (const story of list) {
    const state = states[story.id] ?? (story.status === "planned" || story.status === "running" ? { phases: ["1"], phase: "1" } : {});
    known.set(story.id, { story, state });
    for (const dir of [STORIES_DIR, DONE_STORIES_DIR]) rmSync(join(root, dir, `${story.id}.md`), { force: true });
    const done = story.status === "done";
    const dir = join(root, done ? DONE_STORIES_DIR : STORIES_DIR);
    mkdirSync(dir, { recursive: true });
    writeFileSync(join(dir, `${story.id}.md`), storyFileText({ ...story, done } as unknown as StoryFile));
  }
  const all = [...known.values()];
  const epics = Object.fromEntries(readdirSync(join(root, EPICS_READY_DIR)).map((name) => [name, 1]));
  seedRoot(root, all.map((k) => k.story), Object.fromEntries(all.map((k) => [k.story.id, k.state])), epics);
}

type World = { deps: LaunchDeps; fires: string[]; gitCalls: string[][]; spawns: string[][]; lines: string[] };

/**
 * Fakes for the launch: `main` even with `origin/main`, a fire that succeeds, a spawn with pid 4242, and `status`, the
 * story file's `git status` (clean by default, recording nothing in `gitCalls`).
 */
function fakes(status: LaunchDeps["status"] = () => ({ ok: true, out: "" })): World {
  const fires: string[] = [];
  const gitCalls: string[][] = [];
  const spawns: string[][] = [];
  const lines: string[] = [];
  const git = (_cwd: string, ...args: string[]): GitResult => {
    gitCalls.push(args);
    return { ok: true, out: args[0] === "rev-list" ? "0" : "" };
  };
  const fakeSpawn = (_command: string, args: string[]) => {
    spawns.push(args);
    return { pid: 4242, unref: () => undefined, on: () => undefined };
  };
  const fire = async (payload: string): Promise<FireResult> => {
    fires.push(payload);
    return { ok: true, session: "session_new", url: "https://claude.ai/code/session_new" };
  };
  const deps: LaunchDeps = {
    fire,
    git,
    status,
    spawn: fakeSpawn as unknown as typeof spawn,
    now: () => new Date("2026-12-07T10:00:00Z"),
    log: (line) => void lines.push(line),
    routine: () => ({ id: "trig_1", token: "sk-secret" }),
  };
  return { deps, fires, gitCalls, spawns, lines };
}

const launchArgs = (id: string) => ({ mode: "launch", id, again: false, ceiling: null }) as const;

const record = (over: Partial<CloudRecord> = {}): CloudRecord => ({ session: "session_old", url: "https://claude.ai/code/session_old", fired: "2026-12-06T09:00:00.000Z", watcher: null, ...over });

describe("run-story launch checks", () => {
  let root = mainCheckout("");
  let known: Known = new Map();

  beforeEach(() => {
    root = mainCheckout(mkdtempSync(join(tmpdir(), "run-story-launch-")));
    known = new Map();
    const epic = join(root, EPICS_READY_DIR, "e.md");
    mkdirSync(join(epic, ".."), { recursive: true });
    writeFileSync(epic, "# e.md\n\n**Status:** READY\n\n## Problem\n");
    put(root, known, []);
  });

  afterEach(() => {
    forgetStore(root);
    rmSync(root, { recursive: true, force: true });
  });

  const stories = (...list: Story[]): void => put(root, known, list);

  /** Makes `root` a git checkout on `main` with everything in it committed. */
  const commitAll = (): void => {
    for (const args of [["init", "-q", "-b", "main"], ["config", "user.email", "t@example.com"], ["config", "user.name", "T"], ["add", "-A"], ["commit", "-q", "-m", "stories"]]) {
      const r = realGit(root, ...args);
      assert.ok(r.ok, `git ${args.join(" ")}: ${r.out}`);
    }
  };

  it("bug J: refuses a story file with uncommitted changes, edited or never committed, naming it, before any push or fire", async () => {
    stories(lone("edited", { cloud: false }), lone("clean"));
    commitAll();
    stories(lone("edited"), lone("fresh"));
    for (const id of ["edited", "fresh"]) {
      const w = fakes(realGit);
      assert.equal(await launch(root, launchArgs(id), w.deps), 2, id);
      const file = `docs/backlog/stories/${id}.md`;
      assert.match(w.lines.join("\n"), new RegExp(`${id} not launched: ${file} has uncommitted changes, .*commit it`));
      assert.deepEqual([w.fires, w.gitCalls, w.spawns], [[], [], []], id);
      assert.equal(readCloudRecord(root, id), null, id);
    }
    const w = fakes(realGit);
    assert.equal(await launch(root, launchArgs("clean"), w.deps), 0, "a committed story launches");
    assert.deepEqual(w.fires, ["clean"]);
  });

  it("bug L: does not count a done story with a cloud record left behind as under way", async () => {
    stories(inEpic("a"), inEpic("b", { status: "done" }));
    writeCloudRecord(root, "b", record());
    assert.equal(launchBlock(root, loadBacklog(root), "a"), null);
    const w = fakes();
    assert.equal(await launch(root, launchArgs("a"), w.deps), 0);
    assert.deepEqual(w.fires, ["a"]);
  });

  it("refuses a refill, marked cloud-safe or not, naming the refill", () => {
    stories(lone("safe", { kind: "refill" }), lone("unsafe", { kind: "refill", cloud: false }));
    const backlog = loadBacklog(root);
    for (const id of ["safe", "unsafe"]) assert.deepEqual(launchBlock(root, backlog, id), { refuse: `${id}: a refill never runs in the cloud` }, id);
  });

  it("bug P: counts the stories the runner counts as under way: one held off its slot, at todo or past it, and one --resume carries", () => {
    for (const name of ["f.md", "g.md", "h.md"]) writeFileSync(join(root, EPICS_READY_DIR, name), `# ${name}\n\n**Status:** READY\n\n## Problem\n`);
    const held = { held: { by: "x", paths: ["src/a.ts"], why: "footprint" as const, at: "2026-12-07" } };
    // Each candidate `c<n>` shares its epic with one story under way, `x` (a lone story the runner carries on) apart.
    const plan = { phases: ["P1", "P2"], phase: "P2" };
    const states: Record<string, StoryState> = { h1: held, h2: { ...plan, ...held }, s3: { stop: { reason: "window", at: "2026-12-05" } }, s4: { ...plan, stop: { reason: "a dirty worktree", at: "2026-12-05" } } };
    const under = [lone("x", { status: "running" }), inEpic("h1"), inEpic("h2", { epic: "f.md", status: "running" }), inEpic("s3", { epic: "g.md" }), inEpic("s4", { epic: "h.md", status: "running" })];
    put(root, known, [...under, inEpic("c1"), inEpic("c2", { epic: "f.md" }), inEpic("c3", { epic: "g.md" }), inEpic("c4", { epic: "h.md" })], states);
    const backlog = loadBacklog(root);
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
    writeCloudRecord(root, "a", record());
    const child = Object.assign(new EventEmitter(), { pid: undefined, unref: () => undefined });
    const failing = (() => child) as unknown as typeof spawn;
    assert.equal(startWatcher(root, "a", failing), null);
    assert.doesNotThrow(() => child.emit("error", Object.assign(new Error("spawn tsx ENOENT"), { code: "ENOENT" })));
    assert.match(readFileSync(cloudLogPath(root, "a"), "utf8"), /watcher of a not started: spawn tsx ENOENT/);
    assert.equal(readCloudRecord(root, "a")!.watcher, null);
  });

  /** Writes a landing lock for story `id` held by this live process, as `takeLandingLock` writes one. */
  const landing = (id: string): void => {
    const file = landingLockPath(root, id);
    mkdirSync(dirname(file), { recursive: true });
    writeFileSync(file, `${process.pid}\nsince 2026-12-07T10:00:00Z\n`);
  };

  it("bug H: starts no watcher for a story whose landing is under way", () => {
    stories(lone("a"));
    writeCloudRecord(root, "a", record());
    landing("a");
    const w = fakes();
    assert.equal(startWatcher(root, "a", w.deps.spawn), null);
    assert.deepEqual(w.spawns, []);
    assert.equal(readCloudRecord(root, "a")!.watcher, null, "the record is left as it was");
  });

  it("bug H: writes the record with the launch's own pid until the watcher's is known: held, again, or fired", async () => {
    stories(inEpic("a"), inEpic("s"), lone("g"));
    const dead = spawnSync(process.execPath, ["-e", ""]).pid;
    writeCloudRecord(root, "s", record({ watcher: process.pid }));
    writeCloudRecord(root, "g", record({ watcher: dead, stop: "the session was lost" }));
    /** Launches `id`, giving the record's watcher at the spawn of the watcher. */
    const watcherAtSpawn = async (id: string, again: boolean): Promise<(number | null)[]> => {
      const w = fakes();
      const seen: (number | null)[] = [];
      const fakeSpawn = w.deps.spawn as unknown as (command: string, args: string[]) => unknown;
      w.deps.spawn = ((command: string, args: string[]) => {
        seen.push(readCloudRecord(root, id)?.watcher ?? null);
        return fakeSpawn(command, args);
      }) as unknown as typeof spawn;
      assert.equal(await launch(root, { ...launchArgs(id), again }, w.deps), 0, id);
      assert.equal(readCloudRecord(root, id)!.watcher, 4242, id);
      return seen;
    };
    assert.deepEqual(await watcherAtSpawn("a", false), [process.pid], "held");
    assert.ok(readCloudRecord(root, "a")!.held, "a is held beside s");
    assert.deepEqual(await watcherAtSpawn("g", true), [process.pid], "again, over a dead watcher");
    removeCloudRecord(root, "s");
    removeCloudRecord(root, "a");
    assert.deepEqual(await watcherAtSpawn("a", false), [process.pid], "fired");
    assert.equal(readCloudRecord(root, "a")!.held, undefined);
  });
});
