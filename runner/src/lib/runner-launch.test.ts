import assert from "node:assert/strict";
import { type spawn, type SpawnOptions, spawn as realSpawn } from "node:child_process";
import { existsSync, mkdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { afterEach, beforeEach, describe, it } from "node:test";
import type { Checkout, MainCheckout } from "./checkouts.ts";

import type { Story, StoryState, StoryStatus } from "./backlog.ts";
import { storyFileText, type StoryFile } from "./backlog-files.ts";
import { type BacklogStore, forgetStore, provideStore } from "./backlog-store-for.ts";
import { seedDump, seedRoot, seedSettings } from "./backlog-store-seed.ts";
import { limitsOf } from "./run-queue-world.ts";
import { rowsOfSettings } from "./runner-settings-commands.ts";
import { DONE_STORIES_DIR, STORIES_DIR, storyId } from "./plan-paths.ts";
import { PROJECT_SETTINGS_FILE } from "./project-settings.ts";
import { launchRunner } from "./runner-launch.ts";
import { holderOf } from "./live-process.mjs";
import { runnerLogPath, writeLock } from "./runner-lock.ts";
import { tempCheckout } from "./temp-checkout.ts";
import { runnerFile } from "./tsx-child.ts";

type Call = { command: string; args: string[]; options: Record<string, unknown> };

/** A stub `spawn` that records each call and whether the child was unref'd; it starts nothing. */
function stubSpawn(): { spawn: typeof spawn; calls: Call[]; unrefs: () => number } {
  const calls: Call[] = [];
  let unrefs = 0;
  const fake = (command: string, args: string[], options: Record<string, unknown>) => {
    calls.push({ command, args, options });
    return { pid: 4242, unref: () => void unrefs++, on: () => undefined };
  };
  return { spawn: fake as unknown as typeof spawn, calls, unrefs: () => unrefs };
}

function story(id: string, status: StoryStatus): Story {
  return { id: storyId(id), body: "A story.\n", status, epic: null, priority: 1, size: 1, defer_until: null, after: [], related: [] };
}

/**
 * Makes `stories` the backlog of `root`: each one's file (in `done/` for a done story) and its record in the folder's
 * store, with its lifecycle from `states`. Returns the store.
 */
function seedBacklog(root: Checkout, stories: Story[], states: Record<string, StoryState> = {}): BacklogStore {
  for (const s of stories) {
    const done = s.status === "done";
    const dir = join(root, done ? DONE_STORIES_DIR : STORIES_DIR);
    mkdirSync(dir, { recursive: true });
    writeFileSync(join(dir, `${s.id}.md`), storyFileText({ ...s, done } as unknown as StoryFile));
  }
  return seedRoot(root, stories, states);
}

/** A running story's lifecycle with a stop on it. */
const STOPPED: StoryState = { phases: ["1"], phase: "1", stop: { reason: "a test stop", at: "2026-12-01T00:00:00Z" } };

describe("launchRunner", () => {
  let root: MainCheckout;
  const saved = { child: process.env["RUN_QUEUE_CHILD"], reloaded: process.env["RUN_QUEUE_RELOADED"], claude: process.env["CLAUDECODE"] };
  beforeEach(() => {
    root = tempCheckout("runner-launch-");
    seedRoot(root, []);
    mkdirSync(join(root, ".runner"));
    writeFileSync(join(root, PROJECT_SETTINGS_FILE), JSON.stringify({ version: 1, name: "sample", checks: { full: { command: ["true"] } } }));
    // The runner UI launches as the user; a Claude Code session's launch is refused.
    delete process.env["CLAUDECODE"];
  });
  afterEach(() => {
    forgetStore(root);
    rmSync(root, { recursive: true, force: true });
    for (const [key, value] of [["RUN_QUEUE_CHILD", saved.child], ["RUN_QUEUE_RELOADED", saved.reloaded], ["CLAUDECODE", saved.claude]] as const) {
      if (value === undefined) delete process.env[key];
      else process.env[key] = value;
    }
  });

  it("spawns nothing and returns the runner's message when no limit is set", () => {
    const stub = stubSpawn();
    const out = launchRunner(root, { resume: false, spawn: stub.spawn });
    assert.match(out.message, /^run-queue: set a limit: --stories N or --ceiling PERCENT/);
    assert.equal(out.pid, undefined);
    assert.equal(stub.calls.length, 0);
  });

  it("spawns nothing when the project's settings lack a required one, naming it", () => {
    const stub = stubSpawn();
    seedSettings(root, limitsOf({ stories: 2 }));
    writeFileSync(join(root, PROJECT_SETTINGS_FILE), JSON.stringify({ version: 1, name: "sample", checks: {} }));
    const out = launchRunner(root, { resume: false, spawn: stub.spawn });
    assert.deepEqual(out, { ok: false, message: "run-queue: the project's settings can't be used: .runner/project.json: `checks.full` is missing" });
    assert.equal(stub.calls.length, 0);
  });

  it("spawns nothing and returns the runner's message when the runner is already running", () => {
    writeLock(root, { ...holderOf(process.pid), started: null, merged: [], stories: [] });
    const stub = stubSpawn();
    seedSettings(root, limitsOf({ stories: 2 }));
    const out = launchRunner(root, { resume: false, spawn: stub.spawn });
    assert.deepEqual(out, { ok: false, message: `run-queue: the runner is already running, pid ${process.pid}` });
    assert.equal(stub.calls.length, 0);
  });

  it("starts the launcher detached, output discarded, with the run-queue variables cleared, and unrefs it", () => {
    process.env["RUN_QUEUE_CHILD"] = "1";
    process.env["RUN_QUEUE_RELOADED"] = "1";
    const stub = stubSpawn();
    seedSettings(root, limitsOf({ stories: 2 }));
    const out = launchRunner(root, { resume: false, spawn: stub.spawn });
    assert.deepEqual(out, { ok: true, message: "started the runner, pid 4242; its log is tmp/logs/queue/runner.log", pid: 4242 });
    const env = stub.calls[0]!.options["env"] as NodeJS.ProcessEnv;
    assert.deepEqual(stub.calls.map((c) => ({ ...c, options: { ...c.options, env: undefined } })), [
      { command: process.execPath, args: ["--import", "tsx", runnerFile("run-queue.ts"), "--transport", "process"], options: { cwd: root, detached: true, stdio: "ignore", env: undefined } },
    ]);
    assert.equal("RUN_QUEUE_CHILD" in env, false);
    assert.equal("RUN_QUEUE_RELOADED" in env, false);
    assert.equal(env["PATH"], process.env["PATH"]);
    assert.equal(stub.unrefs(), 1);
  });

  it("passes --skip-retro on a start when the settings set skipRetro", () => {
    const stub = stubSpawn();
    seedSettings(root, limitsOf({ stories: 2, skipRetro: true }));
    assert.equal(launchRunner(root, { resume: false, spawn: stub.spawn }).ok, true);
    assert.deepEqual(stub.calls[0]!.args, ["--import", "tsx", runnerFile("run-queue.ts"), "--skip-retro", "--transport", "process"]);
  });

  it("passes the stored transport on a start, so a start keeps the one the settings set", () => {
    for (const transport of ["session", "process"] as const) {
      const stub = stubSpawn();
      seedSettings(root, limitsOf({ stories: 2, transport }));
      assert.equal(launchRunner(root, { resume: false, spawn: stub.spawn }).ok, true);
      assert.deepEqual(stub.calls[0]!.args, ["--import", "tsx", runnerFile("run-queue.ts"), "--transport", transport]);
    }
  });

  it("adds the setup's note to a start when the main checkout is out of step with it", () => {
    const stub = stubSpawn();
    const setup = { command: ["npm", "ci"], inputs: ["package-lock.json"], installs: "node_modules" };
    writeFileSync(join(root, PROJECT_SETTINGS_FILE), JSON.stringify({ version: 1, name: "sample", checks: { setup, full: { command: ["true"] } } }));
    writeFileSync(join(root, "package-lock.json"), JSON.stringify({ packages: {} }));
    seedSettings(root, limitsOf({ stories: 2 }));
    const out = launchRunner(root, { resume: false, spawn: stub.spawn });
    assert.deepEqual(out, {
      ok: true,
      message:
        "started the runner, pid 4242; its log is tmp/logs/queue/runner.log; the main checkout's setup is due (node_modules out of step with package-lock.json (node_modules/.package-lock.json)), so the launch runs npm ci first and stops if it fails: see tmp/logs/queue/runner.log",
      pid: 4242,
    });
  });

  it("resumes with --resume when an open story has a stop", () => {
    seedBacklog(root, [story("plain", "todo"), story("stopped-one", "running")], { "stopped-one": STOPPED });
    const stub = stubSpawn();
    seedSettings(root, limitsOf({ stories: 2 }));
    const out = launchRunner(root, { resume: true, spawn: stub.spawn });
    assert.deepEqual(out, { ok: true, message: "resumed the runner, pid 4242; its log is tmp/logs/queue/runner.log", pid: 4242 });
    assert.deepEqual(stub.calls[0]!.args, ["--import", "tsx", runnerFile("run-queue.ts"), "--resume"]);
  });

  it("refuses a resume when no open story has a stop, spawning nothing", () => {
    seedBacklog(root, [story("plain", "todo"), story("under-way", "running"), story("finished", "done")], { "under-way": { phases: ["1"], phase: "1" } });
    const stub = stubSpawn();
    seedSettings(root, limitsOf({ stories: 2 }));
    assert.deepEqual(launchRunner(root, { resume: true, spawn: stub.spawn }), { ok: false, message: "no story has a stop to resume" });
    assert.equal(stub.calls.length, 0);
  });

  it("counts a stop only on a story the backlog lists", () => {
    // A record with a stop and no story file: the backlog has no such story to resume.
    seedRoot(root, [story("no-file", "running")], { "no-file": STOPPED });
    const stub = stubSpawn();
    seedSettings(root, limitsOf({ stories: 2 }));
    assert.deepEqual(launchRunner(root, { resume: true, spawn: stub.spawn }), { ok: false, message: "no story has a stop to resume" });
    assert.equal(stub.calls.length, 0);
  });

  it("refuses a resume when the open stories have a park and no stop, and resumes one with both", () => {
    const park = { at: "2026-12-01T00:00:00Z", by: "phase", phase: "1", decisions: [{ n: 1, text: "Which way?", recommendation: null, confidence: null }] };
    const seeded = seedBacklog(root, [story("parked-one", "running"), story("both", "running")], { "parked-one": { phases: ["1"], phase: "1" }, both: STOPPED }).dump();
    /** The seeded stories with a park on each id in `parked`; `both` keeps its stop unless `stopped` is false. */
    const withParks = (stopped: boolean): Record<string, unknown> => {
      const stories = seeded.stories as Record<string, { life: Record<string, unknown> }>;
      const both = stopped ? stories["both"]!.life : { ...stories["both"]!.life, stop: undefined };
      return { "parked-one": { ...stories["parked-one"], life: { ...stories["parked-one"]!.life, park } }, both: { ...stories["both"], life: { ...both, park } } };
    };
    const stub = stubSpawn();
    seedDump(root, { stories: withParks(false), epics: seeded.epics });
    seedSettings(root, limitsOf({ stories: 2 }));
    assert.deepEqual(launchRunner(root, { resume: true, spawn: stub.spawn }), { ok: false, message: "no story has a stop to resume" });
    assert.equal(stub.calls.length, 0);
    seedDump(root, { stories: withParks(true), epics: seeded.epics });
    seedSettings(root, limitsOf({ stories: 2 }));
    assert.equal(launchRunner(root, { resume: true, spawn: stub.spawn }).ok, true);
    assert.deepEqual(stub.calls[0]!.args, ["--import", "tsx", runnerFile("run-queue.ts"), "--resume"]);
  });

  it("refuses a resume, naming the record, when a record in the store does not parse", () => {
    const good = seedBacklog(root, [story("stopped-one", "running")], { "stopped-one": STOPPED }).dump();
    seedDump(root, { stories: { ...good.stories, "bad-one": { life: "nope" } }, epics: good.epics });
    const stub = stubSpawn();
    seedSettings(root, limitsOf({ stories: 2 }));
    const out = launchRunner(root, { resume: true, spawn: stub.spawn });
    assert.match(out.message, /^cannot resume: the stored story bad-one is not valid: \S/);
    assert.equal(out.pid, undefined);
    assert.equal(stub.calls.length, 0);
  });

  it("throws a store failure that is not a record's on a resume", () => {
    const failing = {
      settings: () => rowsOfSettings(limitsOf({ stories: 2 })),
      all: () => {
        throw new Error("the store cannot be read");
      },
    } as unknown as BacklogStore;
    provideStore(root, failing);
    const stub = stubSpawn();
    assert.throws(() => launchRunner(root, { resume: true, spawn: stub.spawn }), /^Error: the store cannot be read$/);
    assert.equal(stub.calls.length, 0);
  });

  it("bug O: survives a failed spawn: returns the failure and logs the error event to the runner log", async () => {
    // The real spawn, into a working directory that is not there, so it fails with ENOENT after it returns.
    const missing = ((command: string, args: string[], options: SpawnOptions) => realSpawn(command, args, { ...options, cwd: join(root, "missing") })) as typeof spawn;
    seedSettings(root, limitsOf({ stories: 2 }));
    const out = launchRunner(root, { resume: false, spawn: missing });
    assert.deepEqual(out, { ok: false, message: "the runner did not start; its log is tmp/logs/queue/runner.log" });
    const log = runnerLogPath(root);
    for (let i = 0; i < 100 && !(existsSync(log) && readFileSync(log, "utf8").includes("ENOENT")); i++) await new Promise((r) => setTimeout(r, 20));
    assert.match(readFileSync(log, "utf8"), /run-queue: the launch from the runner UI failed: .*ENOENT/);
  });

  it("bug O: returns a spawn that throws as a failure", () => {
    const throwing = (() => {
      throw new Error("spawn EACCES");
    }) as unknown as typeof spawn;
    seedSettings(root, limitsOf({ stories: 2 }));
    assert.deepEqual(launchRunner(root, { resume: false, spawn: throwing }), { ok: false, message: "the runner did not start: spawn EACCES" });
  });
});
