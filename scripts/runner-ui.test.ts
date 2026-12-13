import assert from "node:assert/strict";
import { existsSync, mkdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import type { spawn } from "node:child_process";
import { EventEmitter } from "node:events";
import { request } from "node:http";
import { dirname, join } from "node:path";
import { afterEach, beforeEach, describe, it } from "node:test";

import type { Story, StoryState } from "./lib/backlog.ts";
import { type StoryFile, storyFileText } from "./lib/backlog-files.ts";
import type { NewPark } from "./lib/backlog-schemas.ts";
import { type BacklogStore, forgetStore, provideStore } from "./lib/backlog-store-for.ts";
import { doctor } from "./lib/backlog-doctor.ts";
import { seedCloud, seedDump, seedSessionBuild, seedRoot, seedSettings, seedState } from "./lib/backlog-store-seed.ts";
import { DONE_STORIES_DIR, EPICS_DIR, STORIES_DIR, storyId, epicFile } from "./lib/plan-paths.ts";
import type { GitRun } from "./lib/git-run.ts";
import { gitCalls, gitFail, mockGit, type GitMock } from "./lib/git-mock.ts";
import { parseSettings, type RunnerSettings } from "./lib/run-queue-settings.ts";
import { sendSettings, storedSettings } from "./lib/runner-settings-store.ts";
import { storyFlagReason } from "./lib/runner-settings-commands.ts";
import { landingLockPath, writeWatcherPid } from "./lib/run-story-record.ts";
import type { WatchDeps } from "./lib/run-story-land.ts";
import { restartDecision, STORE_RESTART_ENV, storeVersions, takeRestartMark } from "./lib/run-story-restart.ts";
import { watchStory } from "./lib/run-story-watch.ts";
import { CliRefusal } from "../src/define-cli.mjs";
import { createRunnerUi, freshProcessRestart, parseArgs as parseUiArgs } from "./runner-ui.ts";
import { until } from "./lib/run-queue-world.ts";
import { stopOf } from "./lib/run-queue-life.ts";
import { backlogBodySchema, liveBodySchema, logsBodySchema, statusBodySchema, storyBodySchema } from "./lib/runner-api.ts";
import { MAX_COMMAND, readReloadCommand, reloadCommandPath } from "./lib/reload-command.ts";
import { cancelAction, cloudAction, cloudCardAction, cloudRows, cloudStep, type CloudStory, type CloudView } from "./runner-ui/cloud-view.ts";
import { buildInSessionPrompt, buildInSessionShown, sessionBuildActivity, sessionBuildRows, sessionBuildStage, type SessionBuildView, releaseAction } from "./runner-ui/session-build-view.ts";
import { backlogWhere, liveStories } from "./runner-ui/live-stories.ts";
import { type InputState, refreshedInputs, SETTINGS_FIELDS, settingsBody, stopPressed, stopWhen } from "./runner-ui/settings-form.ts";
import { type CardSlot, epicSummary, itemReadiness, reloadText, shownBlocks, stageAge, statusCell, statusCellText, stopText, storyCardView, storyFactRows, unitsText } from "./runner-ui/stage-view.ts";
import { areasMark, globalMark, reloadMark, stopAfterBody, stopAfterPressed, storyMarkList } from "./runner-ui/story-marks.ts";
import { tempCheckout } from "./lib/temp-checkout.ts";
import type { MainCheckout } from "./lib/checkouts.ts";

type Got = { status: number; type: string; text: string };

let root: MainCheckout;
let ui: Awaited<ReturnType<typeof createRunnerUi>> | null = null;
let launches: { resume: boolean }[] = [];
let cloudLaunches: { id: string; again: boolean }[] = [];
/** What the stub cloud launch answers next. */
let cloudAnswer = { code: 0, out: "" };
let cloudCancels: string[] = [];
/** What the stub cancel answers next. */
let cancelAnswer = { code: 0, out: "" };
/** The id of each release the stub ran, and what it answers next. */
let releases: string[] = [];
let releaseAnswer = { code: 0, out: "" };
let watchers: string[] = [];
/** The git the server runs: `mockedGit()`'s, unless a test sets another mock. */
let gitRun: GitRun = mockGit();
/** The commit a mocked `git rev-parse HEAD` answers. */
const HEAD = "0123456789abcdef0123456789abcdef01234567";

/** A pid no process has: above the kernel's largest (/proc/sys/kernel/pid_max), so a liveness check finds it dead with no process started to die. */
const DEAD_PID = 2 ** 30;

/** A mocked git with nothing staged and no backup: `rev-parse HEAD` answers `HEAD`, any other `rev-parse` fails. */
function mockedGit(): GitMock {
  return mockGit({ "rev-parse HEAD": HEAD, "rev-parse": gitFail("fatal: not a git repository"), "ls-files": "", add: "", commit: "", "for-each-ref": "" });
}

/** A mocked git that fails every command, as outside a repo: the doctor's. */
const noRepo = (): GitMock => mockGit({}, gitFail("fatal: not a git repository"));

/** The message of each `git commit` the server's mocked git was asked for (a write's). */
const commits = (): string[] => gitCalls(gitRun as GitMock).flatMap((c) => (c.startsWith("commit ") ? [c.replace(/^commit --only --quiet -m (.*) -- .*$/, "$1")] : []));
/** The server's terminal log lines. */
let logged: string[] = [];

/**
 * Writes each story's file, with none of what its record holds, and seeds the folder's store with a record per story
 * (`states` giving a story's lifecycle) and per epic in `epics`. Returns the store.
 */
function put(stories: Story[], states: Record<string, StoryState> = {}, epics: Record<string, number | null> = {}): BacklogStore {
  for (const story of stories) {
    const { status, priority: _priority, skipRetro: _skipRetro, created: _created, ...front } = story;
    const dir = join(root, status === "done" ? DONE_STORIES_DIR : STORIES_DIR);
    mkdirSync(dir, { recursive: true });
    writeFileSync(join(dir, `${story.id}.md`), storyFileText({ ...front, done: status === "done" } as StoryFile));
  }
  return seedRoot(root, stories, states, epics);
}

/** This process's unit cap before `setUp` set it. */
let unitCap: string | undefined;

async function setUp(): Promise<void> {
  // The status's workers line reads the unit cap from the server's env; set, it asks no git in this process's own checkout for the main checkout's `.env`.
  unitCap = process.env["MAX_WORKERS"];
  process.env["MAX_WORKERS"] = "4";
  root = tempCheckout("runner-ui-");
  seedRoot(root, []);
  launches = [];
  cloudLaunches = [];
  cloudAnswer = { code: 0, out: "run-story: fired lone: https://claude.ai/code/session_1" };
  cloudCancels = [];
  cancelAnswer = { code: 0, out: "run-story: lone cancelled: its cloud entry in the store is removed" };
  releases = [];
  releaseAnswer = { code: 0, out: "run-story: lone released: the runner carries it on from its handoff" };
  watchers = [];
  logged = [];
  gitRun = mockedGit();
  ui = await createRunnerUi({
    root,
    port: 0,
    log: (line) => logged.push(line),
    launch: (_root, o) => {
      launches.push({ resume: o.resume });
      return { ok: true, message: "stub launched" };
    },
    cloudLaunch: async (_root, id, again) => {
      cloudLaunches.push({ id, again });
      return cloudAnswer;
    },
    cloudCancel: async (_root, id) => {
      cloudCancels.push(id);
      return cancelAnswer;
    },
    release: async (_root, id) => {
      releases.push(id);
      return releaseAnswer;
    },
    startWatcher: (r, id) => {
      watchers.push(id);
      writeWatcherPid(r, id, process.pid);
      return process.pid;
    },
    git: (cwd, ...args) => gitRun(cwd, ...args),
    now: () => new Date("2026-12-10T09:00:00.000Z"),
    doctor: async (r) => doctor(r, { git: noRepo() }),
  });
}

async function tearDown(): Promise<void> {
  await ui?.close();
  ui = null;
  if (unitCap === undefined) delete process.env["MAX_WORKERS"];
  else process.env["MAX_WORKERS"] = unitCap;
  if (root) {
    forgetStore(root);
    rmSync(root, { recursive: true, force: true });
  }
}

/** The commands the server's mocked git was asked for that start with one of `verbs`. */
const ran = (...verbs: string[]): string[] => gitCalls(gitRun as GitMock).filter((c) => verbs.some((v) => c.startsWith(`${v} `)));

/** A request to the server with the headers a page on it sends, `headers` laid over them (an undefined value drops one). */
function send(method: string, path: string, body?: string, headers: Record<string, string | undefined> = {}): Promise<Got> {
  const port = ui!.port;
  const base: Record<string, string | undefined> = { Host: `127.0.0.1:${port}` };
  if (method === "POST") Object.assign(base, { Origin: `http://127.0.0.1:${port}`, "Content-Type": "application/json" });
  const all = Object.fromEntries(Object.entries({ ...base, ...headers }).filter((e): e is [string, string] => e[1] !== undefined));
  return new Promise((resolve, reject) => {
    const req = request({ host: "127.0.0.1", port, method, path, headers: all }, (res) => {
      const chunks: Buffer[] = [];
      res.on("data", (c: Buffer) => chunks.push(c));
      res.on("end", () => resolve({ status: res.statusCode ?? 0, type: String(res.headers["content-type"] ?? ""), text: Buffer.concat(chunks).toString("utf8") }));
    });
    req.on("error", reject);
    req.end(body);
  });
}

describe("runner-ui server", () => {
  beforeEach(setUp);
  afterEach(tearDown);

  it("serves the page, its script and its style sheet", async () => {
    const page = await send("GET", "/");
    assert.equal(page.status, 200);
    assert.match(page.type, /text\/html/);
    assert.match(page.text, /\/page\.js/);
    const script = await send("GET", "/page.js");
    assert.equal(script.status, 200);
    assert.match(script.type, /javascript/);
    assert.equal((await send("GET", "/style.css")).status, 200);
  });

  it("answers the reads as JSON", async () => {
    const status = await send("GET", "/api/status");
    assert.equal(status.status, 200);
    assert.equal(JSON.parse(status.text).running, false);
    // The status asks the server's git for the main checkout (for the load log and the usage), then for the backup refs.
    assert.deepEqual(gitCalls(gitRun as GitMock), [...Array(2).fill("rev-parse --path-format=absolute --git-common-dir"), "for-each-ref --format=%(refname) %(objectname) refs/backlog/state refs/backlog/origin"]);
    // The test root is no git repo and has no backup, so the doctor's one line is the backup's note.
    assert.deepEqual((JSON.parse(status.text).doctor as { check: string }[]).filter((l) => l.check !== "backup"), []);
    const backlog = await send("GET", "/api/backlog");
    assert.equal(backlog.status, 200);
    assert.deepEqual(JSON.parse(backlog.text), { items: [], opportunities: [], next: [] });
    const logs = await send("GET", "/api/logs");
    assert.equal(logs.status, 200);
    assert.deepEqual(logsBodySchema.parse(JSON.parse(logs.text)), []);
    // No runner runs, so no slot has a live session.
    const live = await send("GET", "/api/live");
    assert.equal(live.status, 200);
    assert.deepEqual(liveBodySchema.parse(JSON.parse(live.text)), []);
  });

  it("shows a pending reload's writer and reason in the status, and none once it is taken back", async () => {
    const reloadOf = async (): Promise<unknown> => JSON.parse((await send("GET", "/api/status")).text).reload;
    assert.equal(await reloadOf(), null, "no settings, no reload");
    seedSettings(root, parseSettings('{"ceiling": 80}') as RunnerSettings);
    assert.ok(sendSettings(root, { kind: "settings-reload", on: true, reason: storyFlagReason("lone") }, "watcher").ok);
    const pending = (await reloadOf()) as { by: string; reason: string; at: string };
    assert.deepEqual([pending.by, pending.reason], ["watcher", "story flag: lone"]);
    assert.equal(reloadText(pending), "asked by watcher (story flag: lone)");
    assert.ok(sendSettings(root, { kind: "settings-reload", on: false }, "user").ok);
    assert.equal(await reloadOf(), null);
  });

  it("sets, replaces and clears the command at reload, with no runner running, and shows it in the status", async () => {
    const set = async (command: unknown) => send("POST", "/api/control/reload-command", JSON.stringify({ command }));
    const shown = async () => (JSON.parse((await send("GET", "/api/status")).text) as { reloadCommand: { command: string } | null }).reloadCommand;
    assert.equal(await shown(), null);
    assert.equal((await set("echo one")).status, 200);
    assert.equal((await set("  echo two  ")).status, 200);
    assert.equal(readReloadCommand(root)?.command, "echo two", "a second set replaces the first, trimmed");
    assert.equal((await shown())?.command, "echo two");
    assert.equal((await set("echo a\necho b")).status, 409);
    assert.equal((await set("x".repeat(MAX_COMMAND + 1))).status, 409);
    assert.equal((await set(3)).status, 400);
    assert.equal(readReloadCommand(root)?.command, "echo two", "a refused set keeps the waiting command");
    const cleared = await set(null);
    assert.equal(cleared.status, 200);
    assert.deepEqual(JSON.parse(cleared.text), { ok: true, message: "cleared the command at reload" });
    assert.equal(existsSync(reloadCommandPath(root)), false);
    assert.equal(await shown(), null);
  });

  it("refuses a write without its own Origin, Host or JSON, a path the API does not have and a log the list does not name, writing nothing", async () => {
    const body = JSON.stringify({ ceiling: 80, stories: 2 });
    const got = [
      await send("POST", "/api/control/settings", body, { Origin: undefined }),
      await send("POST", "/api/control/settings", body, { Origin: "http://evil.example" }),
      await send("POST", "/api/control/settings", body, { "Content-Type": "text/plain" }),
      await send("POST", "/api/control/start", "{}", { Origin: "http://evil.example" }),
      await send("GET", "/api/status", undefined, { Host: `evil.example:${ui!.port}` }),
      await send("POST", "/api/control/settings", body, { Host: "evil.example" }),
      await send("POST", "/api/control/settings", "not json"),
      await send("POST", "/api/control/other", "{}"),
      await send("GET", "/api/other"),
      await send("PUT", "/api/status"),
      await send("GET", "/api/log?name=../../etc/passwd&from=0"),
    ];
    assert.deepEqual(got.map((g) => g.status), [403, 403, 415, 403, 403, 403, 400, 404, 404, 404, 404]);
    assert.equal(storedSettings(root), null);
    assert.deepEqual(launches, []);
  });

  it("logs the first request, a refusal with its Host, and a write with its body and answer, but not a later plain read", async () => {
    await send("GET", "/api/logs");
    await send("GET", "/api/logs");
    await send("GET", "/api/status", undefined, { Host: "localhost:1" });
    await send("POST", "/api/control/settings", JSON.stringify({ ceiling: 80 }));
    assert.equal(logged.length, 4, logged.join("\n"));
    assert.match(logged[0]!, /^GET \/api\/logs 200 \d+ms \(first request served\)$/);
    assert.match(logged[1]!, /^GET \/api\/status 403 .*refused: the Host is not this server's; Host localhost:1, Origin none/);
    assert.match(logged[2]!, /^POST \/api\/control\/settings started \(Host 127\.0\.0\.1:\d+, Origin http:\/\/127\.0\.0\.1:\d+, Content-Type application\/json\)$/);
    assert.match(logged[3]!, /^POST \/api\/control\/settings 200 \d+ms \(body \{"ceiling":80\}; answer: /);
  });

  it("reads a story by id, and only a story", async () => {
    const lone: Story = { id: storyId("lone"), status: "todo", epic: null, priority: 1, size: null, defer_until: null, after: [], related: [], body: "# Lone\n\nThe body.\n" };
    mkdirSync(join(root, STORIES_DIR), { recursive: true });
    put([lone]);
    const got = await send("GET", "/api/story?id=lone");
    assert.equal(got.status, 200);
    const story = storyBodySchema.parse(JSON.parse(got.text));
    assert.deepEqual([story.path, story.front["status"], story.front["priority"], story.body], [`${STORIES_DIR}/lone.md`, "todo", 1, "# Lone\n\nThe body.\n"]);
    assert.equal((await send("GET", "/api/story?id=missing")).status, 404);
    assert.equal((await send("GET", "/api/story?id=../stories/lone")).status, 404);
  });

  it("writes the keys a body gives through the settings parser, keeping the others, and clears a key sent as null", async () => {
    const post = async (body: unknown): Promise<string> => {
      const got = await send("POST", "/api/control/settings", JSON.stringify(body));
      assert.equal(got.status, 200, got.text);
      return (JSON.parse(got.text) as { message: string }).message;
    };
    await post({ ceiling: 80, stories: 1 });
    const asked = storedSettings(root)!;
    await post({ parallel: 3, skipRetro: true });
    assert.match(await post({ fableOverride: true }), /set fableOverride: fableOverride on$/);
    assert.match(await post({ prioritize: "largest" }), /set prioritize: prioritize largest$/);
    await post({ stopAt: "2026-12-08T18:00:00.000Z" });
    await post({ ceiling: 70 });
    const all = { ...asked, parallel: 3, skipRetro: true, fableOverride: true, prioritize: "largest" as const, stopAt: "2026-12-08T18:00:00.000Z", ceiling: 70 };
    assert.deepEqual(storedSettings(root), all, "each key alone keeps the others");
    assert.match(await post({ prioritize: null }), /prioritize priority \(default\)$/);
    await post({ stories: null, stopAt: null, skipRetro: false, fableOverride: false });
    assert.deepEqual(storedSettings(root), { ...all, prioritize: null, stories: null, stopAt: null, skipRetro: false, fableOverride: false }, "null clears a key");
  });

  it("refuses a bad value of each key with 409 and the parser's message, leaving the settings as they were", async () => {
    seedSettings(root, parseSettings('{"ceiling": 80, "stories": 2}') as RunnerSettings);
    const before = storedSettings(root);
    for (const [body, why] of [
      [{ ceiling: 150, stories: null }, "ceiling must be null or a percentage above 0 and at most 100"],
      [{ skipRetro: "yes" }, "skipRetro must be true or false"],
      [{ prioritize: "smallest" }, `prioritize must be null, "largest" or "widest"`],
      [{ parallel: 0 }, "parallel must be 1, 2, 3, 4 or 5, not 0"],
      [{ parallel: 6 }, "parallel must be 1, 2, 3, 4 or 5, not 6"],
      [{ fableOverride: 1 }, "fableOverride must be null, true or false"],
      [{ stopAt: "18:00" }, "stopAt must be null or an ISO timestamp, such as 2026-12-08T18:00:00.000Z"],
    ] as const) {
      const got = await send("POST", "/api/control/settings", JSON.stringify(body));
      assert.deepEqual({ status: got.status, ...JSON.parse(got.text) }, { status: 409, ok: false, message: `the runner's settings: settings-set refused: ${why}` });
    }
    assert.deepEqual(storedSettings(root), before);
  });

  it("marks a story for stopAfter or forceNext, moves the mark, clears it on the marked story only, and refuses an unknown or done story", async () => {
    mkdirSync(join(root, STORIES_DIR), { recursive: true });
    const story = (id: string, status: Story["status"]): Story => ({ id: storyId(id), status, epic: null, priority: 1, size: null, defer_until: null, after: [], related: [], body: `# ${id}\n` });
    put([story("one", "todo"), story("two", "running"), story("old", "done")], { two: { phase: "P1", phases: ["P1"] } });
    seedSettings(root, parseSettings('{"ceiling": 80, "stories": 2}') as RunnerSettings);
    for (const [path, key] of [["stop-after", "stopAfter"], ["force-next", "forceNext"]] as const) {
      const mark = (body: unknown): Promise<Got> => send("POST", `/api/control/${path}`, JSON.stringify(body));
      const read = () => {
        const written = storedSettings(root)!;
        assert.ok(typeof written !== "string");
        return written;
      };
      const asked = read();
      assert.equal((await mark({ name: "one", on: true })).status, 200);
      assert.deepEqual(read(), { ...asked, [key]: "one" }, "the mark leaves the other keys");
      assert.equal((await mark({ name: "two", on: true })).status, 200);
      assert.equal(read()[key], "two", "marking another story moves the mark");
      const stray = await mark({ name: "one", on: false });
      assert.equal(stray.status, 200);
      assert.equal(read()[key], "two", "a clear for a story not marked changes nothing");
      assert.equal((await mark({ name: "two", on: false })).status, 200);
      assert.deepEqual(read(), asked, "a clear on the marked story clears it");
      for (const name of ["old", "missing"]) {
        const got = await mark({ name, on: true });
        assert.equal(got.status, 409, name);
        assert.deepEqual(JSON.parse(got.text), { ok: false, message: `run-queue: no open story ${name}` });
      }
      assert.equal(read()[key], null);
      assert.equal((await mark({ name: "../x", on: true })).status, 400);
      assert.equal((await mark({ name: "one", on: "yes" })).status, 400);
      assert.equal(read()[key], null);
    }
  });

  it("refuses a stop or a reload when the runner is not running, and a stop's when or a reload's on of another value", async () => {
    for (const [path, body] of [["/api/control/stop", { when: "now" }], ["/api/control/reload", {}]] as const) {
      const got = await send("POST", path, JSON.stringify(body));
      assert.equal(got.status, 409);
      assert.deepEqual(JSON.parse(got.text), { ok: false, message: "run-queue: the runner is not running" });
    }
    for (const when of ["after-phase", 1]) {
      const got = await send("POST", "/api/control/stop", JSON.stringify({ when }));
      assert.deepEqual({ status: got.status, ...JSON.parse(got.text) }, { status: 400, ok: false, message: "when must be one of now, after-story, clear" }, String(when));
    }
    const on = await send("POST", "/api/control/reload", JSON.stringify({ on: "no" }));
    assert.deepEqual({ status: on.status, ...JSON.parse(on.text) }, { status: 400, ok: false, message: "on must be true or false" });
  });

  it("sets a story's priority as a command from ui, changing no file and committing nothing", async () => {
    const lone: Story = { id: storyId("lone"), status: "todo", epic: null, priority: null, size: null, defer_until: null, after: [], related: [], body: "# Lone\n" };
    const store = put([lone]);
    const file = join(root, STORIES_DIR, "lone.md");
    const text = readFileSync(file, "utf8");
    const set = await send("POST", "/api/control/priority", JSON.stringify({ kind: "story", name: "lone", priority: 1.5 }));
    assert.equal(set.status, 200);
    assert.deepEqual(JSON.parse(set.text), { ok: true, message: "runner-ui: set the priority of story lone to 1.5 (was none)" });
    const events = (): { by: string; command: unknown }[] => store.events().map((e) => ({ by: e.by, command: e.command }));
    assert.deepEqual(events(), [{ by: "ui", command: { kind: "priority-set", subject: { kind: "story", id: "lone" }, value: 1.5 } }]);
    assert.deepEqual({ value: store.story(storyId("lone"))?.priority?.value, by: store.story(storyId("lone"))?.priority?.by }, { value: 1.5, by: "ui" });
    assert.equal(JSON.parse((await send("GET", "/api/story?id=lone")).text).front.priority, 1.5);
    const same = await send("POST", "/api/control/priority", JSON.stringify({ kind: "story", name: "lone", priority: 1.5 }));
    assert.match(JSON.parse(same.text).message, /is already 1\.5; nothing to change$/);
    assert.equal(events().length, 1, "a value the record holds sends no command");
    assert.equal((await send("POST", "/api/control/priority", JSON.stringify({ kind: "story", name: "lone", priority: null }))).status, 200);
    assert.equal(store.story(storyId("lone"))?.priority, null);
    assert.equal(events().length, 2);
    // A priority that is not a number is the body's error (400, naming the field); a number the store refuses is a refusal (409).
    const text2 = await send("POST", "/api/control/priority", JSON.stringify({ kind: "story", name: "lone", priority: "2" }));
    assert.equal(text2.status, 400);
    assert.match(JSON.parse(text2.text).message, /priority/);
    const bad = await send("POST", "/api/control/priority", JSON.stringify({ kind: "story", name: "lone", priority: 1e21 }));
    assert.equal(bad.status, 409);
    assert.equal(JSON.parse(bad.text).message, "priority must be a plain decimal number, such as 2 or 1.5, or null");
    assert.equal((await send("POST", "/api/control/priority", JSON.stringify({ kind: "story", name: "missing", priority: 1 }))).status, 404);
    assert.equal((await send("POST", "/api/control/priority", JSON.stringify({ kind: "story", name: "../x", priority: 1 }))).status, 400);
    assert.equal((await send("POST", "/api/control/priority", JSON.stringify({ kind: "plan", name: "lone", priority: 1 }))).status, 400);
    assert.equal(events().length, 2);
    assert.equal(readFileSync(file, "utf8"), text);
    assert.deepEqual(commits(), []);
  });

  it("sets an epic's priority on its record, as a command from ui, leaving its file as it is", async () => {
    mkdirSync(join(root, EPICS_DIR), { recursive: true });
    const file = join(root, EPICS_DIR, "e.md");
    const bare = "# E\n\n**Status:** READY.\nMore status.\n\n**Related:** none.\n";
    writeFileSync(file, bare);
    const store = put([]);
    // The page names an epic by its file name; a name without `.md` reaches the same record.
    const post = (priority: number | null, name = "e.md"): Promise<Got> => send("POST", "/api/control/priority", JSON.stringify({ kind: "epic", name, priority }));
    assert.equal((await post(3)).status, 200);
    assert.deepEqual(store.events().map((e) => ({ by: e.by, command: e.command })), [{ by: "ui", command: { kind: "priority-set", subject: { kind: "epic", id: "e.md" }, value: 3 } }]);
    assert.deepEqual({ value: store.epic(epicFile("e.md"))?.priority?.value, by: store.epic(epicFile("e.md"))?.priority?.by }, { value: 3, by: "ui" });
    assert.match(JSON.parse((await post(0.5, "e")).text).message, /to 0\.5 \(was 3\)$/);
    assert.equal(store.epic(epicFile("e.md"))?.priority?.value, 0.5);
    assert.equal((await post(null)).status, 200);
    assert.equal(store.epic(epicFile("e.md"))?.priority, null);
    assert.equal(store.events().length, 3);
    assert.equal((await post(1, "missing.md")).status, 404);
    assert.equal(readFileSync(file, "utf8"), bare);
    assert.deepEqual(commits(), []);
  });

  it("sets and clears a story's skipRetro as a command from ui, committing nothing, and refuses once its retro is recorded", async () => {
    const lone: Story = { id: storyId("lone"), status: "todo", epic: null, priority: 1, size: null, defer_until: null, after: [], related: [], body: "# Lone\n" };
    const store = put([lone]);
    const file = join(root, STORIES_DIR, "lone.md");
    const text = readFileSync(file, "utf8");
    const skip = (body: unknown): Promise<Got> => send("POST", "/api/control/skip-retro", JSON.stringify(body));
    const events = (): { by: string; command: unknown }[] => store.events().map((e) => ({ by: e.by, command: e.command }));
    const on = await skip({ name: "lone", on: true });
    assert.equal(on.status, 200);
    assert.deepEqual(JSON.parse(on.text), { ok: true, message: "runner-ui: set lone's skipRetro on (was off)" });
    assert.deepEqual(events(), [{ by: "ui", command: { kind: "skip-retro-set", id: "lone", on: true } }]);
    assert.equal(store.story(storyId("lone"))?.skipRetro, true);
    assert.equal(JSON.parse((await send("GET", "/api/story?id=lone")).text).front.skipRetro, true);
    assert.match(JSON.parse((await skip({ name: "lone", on: true })).text).message, /is already on; nothing to change$/);
    assert.equal(events().length, 1, "a value the record holds sends no command");
    const off = await skip({ name: "lone", on: false });
    assert.equal(off.status, 200);
    assert.equal(store.story(storyId("lone"))?.skipRetro, false);
    assert.deepEqual(events()[1], { by: "ui", command: { kind: "skip-retro-set", id: "lone", on: false } });
    // A retro entry, recorded or skipped, ends the field's say: the write is refused and the record left as it is.
    seedState(root, "lone", { spent: [{ step: "retro", points: 0, usd: 0, skipped: "small: $3.10, no incident" }] });
    const late = await skip({ name: "lone", on: true });
    assert.equal(late.status, 409);
    assert.deepEqual(JSON.parse(late.text), { ok: false, message: "runner-ui: lone's retro is already recorded, so skipRetro no longer changes it" });
    assert.equal(store.story(storyId("lone"))?.skipRetro, false);
    assert.equal((await skip({ name: "missing", on: true })).status, 404);
    assert.equal((await skip({ name: "../x", on: true })).status, 400);
    assert.equal((await skip({ name: "lone", on: "yes" })).status, 400);
    assert.equal(store.events().length, 2);
    assert.equal(readFileSync(file, "utf8"), text);
    assert.deepEqual(commits(), []);
  });

  it("resumes a stopped story as a command from ui, as backlog resume does, and refuses one with no stop", async () => {
    const lone: Story = { id: storyId("lone"), status: "todo", epic: null, priority: 1, size: null, defer_until: null, after: [], related: [], body: "# Lone\n" };
    const store = put([lone]);
    seedState(root, "lone", { phases: ["P1", "P2"], phase: "P2", stop: { reason: "the verify failed", at: "2026-12-01T12:00:00Z" } }, "running");
    const resume = (body: unknown): Promise<Got> => send("POST", "/api/control/resume-story", JSON.stringify(body));
    const before = store.events().length;
    const done = await resume({ id: "lone" });
    assert.equal(done.status, 200, done.text);
    assert.match(JSON.parse(done.text).message, /^runner-ui: story lone's stop is cleared, by ui \(was: the verify failed\)/);
    assert.deepEqual(store.events().slice(before).map((e) => ({ by: e.by, command: e.command })), [{ by: "ui", command: { kind: "stop-cleared", id: "lone" } }]);
    assert.equal(stopOf(store.story(storyId("lone"))!.life), undefined);
    const again = await resume({ id: "lone" });
    assert.equal(again.status, 409);
    assert.deepEqual(JSON.parse(again.text), { ok: false, message: "runner-ui: story `lone` is not stopped" });
    assert.equal((await resume({ id: "missing" })).status, 404);
    assert.equal((await resume({ id: "../x" })).status, 400);
    assert.equal(store.events().length, before + 1);
    assert.deepEqual(commits(), []);
  });

  it("writes a standing epic's refill story, commits it alone, and refuses a second while it is open", async () => {
    mkdirSync(join(root, EPICS_DIR), { recursive: true });
    mkdirSync(join(root, STORIES_DIR), { recursive: true });
    writeFileSync(join(root, EPICS_DIR, "opt.md"), "# Opt\n\n**Status:** READY\n**Standing:** stories 3\n\n**Design authority:** none\n\n## Refill\n\nWrite stories.\n");
    writeFileSync(join(root, EPICS_DIR, "plain.md"), "# Plain\n\n**Status:** READY\n\n**Design authority:** none\n\n## Stories\n");
    const refill = (epic: unknown): Promise<Got> => send("POST", "/api/control/refill", JSON.stringify({ epic }));
    const first = await refill("opt.md");
    assert.equal(first.status, 200);
    const message = JSON.parse(first.text).message as string;
    const id = message.match(/^wrote (opt-refill-\d{4}-\d{2}-\d{2}) for opt\.md$/)?.[1];
    assert.ok(id, message);
    const rel = `${STORIES_DIR}/${id}.md`;
    assert.ok(existsSync(join(root, rel)));
    assert.deepEqual(ran("add", "commit"), [`add --all -- ${rel}`, `commit --only --quiet -m refill ${id}: written for opt.md (runner UI) -- ${rel}`]);
    const second = await refill("opt.md");
    assert.equal(second.status, 409);
    assert.deepEqual(JSON.parse(second.text), { ok: false, message: `open refill ${id}` });
    assert.deepEqual(JSON.parse((await refill("plain.md")).text), { ok: false, message: "not a standing epic" });
    assert.equal((await refill("../x")).status, 400);
    assert.equal((await refill(3)).status, 400);
    assert.equal(ran("commit").length, 1, "the refusals commit nothing");
    const items = JSON.parse((await send("GET", "/api/backlog")).text).items as { kind: string; name: string; priority: number | null; refill: { open: string | null; refusal: string | null } | null }[];
    const epic = items.find((item) => item.name === "opt.md");
    assert.equal(epic?.refill?.refusal, `open refill ${id}`);
    assert.equal(epic?.refill?.open, id);
    const story = items.find((item) => item.name === id);
    assert.equal(story?.kind, "story");
    assert.equal(story?.priority, null);
  });

  describe("decide", () => {
    const ID = "pick";
    const FIRST = "Pick A or B.\n\n   **Recommendation (high):** A.";
    const SECOND = "Name the flag.\n\n   **Recommendation (low):** `--x`.";
    const PARK: NewPark = {
      at: "2026-12-09T09:00:00.000Z",
      by: "phase",
      decisions: [
        { n: 1, text: FIRST, recommendation: "A.", confidence: "high" },
        { n: 2, text: SECOND, recommendation: "`--x`.", confidence: "low" },
      ],
    };
    const EPIC_PARK: NewPark = { at: "2026-12-09T09:00:00.000Z", by: "planner", decisions: [{ n: 1, text: "Split it?\n\n   **Recommendation (medium):** no.", recommendation: "no.", confidence: "medium" }] };
    const decideBody = (body: Record<string, unknown>): Promise<Got> => send("POST", "/api/control/decide", JSON.stringify(body));
    const reply = (got: Got): { status: number; ok: boolean; message: string } => ({ status: got.status, ...(JSON.parse(got.text) as { ok: boolean; message: string }) });

    /** Story `pick` and epic `e.md`, each parked, and story `free`, not parked; returns the store. */
    function parked(): BacklogStore {
      mkdirSync(join(root, EPICS_DIR), { recursive: true });
      writeFileSync(join(root, EPICS_DIR, "e.md"), "# E\n\n**Status:** READY.\n\n## Open decisions\n\n1. Split it?\n\n   **Recommendation (medium):** no.\n");
      const body = `The part.\n\n## Open decisions\n\n1. ${FIRST}\n\n2. ${SECOND}\n`;
      const story = (id: string, text: string): Story => ({ id: storyId(id), status: "todo", epic: null, priority: 1, size: null, defer_until: null, after: [], related: [], body: text });
      const store = put([story(ID, body), story("free", "Free.\n")], {}, { "e.md": 1 });
      for (const [kind, id, park] of [["story", ID, PARK], ["epic", "e.md", EPIC_PARK]] as const) {
        const r = store.apply({ kind: "parked", subject: { kind, id }, park }, "runner");
        assert.ok(r.ok, JSON.stringify(r));
      }
      return store;
    }

    it("answers each body shape as ui and commits once for each, and a second answer to a decision adds no commit", async () => {
      const store = parked();
      const answered = (): { by: string; n: unknown }[] =>
        store.events().flatMap((e) => (e.command.kind === "decision-answered" ? [{ by: e.by, n: e.command.n }] : []));
      const first = reply(await decideBody({ target: ID, n: 1, answer: "B, for speed" }));
      assert.deepEqual({ ...first, message: "" }, { status: 200, ok: true, message: "" });
      assert.equal(first.message, `runner-ui: pick: answered decision 1; committed ${HEAD.slice(0, 12)}`);
      assert.deepEqual(commits(), ["pick: user decision 1"]);
      const again = reply(await decideBody({ target: ID, n: 1, answer: "C" }));
      assert.deepEqual(again, { status: 200, ok: true, message: "runner-ui: pick: decision 1 answered already; no commit: the file holds the answers" });
      assert.equal(commits().length, 1);
      const accepted = reply(await decideBody({ target: ID, n: 2, accept: true }));
      assert.equal(accepted.message, `runner-ui: pick: answered decision 2; committed ${HEAD.slice(0, 12)}; the park is lifted`);
      assert.deepEqual(commits(), ["pick: user decision 1", "pick: user decision 2"]);
      const all = reply(await decideBody({ target: "e.md", all: true }));
      assert.equal(all.message, `runner-ui: e.md: answered decision 1; committed ${HEAD.slice(0, 12)}; the park is lifted`);
      assert.deepEqual(commits(), ["pick: user decision 1", "pick: user decision 2", "e.md: user decisions"]);
      assert.deepEqual(answered(), [{ by: "ui", n: 1 }, { by: "ui", n: 2 }, { by: "ui", n: 1 }]);
      assert.equal(store.epic(epicFile("e.md"))?.park, undefined);
      const text = readFileSync(join(root, STORIES_DIR, `${ID}.md`), "utf8");
      assert.match(text, /\*\*User decision \(2026-12-10\):\*\* B, for speed/);
      assert.ok(!text.includes("C\n"), text);
    });

    it("answers 409 for a decision number the park lacks or a target with no park, and 400 for a body of no shape, committing nothing", async () => {
      const store = parked();
      const bad = reply(await decideBody({ target: ID, n: 3, answer: "x" }));
      assert.deepEqual(bad, { status: 409, ok: false, message: "story `pick`'s park has decisions 1 to 2, not 3" });
      assert.equal((await decideBody({ target: ID, n: 0, accept: true })).status, 409);
      assert.equal((await decideBody({ target: ID, n: 1, answer: "  " })).status, 409);
      assert.equal(reply(await decideBody({ target: "free", n: 1, answer: "x" })).status, 409);
      for (const body of [{ target: ID, n: "1", answer: "x" }, { target: ID, n: 1 }, { target: "../x", all: true }, { n: 1, answer: "x" }]) {
        assert.equal((await decideBody(body)).status, 400, JSON.stringify(body));
      }
      assert.deepEqual(commits(), []);
      assert.equal(store.events().filter((e) => e.command.kind === "decision-answered").length, 0);
    });
  });

  it("starts and resumes through the launch it is given", async () => {
    const start = await send("POST", "/api/control/start", "{}");
    assert.equal(start.status, 200);
    assert.deepEqual(JSON.parse(start.text), { ok: true, message: "stub launched" });
    assert.equal((await send("POST", "/api/control/resume", "{}")).status, 200);
    assert.deepEqual(launches, [{ resume: false }, { resume: true }]);
  });

  it("runs the cloud launch with the id, passing again, answers with its output, 409 for a refusal, and 400 for a bad id or again", async () => {
    const post = (body: unknown): Promise<Got> => send("POST", "/api/control/cloud", JSON.stringify(body));
    for (const body of [{ id: "../x" }, {}, { id: "lone", again: "yes" }]) assert.equal((await post(body)).status, 400, JSON.stringify(body));
    assert.deepEqual(cloudLaunches, [], "a bad body runs nothing");
    const got = await post({ id: "lone" });
    assert.deepEqual({ status: got.status, ...JSON.parse(got.text) }, { status: 200, ok: true, message: cloudAnswer.out });
    cloudAnswer = { code: 2, out: "run-story: lone is not ready: blocked" };
    const refused = await post({ id: "lone", again: true });
    assert.deepEqual({ status: refused.status, ...JSON.parse(refused.text) }, { status: 409, ok: false, message: "run-story: lone is not ready: blocked" });
    assert.deepEqual(cloudLaunches, [{ id: "lone", again: false }, { id: "lone", again: true }]);
  });

  it("shows a story in the cloud in the status and the backlog, and a held launch as held", async () => {
    const lone: Story = { id: storyId("lone"), status: "todo", epic: null, priority: 1, size: null, defer_until: null, after: [], related: [], body: "# Lone\n" };
    mkdirSync(join(root, STORIES_DIR), { recursive: true });
    put([lone]);
    const cloud = { session: "session_1", url: "https://claude.ai/code/session_1", fired: "2026-12-07T10:00:00Z" };
    seedCloud(root, "lone", cloud);
    writeWatcherPid(root, "lone", process.pid);
    const status = JSON.parse((await send("GET", "/api/status")).text);
    statusBodySchema.parse(status);
    const [{ story, ...record }] = status.cloud;
    assert.deepEqual(record, { id: "lone", ...cloud, watcher: process.pid, watching: true });
    // Its story's facts, read as a slot's, give its card a slot card's badges.
    assert.deepEqual([story.id, story.epic, story.status, story.reload, story.areas], ["lone", null, "todo", false, []]);
    const storyCloud = (): Promise<unknown> => send("GET", "/api/backlog").then((g) => JSON.parse(g.text).items[0].stories[0].cloud);
    assert.equal(await storyCloud(), "running");
    seedCloud(root, "lone", { ...cloud, stop: "the branch stopped" });
    assert.equal(await storyCloud(), "stopped");
    seedCloud(root, "lone", { held: { by: ["sib"], why: "same epic as sib", since: "2026-12-07T10:00:00Z", ceiling: null } });
    assert.equal(await storyCloud(), "held");
    assert.deepEqual(watchers, []);
  });

  it("starts a watcher on a status poll for a story in the cloud or a held launch whose watcher is dead or has no pid file, not for one with a stop, and not while its landing is under way", async () => {
    seedCloud(root, "a");
    seedCloud(root, "b", { stop: "the branch stopped" });
    seedCloud(root, "c");
    seedCloud(root, "d", { held: { by: ["sib"], why: "same epic as sib", since: "2026-12-07T10:00:00Z", ceiling: 30 } });
    seedCloud(root, "e");
    for (const id of ["a", "b", "d", "e"]) writeWatcherPid(root, id, DEAD_PID);
    const lock = landingLockPath(root, "e");
    mkdirSync(dirname(lock), { recursive: true });
    writeFileSync(lock, `${process.pid}\nsince 2026-12-07T10:00:00Z\n`);
    const status = JSON.parse((await send("GET", "/api/status")).text);
    assert.deepEqual(watchers, ["a", "c", "d"]);
    assert.deepEqual(status.cloud.map((v: { id: string; watching: boolean }) => [v.id, v.watching]).slice(0, 4), [["a", true], ["b", false], ["c", true], ["d", true]]);
    await send("GET", "/api/status");
    assert.deepEqual(watchers, ["a", "c", "d"]);
    rmSync(lock);
    await send("GET", "/api/status");
    assert.deepEqual(watchers, ["a", "c", "d", "e"], "once the landing ends, the poll starts one");
  });

  it("runs the cancel and the release with the id and answers with its output, 409 for a refusal, and 400 for a bad id, running nothing", async () => {
    for (const path of ["cancel", "release"] as const) {
      const post = (body: unknown): Promise<Got> => send("POST", `/api/control/${path}`, JSON.stringify(body));
      for (const body of [{ id: "../x" }, {}]) assert.equal((await post(body)).status, 400, `${path} ${JSON.stringify(body)}`);
      const answer = path === "cancel" ? cancelAnswer : releaseAnswer;
      const got = await post({ id: "lone" });
      assert.deepEqual({ status: got.status, ...JSON.parse(got.text) }, { status: 200, ok: true, message: answer.out });
      const refusal = { code: 2, out: `run-story: lone is not ${path}led` };
      if (path === "cancel") cancelAnswer = refusal;
      else releaseAnswer = refusal;
      const refused = await post({ id: "lone" });
      assert.deepEqual({ status: refused.status, ...JSON.parse(refused.text) }, { status: 409, ok: false, message: refusal.out });
    }
    assert.deepEqual([cloudCancels, releases, cloudLaunches], [["lone", "lone"], ["lone", "lone"], []]);
  });

  it("lists a claimed story in the status's sessionBuilds, with its fields", async () => {
    put([{ id: storyId("lone"), status: "running", epic: null, priority: 1, size: null, defer_until: null, after: [], related: [], body: "# Lone\n" }], { lone: { phases: ["1"], phase: "1" } });
    gitRun = mockGit({ "rev-parse --path-format=absolute --git-common-dir": join(root, ".git"), "rev-parse": gitFail("fatal: no such ref"), "for-each-ref": "" });
    seedSessionBuild(root, "lone", { forced: { by: ["sib"], why: "the user asked" }, stopped: "2026-12-10T08:00:00Z" });
    const status = statusBodySchema.parse(JSON.parse((await send("GET", "/api/status")).text));
    assert.deepEqual(
      status.sessionBuilds.map((v) => [v.id, v.sessions, v.worktree, v.active, v.tip, v.forced, v.stopped]),
      [["lone", ["session_lone"], ".claude/worktrees/lone", null, null, { by: ["sib"], why: "the user asked" }, "2026-12-10T08:00:00Z"]],
    );
    assert.deepEqual(status.idle, [], "a claimed story is not idle");
  });

  it("gives a cloud-safe story with no record the reason a launch would hold on, beside a sibling in the cloud", async () => {
    mkdirSync(join(root, EPICS_DIR), { recursive: true });
    writeFileSync(join(root, EPICS_DIR, "e.md"), "# E\n\n**Status:** READY\n**Priority:** 1\n\n## Problem\n");
    mkdirSync(join(root, STORIES_DIR), { recursive: true });
    const part = (id: string, cloud: boolean): Story => ({ id: storyId(id), status: "todo", epic: "e.md", priority: 1, size: 1, defer_until: null, after: [], related: [], cloud, body: "The part.\n\n## Definition of Done\n\n- The part is done.\n" });
    put([part("a", true), part("b", false), part("sib", true)], {}, { "e.md": 1 });
    seedCloud(root, "sib");
    writeWatcherPid(root, "sib", process.pid);
    const backlog = JSON.parse((await send("GET", "/api/backlog")).text);
    backlogBodySchema.parse(backlog);
    const views = new Map<string, { cloud: unknown; cloudBlock: unknown }>(backlog.items[0].stories.map((v: { id: string; cloud: unknown; cloudBlock: unknown }) => [v.id, v]));
    assert.deepEqual(views.get("a"), { ...views.get("a"), cloud: null, cloudBlock: "same epic as sib" });
    assert.equal(views.get("b")?.cloudBlock, null, "not cloud-safe");
    assert.equal(views.get("sib")?.cloudBlock, null, "in the cloud");
    assert.equal(views.get("sib")?.cloud, "running");
  });

  it("answers /api/status with the doctor's lines, run at most once a minute, cached between and refreshed behind the answer", async () => {
    let at = Date.parse("2026-12-10T09:00:00.000Z");
    // Each run of the doctor, so the test awaits a run behind an answer by its promise, never by a poll.
    const runs: Promise<unknown>[] = [];
    const ran = (r: Parameters<typeof doctor>[0]) => {
      const run = Promise.resolve(doctor(r, { git: noRepo() }));
      runs.push(run);
      return run;
    };
    const own = await createRunnerUi({ root, port: 0, git: mockedGit(), now: () => new Date(at), doctor: ran });
    const first = ui;
    ui = own;
    try {
      // The test root is no git repo and has no backup: the backup's note is left out, and every other line kept.
      const doctor = async () => (JSON.parse((await send("GET", "/api/status")).text) as { doctor: { check: string; subject: string; fix: string; severity: string }[] }).doctor.filter((l) => l.check !== "backup");
      /** The doctor's lines once the run a stale answer started behind it, the `count`th run, has ended. */
      const refreshed = async (count: number) => {
        assert.equal(runs.length, count, "a stale answer starts one run behind it");
        await runs.at(-1);
        return doctor();
      };
      assert.deepEqual(await doctor(), [], "a clean backlog has no lines: the first answer waits for the run");
      at += 60_000;
      // A record with no story file: the doctor names the command that brings the file back.
      const lone: Story = { id: storyId("lone"), status: "todo", epic: null, priority: 1, size: null, defer_until: null, after: [], related: [], body: "# Lone\n" };
      seedRoot(root, [lone]);
      assert.deepEqual(await doctor(), [], "a stale cache answers at once, with the last lines");
      const lines = await refreshed(2);
      assert.deepEqual(lines.map((l) => [l.check, l.subject, l.severity]), [["story-file", "lone", "note"]]);
      assert.match(lines[0]!.fix, /^git checkout /);
      put([lone]);
      at += 59_999;
      assert.deepEqual(await doctor(), lines, "within the minute, the cached lines");
      assert.equal(runs.length, 2, "and no run");
      at += 1;
      assert.deepEqual(await doctor(), lines, "a minute on, the cached lines once more, and a run behind them");
      assert.deepEqual(await refreshed(3), [], "whose lines the next answer has");
    } finally {
      ui = first;
      await own.close();
    }
  });

  it("answers /api/status with the store's error, naming the record, when a record does not parse", async () => {
    // No story file is the record's, so nothing on the page asks for it: the status still refuses.
    seedDump(root, { stories: { "s-bad": { life: "nope" } } });
    const got = await send("GET", "/api/status");
    assert.equal(got.status, 500);
    assert.match(JSON.parse(got.text).message, /^the stored story s-bad is not valid: /);
    assert.ok(logged.some((l) => l.startsWith("GET /api/status threw: ")), "the throw is in the terminal log");
  });

  describe("a store at another version", () => {
    /** A store whose every call throws as a clone's store at `stored` does under code at `expected`. */
    function otherVersion(stored: number, expected: number): BacklogStore {
      return new Proxy({}, {
        get: () => () => {
          throw wrapped(stored, expected);
        },
      }) as BacklogStore;
    }

    /** A second server on the test's folder, with `restart` recorded, closed by the test. */
    async function restartable(restartedFor: string | null, restart?: (own: { close(): Promise<void> }) => (mark: string) => void): Promise<{ marks: string[]; lines: string[]; get(path: string): Promise<Got>; close(): Promise<void> }> {
      const marks: string[] = [];
      const lines: string[] = [];
      let made: { close(): Promise<void> } | null = null;
      const real = restart?.({ close: () => made!.close() });
      const own = await createRunnerUi({ root, port: 0, log: (l) => lines.push(l), restart: (mark) => (marks.push(mark), real?.(mark)), restartedFor });
      made = own;
      const first = ui;
      return {
        marks,
        lines,
        get: async (path) => {
          ui = own;
          try {
            const got = await send("GET", path);
            // The restart is asked for once the answer is on its way.
            await new Promise((resolve) => setImmediate(resolve));
            return got;
          } finally {
            ui = first;
          }
        },
        close: () => own.close(),
      };
    }

    it("answers the store's message and starts itself again once, however many calls throw", async () => {
      provideStore(root, otherVersion(3, 4));
      const server = await restartable(null);
      try {
        const got = await server.get("/api/status");
        assert.equal(got.status, 500);
        assert.match((JSON.parse(got.text) as { message: string }).message, /^the backlog store is at version 3 and this code is at version 4: /);
        assert.deepEqual(server.marks, ["3:4"]);
        await server.get("/api/status");
        await server.get("/api/backlog");
        assert.deepEqual(server.marks, ["3:4"], "one restart per process");
        assert.equal(server.lines.filter((l) => l.endsWith("; starting again as a fresh process")).length, 1);
      } finally {
        await server.close();
      }
    });

    it("starts the real restart's fresh process once, with the mark in its environment, and ends with its exit code", async () => {
      provideStore(root, otherVersion(3, 4));
      const spawned: { command: string; args: readonly string[]; env: NodeJS.ProcessEnv | undefined }[] = [];
      const exits: number[] = [];
      const fake = ((command: string, args: readonly string[], options: { env?: NodeJS.ProcessEnv }) => {
        spawned.push({ command, args, env: options.env });
        const child = new EventEmitter();
        setImmediate(() => child.emit("exit", 0));
        return child;
      }) as unknown as typeof spawn;
      let closed = 0;
      const server = await restartable(null, (own) => freshProcessRestart(() => (closed++, own.close()), fake, (code) => exits.push(code)));
      // The restart frees the port, so no later call reaches this server: `restartable`'s test above counts one per process.
      assert.equal((await server.get("/api/status")).status, 500);
      await until(() => exits.length > 0);
      assert.equal(spawned.length, 1);
      assert.equal(spawned[0]!.command, process.execPath);
      assert.equal(spawned[0]!.env?.[STORE_RESTART_ENV], "3:4");
      assert.equal(closed, 1, "the port is freed first");
      assert.deepEqual(exits, [0]);
    });

    it("starts nothing in the fresh process of that same error, and says so once, nor for any other error", async () => {
      provideStore(root, otherVersion(3, 4));
      const server = await restartable("3:4");
      try {
        assert.equal((await server.get("/api/status")).status, 500);
        assert.equal((await server.get("/api/status")).status, 500);
        assert.deepEqual(server.marks, []);
        assert.equal(server.lines.filter((l) => l.endsWith("; started again for it once already, so not again")).length, 1);
      } finally {
        await server.close();
      }
      // Nor for any other error, in a process started afresh or not.
      forgetStore(root);
      seedDump(root, { stories: { "s-bad": { life: "nope" } } });
      const other = await restartable(null);
      try {
        assert.equal((await other.get("/api/status")).status, 500);
        assert.deepEqual(other.marks, []);
      } finally {
        await other.close();
      }
    });

  });
});

/** The store's version error as the clone's store throws it: its own error under one whose message says what to do. */
function wrapped(stored: number, expected: number): Error {
  const cause = Object.assign(new Error(`the store is at version ${stored} and this code is at version ${expected}`), { name: "StoreVersionError", stored, expected });
  return new Error(`the backlog store is at version ${stored} and this code is at version ${expected}: the runner upgrades the store at its next reload`, { cause });
}

describe("what a long-lived process does about a store at another version", () => {
  it("finds the version error itself or under another error, by its name and its two versions", () => {
    assert.deepEqual(storeVersions(wrapped(3, 4)), { stored: 3, expected: 4 });
    assert.deepEqual(storeVersions(wrapped(5, 4).cause), { stored: 5, expected: 4 });
    assert.equal(storeVersions(new Error("the stored story s-bad is not valid")), null);
    assert.equal(storeVersions(Object.assign(new Error("x"), { name: "StoreVersionError" })), null, "no versions, no version error");
    assert.equal(storeVersions("the store is at version 3"), null);
  });

  it("starts again once per error: not for another error, and not in the fresh process of the same versions", () => {
    const e = wrapped(3, 4);
    assert.equal(restartDecision(new Error("disk full"), null, "ui"), null);
    assert.deepEqual(restartDecision(e, null, "ui"), { restart: true, mark: "3:4", line: `ui: ${e.message}; starting again as a fresh process` });
    assert.deepEqual(restartDecision(e, "3:4", "ui"), { restart: false, line: `ui: ${e.message}; started again for it once already, so not again` });
    // A fresh process that meets other versions (the store was upgraded past it meanwhile) starts again for those.
    assert.deepEqual(restartDecision(wrapped(5, 4), "3:4", "ui"), { restart: true, mark: "5:4", line: `ui: ${wrapped(5, 4).message}; starting again as a fresh process` });
  });

  it("takes the restart mark out of the environment, so no process it starts inherits it", () => {
    const env: NodeJS.ProcessEnv = { [STORE_RESTART_ENV]: "3:4", OTHER: "kept" };
    assert.equal(takeRestartMark(env), "3:4");
    assert.deepEqual(env, { OTHER: "kept" });
    assert.equal(takeRestartMark(env), null);
  });

  describe("a watcher", () => {
    let folder: MainCheckout;
    let lines: string[] = [];
    let restarts: string[] = [];

    beforeEach(() => {
      folder = tempCheckout("runner-ui-watch-");
      lines = [];
      restarts = [];
      // A held launch with no watcher: the watcher's first step reads the store, before any git or network. Each test
      // then puts a store that throws in this one's place.
      seedRoot(folder, []);
      seedCloud(folder, "w", { held: { by: ["a"], why: "same epic as a", since: "2026-12-06T09:00:00.000Z", ceiling: null } });
    });

    afterEach(() => {
      forgetStore(folder);
      rmSync(folder, { recursive: true, force: true });
    });

    /** A watcher's deps that reach nothing: any call but the log, the pid, the polls and the restart fails the test. */
    function deps(restartedFor: string | null, started: number | null): WatchDeps {
      const never = (what: string) => (): never => assert.fail(`the watcher called ${what}`);
      return {
        git: never("git"),
        gitRaw: never("gitRaw"),
        makeWorktree: never("makeWorktree"),
        worktree: never("worktree"),
        merge: never("merge"),
        pause: never("pause"),
        now: () => new Date("2026-12-06T12:00:00.000Z"),
        log: (line) => lines.push(line),
        pid: 777,
        pollMs: 1,
        fire: never("fire"),
        routine: never("routine"),
        heldPollMs: 1,
        restart: (_root, id, mark) => (restarts.push(`${id} ${mark}`), started),
        restartedFor,
      };
    }

    function throwingStore(e: Error): BacklogStore {
      return new Proxy({}, { get: () => () => { throw e; } }) as BacklogStore;
    }

    it("starts itself again and ends with 0 on another version, ends with 1 when none starts or in the fresh process of that error, and throws any other error on", async () => {
      const run = (error: Error, restartedFor: string | null, started: number | null): Promise<number> => {
        lines = [];
        restarts = [];
        provideStore(folder, throwingStore(error));
        return watchStory(folder, "w", deps(restartedFor, started));
      };
      const e = wrapped(3, 4);
      assert.equal(await run(e, null, 4242), 0);
      assert.deepEqual(restarts, ["w 3:4"]);
      assert.deepEqual(lines.slice(-2), [`watch: w: ${e.message}; starting again as a fresh process`, "watch: w fresh watcher started, pid 4242; this one ends"]);
      assert.equal(await run(e, null, null), 1);
      assert.equal(lines.at(-1), "watch: w no fresh watcher started; this one ends");
      assert.equal(await run(e, "3:4", 4242), 1);
      assert.deepEqual(restarts, []);
      assert.equal(lines.at(-1), `watch: w: ${e.message}; started again for it once already, so not again`);
      await assert.rejects(run(new Error("disk full"), null, 4242), /disk full/);
      assert.deepEqual(restarts, []);
    });

  });
});

describe("runner-ui page", () => {
  const fired: CloudView = { id: "lone", session: "s", url: "https://claude.ai/code/s", fired: "2026-12-07T10:00:00Z", watcher: 1, watching: true };
  const held: CloudView = {
    ...fired,
    session: null,
    url: null,
    fired: null,
    held: { by: ["sib"], why: "same epic as sib", since: "2026-12-07T10:00:00Z", ceiling: null },
  };
  const story: CloudStory = { id: "lone", cloudReady: true, cloudSafe: true, cloud: null, cloudBlock: null };

  it("badges a held record held, and one with a stop stopped at its stage, a `parked …` stop with no park included", () => {
    assert.deepEqual(cloudStep(held), { word: "held", tone: "warn", title: "status: not read yet; held for sib: same epic as sib" });
    assert.deepEqual(cloudStep({ ...held, stop: "the fire failed" }), { word: "stopped at starting", tone: "bad", title: "status: not read yet; held for sib: same epic as sib" });
    assert.deepEqual(cloudStep(fired), { word: "starting", tone: null, title: "status: not read yet" });
    const seen = { tip: "abc", status: "running", phase: "P2", stop: null, at: "2026-12-07T12:05:00Z" };
    assert.deepEqual(cloudStep({ ...fired, seen, stop: "parked on run/lone: ask" }), { word: "stopped at P2", tone: "bad", title: "status: running" });
  });

  it("badges a record fired again by its branch's phase, not the stop its branch still carries", () => {
    // `--again` dropped the old `stop`; the watcher then read the branch, whose record file still holds the stop the last
    // session recorded, from before this `fired`.
    const seen = { tip: "abc", status: "running", phase: "P2", stop: "verify failed", at: "2026-12-07T12:05:00Z" };
    assert.deepEqual(cloudStep({ ...fired, fired: "2026-12-07T12:00:00Z", seen }), { word: "P2", tone: "ok", title: "status: running" });
  });

  it("shows a held card's hold and since, no session, and a Cancel that posts cancel with the id", () => {
    const rows = cloudRows(held);
    assert.deepEqual(rows.map(([name, value]) => [name, name === "held" ? value.text : ""]), [["held", "for sib: same epic as sib"], ["since", ""], ["watcher", ""]], "the held row as a slot's");
    assert.ok(cloudRows(fired).some(([name, value]) => name === "session" && value.link && value.text === fired.url));
    assert.deepEqual(
      [fired, { ...fired, watching: false }].map((r) => cloudRows(r).find(([name]) => name === "watcher")?.[1]),
      [{ text: "watching", tone: "running" }, { text: "not watching", tone: "warn" }],
    );
    assert.equal(cloudCardAction(held), "cancel");
    assert.equal(cloudCardAction({ ...held, stop: "the fire failed" }), "again");
    assert.equal(cloudCardAction(fired), null);
    assert.deepEqual(cancelAction("lone"), {
      text: "Cancel",
      title: "Cancel lone's held cloud run before it fires",
      confirm: "Cancel lone's held cloud run?",
      path: "cancel",
      body: { id: "lone" },
    });
  });

  it("offers Cancel for a held story and confirms a launch the slot checks would hold", () => {
    assert.deepEqual(cloudAction({ ...story, cloud: "held" }), cancelAction("lone"));
    assert.deepEqual(cloudAction(story)?.body, { id: "lone", again: false });
    assert.equal(cloudAction(story)?.confirm, "Run lone in the cloud?");
    assert.equal(cloudAction({ ...story, cloudBlock: "same epic as sib" })?.confirm, "Hold lone and run it in the cloud once sib merges?");
    assert.equal(cloudAction({ ...story, cloudBlock: "after path from up" })?.confirm, "Hold lone and run it in the cloud once up merges?");
    assert.equal(cloudAction({ ...story, cloudBlock: "a refill" })?.confirm, "Hold lone and run it in the cloud once the stories under way merge?");
    assert.equal(cloudAction({ ...story, cloud: "running" }), null);
  });

  it("marks an open story or a slot's story under way flagged to reload the runner, and no unflagged or done one", () => {
    const reload = { text: "reload", title: "Reloads the runner after it merges" };
    assert.deepEqual(reloadMark({ reload: true, status: null }), reload);
    assert.deepEqual(reloadMark({ reload: true, status: "finishing" }), reload, "a slot's story under way");
    assert.equal(reloadMark({ reload: false, status: "todo" }), null);
    assert.equal(reloadMark({ reload: true, status: "done" }), null);
  });

  it("marks an open story flagged global, and no unflagged or done one, after its reload mark", () => {
    assert.deepEqual(globalMark({ global: true, status: "running" }), { text: "global", title: "Runs alone: starts only while parallel is 1, with nothing else under way" });
    assert.equal(globalMark({ global: false, status: "todo" }), null);
    assert.equal(globalMark({ global: true, status: "done" }), null);
    assert.deepEqual(storyMarkList({ reload: true, global: true, areas: ["workflow"], status: "todo" }).map((m) => m.text), ["reload", "global"]);
  });

  it("marks an open story's areas after its other marks, and none for a story with none, a global one or a done one", () => {
    assert.deepEqual(storyMarkList({ reload: true, global: false, areas: ["language", "engine"], status: "todo" }).map((m) => m.text), ["reload", "language · engine"]);
    assert.deepEqual(storyMarkList({ reload: false, global: false, areas: [], status: "todo" }), []);
    assert.match(areasMark({ areas: ["workflow"], global: false, status: "running" })!.title, /^Areas of the repo it changes: workflow;/);
    assert.equal(areasMark({ areas: ["workflow"], global: true, status: "todo" }), null);
    assert.equal(areasMark({ areas: ["workflow"], global: false, status: "done" }), null);
  });

  it("leaves a missing priority and the status out of a story's block row", () => {
    assert.deepEqual(shownBlocks(["status finishing", "no priority", "epic has no priority", "after a (todo)"]), ["after a (todo)"]);
  });

  it("tells an item with no priority from one with a priority whose stories are all blocked", () => {
    const todo = (blocks: string[]) => ({ status: "todo", ready: blocks.length === 0, blocks });
    assert.equal(itemReadiness({ priority: null, stories: [todo([])] }), "no priority");
    assert.equal(itemReadiness({ priority: 1, stories: [todo(["after a (todo)"]), todo(["deferred until 2027-01-01"])] }), "not ready");
    assert.equal(itemReadiness({ priority: 1, stories: [todo(["epic depends on x.md (not landed)", "no priority"])] }), "not ready");
    // A ready story, a story under way, or stories that lack only their own priority: no badge.
    assert.equal(itemReadiness({ priority: 1, stories: [todo(["after a (todo)"]), todo([])] }), null);
    assert.equal(itemReadiness({ priority: 1, stories: [todo(["after a (todo)"]), { status: "running", ready: false, blocks: ["status running"] }] }), null);
    assert.equal(itemReadiness({ priority: 1, stories: [todo(["no priority"])] }), null);
    assert.equal(itemReadiness({ priority: 1, stories: [] }), null);
  });

  it("reads a held story's backlog row cloud, held, and leaves held and stopped records out of the stories under way", () => {
    const status = { running: false, stories: [], cloud: [held, { ...fired, id: "gone", stop: "stopped" }, { ...fired, id: "live" }] };
    assert.deepEqual(liveStories(status).map((s) => s.id), ["live"]);
    assert.equal(backlogWhere(null, "held"), "cloud, held");
    assert.equal(backlogWhere(null, null), null);
    assert.equal(backlogWhere({ where: "cloud" }, "running"), "cloud");
    assert.equal(backlogWhere({ where: "session" }, null), "session");
    assert.equal(backlogWhere({ where: "slot" }, null), null);
  });

  it("a card's stage age and the Runner card's units row", () => {
    const now = new Date("2026-12-10T12:00:00Z");
    assert.equal(stageAge(null, now), null);
    assert.equal(stageAge("not a time", now), null);
    assert.equal(stageAge("2026-12-10T11:59:30Z", now), "for <1m");
    assert.equal(stageAge("2026-12-10T12:00:30Z", now), "for <1m");
    assert.equal(stageAge("2026-12-10T11:48:00Z", now), "for 12m");
    assert.equal(stageAge("2026-12-10T10:55:00Z", now), "for 1h 05m");
    assert.equal(stageAge("2026-12-08T09:00:00Z", now), "for 2d 3h");
    assert.equal(unitsText({ running: 0, kb: 0 }), "none running");
    assert.equal(unitsText({ running: 3, kb: 4.1 * 1024 * 1024 }), "3 running, 4.1 GB");
  });

  it("shows a finishing story in its retro as retro, on its card, its backlog cell and its epic's summary, never as finishing", () => {
    const slot: CardSlot & { id: string } = {
      id: "s",
      epic: "e",
      status: "finishing",
      step: "retro",
      phase: "P2",
      size: 2,
      cap: 6,
      rest: false,
      stop: null,
      held: null,
    };
    const card = storyCardView(slot, false, true);
    assert.deepEqual(card.stage, { word: "retro", tone: "ok", title: "status: finishing" });
    assert.deepEqual(card.rows, [], "the epic and Done items are the fact rows every card draws");
    assert.deepEqual(storyFactRows(slot).map(([name]) => name), ["epic"]);
    const running = storyCardView({ ...slot, status: "running" }, false, true).stage.word;
    assert.equal(running, "P2 of ~2");
    assert.equal(storyCardView({ ...slot, status: "running", rest: true, size: 3 }, false, true).stage.word, "P2 of ~3 (rest)");
    assert.equal(storyCardView({ ...slot, status: "running", size: null }, false, true).stage.word, "P2");
    assert.deepEqual(storyFactRows({ ...slot, done: { hold: 3, total: 7 } })[1], ["done items", { text: "3 / 7 hold" }]);
    assert.deepEqual(storyCardView({ ...slot, status: "running", size: 1 }, false, true).stage.tone, "warn");
    assert.ok(storyFactRows(slot).every(([, part]) => !part.text.includes("finishing")), "no row holds the file's status");
    const idle = storyCardView(slot, true, false).stage;
    assert.deepEqual([idle.word, idle.tone], ["goes on at retro on the next launch", "warn"]);
    const backlog = { id: "s", status: "running", size: 2, spent: { usd: 1, unpriced: 0 } };
    const [local] = liveStories({ running: true, stories: [slot], cloud: [] });
    assert.ok(local);
    assert.equal(statusCellText(statusCell(backlog, local, null)), "retro");
    assert.equal(statusCell(backlog, local, null).title, "status: finishing");
    const seen = { tip: "abc", status: "finishing", phase: "P2", stop: null, step: "retro" as const, at: "2026-12-07T12:05:00Z" };
    const [cloud] = liveStories({ running: false, stories: [], cloud: [{ ...fired, id: "s", seen }] });
    assert.ok(cloud);
    assert.equal(statusCellText(statusCell(backlog, cloud, "running")), "retro (cloud)");
    assert.equal(statusCellText(statusCell({ status: "planned" }, null, "held")), "planned (cloud, held)");
    assert.equal(statusCellText(statusCell({ status: "todo" }, null, null)), "todo");
    const todo = { ...backlog, id: "t", status: "todo", size: null };
    assert.equal(epicSummary([backlog, todo, { ...todo, id: "u" }], [local]), "3 stories · 1 running, 2 todo · ~2 units (2 unsized) · spend 0.24 pts");
    // A story in progress counts as running whatever its stage, under way or not.
    assert.equal(epicSummary([{ ...backlog, status: "planned" }, { ...backlog, id: "f", status: "finishing" }, todo], []), "3 stories · 2 running, 1 todo · ~4 units (1 unsized) · spend 0.24 pts");
    // The epic's own spend, from the server, counts its done stories, which the list no longer shows.
    assert.equal(epicSummary([backlog], [], { usd: 10, unpriced: 2 }), "1 story · 1 running · ~2 units · spend 0.81 pts (+2 unpriced)");
    assert.doesNotMatch(epicSummary([backlog], [], { usd: 10, unpriced: 0 }), /\$/);
  });

  it("reads a cloud story's park as parked, a `parked …` stop giving way to it, and a slot's park in its backlog cell", () => {
    const record: CloudView = { id: "c", session: "s", url: null, fired: "2026-12-10T09:00:00Z", watcher: null, watching: true, seen: { tip: "t", status: "running", phase: "P1", stop: null, at: "2026-12-10T09:05:00Z" } };
    const park = { at: "2026-12-10T09:01:00Z", by: "phase" as const, decisions: [{ n: 1, text: "which?", recommendation: null, confidence: null }] };
    assert.match(cloudStep({ ...record, park }).word, /^parked/);
    assert.doesNotMatch(cloudStep({ ...record, park, stop: "parked on decision 1" }).word, /stopped/);
    assert.match(cloudStep({ ...record, stop: "parked on decision 1" }).word, /^stopped/, "with no park, a stop like any other");
    const [cloud] = liveStories({ running: false, stories: [], cloud: [{ ...record, park }] });
    assert.match(statusCell({ status: "running" }, cloud ?? null, "running").word, /^parked/);
    const slot = { id: "s", epic: null, status: "running", step: null, phase: "P1", size: 2, cap: 6, rest: false, stop: null, held: null, park: { decisions: [{}] } };
    const [local] = liveStories({ running: true, stories: [slot], cloud: [] });
    assert.match(statusCell({ status: "running" }, local ?? null, null).word, /^parked/);
  });

  it("shows a park in a row of its own with its decision count, apart from the stop", () => {
    const slot: CardSlot = { epic: "e", status: "running", step: null, phase: "P2", size: 2, cap: 6, rest: false, stop: null, held: null };
    const answer = { text: "yes", accepted: true, at: "2026-12-10T10:00:00Z" };
    const parked = storyCardView({ ...slot, park: { decisions: [{}, { answer }] } }, false, true);
    assert.equal(parked.stage.word, "parked at P2");
    assert.deepEqual(parked.rows, [["park", { text: "2 decisions, 1 answered", tone: "warn" }]]);
    const stop = { reason: "verify failed" };
    const both = storyCardView({ ...slot, park: { decisions: [{}] }, stop }, false, true);
    assert.equal(both.stage.word, "parked and stopped at P2");
    assert.deepEqual(both.rows, [
      ["park", { text: "1 decision", tone: "warn" }],
      ["stop", { text: "verify failed", tone: "bad" }],
    ]);
    assert.equal(stopText({ reason: "ask" }), "ask");
  });

  it("shows a stopped or held slot story in its backlog cell as its card does, not by its phase alone", () => {
    const slot: CardSlot & { id: string } = {
      id: "s",
      epic: "e",
      status: "running",
      step: null,
      phase: "P2",
      size: 2,
      cap: 6,
      rest: false,
      stop: null,
      held: null,
    };
    const backlog = { status: "running" };
    const stopped = { ...slot, stop: { reason: "verify failed" } };
    const held = { ...slot, held: { by: "sib", paths: ["src/a.ts"] } };
    for (const [one, word] of [
      [stopped, "stopped at P2"],
      [held, "held"],
    ] as const) {
      const card = storyCardView(one, false, true).stage;
      assert.equal(card.word, word);
      const [live] = liveStories({ running: true, stories: [one], cloud: [] });
      assert.ok(live);
      assert.equal(live.where, "slot");
      assert.deepEqual(statusCell(backlog, live, null), { word: card.word, tone: card.tone, title: card.title, where: null });
    }
  });

  const now = new Date("2026-12-10T12:00:00Z");
  const claim: SessionBuildView = { id: "lone", sessions: ["s1", "s2"], claimed: "2026-12-10T09:00:00Z", worktree: ".claude/worktrees/lone", active: "2026-12-10T11:56:00Z", stale: false, tip: "abc1234" };

  it("shows a Session card's sessions, claimed, activity, branch, forced and stop", () => {
    const rows = sessionBuildRows(claim, now);
    const text = (r: [string, { text: string }][], name: string): string | undefined => r.find(([n]) => n === name)?.[1].text;
    assert.deepEqual(rows.map(([name]) => name), ["sessions", "claimed", "activity", "branch"]);
    assert.deepEqual([text(rows, "sessions"), text(rows, "activity"), text(rows, "branch")], ["s1, s2", "active 4m ago", "abc1234"]);
    const stale = sessionBuildRows({ ...claim, active: null, stale: true, tip: null, forced: { by: ["sib"], why: "asked" }, stopped: "2026-12-10T10:00:00Z", stop: "its worktree is missing" }, now);
    assert.deepEqual(
      stale.map(([name]) => name),
      ["sessions", "claimed", "activity", "branch", "forced", "stopped", "stop"],
    );
    assert.deepEqual(["activity", "branch", "forced", "stop"].map((n) => text(stale, n)), ["no activity seen, stale", "branch missing", "beside sib (asked)", "its worktree is missing"]);
    const tone = (name: string): string | undefined => stale.find(([n]) => n === name)?.[1].tone;
    assert.deepEqual([tone("stopped"), tone("stop")], ["bad", "bad"], "red, as a slot's and a cloud card's stop");
    assert.equal(sessionBuildActivity({ active: "2026-12-10T09:00:00Z", stale: false }, now), "active 3h 00m ago", "as a card's stage age");
  });

  it("offers Release on a stale and on a stopped claim, not on a live one, posting release with the id", () => {
    assert.equal(releaseAction(claim), null);
    assert.deepEqual([releaseAction({ ...claim, stale: true })?.path, releaseAction({ ...claim, stale: true })?.body], ["release", { id: "lone" }]);
    assert.equal(releaseAction({ ...claim, stopped: "2026-12-10T10:00:00Z" })?.text, "Release");
  });

  it("reads a claim's stage in a slot's words and tones, and shows the claimed story under way, in session, in the backlog", () => {
    const story = { status: "todo", phase: null };
    assert.deepEqual(sessionBuildStage(claim, story), { word: "building", tone: "ok", title: "status: todo" });
    assert.deepEqual([sessionBuildStage({ ...claim, stale: true }, story).word, sessionBuildStage({ ...claim, stale: true }, story).tone], ["building, stale", "warn"]);
    assert.deepEqual([sessionBuildStage({ ...claim, landing: "merged" }, story).word, sessionBuildStage({ ...claim, landing: "merged" }, story).title], ["landing", "status: todo; landing: merged"]);
    const stopped = sessionBuildStage({ ...claim, stale: true, stopped: "2026-12-10T10:00:00Z" }, { status: "running", phase: "2" });
    assert.deepEqual([stopped.word, stopped.tone], ["stopped at P2", "bad"], "red, as a slot's stop");
    assert.equal(sessionBuildStage({ ...claim, stop: "its worktree is missing" }, story).title, "status: todo; stop: its worktree is missing");
    assert.deepEqual([sessionBuildStage(claim, { ...story, park: {} }).word, sessionBuildStage(claim, { ...story, park: {} }).tone], ["parked", "warn"]);
    assert.equal(sessionBuildStage(claim, { ...story, park: { lifted: "2026-12-10T11:00:00Z" } }).word, "building", "a lifted park no longer holds it");
    // A claimed story whose file the status could not read shows an error naming the file, never `building`.
    assert.deepEqual(sessionBuildStage(claim, null), { word: "cannot read lone.md", tone: "bad", title: "the status could not read docs/backlog/stories/lone.md" });
    assert.deepEqual([sessionBuildStage({ ...claim, stale: true }, null).word, sessionBuildStage({ ...claim, landing: "merged" }, null).tone], ["cannot read lone.md", "bad"]);
    const [live] = liveStories({ running: false, stories: [], cloud: [], sessionBuilds: [{ ...claim, story }] });
    assert.deepEqual([live?.id, live?.where], ["lone", "session"]);
    assert.equal(statusCellText(statusCell({ status: "todo" }, live!, null)), "building (session)");
  });

  it("offers Build in session on a ready story not claimed and not in the cloud, with the prompt", () => {
    assert.equal(buildInSessionShown(story, []), true);
    assert.equal(buildInSessionShown(story, ["lone"]), false);
    assert.equal(buildInSessionShown({ ...story, cloud: "running" }, []), false);
    assert.equal(buildInSessionShown({ ...story, cloudReady: false }, []), false);
    assert.equal(buildInSessionPrompt("lone"), "Build story `lone` in session");
  });

  /** An input holding `value`, checked or not. */
  const typed = (value: string, checked = false): InputState => ({ value, checked });

  it("bug K: sends only the settings field that changed", () => {
    assert.deepEqual(settingsBody("ceiling", typed(" 80 ")), { ceiling: 80 });
    assert.deepEqual(settingsBody("stories", typed("")), { stories: null }, "an emptied stories clears it");
    assert.deepEqual(settingsBody("parallel", typed("3")), { parallel: 3 });
    assert.deepEqual(settingsBody("prioritize", typed("widest")), { prioritize: "widest" });
    assert.deepEqual(settingsBody("prioritize", typed("")), { prioritize: null }, "the priority option clears it");
    assert.deepEqual(settingsBody("skipRetro", typed("", true)), { skipRetro: true });
    assert.deepEqual(settingsBody("fableOverride", typed("", true)), { fableOverride: true });
    assert.deepEqual(settingsBody("fableOverride", typed("", false)), { fableOverride: false });
    const now = new Date(2026, 11, 8, 12, 0);
    assert.deepEqual(settingsBody("stopAt", typed("18:00"), now), { stopAt: new Date(2026, 11, 8, 18, 0).toISOString() }, "a time still ahead is today's");
    assert.deepEqual(settingsBody("stopAt", typed("07:30"), now), { stopAt: new Date(2026, 11, 9, 7, 30).toISOString() }, "a time already passed is tomorrow's");
    assert.deepEqual(settingsBody("stopAt", typed(""), now), { stopAt: null }, "a cleared picker clears stopAt");
  });

  it("bug K: a poll refreshes every settings input but the ones being edited, so a refused edit comes back to the server's value", () => {
    const settings = { ceiling: 80, stories: 1, parallel: 2, skipRetro: true, fableOverride: true };
    const all = refreshedInputs(settings, new Set());
    assert.deepEqual([...all.keys()], [...SETTINGS_FIELDS]);
    assert.deepEqual(Object.fromEntries(all), {
      ceiling: typed("80"),
      stories: typed("1"),
      parallel: typed("2"),
      prioritize: typed(""),
      skipRetro: typed("", true),
      fableOverride: typed("", true),
      haltOnPark: typed(""),
      stopAt: typed(""),
    });
    const editing = refreshedInputs(settings, new Set(["ceiling"] as const));
    assert.deepEqual([...editing.keys()], ["stories", "parallel", "prioritize", "skipRetro", "fableOverride", "haltOnPark", "stopAt"], "the input being edited is left alone, the others refresh");
    assert.deepEqual(refreshedInputs({ ...settings, haltOnPark: true }, new Set()).get("haltOnPark"), { value: "", checked: true }, "the checkbox shows the file's haltOnPark");
    assert.deepEqual(refreshedInputs({ ...settings, prioritize: "largest" }, new Set()).get("prioritize"), typed("largest"), "the select shows the file's prioritize");
    const none = refreshedInputs(null, new Set());
    assert.deepEqual([none.get("ceiling"), none.get("stories"), none.get("parallel"), none.get("skipRetro"), none.get("fableOverride"), none.get("stopAt")], [typed(""), typed(""), typed("1"), typed(""), typed(""), typed("")]);
  });

  it("shows a stopAt in the time picker as its local time while it has not passed, and empty once it has or while unset", () => {
    const at = new Date(2026, 11, 8, 12, 0);
    const ahead = { ceiling: 80, stopAt: new Date(2026, 11, 9, 7, 30).toISOString() };
    assert.deepEqual(refreshedInputs(ahead, new Set(), at).get("stopAt"), typed("07:30"));
    assert.deepEqual(refreshedInputs({ ceiling: 80, stopAt: new Date(2026, 11, 8, 11, 0).toISOString() }, new Set(), at).get("stopAt"), typed(""));
    assert.deepEqual(refreshedInputs({ ceiling: 80, stopAt: null }, new Set(), at).get("stopAt"), typed(""));
    assert.ok(!refreshedInputs(ahead, new Set(["stopAt"] as const), at).has("stopAt"), "a picker being edited is left alone");
  });

  it("shows Stop after pressed on the marked story only, and a press of it clears the mark", () => {
    assert.equal(stopAfterPressed("one", { stopAfter: "one" }), true);
    assert.equal(stopAfterPressed("two", { stopAfter: "one" }), false);
    assert.equal(stopAfterPressed("one", null), false);
    assert.deepEqual(stopAfterBody("one", false), { name: "one", on: true });
    assert.deepEqual(stopAfterBody("one", true), { name: "one", on: false });
  });

  it("shows Stop after step pressed while a running runner's stories is 0 and Stop after story while it is the stories under way, whatever set it", () => {
    assert.equal(stopPressed("now", true, { stories: 0 }, 1), true);
    assert.equal(stopPressed("now", true, { stories: 0, ceiling: 80 }, 0), true, "a stories the countdown brought to 0 too");
    for (const settings of [{ stories: 1 }, null]) assert.equal(stopPressed("now", true, settings, 1), false);
    assert.equal(stopPressed("now", false, { stories: 0 }, 0), false, "no runner, nothing to stop");
    assert.equal(stopPressed("after-story", true, { stories: 1 }, 1), true, "a stories of 1 with one under way, typed or counted down, not only a press");
    assert.equal(stopPressed("after-story", true, { stories: 2 }, 2), true, "two under way in two slots");
    for (const settings of [{ stories: 1 }, { stories: 3 }, null]) assert.equal(stopPressed("after-story", true, settings, 2), false);
    assert.equal(stopPressed("after-story", true, { stories: 0 }, 0), false, "none under way: a 0 is Stop after step's alone");
    assert.equal(stopPressed("after-story", false, { stories: 1 }, 1), false, "no runner, nothing to stop");
  });

  it("a press of a pressed stop button posts clear; an unpressed button posts its own when", () => {
    assert.deepEqual([stopWhen("now", true), stopWhen("after-story", true), stopWhen("now", false), stopWhen("after-story", false)], ["clear", "clear", "now", "after-story"]);
  });
});

describe("runner-ui arguments", () => {
  it("reads the port, its default and --verbose, and refuses a port it cannot listen on", () => {
    assert.deepEqual(parseUiArgs([]), { port: 4780, verbose: false });
    assert.deepEqual(parseUiArgs(["--port", "5000", "--verbose"]), { port: 5000, verbose: true });
    for (const port of ["nope", "0", "65536", "1.5"]) {
      assert.throws(() => parseUiArgs(["--port", port]), (e) => e instanceof CliRefusal && /a port number/.test(e.message), port);
    }
  });
});
