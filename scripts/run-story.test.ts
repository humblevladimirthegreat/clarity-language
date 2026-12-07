import assert from "node:assert/strict";
import type { spawn } from "node:child_process";
import { existsSync, mkdirSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { afterEach, beforeEach, describe, it } from "node:test";

import { type Story, writeStory } from "./lib/backlog.ts";
import { EPICS_READY_DIR } from "./lib/plan-paths.ts";
import type { Git } from "./lib/run-queue-procs.ts";
import { type FireResult, fireRoutine, type Routine } from "./lib/run-story-fire.ts";
import { launch, type LaunchDeps, parseStoryArgs } from "./lib/run-story-launch.ts";
import { cloudLogPath, type CloudRecord, readCloudRecord, writeCloudRecord } from "./lib/run-story-record.ts";
import { writeLock } from "./lib/runner-lock.ts";

type StorySpec = Partial<Omit<Story, "id" | "body">> & { body?: string };

/** A lone story, ready by default (todo, priority 1, a design authority line). */
function lone(id: string, spec: StorySpec = {}): Story {
  const { body, ...front } = spec;
  return { status: "todo", epic: null, priority: 1, after: [], related: [], size: 1, defer_until: null, ...front, id, body: body ?? "The spec.\n\n**Design authority:** *none*.\n" };
}

const inEpic = (id: string, spec: StorySpec = {}): Story => lone(id, { epic: "e.md", body: "The part.\n", ...spec });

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
  const git = (_cwd: string, ...args: string[]): Git => {
    gitCalls.push(args);
    if (args[0] === "rev-list") return { ok: true, out: String(o.ahead ?? 0) };
    if (args[0] === "push" && o.pushFails) return { ok: false, out: "! [rejected] main -> main (fetch first)" };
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
  let root = "";

  beforeEach(() => {
    root = mkdtempSync(join(tmpdir(), "run-story-"));
    const epic = join(root, EPICS_READY_DIR, "e.md");
    mkdirSync(join(epic, ".."), { recursive: true });
    writeFileSync(epic, "# e.md\n\n**Status:** READY\n**Priority:** 1\n\n## Problem\n");
  });

  afterEach(() => {
    rmSync(root, { recursive: true, force: true });
  });

  const stories = (...list: Story[]): void => {
    for (const s of list) writeStory(root, s);
  };

  const record = (over: Partial<CloudRecord> = {}): CloudRecord => ({ session: "session_old", url: "https://claude.ai/code/session_old", fired: "2026-12-06T09:00:00.000Z", watcher: null, ...over });

  it("refuses a story that is blocked, done, missing or already in the cloud, and fires nothing", async () => {
    stories(lone("blocked", { priority: null }), lone("finished", { status: "done" }), lone("away"));
    writeCloudRecord(root, "away", record());
    const cases: [string, RegExp][] = [
      ["blocked", /blocked not launched: no priority$/],
      ["finished", /finished is done$/],
      ["away", /away is already in the cloud$/],
      ["ghost", /no story ghost$/],
    ];
    for (const [id, line] of cases) {
      const w = fakes();
      assert.equal(await launch(root, launchArgs(id), w.deps), 2, id);
      assert.match(w.lines.join("\n"), line);
      assert.deepEqual([w.fires, w.gitCalls, w.spawns], [[], [], []], id);
    }
  });

  it("refuses a story slotBlock holds beside a story in the cloud or the running runner's", async () => {
    stories(inEpic("a"), inEpic("b"), inEpic("c", { status: "running" }), lone("d"));
    writeCloudRecord(root, "b", record());
    const w = fakes();
    assert.equal(await launch(root, launchArgs("a"), w.deps), 2);
    assert.match(w.lines.join("\n"), /a not launched: same epic as b$/);
    assert.deepEqual(w.fires, []);

    rmSync(join(root, "tmp"), { recursive: true, force: true });
    writeLock(root, { pid: process.pid, started: null, merged: [], stories: ["c"] });
    const v = fakes();
    assert.equal(await launch(root, launchArgs("a"), v.deps), 2);
    assert.match(v.lines.join("\n"), /a not launched: same epic as c$/);
    assert.equal(await launch(root, launchArgs("d"), v.deps), 0, "a lone story runs beside them");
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
      ["A", "--cloud"],
      ["a", "--cloud", "--force"],
    ]) {
      assert.throws(() => parseStoryArgs(bad), /Usage: npm run run-story/, bad.join(" "));
    }
  });
});
