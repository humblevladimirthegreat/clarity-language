import assert from "node:assert/strict";
import type { spawn } from "node:child_process";
import { EventEmitter } from "node:events";
import { mkdirSync, mkdtempSync, readdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { afterEach, beforeEach, describe, it } from "node:test";
import type { Checkout, MainCheckout } from "./checkouts.ts";

import { loadBacklog, type Story, type StoryState } from "./backlog.ts";
import { type StoryFile, storyFileText } from "./backlog-files.ts";
import { forgetStore } from "./backlog-store-for.ts";
import { seedCloud, seedSessionBuild, seedRoot } from "./backlog-store-seed.ts";
import { DONE_STORIES_DIR, EPICS_DIR, STORIES_DIR, storyId } from "./plan-paths.ts";
import { git as realGit } from "./git-run.ts";
import { type GitAnswer, gitCalls, gitFail, type GitMock, mockGit } from "./git-mock.ts";
import { cloudOf } from "./run-story-cloud.ts";
import type { FireResult } from "./run-story-fire.ts";
import { launch, launchBlock, type LaunchDeps, startWatcher, uncommittedStory } from "./run-story-launch.ts";
import { cloudLogPath, landingLockPath, watcherPid, writeWatcherPid } from "./run-story-record.ts";
import { tempCheckout } from "./temp-checkout.ts";
import { testRepo } from "./test-repo.ts";

type StorySpec = Partial<Omit<Story, "id" | "body">> & { body?: string };

/** A lone story, ready and cloud-safe by default (todo, priority 1, `cloud: true`, a design authority line). */
function lone(id: string, spec: StorySpec = {}): Story {
  const { body, ...front } = spec;
  return { status: "todo", epic: null, priority: 1, after: [], related: [], size: 1, defer_until: null, cloud: true, ...front, id: storyId(id), body: body ?? "The spec.\n\n**Design authority:** *none*.\n\n## Definition of Done\n\n- The spec holds.\n" };
}

const inEpic = (id: string, spec: StorySpec = {}): Story => lone(id, { epic: "e.md", body: "The part.\n\n## Definition of Done\n\n- The part is done.\n", ...spec });

/** The stories a test put under its root so far, each with the state its record was seeded with. */
type Known = Map<string, { story: Story; state: StoryState }>;

/**
 * Puts `list` among the stories of `root` that a test put before (`known`): each one's file, with no state in it, in
 * the folder its status belongs in, and the store of `root` seeded with a record per story so far, in its state of
 * `states`, else a plan of one phase for a story planned or running, and with each ready epic's file at priority 1.
 */
function put(root: Checkout, known: Known, list: Story[], states: Record<string, StoryState> = {}): void {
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
  const epics = Object.fromEntries(readdirSync(join(root, EPICS_DIR)).map((name) => [name, 1]));
  seedRoot(root, all.map((k) => k.story), Object.fromEntries(all.map((k) => [k.story.id, k.state])), epics);
}

type World = { deps: LaunchDeps; git: GitMock; fires: string[]; spawns: string[][]; lines: string[] };

/**
 * Fakes for the launch: `main` even with `origin/main`, an `origin` with no run branch, whose push succeeds, and no
 * local run branch, each answer of `answers` on top (`git`, the push's git); a fire that succeeds, a spawn with pid
 * 4242, and `status`, the story file's `git status` (clean by default, apart from `git`).
 */
function fakes(status: LaunchDeps["status"] = mockGit({ "status --porcelain": "" }), answers: Record<string, GitAnswer> = {}): World {
  const fires: string[] = [];
  const spawns: string[][] = [];
  const lines: string[] = [];
  const git = mockGit(
    {
      fetch: (args) => (args[2] === "main" ? "" : gitFail(`fatal: couldn't find remote ref ${args[2]}`, "no-such-ref")),
      // The folder the branch's commit was built in goes with its worktree, as git removes it.
      "worktree remove": (args) => {
        rmSync(args.at(-1)!, { recursive: true, force: true });
        return "";
      },
      "rev-list": "0",
      ...answers,
    },
    "",
  );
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
  return { deps, git, fires, spawns, lines };
}

const launchArgs = (id: string) => ({ mode: "launch", id, again: false, ceiling: null }) as const;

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
    stories(lone("edited"), lone("fresh"), lone("clean"));
    // What `git status --porcelain -- FILE` prints, trimmed, for a committed file edited since, one never committed, and a clean one.
    const status = mockGit({
      "status --porcelain -- docs/backlog/stories/edited.md": "M docs/backlog/stories/edited.md",
      "status --porcelain -- docs/backlog/stories/fresh.md": "?? docs/backlog/stories/fresh.md",
      "status --porcelain -- docs/backlog/stories/clean.md": "",
    });
    for (const id of ["edited", "fresh"]) {
      const w = fakes(status);
      assert.equal(await launch(root, launchArgs(id), w.deps), 2, id);
      const file = `docs/backlog/stories/${id}.md`;
      assert.match(w.lines.join("\n"), new RegExp(`${id} not launched: ${file} has uncommitted changes, .*commit it`));
      assert.deepEqual([w.fires, gitCalls(w.git), w.spawns], [[], [], []], id);
      assert.deepEqual([cloudOf(root, id), watcherPid(root, id)], [null, null], id);
    }
    const w = fakes(status);
    assert.equal(await launch(root, launchArgs("clean"), w.deps), 0, "a committed story launches");
    assert.deepEqual(w.fires, ["clean"]);
    assert.deepEqual(gitCalls(status), ["edited", "fresh", "clean"].map((id) => `status --porcelain -- docs/backlog/stories/${id}.md`));
  });

  it("reads a story file's changes from a real git status", () => {
    const repo = testRepo({ files: { "docs/backlog/stories/x.md": "the spec\n" } });
    writeFileSync(join(repo, "docs/backlog/stories/x.md"), "the spec, edited\n");
    assert.match(String(uncommittedStory(repo as Checkout, "x", realGit)), /^docs\/backlog\/stories\/x\.md has uncommitted changes/);
  });

  it("bug L: does not count a done story still marked as in the cloud as under way", async () => {
    stories(inEpic("a"), inEpic("b", { status: "done" }));
    seedCloud(root, "b");
    assert.equal(launchBlock(root, loadBacklog(root, new Date()), "a"), null);
    const w = fakes();
    assert.equal(await launch(root, launchArgs("a"), w.deps), 0);
    assert.deepEqual(w.fires, ["a"]);
  });

  it("refuses a claimed story, and holds a same-epic sibling's launch while the claim stands", () => {
    stories(inEpic("a", { status: "running" }), inEpic("b"));
    seedSessionBuild(root, "a");
    const backlog = loadBacklog(root, new Date());
    assert.deepEqual(launchBlock(root, backlog, "a"), { refuse: "a is claimed by a session build already" });
    assert.deepEqual(launchBlock(root, backlog, "b"), { hold: { why: "same epic as a", by: ["a"] } });
  });

  it("launches a released claim's story from its local run/<id>, pushing the branch with its handoff", async () => {
    stories(lone("x", { status: "running" }));
    const tipRead = "for-each-ref --format=%(objectname) refs/heads/run/x";
    const noBranch = mockGit({ [tipRead]: "" });
    assert.deepEqual(launchBlock(root, loadBacklog(root, new Date()), "x", {}, noBranch), { refuse: "status running" });
    assert.deepEqual(gitCalls(noBranch), [tipRead]);
    const branch = mockGit({ [tipRead]: "abc1234\n" });
    assert.equal(launchBlock(root, loadBacklog(root, new Date()), "x", {}, branch), null);
    const w = fakes(undefined, { [tipRead]: "abc1234\n" });
    assert.equal(await launch(root, launchArgs("x"), w.deps), 0);
    // The branch commit is built on the local tip: `pushBranchFiles` reads its base first.
    const calls = gitCalls(w.git);
    assert.ok(calls.some((c) => c.startsWith("rev-parse ") && c.endsWith(" abc1234^{commit}")), JSON.stringify(calls));
    assert.deepEqual(w.fires, ["x"]);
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
    const w = fakes();
    assert.equal(startWatcher(root, "a", w.deps.spawn), null);
    assert.deepEqual(w.spawns, []);
    assert.equal(watcherPid(root, "a"), 4141, "the pid file is left as it was");
  });

  it("bug H: the pid file names the launch's own pid until the watcher's is known: held, again, or fired", async () => {
    stories(inEpic("a"), inEpic("s"), lone("g"));
    const DEAD_PID = 2 ** 30; // above the kernel's largest pid (/proc/sys/kernel/pid_max), so no process has it
    seedCloud(root, "s");
    writeWatcherPid(root, "s", process.pid);
    seedCloud(root, "g", { stop: "the session was lost" });
    writeWatcherPid(root, "g", DEAD_PID);
    /** Launches `id`, giving whether it was in the cloud and the pid its pid file named at the spawn of the watcher. */
    const watcherAtSpawn = async (id: string, again: boolean): Promise<[boolean, number | null][]> => {
      const w = fakes();
      const seen: [boolean, number | null][] = [];
      const fakeSpawn = w.deps.spawn as unknown as (command: string, args: string[]) => unknown;
      w.deps.spawn = ((command: string, args: string[]) => {
        seen.push([cloudOf(root, id) !== null, watcherPid(root, id)]);
        return fakeSpawn(command, args);
      }) as unknown as typeof spawn;
      assert.equal(await launch(root, { ...launchArgs(id), again }, w.deps), 0, id);
      assert.equal(watcherPid(root, id), 4242, id);
      return seen;
    };
    assert.deepEqual(await watcherAtSpawn("a", false), [[true, process.pid]], "held");
    assert.ok(cloudOf(root, "a")!.held, "a is held beside s");
    assert.deepEqual(await watcherAtSpawn("g", true), [[true, process.pid]], "again, over a dead watcher");
    seedCloud(root, "s", null);
    seedCloud(root, "a", null);
    assert.deepEqual(await watcherAtSpawn("a", false), [[true, process.pid]], "fired");
    assert.equal(cloudOf(root, "a")!.held, undefined);
  });
});
