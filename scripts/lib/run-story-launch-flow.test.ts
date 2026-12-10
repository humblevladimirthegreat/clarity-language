// The launch of a story into the cloud (`launch`, `cancel`): what it refuses, holds, pushes, fires and records.
import assert from "node:assert/strict";
import type { spawn } from "node:child_process";
import { existsSync, mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { afterEach, beforeEach, describe, it } from "node:test";
import type { Story } from "./backlog.ts";
import { forgetStore } from "./backlog-store-for.ts";
import { seedState } from "./backlog-store-seed.ts";
import { mainCheckout } from "./checkouts.ts";
import type { GitResult } from "./run-queue-procs.ts";
import { type FireResult, fireRoutine, type Routine } from "./run-story-fire.ts";
import { cancel, launch, type LaunchDeps } from "./run-story-launch.ts";
import { cloudLogPath, type CloudRecord, readCloudRecord, writeCloudRecord } from "./run-story-record.ts";
import { inEpic, type Known, lone, put, putEpic, ROUTINE } from "./run-story-watch-fakes.ts";
import { writeLock } from "./runner-lock.ts";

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
});
