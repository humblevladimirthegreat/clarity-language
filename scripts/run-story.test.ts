import assert from "node:assert/strict";
import { type spawn, spawnSync } from "node:child_process";
import { existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { afterEach, beforeEach, describe, it } from "node:test";
import { fileURLToPath } from "node:url";
import { mainCheckout, runCheckout } from "./lib/checkouts.ts";

import { type Story, type StoryState, storyText } from "./lib/backlog.ts";
import { type StoryFile, storyFileText } from "./lib/backlog-files.ts";
import { forgetStore, stateOf, storeFor } from "./lib/backlog-store-for.ts";
import { seedRoot, seedState } from "./lib/backlog-store-seed.ts";
import { DONE_STORIES_DIR, EPICS_READY_DIR, STORIES_DIR } from "./lib/plan-paths.ts";
import { type GitResult, git as realGit } from "./lib/run-queue-procs.ts";
import type { Life, StoryRun } from "./lib/run-queue-life.ts";
import { type FireResult, fireRoutine, type Routine } from "./lib/run-story-fire.ts";
import { cancel, launch, type LaunchDeps, parseStoryArgs } from "./lib/run-story-launch.ts";
import { cloudLogPath, type CloudRecord, landingLive, landingLockPath, readCloudRecord, removeCloudRecord, writeCloudRecord } from "./lib/run-story-record.ts";
import { landByHand, landingCommands, landStory, rewriteStoryFiles, storyPaths, type WatchDeps, watchStory } from "./lib/run-story-watch.ts";
import { headerHelp } from "./lib/run-queue-args.ts";
import { parseSettings } from "./lib/run-queue-settings.ts";
import { writeLock } from "./lib/runner-lock.ts";
import { LANDING_SETTINGS, launchRefusal } from "./run-story.ts";

type StorySpec = Partial<Omit<Story, "id" | "body">> & { body?: string };

/** A lone story, ready and cloud-safe by default (todo, priority 1, `cloud: true`, a design authority line). */
function lone(id: string, spec: StorySpec = {}): Story {
  const { body, ...front } = spec;
  return { status: "todo", epic: null, priority: 1, after: [], related: [], size: 1, defer_until: null, cloud: true, ...front, id, body: body ?? "The spec.\n\n**Design authority:** *none*.\n" };
}

const inEpic = (id: string, spec: StorySpec = {}): Story => lone(id, { epic: "e.md", body: "The part.\n", ...spec });

/** The ready epic `e.md`'s file, with no priority in it: the store holds that. */
function putEpic(root: string): void {
  const epic = join(root, EPICS_READY_DIR, "e.md");
  mkdirSync(join(epic, ".."), { recursive: true });
  writeFileSync(epic, "# e.md\n\n**Status:** READY\n\n## Problem\n");
}

/** The stories a test put under its root so far, each with the state its record was seeded with. */
type Known = Map<string, { story: Story; state: StoryState }>;

/**
 * Puts `list` among the stories of `root` that a test put before (`known`): each one's file, with no state in it, in
 * the folder its status belongs in, and the store of `root` seeded with a record per story so far, in its state of
 * `states`, else a plan of one phase for a story planned or running, and with epic `e.md` at priority 1 once it has a file.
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
  const epics = existsSync(join(root, EPICS_READY_DIR, "e.md")) ? { "e.md": 1 } : {};
  seedRoot(root, all.map((k) => k.story), Object.fromEntries(all.map((k) => [k.story.id, k.state])), epics);
}

const ROUTINE: Routine = { id: "trig_1", token: "sk-secret" };

type World = {
  deps: LaunchDeps;
  fires: string[];
  gitCalls: string[][];
  spawns: { command: string; args: string[]; options: Record<string, unknown> }[];
  unrefs: () => number;
  lines: string[];
};

/** Fakes for the launch: `ahead` commits of `main` past `origin/main`, a push that fails when `pushFails`, and `fire`. */
function fakes(o: { ahead?: number; pushFails?: boolean; fire?: (payload: string, routine: Routine) => Promise<FireResult> } = {}): World {
  const fires: string[] = [];
  const gitCalls: string[][] = [];
  const spawns: World["spawns"] = [];
  const lines: string[] = [];
  let unrefs = 0;
  const git = (_cwd: string, ...args: string[]): GitResult => {
    gitCalls.push(args);
    if (args[0] === "rev-list") return { ok: true, out: String(o.ahead ?? 0) };
    if (args[0] === "push" && o.pushFails) return { ok: false, out: "! [rejected] main -> main (fetch first)", reason: "other" };
    return { ok: true, out: "" };
  };
  const fakeSpawn = (command: string, args: string[], options: Record<string, unknown>) => {
    spawns.push({ command, args, options });
    return { pid: 4242, unref: () => void unrefs++ };
  };
  const fire = async (payload: string, routine: Routine): Promise<FireResult> => {
    fires.push(payload);
    return o.fire ? o.fire(payload, routine) : { ok: true, session: "session_new", url: "https://claude.ai/code/session_new" };
  };
  const deps: LaunchDeps = {
    fire,
    git,
    // A clean story file, read apart from `git` so the launch's call lists hold only the push's.
    status: () => ({ ok: true, out: "" }),
    spawn: fakeSpawn as unknown as typeof spawn,
    now: () => new Date("2026-12-07T10:00:00Z"),
    log: (line) => void lines.push(line),
    routine: () => ROUTINE,
  };
  return { deps, fires, gitCalls, spawns, unrefs: () => unrefs, lines };
}

const launchArgs = (id: string, extra: { again?: boolean; ceiling?: number | null } = {}) =>
  ({ mode: "launch", id, again: extra.again ?? false, ceiling: extra.ceiling ?? null }) as const;

describe("run-story launch", () => {
  let root = mainCheckout("");
  let known: Known = new Map();

  beforeEach(() => {
    root = mainCheckout(mkdtempSync(join(tmpdir(), "run-story-")));
    known = new Map();
    putEpic(root);
    put(root, known, []);
  });

  afterEach(() => {
    forgetStore(root);
    rmSync(root, { recursive: true, force: true });
  });

  const stories = (...list: Story[]): void => put(root, known, list);

  const record = (over: Partial<CloudRecord> = {}): CloudRecord => ({ session: "session_old", url: "https://claude.ai/code/session_old", fired: "2026-12-06T09:00:00.000Z", watcher: null, ...over });

  it("refuses a story that is blocked, done, missing, not cloud-safe or already in the cloud, and fires nothing", async () => {
    stories(lone("blocked", { priority: null, after: ["ghost"] }), lone("finished", { status: "done" }), lone("away"), lone("local", { cloud: false }), lone("unmarked", { cloud: undefined }));
    writeCloudRecord(root, "away", record());
    const cases: [string, RegExp][] = [
      ["blocked", /blocked not launched: after ghost \(no such story\)$/],
      ["finished", /finished is done$/],
      ["away", /away is already in the cloud$/],
      ["local", /local is not marked cloud-safe \("cloud": true in its frontmatter\)$/],
      ["unmarked", /unmarked is not marked cloud-safe/],
      ["ghost", /no story ghost$/],
    ];
    for (const [id, line] of cases) {
      const w = fakes();
      assert.equal(await launch(root, launchArgs(id), w.deps), 2, id);
      assert.match(w.lines.join("\n"), line);
      assert.deepEqual([w.fires, w.gitCalls, w.spawns], [[], [], []], id);
    }
  });

  it("launches a story with no priority when nothing else blocks it, lone or in an epic", async () => {
    stories(lone("unranked", { priority: null }), inEpic("loose", { priority: null }));
    for (const id of ["unranked", "loose"]) {
      const w = fakes();
      assert.equal(await launch(root, launchArgs(id), w.deps), 0, id);
      assert.equal(w.fires.length, 1, id);
    }
  });

  it("holds a story slotBlockers keeps back beside a story in the cloud or the running runner's, pushing and firing nothing", async () => {
    stories(inEpic("a"), inEpic("b"), inEpic("c", { status: "running" }), lone("d"));
    writeCloudRecord(root, "b", record());
    const w = fakes({ ahead: 1 });
    assert.equal(await launch(root, launchArgs("a", { ceiling: 30 }), w.deps), 0);
    assert.match(w.lines.join("\n"), /run-story: a held for b, c \(same epic as b\); the watcher fires it once b, c lands/);
    assert.deepEqual([w.fires, w.gitCalls], [[], []], "nothing pushed or fired");
    const held = { by: ["b", "c"], why: "same epic as b", since: "2026-12-07T10:00:00.000Z", ceiling: 30 };
    assert.deepEqual(readCloudRecord(root, "a"), { session: null, url: null, fired: null, watcher: 4242, held });
    assert.equal(w.spawns.length, 1, "a watcher started");
    assert.deepEqual(w.spawns[0]!.args, ["scripts/run-story.ts", "--watch", "a"]);
    assert.match(w.lines.join("\n"), /tmp\/logs\/queue\/a-cloud\.log/);

    rmSync(join(root, "tmp"), { recursive: true, force: true });
    stories(inEpic("c"));
    writeLock(root, { pid: process.pid, started: null, merged: [], stories: ["c"] });
    const v = fakes();
    assert.equal(await launch(root, launchArgs("a"), v.deps), 0);
    assert.match(v.lines.join("\n"), /a held for c \(same epic as c\)/);
    assert.deepEqual(v.fires, []);
    assert.equal(await launch(root, launchArgs("d"), v.deps), 0, "a lone story runs beside them");
    assert.deepEqual(v.fires, ["d"]);
  });

  it("does not hold a story back for a held record that waits for it", async () => {
    stories(inEpic("a"), inEpic("b"));
    writeCloudRecord(root, "b", record({ session: null, url: null, fired: null, held: { by: ["a"], why: "same epic as a", since: "2026-12-06T09:00:00.000Z", ceiling: null } }));
    const w = fakes();
    assert.equal(await launch(root, launchArgs("a"), w.deps), 0);
    assert.deepEqual(w.fires, ["a"]);
  });

  it("still refuses every other block with exit 2 beside a hold, and a missing .env key", async () => {
    stories(inEpic("a"), inEpic("b"), inEpic("n", { after: ["ghost"] }));
    writeCloudRecord(root, "b", record());
    const w = fakes();
    w.deps.routine = () => "ROUTINE_TOKEN is missing from .env";
    assert.equal(await launch(root, launchArgs("a"), w.deps), 2);
    assert.match(w.lines.join("\n"), /a not launched: ROUTINE_TOKEN is missing from \.env$/);
    assert.equal(readCloudRecord(root, "a"), null, "no held record");
    assert.deepEqual([w.fires, w.gitCalls, w.spawns], [[], [], []]);

    const v = fakes();
    assert.equal(await launch(root, launchArgs("n"), v.deps), 2);
    assert.match(v.lines.join("\n"), /n not launched: after ghost \(no such story\)$/);
    assert.equal(readCloudRecord(root, "n"), null);
    assert.deepEqual([v.fires, v.spawns], [[], []]);
  });

  it("holds beside a sibling the stopped runner would carry on, and fires once that sibling is parked", async () => {
    stories(inEpic("a"), inEpic("s", { status: "running" }));
    const w = fakes();
    assert.equal(await launch(root, launchArgs("a"), w.deps), 0);
    assert.match(w.lines.join("\n"), /a held for s \(same epic as s\)/);
    assert.deepEqual(w.fires, []);

    rmSync(join(root, "tmp"), { recursive: true, force: true });
    seedState(root, "s", { phases: ["1"], phase: "1", stop: { reason: "an open decision", at: "2026-12-06T09:00:00.000Z", parked: true } });
    const v = fakes();
    assert.equal(await launch(root, launchArgs("a"), v.deps), 0);
    assert.deepEqual(v.fires, ["a"]);
    assert.equal(readCloudRecord(root, "a")!.fired, "2026-12-07T10:00:00.000Z");
  });

  it("cancels a record that never fired, ending its watcher's process group, and refuses a fired one or none", () => {
    stories(lone("a"), lone("f"));
    const kills: [number, string][] = [];
    const lines: string[] = [];
    const deps = { kill: (pid: number, signal: NodeJS.Signals) => void kills.push([pid, signal]), log: (line: string) => void lines.push(line) };
    const held = { by: ["x"], why: "same epic as x", since: "2026-12-06T09:00:00.000Z", ceiling: null };
    writeCloudRecord(root, "a", record({ session: null, url: null, fired: null, watcher: process.pid, held }));
    assert.equal(cancel(root, "a", deps), 0);
    assert.equal(readCloudRecord(root, "a"), null);
    assert.deepEqual(kills, [[-process.pid, "SIGTERM"]]);
    assert.match(lines.join("\n"), /a cancelled/);

    kills.length = 0;
    writeCloudRecord(root, "f", record({ watcher: process.pid }));
    assert.equal(cancel(root, "f", deps), 2);
    assert.match(lines.join("\n"), /f not cancelled: .*a session is running/);
    assert.ok(readCloudRecord(root, "f"), "the fired record is kept");
    assert.equal(cancel(root, "ghost", deps), 2);
    assert.match(lines.join("\n"), /ghost not cancelled: no cloud record for ghost/);
    assert.deepEqual(kills, []);
  });

  it("refuses --again on a held record with no stop, and launches a stopped held record afresh", async () => {
    stories(lone("a"), inEpic("e"), inEpic("o"));
    const held = { by: ["x"], why: "same epic as x", since: "2026-12-06T09:00:00.000Z", ceiling: 20 };
    writeCloudRecord(root, "a", record({ session: null, url: null, fired: null, held }));
    const w = fakes();
    assert.equal(await launch(root, launchArgs("a", { again: true }), w.deps), 2);
    assert.match(w.lines.join("\n"), /a not launched: a is still held$/);
    assert.deepEqual(w.fires, []);

    writeCloudRecord(root, "a", record({ session: null, url: null, fired: null, held, stop: "the fire failed: HTTP 500" }));
    const v = fakes();
    assert.equal(await launch(root, launchArgs("a", { again: true }), v.deps), 0);
    assert.deepEqual(v.fires, ["a"]);
    assert.deepEqual(readCloudRecord(root, "a"), { session: "session_new", url: "https://claude.ai/code/session_new", fired: "2026-12-07T10:00:00.000Z", watcher: 4242 });

    writeCloudRecord(root, "o", record());
    writeCloudRecord(root, "e", record({ session: null, url: null, fired: null, held, stop: "the fire failed: HTTP 500" }));
    const u = fakes();
    assert.equal(await launch(root, launchArgs("e", { again: true }), u.deps), 0, "the fresh launch holds again");
    assert.deepEqual(u.fires, []);
    const again = readCloudRecord(root, "e")!;
    assert.deepEqual([again.held?.by, again.stop], [["o"], undefined]);
  });

  it("pushes main when it is ahead of origin/main, and never pulls or rebases it", async () => {
    stories(lone("a"));
    const w = fakes({ ahead: 2 });
    assert.equal(await launch(root, launchArgs("a"), w.deps), 0);
    assert.deepEqual(w.gitCalls, [
      ["fetch", "origin", "main"],
      ["rev-list", "--count", "origin/main..main"],
      ["push", "origin", "main"],
    ]);
    const even = fakes({ ahead: 0 });
    rmSync(join(root, "tmp"), { recursive: true, force: true });
    assert.equal(await launch(root, launchArgs("a"), even.deps), 0);
    assert.ok(!even.gitCalls.some((c) => c[0] === "push"), "nothing to push");
  });

  it("refuses the launch with git's message when the push fails, before any fire", async () => {
    stories(lone("a"));
    const w = fakes({ ahead: 1, pushFails: true });
    assert.equal(await launch(root, launchArgs("a"), w.deps), 2);
    assert.match(w.lines.join("\n"), /git push origin main refused: ! \[rejected\] main -> main \(fetch first\)/);
    assert.deepEqual(w.fires, []);
    assert.equal(readCloudRecord(root, "a"), null);
  });

  it("reports a fire error once, never retries it, and exits 1", async () => {
    stories(lone("a"));
    const w = fakes({ fire: async () => ({ ok: false, message: "routine fire refused: HTTP 500; reason api_error" }) });
    assert.equal(await launch(root, launchArgs("a"), w.deps), 1);
    assert.equal(w.fires.length, 1);
    assert.equal(w.lines.filter((l) => l.includes("HTTP 500")).length, 1);
    assert.equal(readCloudRecord(root, "a"), null);
    assert.deepEqual(w.spawns, []);
  });

  it("prints the hint for routine_paused", async () => {
    stories(lone("a"));
    const paused = async () => new Response(JSON.stringify({ error: { type: "routine_paused", message: "paused" } }), { status: 409 });
    const w = fakes({ fire: (payload, routine) => fireRoutine(payload, routine, paused as unknown as typeof fetch) });
    assert.equal(await launch(root, launchArgs("a"), w.deps), 1);
    const out = w.lines.join("\n");
    assert.match(out, /reason routine_paused/);
    assert.match(out, /the routine is paused: resume it on claude\.ai, then launch again/);
    assert.ok(!out.includes(ROUTINE.token));
  });

  it("writes the cloud record and starts a watcher on a successful fire, with no git add or commit", async () => {
    stories(lone("a"));
    const w = fakes({ ahead: 1 });
    assert.equal(await launch(root, launchArgs("a", { ceiling: 40 }), w.deps), 0);
    assert.deepEqual(w.fires, ["a --ceiling 40"]);
    assert.deepEqual(readCloudRecord(root, "a"), { session: "session_new", url: "https://claude.ai/code/session_new", fired: "2026-12-07T10:00:00.000Z", watcher: 4242 });
    assert.equal(w.spawns.length, 1);
    const [call] = w.spawns;
    assert.equal(call!.command, join(root, "node_modules", ".bin", "tsx"));
    assert.deepEqual(call!.args, ["scripts/run-story.ts", "--watch", "a"]);
    assert.equal(call!.options.detached, true);
    assert.equal(call!.options.cwd, root);
    assert.equal(w.unrefs(), 1);
    assert.ok(existsSync(cloudLogPath(root, "a")), "the watcher's log is opened");
    assert.ok(!w.gitCalls.some((c) => c[0] === "add" || c[0] === "commit"));
    const out = w.lines.join("\n");
    assert.match(out, /https:\/\/claude\.ai\/code\/session_new/);
    assert.match(out, /tmp\/logs\/queue\/a-cloud\.log/);
  });

  it("refuses --again with no record, and replaces the session of an existing one, keeping a live watcher", async () => {
    stories(lone("a"));
    const none = fakes();
    assert.equal(await launch(root, launchArgs("a", { again: true }), none.deps), 2);
    assert.match(none.lines.join("\n"), /no cloud record for a: launch without --again$/);
    assert.deepEqual(none.fires, []);

    const seen = { tip: "abc", status: "running", phase: "1", stop: "limit", at: "2026-12-06T10:00:00.000Z" };
    writeCloudRecord(root, "a", record({ watcher: process.pid, seen, stop: "session ended" }));
    const w = fakes();
    assert.equal(await launch(root, launchArgs("a", { again: true }), w.deps), 0);
    assert.deepEqual(readCloudRecord(root, "a"), { session: "session_new", url: "https://claude.ai/code/session_new", fired: "2026-12-07T10:00:00.000Z", watcher: process.pid });
    assert.deepEqual(w.spawns, [], "the live watcher is kept");

    writeCloudRecord(root, "a", record({ watcher: null }));
    const dead = fakes();
    assert.equal(await launch(root, launchArgs("a", { again: true }), dead.deps), 0);
    assert.equal(dead.spawns.length, 1);
    assert.equal(readCloudRecord(root, "a")!.watcher, 4242);
  });

  it("parses each mode, and refuses --ceiling 100 and anything else", () => {
    assert.deepEqual(parseStoryArgs(["a", "--cloud", "--again", "--ceiling", "99"]), { mode: "launch", id: "a", again: true, ceiling: 99 });
    assert.deepEqual(parseStoryArgs(["--in-cloud", "a", "--ceiling", "1"]), { mode: "in-cloud", id: "a", ceiling: 1 });
    assert.deepEqual(parseStoryArgs(["--watch", "a"]), { mode: "watch", id: "a" });
    assert.deepEqual(parseStoryArgs(["a", "--land"]), { mode: "land", id: "a" });
    assert.deepEqual(parseStoryArgs(["a", "--cancel"]), { mode: "cancel", id: "a" });
    assert.deepEqual(parseStoryArgs(["--status"]), { mode: "status", id: null });
    assert.deepEqual(parseStoryArgs(["--status", "a"]), { mode: "status", id: "a" });
    for (const bad of [
      ["a", "--cloud", "--ceiling", "100"],
      ["a", "--cloud", "--ceiling", "0"],
      ["a", "--cloud", "--ceiling", "4.5"],
      ["a"],
      ["--cloud"],
      ["a", "b", "--cloud"],
      ["a", "--watch", "--again"],
      ["a", "--land", "--ceiling", "5"],
      ["a", "--cloud", "--land"],
      ["--cancel"],
      ["a", "--cancel", "--again"],
      ["a", "--cancel", "--ceiling", "5"],
      ["A", "--cloud"],
      ["a", "--cloud", "--force"],
    ]) {
      assert.throws(() => parseStoryArgs(bad), /Usage: npm run run-story/, bad.join(" "));
    }
  });
});

/** The branch `run/<id>` on a fake `origin`: its tip, story status and state file. */
type FakeBranch = { tip: string; status: Story["status"]; state: StoryState };

type WatchWorld = {
  deps: WatchDeps;
  fires: string[];
  gitCalls: string[][];
  merged: StoryRun[];
  worktrees: string[];
  lines: string[];
};

/**
 * Fakes for the watcher: `ls-remote` answers each poll with the next of `tips` (the last one again once they run out,
 * null for no branch), `show` reads `branches` by the tip fetched last, a push of `main` fails when `pushFails`,
 * `merge` runs `mergeFn`, `main` is `ahead` commits past `origin/main`, the routine's fire answers with `fire` (else a
 * new session), each pause first runs `onPause` with its count, and the `ends`-th pause ends the loop by throwing `end`.
 * The landing's pid is `pid` (777 by default).
 * `lsRemote`, when set, answers `ls-remote` in place of `tips`; `now` is the clock (12:00 by default).
 */
function watchFakes(o: {
  tips: (string | null)[];
  branches: Record<string, FakeBranch>;
  pushFails?: boolean;
  mergeFn?: (s: StoryRun) => Promise<string | null | void>;
  ends?: number;
  ahead?: number;
  fire?: () => FireResult;
  onPause?: (n: number) => void;
  pid?: number;
  lsRemote?: (args: string[]) => GitResult;
  now?: () => Date;
}): WatchWorld {
  const fires: string[] = [];
  const gitCalls: string[][] = [];
  const merged: StoryRun[] = [];
  const worktrees: string[] = [];
  const lines: string[] = [];
  let polls = 0;
  let pauses = 0;
  let fetched: string | null = null;
  const current = () => o.tips[Math.min(polls - 1, o.tips.length - 1)] ?? null;
  const git = (_cwd: string, ...args: string[]): GitResult => {
    gitCalls.push(args);
    const [cmd] = args;
    if (cmd === "ls-remote") {
      polls++;
      if (o.lsRemote) return o.lsRemote(args);
      const tip = current();
      return { ok: true, out: tip ? `${tip}\trefs/heads/run/w` : "" };
    }
    if (cmd === "fetch") {
      fetched = current() ?? o.tips.find((t) => t !== null) ?? null;
      return { ok: true, out: "" };
    }
    if (cmd === "rev-parse") return fetched ? { ok: true, out: fetched } : { ok: false, out: "unknown revision", reason: "no-such-ref" };
    if (cmd === "show") {
      const b = fetched ? o.branches[fetched] : undefined;
      if (!b) return { ok: false, out: "no such path", reason: "other" };
      if (args[1]!.endsWith(".state.json")) return { ok: true, out: JSON.stringify(b.state) };
      return { ok: true, out: storyText(lone("w", { status: b.status })) };
    }
    if (cmd === "rev-list") return { ok: true, out: String(o.ahead ?? 0) };
    if (cmd === "push" && args[2] === "main" && o.pushFails) return { ok: false, out: "! [rejected] main -> main (fetch first)", reason: "other" };
    return { ok: true, out: "" };
  };
  const deps: WatchDeps = {
    git,
    // Untrimmed: the fake's answers, each with the newline git ends its output with, in the same call list.
    gitRaw: (cwd, ...args) => {
      const r = git(cwd, ...args);
      return r.ok && r.out !== "" && !r.out.endsWith("\n") ? { ok: true, out: `${r.out}\n` } : r;
    },
    makeWorktree: (id, start) => {
      worktrees.push(`${id} ${start}`);
      return { ok: true, out: "" };
    },
    worktree: (id) => runCheckout(`/wt/${id}`),
    merge: async (story) => {
      merged.push(story);
      return (o.mergeFn ? await o.mergeFn(story) : null) ?? null;
    },
    pause: async () => {
      pauses++;
      o.onPause?.(pauses);
      if (pauses >= (o.ends ?? 1)) throw new Error("end");
    },
    now: o.now ?? (() => new Date("2026-12-07T12:00:00Z")),
    log: (line) => void lines.push(line),
    pid: o.pid ?? 777,
    pollMs: 1,
    fire: async (payload) => {
      fires.push(payload);
      return o.fire ? o.fire() : { ok: true, session: "session_w", url: "https://claude.ai/code/session_w" };
    },
    routine: () => ROUTINE,
    heldPollMs: 1,
  };
  return { deps, fires, gitCalls, merged, worktrees, lines };
}

/** The phases of the plan a branch's state names. */
const PHASES = ["P1", "P2"];

const RETRO: StoryState = { phase: "P2", spent: [{ step: "P1", points: 2 }, { step: "retro", points: 1 }] };

describe("run-story watcher", () => {
  let root = mainCheckout("");
  let known: Known = new Map();

  beforeEach(() => {
    root = mainCheckout(mkdtempSync(join(tmpdir(), "run-story-watch-")));
    known = new Map();
    put(root, known, []);
    writeCloudRecord(root, "w", { session: "session_w", url: "https://claude.ai/code/session_w", fired: "2026-12-07T10:00:00.000Z", watcher: null });
  });

  afterEach(() => {
    forgetStore(root);
    rmSync(root, { recursive: true, force: true });
  });

  const noMainRewrite = (calls: string[][]): void => {
    for (const args of calls) assert.ok(args[0] !== "pull" && args[0] !== "rebase", `git ${args.join(" ")}`);
  };

  /** Story `w` held for its sibling `x` of the ready epic `e.md`, with `--ceiling 30`; `x` with `xSpec`. */
  const heldBy = (xSpec: StorySpec = { status: "running" }): NonNullable<CloudRecord["held"]> => {
    putEpic(root);
    put(root, known, [inEpic("w"), inEpic("x", xSpec)]);
    const held = { by: ["x"], why: "same epic as x", since: "2026-12-07T09:00:00.000Z", ceiling: 30 };
    writeCloudRecord(root, "w", { session: null, url: null, fired: null, watcher: null, held });
    return held;
  };

  it("stays held while its sibling is under way, checking locally, and rewrites by when it changes", async () => {
    const held = heldBy();
    const w = watchFakes({ tips: [null], branches: {}, ends: 3, onPause: (n) => n === 1 && put(root, known, [inEpic("y", { status: "running" })]) });
    await assert.rejects(watchStory(root, "w", w.deps), /end/);
    assert.deepEqual([w.fires, w.gitCalls], [[], []], "nothing fetched, pushed or fired");
    assert.deepEqual(readCloudRecord(root, "w"), { session: null, url: null, fired: null, watcher: 777, held: { ...held, by: ["x", "y"] } });
    assert.equal(w.lines.filter((l) => /still held, now for x, y \(same epic as x\)/.test(l)).length, 1, "logged once, when by changed");
  });

  it("fires once its sibling is done: main pushed, the stored ceiling, the record filled, then the branch watch", async () => {
    heldBy({ status: "done" });
    const w = watchFakes({ tips: [null], branches: {}, ahead: 1 });
    await assert.rejects(watchStory(root, "w", w.deps), /end/);
    assert.deepEqual(w.fires, ["w --ceiling 30"]);
    assert.deepEqual(w.gitCalls.filter((a) => a[0] === "push"), [["push", "origin", "main"]]);
    assert.deepEqual(readCloudRecord(root, "w"), { session: "session_w", url: "https://claude.ai/code/session_w", fired: "2026-12-07T12:00:00.000Z", watcher: 777 });
    assert.ok(w.gitCalls.some((a) => a[0] === "ls-remote"), "the branch loop runs");
    assert.ok(w.lines.some((l) => /watching run\/w on origin every 0s, session https:\/\/claude.ai\/code\/session_w/.test(l)));
    noMainRewrite(w.gitCalls);
  });

  it("writes stop and exits 3 without firing when the held story turns not ready", async () => {
    const held = heldBy();
    const w = watchFakes({ tips: [null], branches: {}, ends: 5, onPause: () => put(root, known, [inEpic("w", { after: ["ghost"] })]) });
    assert.equal(await watchStory(root, "w", w.deps), 3);
    assert.deepEqual(w.fires, []);
    const record = readCloudRecord(root, "w")!;
    assert.deepEqual([record.held, record.fired], [held, null]);
    assert.match(record.stop ?? "", /after ghost \(no such story\)/);
    assert.ok(!w.gitCalls.some((a) => a[0] === "ls-remote"));
  });

  it("writes a failed fire into stop, exits 3 and never retries it", async () => {
    heldBy({ status: "done" });
    const w = watchFakes({ tips: [null], branches: {}, ends: 5, fire: () => ({ ok: false, message: "routine fire refused: HTTP 500" }) });
    assert.equal(await watchStory(root, "w", w.deps), 3);
    assert.equal(w.fires.length, 1);
    const record = readCloudRecord(root, "w")!;
    assert.match(record.stop ?? "", /the fire failed: routine fire refused: HTTP 500/);
    assert.equal(record.fired, null);
    assert.ok(!w.gitCalls.some((a) => a[0] === "ls-remote"));
  });

  it("exits 0 once a cancel has removed the held record", async () => {
    heldBy();
    const w = watchFakes({ tips: [null], branches: {}, ends: 5, onPause: () => removeCloudRecord(root, "w") });
    assert.equal(await watchStory(root, "w", w.deps), 0);
    assert.deepEqual([w.fires, w.gitCalls], [[], []]);
    assert.ok(w.lines.some((l) => /no cloud record any more/.test(l)));
  });

  it("--land refuses a held record: not fired yet", async () => {
    heldBy();
    const w = watchFakes({ tips: ["aaa"], branches: { aaa: { tip: "aaa", status: "finishing", state: RETRO } } });
    assert.equal(await landByHand(root, "w", w.deps), 2);
    assert.ok(w.lines.some((l) => /w not landed: not fired yet/.test(l)));
    assert.deepEqual([w.merged, w.worktrees, w.gitCalls], [[], [], []]);
    assert.ok(readCloudRecord(root, "w")?.held);
  });

  it("writes its pid, waits for the branch, and does nothing on an unchanged tip", async () => {
    writeCloudRecord(root, "w", { session: "session_w", url: "https://claude.ai/code/session_w", fired: "2026-12-07T11:45:00.000Z", watcher: null });
    const w = watchFakes({ tips: [null, "aaa", "aaa", "aaa"], branches: { aaa: { tip: "aaa", status: "running", state: { phases: PHASES, phase: "P1" } } }, ends: 4 });
    await assert.rejects(watchStory(root, "w", w.deps), /end/);
    assert.equal(w.gitCalls.filter((a) => a[0] === "ls-remote").length, 4);
    assert.equal(w.gitCalls.filter((a) => a[0] === "fetch").length, 1);
    const record = readCloudRecord(root, "w")!;
    assert.equal(record.watcher, 777);
    assert.deepEqual(record.seen, { tip: "aaa", status: "running", step: null, phase: "P1", stop: null, at: "2026-12-07T12:00:00.000Z" });
    assert.equal(w.lines.filter((l) => /status running, phase P1/.test(l)).length, 1);
    assert.equal(w.lines.filter((l) => /no run\/w on origin yet/.test(l)).length, 1);
    assert.equal(w.merged.length, 0);
  });

  it("bug O: reads the tip from ls-remote's stdout only: an SSH warning on stderr with no branch is no tip", async () => {
    const origin = join(root, "origin.git");
    const clone = join(root, "clone");
    assert.ok(realGit(root, "init", "-q", "--bare", origin).ok);
    assert.ok(realGit(root, "init", "-q", clone).ok);
    assert.ok(realGit(clone, "config", "protocol.ext.allow", "always").ok);
    // The ext transport runs this command as the connection, which, like ssh, prints a warning on stderr.
    const warns = `ext::sh -c echo% Warning:% Permanently% added% 'github.com'% to% the% list% of% known% hosts.>&2;git% %s% ${origin}`;
    assert.ok(realGit(clone, "remote", "add", "origin", warns).ok);
    writeCloudRecord(root, "w", { session: "session_w", url: "https://claude.ai/code/session_w", fired: "2026-12-07T11:50:00.000Z", watcher: null });
    const w = watchFakes({ tips: [null], branches: {}, ends: 2, lsRemote: (args) => realGit(clone, ...args) });
    await assert.rejects(watchStory(root, "w", w.deps), /end/);
    assert.deepEqual(w.gitCalls.map((a) => a[0]), ["ls-remote", "ls-remote"], "nothing fetched");
    assert.equal(w.lines.filter((l) => /no run\/w on origin yet; waiting/.test(l)).length, 1);
  });

  it("bug J: records a stop and exits 3 when the branch is still not pushed 30 minutes after the fire", async () => {
    let minutes = 0;
    const fired = Date.parse("2026-12-07T10:00:00.000Z");
    const w = watchFakes({ tips: [null], branches: {}, ends: 10, onPause: () => void (minutes += 10), now: () => new Date(fired + minutes * 60_000) });
    assert.equal(await watchStory(root, "w", w.deps), 3);
    assert.equal(w.gitCalls.filter((a) => a[0] === "ls-remote").length, 5, "polls at 0, 10, 20 and 30 minutes wait; the one at 40 stops");
    assert.match(readCloudRecord(root, "w")!.stop ?? "", /no run\/w on origin 30 minutes after the fire/);
  });

  it("records a stop naming the file and zod's issue paths for a state file that is no lifecycle of the story's status", async () => {
    const state = { phase: 3, spent: [{ step: "retro" }] } as unknown as StoryState;
    for (const status of ["running", "finishing"] as const) {
      writeCloudRecord(root, "w", { session: "session_w", url: "https://claude.ai/code/session_w", fired: "2026-12-07T10:00:00.000Z", watcher: null });
      const w = watchFakes({ tips: ["aaa"], branches: { aaa: { tip: "aaa", status, state } }, ends: 2 });
      assert.equal(await (status === "running" ? watchStory(root, "w", w.deps) : landByHand(root, "w", w.deps)), 3, status);
      const stop = readCloudRecord(root, "w")!.stop ?? "";
      assert.match(stop, /origin\/run\/w:\S+\/w\.state\.json does not fit the lifecycle's schema: /, status);
      assert.match(stop, /spent\.0\.points: /, status);
      assert.match(stop, /[ ;]phase: /, status);
      assert.equal(w.merged.length, 0);
    }
  });

  it("lands at finishing with the retro recorded: merge, push main, delete the branch, remove the record, exit 0", async () => {
    // seen.step: null while running, retro at finishing with the retro unrecorded, optimize once it is.
    const steps: (string | null | undefined)[] = [];
    const seenStep = () => void steps.push(readCloudRecord(root, "w")?.seen?.step);
    const branches = {
      aaa: { tip: "aaa", status: "running" as const, state: { phases: PHASES, phase: "P2" } },
      ccc: { tip: "ccc", status: "finishing" as const, state: { phase: "P2", spent: [{ step: "P1", points: 2 }] } },
      bbb: { tip: "bbb", status: "finishing" as const, state: RETRO },
    };
    const w = watchFakes({ tips: ["aaa", "ccc", "bbb"], branches, ends: 5, onPause: seenStep, mergeFn: async () => seenStep() });
    assert.equal(await watchStory(root, "w", w.deps), 0);
    assert.deepEqual(steps, [null, "retro", "optimize"]);
    assert.equal(w.merged.length, 1);
    assert.equal(w.merged[0]!.life.status, "finishing");
    assert.deepEqual(w.merged[0]!.life.spent, RETRO.spent);
    assert.deepEqual(w.worktrees, ["w origin/run/w"]);
    const pushes = w.gitCalls.filter((a) => a[0] === "push").map((a) => a.join(" "));
    assert.deepEqual(pushes, ["push origin main", "push origin --delete run/w"]);
    assert.equal(readCloudRecord(root, "w"), null);
    noMainRewrite(w.gitCalls);
  });

  it("lands at finishing with a skipped retro recorded: seen.step reads merge, and the merge gets the skipped entry", async () => {
    // A skipped retro entry has no exit: the runner's merge runs no retro agent and no optimize for it.
    const skipped: StoryState = { phase: "P2", spent: [{ step: "P1", points: 2 }, { step: "retro", points: 0, usd: 0, skipped: "small: $3.10, no incident" }] };
    const steps: (string | null | undefined)[] = [];
    const seenStep = () => void steps.push(readCloudRecord(root, "w")?.seen?.step);
    const branches = {
      aaa: { tip: "aaa", status: "running" as const, state: { phases: PHASES, phase: "P2" } },
      bbb: { tip: "bbb", status: "finishing" as const, state: skipped },
    };
    const w = watchFakes({ tips: ["aaa", "bbb"], branches, ends: 5, onPause: seenStep, mergeFn: async () => seenStep() });
    assert.equal(await watchStory(root, "w", w.deps), 0);
    assert.deepEqual(steps, [null, "merge"]);
    assert.equal(w.merged.length, 1);
    assert.deepEqual(w.merged[0]!.life.spent, skipped.spent);
    assert.ok(!w.merged[0]!.life.spent!.some((e) => e.step === "optimize" || e.exit !== undefined));
    const pushes = w.gitCalls.filter((a) => a[0] === "push").map((a) => a.join(" "));
    assert.deepEqual(pushes, ["push origin main", "push origin --delete run/w"]);
    assert.equal(readCloudRecord(root, "w"), null);
    noMainRewrite(w.gitCalls);
  });

  it("exits 3 on a stop recorded on the branch, keeping the record with the stop", async () => {
    const stop = { reason: "phase P1 BLOCKED", at: "2026-12-07T11:00:00.000Z", parked: true };
    const w = watchFakes({ tips: ["aaa"], branches: { aaa: { tip: "aaa", status: "running", state: { phases: PHASES, phase: "P1", stop } } }, ends: 5 });
    assert.equal(await watchStory(root, "w", w.deps), 3);
    const record = readCloudRecord(root, "w")!;
    assert.match(record.stop ?? "", /parked on run\/w: phase P1 BLOCKED/);
    assert.equal(record.seen?.stop, "phase P1 BLOCKED");
    assert.ok(w.lines.some((l) => /PARKED: phase P1 BLOCKED; session https:\/\/claude.ai\/code\/session_w/.test(l)));
    assert.equal(w.merged.length, 0);
  });

  it("bug M: passes over a stop older than the session, the lost session's, and waits, showing no stop in seen", async () => {
    const stop = { reason: "the session ended", at: "2026-12-07T09:00:00.000Z" };
    const w = watchFakes({ tips: ["aaa"], branches: { aaa: { tip: "aaa", status: "running", state: { phases: PHASES, phase: "P1", stop } } }, ends: 2 });
    await assert.rejects(watchStory(root, "w", w.deps), /end/);
    const record = readCloudRecord(root, "w")!;
    assert.equal(record.stop, undefined);
    assert.deepEqual(record.seen, { tip: "aaa", status: "running", step: null, phase: "P1", stop: null, at: "2026-12-07T12:00:00.000Z" });
  });

  it("logs no stop in the seen line for a stop older than the session", async () => {
    const stop = { reason: "the session ended", at: "2026-12-07T09:00:00.000Z", parked: true };
    const w = watchFakes({ tips: ["aaa"], branches: { aaa: { tip: "aaa", status: "running", state: { phases: PHASES, phase: "P1", stop } } }, ends: 2 });
    await assert.rejects(watchStory(root, "w", w.deps), /end/);
    const seen = w.lines.filter((l) => /run\/w at aaa: status running, phase P1/.test(l));
    assert.deepEqual(seen, ["watch: w run/w at aaa: status running, phase P1"]);
    assert.ok(!w.lines.some((l) => /the session ended/.test(l)), w.lines.join("\n"));
  });

  it("logs the branch's cloudLog lines before the landing's merge, and none when main holds the merge already", async () => {
    const cloudLog = ["10:01 phase P1 started", "10:40 phase P2 done"];
    const branches = { aaa: { tip: "aaa", status: "finishing" as const, state: { ...RETRO, cloudLog } } };
    const cloud = (lines: string[]) => lines.filter((l) => /^watch: w cloud: /.test(l));
    let atMerge: string[] = [];
    const w = watchFakes({ tips: ["aaa"], branches, ends: 5, mergeFn: async () => void (atMerge = cloud(w.lines)) });
    assert.equal(await watchStory(root, "w", w.deps), 0);
    const want = ["watch: w cloud: 10:01 phase P1 started", "watch: w cloud: 10:40 phase P2 done"];
    assert.deepEqual(atMerge, want, "logged before the merge");
    assert.deepEqual(cloud(w.lines), want, "logged once");
    const hand = watchFakes({ tips: ["aaa"], branches });
    writeCloudRecord(root, "w", { session: "session_w", url: "https://claude.ai/code/session_w", fired: "2026-12-07T10:00:00.000Z", watcher: null });
    assert.equal(await landStory(root, "w", hand.deps), 0);
    assert.deepEqual(cloud(hand.lines), want, "a landing by hand reads the branch and logs them too");
    writeCloudRecord(root, "w", { session: "session_w", url: "https://claude.ai/code/session_w", fired: "2026-12-07T10:00:00.000Z", watcher: null, landing: "merged" });
    const done = watchFakes({ tips: ["aaa"], branches });
    assert.equal(await landStory(root, "w", done.deps), 0);
    assert.equal(done.merged.length, 0);
    assert.deepEqual(cloud(done.lines), [], "the merge is done: no cloud lines");
  });

  it("exits 3 on a failed landing, a merge that stops or a refused push of main, keeping the record", async () => {
    const branches = { aaa: { tip: "aaa", status: "finishing" as const, state: RETRO } };
    const stops = async () => "the full verify failed after the rebase onto main";
    for (const [o, reason] of [
      [{ mergeFn: stops }, /the full verify failed/],
      [{ pushFails: true }, /git push origin main refused; the merge stays on the local main/],
    ] as const) {
      writeCloudRecord(root, "w", { session: "session_w", url: "https://claude.ai/code/session_w", fired: "2026-12-07T10:00:00.000Z", watcher: null });
      const w = watchFakes({ tips: ["aaa"], branches, ...o });
      assert.equal(await watchStory(root, "w", w.deps), 3);
      assert.match(readCloudRecord(root, "w")?.stop ?? "", reason);
      assert.ok(!w.gitCalls.some((a) => a.includes("--delete")));
      noMainRewrite(w.gitCalls);
    }
  });

  it("--land refuses a branch that is not at finishing", async () => {
    const w = watchFakes({ tips: ["aaa"], branches: { aaa: { tip: "aaa", status: "running", state: { phases: PHASES, phase: "P2" } } } });
    assert.equal(await landStory(root, "w", w.deps), 2);
    assert.equal(w.merged.length, 0);
    assert.deepEqual(w.worktrees, []);
    assert.ok(w.lines.some((l) => /run\/w says running, not finishing/.test(l)));
    assert.ok(readCloudRecord(root, "w"));
  });

  it("--land refuses while the record names a live watcher, and lands once it names a dead one", async () => {
    const branches = { aaa: { tip: "aaa", status: "finishing" as const, state: RETRO } };
    const record = { session: "session_w", url: "https://claude.ai/code/session_w", fired: "2026-12-07T10:00:00.000Z" };
    writeCloudRecord(root, "w", { ...record, watcher: process.pid });
    const live = watchFakes({ tips: ["aaa"], branches });
    assert.equal(await landByHand(root, "w", live.deps), 2);
    assert.equal(live.merged.length, 0);
    assert.deepEqual(live.worktrees, []);
    assert.ok(live.lines.some((l) => new RegExp(`its watcher, pid ${process.pid}, is alive and lands it`).test(l)));
    assert.equal(readCloudRecord(root, "w")?.stop, undefined);
    writeCloudRecord(root, "w", { ...record, watcher: 2 ** 22 + 1 });
    const dead = watchFakes({ tips: ["aaa"], branches });
    assert.equal(await landByHand(root, "w", dead.deps), 0);
    assert.equal(dead.merged.length, 1);
    assert.equal(readCloudRecord(root, "w"), null);
  });

  it("bug H: lands once when a hand --land and a watcher land at once: the second refuses on the landing lock", async () => {
    const branches = { aaa: { tip: "aaa", status: "finishing" as const, state: RETRO } };
    const stops = async () => "the rebase onto main needs the user";
    const watcher = watchFakes({ tips: ["aaa"], branches, mergeFn: stops, ends: 5, pid: 2 ** 22 + 3 });
    let watched: number | null = null;
    const hand = watchFakes({ tips: ["aaa"], branches, pid: process.pid, mergeFn: async () => void (watched = await watchStory(root, "w", watcher.deps)) });
    assert.equal(await landByHand(root, "w", hand.deps), 0);
    assert.equal(watched, 2);
    assert.deepEqual([hand.merged.length, watcher.merged.length, watcher.worktrees], [1, 0, []]);
    assert.ok(watcher.lines.some((l) => new RegExp(`w not landed: a landing of it is under way, pid ${process.pid} since 2026-12-07T12:00:00.000Z`).test(l)));
    assert.equal(readCloudRecord(root, "w"), null);
    assert.equal(landingLive(root, "w"), false, "the lock is released");
  });

  it("bug H: takes over a landing lock whose pid is dead, and releases the lock after a failed landing", async () => {
    const branches = { aaa: { tip: "aaa", status: "finishing" as const, state: RETRO } };
    mkdirSync(join(landingLockPath(root, "w"), ".."), { recursive: true });
    writeFileSync(landingLockPath(root, "w"), `${2 ** 22 + 1}\nsince 2026-12-07T08:00:00.000Z\n`);
    const w = watchFakes({ tips: ["aaa"], branches, pushFails: true, pid: process.pid });
    assert.equal(await landStory(root, "w", w.deps), 3);
    assert.equal(w.merged.length, 1);
    assert.ok(w.lines.some((l) => new RegExp(`took over the landing lock of pid ${2 ** 22 + 1}, which is not alive`).test(l)));
    assert.equal(existsSync(landingLockPath(root, "w")), false);
  });

  it("bug I: goes on after the merge when a landing's push of main was refused or main already holds the merge", async () => {
    const branches = { aaa: { tip: "aaa", status: "finishing" as const, state: RETRO } };
    const first = watchFakes({ tips: ["aaa"], branches, pushFails: true });
    assert.equal(await landStory(root, "w", first.deps), 3);
    assert.equal(first.merged.length, 1);
    assert.equal(readCloudRecord(root, "w")?.landing, "merged");
    const pushes = (w: WatchWorld) => w.gitCalls.filter((a) => a[0] === "push").map((a) => a.join(" "));
    const retry = watchFakes({ tips: ["aaa"], branches });
    assert.equal(await landStory(root, "w", retry.deps), 0);
    assert.deepEqual([retry.merged, retry.worktrees], [[], []]);
    assert.deepEqual(pushes(retry), ["push origin main", "push origin --delete run/w"]);
    assert.equal(readCloudRecord(root, "w"), null);
    // A watcher that died between the merge and the push: no step recorded, but the store says done.
    put(root, known, [lone("w", { status: "done" })]);
    writeCloudRecord(root, "w", { session: "session_w", url: "https://claude.ai/code/session_w", fired: "2026-12-07T10:00:00.000Z", watcher: null });
    const died = watchFakes({ tips: ["aaa"], branches });
    assert.equal(await landByHand(root, "w", died.deps), 0);
    assert.deepEqual([died.merged, died.worktrees], [[], []]);
    assert.deepEqual(pushes(died), ["push origin main", "push origin --delete run/w"]);
    assert.equal(readCloudRecord(root, "w"), null);
    // Pushed before: only the branch is deleted.
    writeCloudRecord(root, "w", { session: "session_w", url: "https://claude.ai/code/session_w", fired: "2026-12-07T10:00:00.000Z", watcher: null, landing: "pushed" });
    const pushed = watchFakes({ tips: ["aaa"], branches });
    assert.equal(await landStory(root, "w", pushed.deps), 0);
    assert.deepEqual(pushes(pushed), ["push origin --delete run/w"]);
    assert.equal(readCloudRecord(root, "w"), null);
  });

  /** Story `w`'s run as its branch holds it: `finishing`, in `state`. */
  const onBranch = (state: StoryState, status: Life["status"] = "finishing"): StoryRun => {
    const { status: _status, ...spec } = lone("w");
    return { id: "w", spec, life: { ...state, status } as Life };
  };

  it("brings the story's record to the run its branch holds, as the watcher's commands in the steps' order", () => {
    const before: StoryState = { spent: [{ step: "plan", points: 1 }], sessions: ["s0"], stops: 1, stop: { reason: "window", at: "2026-12-06T09:00:00.000Z" } };
    put(root, known, [lone("w")], { w: before });
    const state: StoryState = {
      phases: PHASES,
      phase: "P2",
      rest: true,
      finished: ["P1", "P2"],
      small: true,
      trimmed: true,
      costs: [{ phase: "P1", units: 3, delta: 2 }, { phase: "P2", units: 4, delta: 5, model: "opus" }],
      spent: [{ step: "plan", points: 1 }, { step: "P1", points: 2, usd: 1.5 }, { step: "P2", points: 3 }, { step: "retro", points: 1 }],
      sessions: ["s0", "s1"],
      takenUp: "2026-12-07T08:00:00.000Z",
      cloudLog: ["one", "two"],
    };
    const store = storeFor(root);
    const commands = landingCommands(store.story("w")!.life, onBranch(state));
    assert.deepEqual(
      commands.map((c) => c.kind),
      ["stop-cleared", "planned", "plan-trimmed", "taken-up", "run-started", "phase-ended", "phase-ended", "spend-recorded", "phase-skipped", "phase-skipped", "phase-started", "session-added", "cloud-log-added", "finishing"],
    );
    for (const command of commands) assert.deepEqual(store.apply(command, "watcher"), { ok: true, event: store.events().at(-1) }, command.kind);
    // The record's own count of stops stays: no command carries the branch's. The entry the record held keeps its
    // place with no id, and each one the watcher adds gets the watcher's next id.
    const spent = [{ step: "plan", points: 1 }, { id: "watcher-1", step: "P1", points: 2, usd: 1.5 }, { id: "watcher-2", step: "P2", points: 3 }, { id: "watcher-3", step: "retro", points: 1 }];
    assert.deepEqual(stateOf(root, "w"), { ...state, spent, stops: 1 });
    assert.equal(store.story("w")!.life.status, "finishing");
    assert.deepEqual([...new Set(store.events().map((e) => e.by))], ["watcher"]);
  });

  it("only clears the stop of a record already finishing, starts a story with no record from its plan, and refuses any other", () => {
    const run = onBranch({ ...RETRO, phases: PHASES, finished: PHASES, refill: { at: "2026-12-01", written: 2, auto: 1 } });
    const stop = { reason: "verify failed", at: "2026-12-07T11:00:00.000Z" };
    assert.deepEqual(landingCommands({ status: "finishing", merge: "rebased", stop }, run), [{ kind: "stop-cleared", id: "w" }]);
    assert.deepEqual(landingCommands({ status: "finishing", merge: "rebased" }, run), []);
    const fresh = landingCommands(null, run);
    assert.deepEqual(fresh[0], { kind: "planned", id: "w", phases: PHASES, small: false });
    assert.deepEqual(fresh.slice(-2), [{ kind: "refill-recorded", id: "w", written: 2, auto: 1 }, { kind: "finishing", id: "w" }]);
    assert.throws(() => landingCommands({ status: "running", phases: PHASES, phase: "P1", rest: false, finished: [] }, run), /^Error: w is running in the store, not todo, planned or finishing$/);
    assert.throws(() => landingCommands({ status: "done" }, run), /w is done in the store/);
    assert.throws(() => landingCommands(null, onBranch({ phases: PHASES, phase: "P1" }, "running")), /w is running on its branch, not finishing/);
    assert.throws(() => landingCommands(null, onBranch(RETRO)), /w: the run on its branch names no phase/);
  });

  it("bug O: gives the landing's merge usable settings, so the runner logs no 'settings file is not usable'", () => {
    const parsed = parseSettings(LANDING_SETTINGS);
    assert.notEqual(typeof parsed, "string", String(parsed));
    assert.equal(typeof parsed === "string" ? null : parsed.stories, 1);
  });

  it("rewrites the run branch so that no commit touches the story's files, in a real repo", () => {
    const repo = join(root, "repo");
    mkdirSync(repo);
    const run = (cwd: string, ...args: string[]): string => {
      const r = realGit(cwd, ...args);
      assert.ok(r.ok, `git ${args.join(" ")}: ${r.out}`);
      return r.out;
    };
    const [storyPath, statePath] = storyPaths("w");
    const put = (cwd: string, rel: string, text: string): void => {
      mkdirSync(join(cwd, rel, ".."), { recursive: true });
      writeFileSync(join(cwd, rel), text);
    };
    run(repo, "init", "-q", "-b", "main");
    run(repo, "config", "user.name", "t");
    run(repo, "config", "user.email", "t@example.com");
    put(repo, storyPath, "todo\n");
    put(repo, "a.txt", "1\n");
    run(repo, "add", "-A");
    run(repo, "commit", "-q", "-m", "fork");
    run(repo, "branch", "run/w");
    const wt = join(root, "wt");
    run(repo, "worktree", "add", "-q", wt, "run/w");
    put(wt, storyPath, "running\n");
    put(wt, statePath, "{}\n");
    run(wt, "add", "-A");
    run(wt, "commit", "-q", "-m", "status only");
    put(wt, "a.txt", "2\n");
    put(wt, statePath, '{"phase":"P2"}\n');
    run(wt, "add", "-A");
    run(wt, "commit", "-q", "-m", "code and state");
    put(wt, storyPath, "finishing\n");
    run(wt, "add", "-A");
    run(wt, "commit", "-q", "-m", "finishing");
    put(repo, "b.txt", "main\n");
    run(repo, "add", "-A");
    run(repo, "commit", "-q", "-m", "main moves");
    const r = rewriteStoryFiles(wt, "w", realGit);
    assert.ok(r.ok, r.out);
    assert.equal(run(wt, "log", "--format=%H", "main..run/w", "--", storyPath, statePath), "");
    assert.equal(run(wt, "log", "--format=%s", "main..run/w"), "code and state");
    assert.equal(run(wt, "show", "run/w:a.txt"), "2");
    assert.equal(run(wt, "show", `run/w:${storyPath}`), "todo");
    assert.equal(realGit(wt, "cat-file", "-e", `run/w:${statePath}`).ok, false);
    assert.equal(run(wt, "status", "--porcelain"), "");
    assert.equal(run(wt, "for-each-ref", "refs/original"), "");
  });
});

describe("run-story --cloud", () => {
  it("refuses with one line naming the story that brings cloud runs back, exit 2, whatever the story", () => {
    assert.equal(launchRefusal("a"), "run-story: a not launched: cloud runs are off until the story backlog-store-cloud lands; a story marked cloud runs locally meanwhile");
    const script = fileURLToPath(new URL("./run-story.ts", import.meta.url));
    const ran = spawnSync(process.execPath, ["--import", "tsx", script, "no-such-story", "--cloud", "--again", "--ceiling", "30"], { cwd: dirname(dirname(script)), encoding: "utf8" });
    assert.deepEqual([ran.status, ran.stdout], [2, `${launchRefusal("no-such-story")}\n`], ran.stderr);
  });
});

describe("run-story --help", () => {
  it("prints the header's run block, which names every mode and flag", () => {
    const help = headerHelp(readFileSync(new URL("./run-story.ts", import.meta.url), "utf8"));
    assert.match(help, /^Run: npm run run-story/);
    for (const flag of ["--cloud", "--ceiling N", "--cancel", "--in-cloud", "--watch", "--land", "--again", "--status", "--help"]) assert.ok(help.includes(flag), flag);
    assert.match(help, /without it, the\s+runner's default ceiling/);
  });
});
