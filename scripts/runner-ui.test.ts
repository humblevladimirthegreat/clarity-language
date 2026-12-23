import assert from "node:assert/strict";
import { mkdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import type { spawn } from "node:child_process";
import { EventEmitter } from "node:events";
import { join } from "node:path";
import { afterEach, beforeEach, describe, it } from "node:test";

import type { Story, StoryState } from "./lib/backlog.ts";
import { type BacklogStore, forgetStore, provideStore } from "./lib/backlog-store-for.ts";
import { seedCloud, seedDump, seedRoot, seedSettings, seedState } from "./lib/backlog-store-seed.ts";
import { EPICS_DIR, STORIES_DIR, storyId, epicFile } from "./lib/plan-paths.ts";
import type { GitRun } from "./lib/git-run.ts";
import { replayAsync } from "./lib/git-replay.ts";
import { CLOUD, DECIDE_ID, type Got, NOW, parked, putIn, reply, SCENES, sendTo } from "./lib/git-scenes/runner-ui.ts";
import { cloudCapRefusal, MAX_CLOUD_CAP, parseModelOverride, parseSettings, type RunnerSettings } from "./lib/run-queue-settings.ts";
import { cloudCapSetSeq, storedSettings } from "./lib/runner-settings-store.ts";
import { writeLock } from "./lib/runner-lock.ts";
import { writeWatcherPid } from "./lib/run-story-record.ts";
import type { WatchDeps } from "./lib/run-story-land.ts";
import { restartDecision, STORE_RESTART_ENV, storeVersions, takeRestartMark } from "./lib/run-story-restart.ts";
import { watchStory } from "./lib/run-story-watch.ts";
import { CliRefusal } from "../src/define-cli.mjs";
import { createRunnerUi, freshProcessRestart, parseArgs as parseUiArgs } from "./runner-ui.ts";
import { until } from "./lib/run-queue-world.ts";
import { stopOf } from "./lib/run-queue-life.ts";
import { ABORT_THEN_VIEWS, backlogBodySchema, CUT_REST_VIEWS, liveBodySchema, logsBodySchema, statusBodySchema, storyBodySchema } from "./lib/runner-api.ts";
import { cancelAction, cloudAction, cloudCardAction, cloudHead, cloudRows, cloudStep, type CloudStory, type CloudView } from "./runner-ui/cloud-view.ts";
import { buildInSessionPrompt, buildInSessionShown, sessionBuildActivity, sessionBuildRows, sessionBuildStage, type SessionBuildView, releaseAction } from "./runner-ui/session-build-view.ts";
import { backlogWhere, liveStories } from "./runner-ui/live-stories.ts";
import { type InputState, refreshedInputs, SETTINGS_FIELDS, settingsBody, stopPressed, stopWhen } from "./runner-ui/settings-form.ts";
import { type CardSlot, cutText, epicSummary, idleWhyRow, itemReadiness, kindChip, nextEndsRow, reloadText, shownBlocks, stageAge, statusCell, statusCellText, stopText, storyCardView, storyFactRows, unitsText } from "./runner-ui/stage-view.ts";
import { adviceLines } from "./runner-ui/advice-view.ts";
import { namesCluster, stopControls, withReason } from "./runner-ui/stop-controls.ts";
import { landableOf, withStopMarks } from "./lib/runner-ui-stops.ts";
import type { RunnerSlot } from "./lib/runner-status.ts";
import { sendCommand } from "./lib/run-queue-store.ts";
import { worktreePath } from "./lib/run-queue-procs.ts";
import { CUT_RESTS } from "./lib/story-cut.ts";
import { ABORT_THENS } from "./lib/story-abort.ts";
import { type Block, block } from "./lib/block-kinds.ts";
import { areasMark, capSplitMark, focusPressed, globalMark, reloadMark, stopAfterBody, stopAfterPressed, storyMarkList } from "./runner-ui/story-marks.ts";
import { flagActions, moveTargets } from "./runner-ui/story-menu-view.ts";
import { tempCheckout } from "./lib/temp-checkout.ts";
import type { MainCheckout } from "./lib/checkouts.ts";
import { TIPS_DIR } from "./optimize.ts";
import { REPO_ROOT } from "../src/repo-paths.ts";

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
/** The server's terminal log lines. */
let logged: string[] = [];

/**
 * Not a git answer: the git of a server whose tests ask none (each request that does is a case of the scene file's),
 * which fails a request on any call, so a write that would commit fails its request.
 */
const noGit: GitRun = (_cwd, ...args) => {
  // The Story pane's retro lookup reads the tips folder's history, which a test's folder has none of.
  if (args[0] === "rev-parse" && args[1] === "HEAD") return { ok: true, out: "head" };
  if (args[0] === "log" && args.at(-1) === TIPS_DIR) return { ok: true, out: "" };
  throw new Error(`no git call expected, got git ${args.join(" ")}`);
};

/** `putIn` on the test's folder. */
const put = (stories: Story[], states: Record<string, StoryState> = {}, epics: Record<string, number | null> = {}): BacklogStore => putIn(root, stories, states, epics);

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
  logged = [];
  ui = await createRunnerUi({
    root,
    runsRoot: root,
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
      writeWatcherPid(r, id, process.pid);
      return process.pid;
    },
    git: noGit,
    now: () => NOW,
    // Not the doctor's lines: no status these tests ask for reaches them (the doctor's case is the scene file's).
    doctor: async () => [],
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

/** A request to the test's server with the headers a page on it sends, `headers` laid over them (an undefined value drops one). */
const send = (method: string, path: string, body?: string, headers: Record<string, string | undefined> = {}): Promise<Got> => sendTo(ui!.port, method, path, body, headers);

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

  it("names the page's build in its meta tag and in every reply's header, refusals included", async () => {
    const page = await send("GET", "/");
    const build = /<meta name="runner-ui-build" content="([0-9a-f]{12})" \/>/.exec(page.text)?.[1];
    assert.equal(page.build, build);
    assert.equal((await send("GET", "/page.js")).build, build);
    assert.equal((await send("GET", "/api/status")).build, build);
    assert.equal((await send("POST", "/api/control/other", "{}")).build, build);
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
    assert.deepEqual([story.path, story.front["status"], story.front["priority"], story.body, story.retro], [`${STORIES_DIR}/lone.md`, "todo", 1, "# Lone\n\nThe body.\n", null]);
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
    await post({ parallel: 3, skipRetro: true, transport: "session" });
    assert.match(await post({ modelOverrides: " opus=fable  sonnet=haiku " }), /set modelOverrides: modelOverrides opus=fable sonnet=haiku$/, "D5: the field's pairs, any spaces between");
    assert.match(await post({ prioritize: "largest" }), /set prioritize: prioritize largest$/);
    await post({ stopAt: "2026-12-08T18:00:00.000Z" });
    await post({ ceiling: 70 });
    const all = { ...asked, parallel: 3, skipRetro: true, transport: "session" as const, modelOverrides: { opus: "fable", sonnet: "haiku" }, prioritize: "largest" as const, stopAt: "2026-12-08T18:00:00.000Z", ceiling: 70 };
    assert.deepEqual(storedSettings(root), all, "each key alone keeps the others");
    assert.match(await post({ modelOverrides: "sonnet=fable" }), /modelOverrides sonnet=fable$/, "D5: the field replaces the stored map, dropping each pair it leaves out");
    assert.deepEqual(storedSettings(root)?.modelOverrides, { sonnet: "fable" });
    assert.match(await post({ modelOverrides: "sonnet=haiku sonnet=opus" }), /modelOverrides sonnet=opus$/, "D5: a later pair for an alias replaces an earlier one, as later flags do");
    await post({ modelOverrides: "opus=fable sonnet=haiku" });
    assert.match(await post({ prioritize: null }), /prioritize priority \(default\)$/);
    assert.match(await post({ phaseCap: 3, contextThreshold: 150 }), /set phaseCap and contextThreshold: phaseCap 3, contextThreshold 150$/);
    assert.match(await post({ phaseCap: null, contextThreshold: null }), /phaseCap 6 \(default\), contextThreshold 300 \(default\)$/);
    await post({ stories: null, stopAt: null, skipRetro: false, modelOverrides: null });
    assert.deepEqual(storedSettings(root), { ...all, prioritize: null, stories: null, stopAt: null, skipRetro: false, modelOverrides: null }, "null clears a key");
    await post({ modelOverrides: "opus=fable" });
    assert.match(await post({ modelOverrides: "  " }), /modelOverrides none$/, "D5: an emptied field clears the map");
    assert.equal(storedSettings(root)?.modelOverrides, null);
  });

  it("refuses a bad value of each key with 409 and the parser's message, leaving the settings as they were", async () => {
    seedSettings(root, parseSettings('{"ceiling": 80, "stories": 2}') as RunnerSettings);
    const before = storedSettings(root);
    for (const [body, why] of [
      [{ ceiling: 150, stories: null }, "ceiling must be null or a percentage above 0 and at most 100"],
      [{ skipRetro: "yes" }, "skipRetro must be true or false"],
      [{ transport: "pipe" }, `transport must be null, "process" or "session"`],
      [{ prioritize: "smallest" }, `prioritize must be null, "largest", "widest" or "blocking"`],
      [{ parallel: -1 }, "parallel must be 0, 1, 2, 3, 4 or 5, not -1"],
      [{ parallel: 6 }, "parallel must be 0, 1, 2, 3, 4 or 5, not 6"],
      [{ stopAt: "18:00" }, "stopAt must be null or an ISO timestamp, such as 2026-12-08T18:00:00.000Z"],
    ] as const) {
      const got = await send("POST", "/api/control/settings", JSON.stringify(body));
      assert.deepEqual({ status: got.status, ...JSON.parse(got.text) }, { status: 409, ok: false, message: `the runner's settings: settings-set refused: ${why}` });
    }
    // D5: the server parses the field's pairs as `--model-override` does, and refuses the first bad one before the store sees it.
    for (const [field, bad] of [
      ["opus=fable deep=haiku", "deep=haiku"],
      ["opus=opus", "opus=opus"],
      ["opus=fable sonnet", "sonnet"],
      ["opus=fable=haiku", "opus=fable=haiku"],
    ] as const) {
      const got = await send("POST", "/api/control/settings", JSON.stringify({ modelOverrides: field }));
      assert.deepEqual({ status: got.status, ...JSON.parse(got.text) }, { status: 409, ok: false, message: `runner-ui: ${String(parseModelOverride(bad))}` }, field);
    }
    assert.equal((await send("POST", "/api/control/settings", JSON.stringify({ modelOverrides: { opus: "fable" } }))).status, 400, "D5: the field is text, not a map");
    const retired = await send("POST", "/api/control/settings", JSON.stringify({ owner: "opus", fableOverride: true }));
    assert.equal(retired.status, 200, "a retired key in the body is dropped, and the settings below show it changed nothing");
    assert.deepEqual(storedSettings(root), before);
  });

  it("D1: sets cloudCap from the control, clears it to 0, and refuses one out of range with cloudCapRefusal's words", async () => {
    const post = (body: unknown): Promise<Got> => send("POST", "/api/control/settings", JSON.stringify(body));
    const set = await post(settingsBody("cloudCap", { value: "3", checked: false }));
    assert.equal(set.status, 200, set.text);
    assert.match((JSON.parse(set.text) as { message: string }).message, /set cloudCap: cloudCap 3$/);
    assert.equal(storedSettings(root)!.cloudCap, 3);
    assert.ok(cloudCapSetSeq(root) > 0, "the write is a settings-set that sets cloudCap, which starts stopped cloud launches again");
    const before = storedSettings(root);
    for (const value of [MAX_CLOUD_CAP + 1, -1, 1.5]) {
      const got = await post(settingsBody("cloudCap", { value: String(value), checked: false }));
      assert.deepEqual({ status: got.status, ...JSON.parse(got.text) }, { status: 409, ok: false, message: `the runner's settings: settings-set refused: ${cloudCapRefusal(value)}` });
    }
    assert.deepEqual(storedSettings(root), before, "a refused value changes nothing");
    const cleared = await post(settingsBody("cloudCap", { value: "", checked: false }));
    assert.match((JSON.parse(cleared.text) as { message: string }).message, /set cloudCap: cloudCap 0$/);
    assert.equal(storedSettings(root)!.cloudCap, null);
  });

  it("D1: bounds the page's cloudCap input by MAX_CLOUD_CAP, which the page cannot import", () => {
    const page = readFileSync(new URL("./runner-ui/index.html", import.meta.url), "utf8");
    const input = /<input id="cloud-cap"[^>]*>/.exec(page)?.[0] ?? "";
    assert.match(input, new RegExp(` min="0" max="${MAX_CLOUD_CAP}" `), input || "no cloud-cap input on the page");
    assert.match(page, new RegExp(`: 0 to ${MAX_CLOUD_CAP}, 0 launches none`), "the field's title names the same maximum");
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
      // A mark left on a story since done still clears: the page sets it as if open, then the clear goes through.
      seedSettings(root, { ...read(), [key]: "old" } as RunnerSettings);
      assert.equal((await mark({ name: "old", on: false })).status, 200, "a clear on a done story is never refused");
      assert.equal(read()[key], null);
      assert.equal((await mark({ name: "../x", on: true })).status, 400);
      assert.equal((await mark({ name: "one", on: "yes" })).status, 400);
      assert.equal(read()[key], null);
    }
  });

  it("sets the focus epic for an epic with a file, moves it, clears it on the focused epic only, and refuses an epic with no file", async () => {
    mkdirSync(join(root, EPICS_DIR), { recursive: true });
    for (const name of ["e.md", "f.md"]) writeFileSync(join(root, EPICS_DIR, name), `# ${name}\n\n**Status:** READY\n`);
    put([]);
    seedSettings(root, parseSettings('{"ceiling": 80, "stories": 2}') as RunnerSettings);
    const focus = (body: unknown): Promise<Got> => send("POST", "/api/control/focus-epic", JSON.stringify(body));
    const held = (): string | null => storedSettings(root)!.focusEpic;
    assert.equal((await focus({ epic: "e.md", on: true })).status, 200);
    assert.equal(held(), "e.md");
    assert.equal((await focus({ epic: "f.md", on: true })).status, 200);
    assert.equal(held(), "f.md", "focusing another epic moves the focus");
    assert.equal((await focus({ epic: "e.md", on: false })).status, 200);
    assert.equal(held(), "f.md", "a clear for an epic not focused changes nothing");
    assert.equal((await focus({ epic: "f.md", on: false })).status, 200);
    assert.equal(held(), null);
    const missing = await focus({ epic: "gone.md", on: true });
    assert.deepEqual([missing.status, JSON.parse(missing.text)], [409, { ok: false, message: "run-queue: no epic file gone.md" }]);
    assert.equal((await focus({ epic: "../x", on: true })).status, 400);
    assert.equal(held(), null);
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

  it("pauses all now as parallel 0 from ui, asking the end at once only while the runner runs", async () => {
    put([]);
    seedSettings(root, parseSettings('{"parallel": 2}') as RunnerSettings);
    const pause = async () => reply(await send("POST", "/api/control/pause-all-now", "{}"));
    const keys = () => [storedSettings(root)!.parallel, storedSettings(root)!.parallelNow];
    const idle = await pause();
    assert.deepEqual([idle.status, idle.message.split(":")[1], keys()], [200, " parallel 0; no runner runs, so no step was under way to end", [0, false]]);
    writeLock(root, { pid: process.pid, started: "2026-12-06T10:00:00.000Z", merged: [], stories: [] });
    const live = await pause();
    assert.deepEqual([live.status, live.message.split(":")[1], keys()], [200, " parallel 0; the runner ends at once the steps of the stories it owes", [0, true]]);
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
  });

  it("pauses, cuts and aborts a story under way as commands from ui, as backlog pause, cut and abort do, and refuses what they refuse", async () => {
    const lone: Story = { id: storyId("lone"), status: "todo", epic: null, priority: 1, size: null, defer_until: null, after: [], related: [], body: "# Lone\n" };
    const store = put([lone]);
    seedState(root, "lone", { phases: ["P1", "P2"], phase: "P2" }, "running");
    const control = async (action: string, body: unknown) => reply(await send("POST", `/api/control/${action}`, JSON.stringify(body)));
    const before = store.events().length;
    const kinds = () => store.events().slice(before).map((e) => [e.by, e.command.kind]);
    const paused = await control("pause", { id: "lone", on: true });
    assert.equal(paused.status, 200, paused.message);
    assert.match(paused.message, /^runner-ui: story lone is paused, by ui: it holds at its next step boundary/);
    assert.equal(store.story(storyId("lone"))?.paused?.by, "ui");
    assert.deepEqual(await control("pause", { id: "lone", on: true }), { status: 409, ok: false, message: `runner-ui: story \`lone\` is paused already, by ui at ${store.story(storyId("lone"))?.paused?.at}` });
    // Pause now raises the plain pause to one with `now`, and refuses a second.
    const pausedNow = await control("pause", { id: "lone", on: true, now: true });
    assert.equal(pausedNow.status, 200, pausedNow.message);
    assert.equal(store.story(storyId("lone"))?.paused?.now, true);
    assert.deepEqual(await control("pause", { id: "lone", on: true, now: true }), { status: 409, ok: false, message: `runner-ui: story \`lone\` is paused already now, by ui at ${store.story(storyId("lone"))?.paused?.at}` });
    assert.equal((await control("pause", { id: "lone", on: false })).status, 200);
    assert.equal(store.story(storyId("lone"))?.paused, undefined);
    const cut = await control("cut", { id: "lone", reason: "  enough for now " });
    assert.equal(cut.status, 200, cut.message);
    assert.deepEqual([store.story(storyId("lone"))?.cut?.reason, store.story(storyId("lone"))?.cut?.rest, store.story(storyId("lone"))?.cut?.by], ["enough for now", "story", "ui"]);
    // No live runner holds it, so a cut now has no phase to end: the command's refusal, the cut left as it was.
    const now = await control("cut", { id: "lone", reason: "now", now: true });
    assert.equal(now.status, 409);
    assert.match(now.message, /^runner-ui: story `lone` has no phase under way in a live runner, so `--now` has nothing to end/);
    assert.equal((await control("cut", { id: "lone", clear: true })).status, 200);
    assert.equal(store.story(storyId("lone"))?.cut, undefined);
    // With `retro`, the abort is recorded for the runner, which runs the retro first.
    const aborted = await control("abort", { id: "lone", reason: "wrong design", then: "to-idea", retro: true });
    assert.equal(aborted.status, 200, aborted.message);
    assert.match(aborted.message, /^runner-ui: uncommitted work in \.claude\/worktrees\/lone is thrown away/);
    assert.deepEqual([store.story(storyId("lone"))?.abort?.then, store.story(storyId("lone"))?.abort?.retro, store.story(storyId("lone"))?.abort?.by], ["to-idea", true, "ui"]);
    assert.deepEqual(kinds(), [["ui", "pause-set"], ["ui", "pause-set"], ["ui", "pause-set"], ["ui", "cut-set"], ["ui", "cut-cleared"], ["ui", "abort-set"]]);
    // A bad body is a 400, a missing story a 404, and neither writes.
    const statuses = [];
    for (const [action, body] of [["cut", { id: "lone" }], ["cut", { id: "lone", reason: " " }], ["cut", { id: "lone", reason: "x", rest: "box" }], ["abort", { id: "lone", reason: "" }], ["abort", { id: "lone", reason: "x", then: "drop" }], ["pause", { id: "lone" }], ["pause", { id: "../x", on: true }], ["pause", { id: "missing", on: true }]] as const) {
      statuses.push((await control(action, body)).status);
    }
    assert.deepEqual(statuses, [400, 400, 400, 400, 400, 400, 400, 404]);
    assert.equal(store.events().length, before + 6);
  });

  it("gives each slot story its cut and its run worktree's Landable cut: line", () => {
    const lone: Story = { id: storyId("lone"), status: "todo", epic: null, priority: 1, size: null, defer_until: null, after: [], related: [], body: "# Lone\n" };
    put([lone]);
    seedState(root, "lone", { phases: ["P1"], phase: "P1" }, "running");
    const slot = { id: "lone" } as RunnerSlot;
    assert.deepEqual([withStopMarks(root, slot).cut, withStopMarks(root, slot).landable], [null, null], "no cut, and no worktree");
    sendCommand(root, { kind: "cut-set", id: "lone", mark: { reason: "enough", rest: "idea", by: "user", at: "2026-12-19T10:00:00Z" } }, "user");
    const worktree = worktreePath("lone", root);
    mkdirSync(join(worktree, "docs/plans/active"), { recursive: true });
    writeFileSync(join(worktree, ".git"), "gitdir: elsewhere\n");
    assert.equal(landableOf(root, "lone"), null, "a worktree with no handoff");
    writeFileSync(join(worktree, "docs/plans/active/lone.md"), "**Status:** IN PROGRESS\n\n**Landable cut:** C2: D1 holds through it\n\n## Work map\n");
    const marked = withStopMarks(root, slot);
    assert.deepEqual([marked.cut?.reason, marked.cut?.rest, marked.landable], ["enough", "idea", "C2: D1 holds through it"]);
  });

  it("decides a cut's and an abort's words as the store's record does", () => {
    assert.deepEqual([...CUT_REST_VIEWS], [...CUT_RESTS]);
    assert.deepEqual([...ABORT_THEN_VIEWS], [...ABORT_THENS]);
  });

  it("answers a decide with 409 for a decision number the park lacks or a target with no park, and 400 for a body of no shape, committing nothing", async () => {
    const store = parked(root);
    const decide = async (body: Record<string, unknown>) => reply(await send("POST", "/api/control/decide", JSON.stringify(body)));
    assert.deepEqual(await decide({ target: DECIDE_ID, n: 3, answer: "x" }), { status: 409, ok: false, message: "story `pick`'s park has decisions 1 to 2, not 3" });
    const bodies = [{ target: DECIDE_ID, n: 0, accept: true }, { target: DECIDE_ID, n: 1, answer: "  " }, { target: "free", n: 1, answer: "x" }, { target: DECIDE_ID, n: "1", answer: "x" }, { target: DECIDE_ID, n: 1 }, { target: "../x", all: true }, { n: 1, answer: "x" }];
    const statuses: number[] = [];
    for (const body of bodies) statuses.push((await decide(body)).status);
    assert.deepEqual(statuses, [409, 409, 409, 400, 400, 400, 400]);
    assert.equal(store.events().filter((e) => e.command.kind === "decision-answered").length, 0);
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

  it("refuses a story move, flag or agent with 400 for a bad body, and 404 for a missing story, committing nothing", async () => {
    const post = async (path: string, body: unknown): Promise<number> => (await send("POST", `/api/control/${path}`, JSON.stringify(body))).status;
    const bad = [
      await post("move-story", { id: "../x", epic: null }),
      await post("move-story", { id: "lone" }),
      await post("move-story", { id: "lone", epic: "../e" }),
      await post("story-flag", { id: "lone", flag: "size", on: true }),
      await post("story-flag", { id: "lone", flag: "global", on: "yes" }),
      await post("story-agent", { id: "lone", key: "size", value: "high" }),
      await post("story-agent", { id: "lone", key: "effort" }),
    ];
    assert.deepEqual(bad, [400, 400, 400, 400, 400, 400, 400]);
    const missing = [
      await post("move-story", { id: "missing", epic: null }),
      await post("story-flag", { id: "missing", flag: "global", on: true }),
      await post("story-agent", { id: "missing", key: "model", value: null }),
    ];
    assert.deepEqual(missing, [404, 404, 404]);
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
      const own = await createRunnerUi({ root, runsRoot: root, port: 0, log: (l) => lines.push(l), restart: (mark) => (marks.push(mark), real?.(mark)), restartedFor });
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

describe("runner-ui server, on recorded git", () => {
  /** The `server` scene's cases (each a server outside a repo), replayed once for the tests that read them. */
  let server: ReturnType<typeof serverCases> | null = null;
  const serverCases = async () => (await replayAsync(SCENES, "server")).result;
  const cases = (): ReturnType<typeof serverCases> => (server ??= serverCases());

  it("answers the reads as JSON", async () => {
    const { reads } = await cases();
    assert.equal(reads.status.status, 200);
    const status = JSON.parse(reads.status.text) as { running: boolean; doctor: { check: string }[] };
    assert.equal(status.running, false);
    // The status asks the server's git for the main checkout (for the load log and the usage), then for the backup refs.
    assert.deepEqual(reads.calls, [...Array(2).fill("rev-parse --path-format=absolute --git-common-dir"), "for-each-ref --format=%(refname) %(objectname) refs/backlog/state refs/backlog/origin"]);
    // The folder is no git repo and has no backup, so the doctor's one line is the backup's note.
    assert.deepEqual(status.doctor.filter((l) => l.check !== "backup"), []);
    assert.equal(reads.backlog.status, 200);
    assert.deepEqual(JSON.parse(reads.backlog.text), { items: [], opportunities: [], next: [] });
    assert.equal(reads.logs.status, 200);
    assert.deepEqual(logsBodySchema.parse(JSON.parse(reads.logs.text)), []);
    // No runner runs, so no slot has a live session.
    assert.equal(reads.live.status, 200);
    assert.deepEqual(liveBodySchema.parse(JSON.parse(reads.live.text)), []);
  });

  it("shows a pending reload's writer and reason in the status, and none once it is taken back", async () => {
    const { reload } = await cases();
    assert.equal(reload.none, null, "no settings, no reload");
    assert.deepEqual([reload.asked, reload.taken], [true, true]);
    assert.deepEqual([reload.pending.by, reload.pending.reason], ["watcher", "story flag: lone"]);
    assert.equal(reloadText(reload.pending), "asked by watcher (story flag: lone)");
    assert.equal(reload.after, null);
  });

  it("sets, replaces and clears the command at reload, with no runner running, and shows it in the status", async () => {
    const r = (await cases()).reloadCommand;
    assert.equal(r.before, null);
    assert.deepEqual(r.sets, [200, 200]);
    assert.equal(r.set, "echo two", "a second set replaces the first, trimmed");
    assert.equal(r.shownTwo, "echo two");
    assert.deepEqual(r.refused, [409, 409, 400]);
    assert.equal(r.kept, "echo two", "a refused set keeps the waiting command");
    assert.deepEqual(r.cleared, { status: 200, body: { ok: true, message: "cleared the command at reload" } });
    assert.equal(r.file, false);
    assert.equal(r.after, null);
  });

  it("shows a story in the cloud in the status and the backlog, and a held launch as held", async () => {
    const { cloud } = await cases();
    const parsed = statusBodySchema.parse(cloud.status);
    assert.deepEqual([parsed.cloudCount, parsed.cloudCap, parsed.cloudStop, parsed.cloud.map((c) => c.byRunner)], [1, 0, null, [false]], "D6: the API carries the cloud's count, cap and stop, and each story's byRunner");
    const [{ story, ...record }] = cloud.status.cloud;
    assert.deepEqual(record, { id: "lone", ...CLOUD, watcher: process.pid, watching: true, byRunner: false });
    // Its story's facts, read as a slot's, give its card a slot card's badges.
    assert.deepEqual([story.id, story.epic, story.status, story.reload, story.areas], ["lone", null, "todo", false, []]);
    assert.deepEqual(cloud.clouds, ["running", "stopped", "held"]);
    assert.deepEqual(cloud.watchers, []);
  });

  it("starts a watcher on a status poll for a story in the cloud or a held launch whose watcher is dead or has no pid file, not for one with a stop, and not while its landing is under way", async () => {
    const w = (await cases()).watchers;
    assert.deepEqual(w.first, ["a", "c", "d"]);
    assert.deepEqual(w.status.cloud.map((v: { id: string; watching: boolean }) => [v.id, v.watching]).slice(0, 4), [["a", true], ["b", false], ["c", true], ["d", true]]);
    assert.deepEqual(w.second, ["a", "c", "d"]);
    assert.deepEqual(w.landed, ["a", "c", "d", "e"], "once the landing ends, the poll starts one");
  });

  it("answers /api/status with the doctor's lines, run at most once a minute, cached between and refreshed behind the answer", async () => {
    const d = (await cases()).doctor;
    assert.deepEqual(d.first, [], "a clean backlog has no lines: the first answer waits for the run");
    assert.deepEqual(d.stale, [], "a stale cache answers at once, with the last lines");
    assert.equal(d.staleRuns, 2, "a stale answer starts one run behind it");
    // A record with no story file: the doctor names the command that brings the file back.
    assert.deepEqual(d.refreshed.map((l) => [l.check, l.subject, l.severity]), [["story-file", "lone", "note"]]);
    assert.match(d.refreshed[0]!.fix, /^git checkout /);
    assert.deepEqual(d.cached, d.refreshed, "within the minute, the cached lines");
    assert.equal(d.cachedRuns, 2, "and no run");
    assert.deepEqual(d.minuteOn, d.refreshed, "a minute on, the cached lines once more");
    assert.equal(d.minuteOnRuns, 3, "and a run behind them");
    assert.deepEqual(d.last, [], "whose lines the next answer has");
  });

  it("lists a claimed story in the status's sessionBuilds, with its fields", async () => {
    const status = statusBodySchema.parse((await replayAsync(SCENES, "claimed")).result);
    assert.deepEqual(
      status.sessionBuilds.map((v) => [v.id, v.sessions, v.worktree, v.active, v.tip, v.forced, v.stopped]),
      [["lone", ["session_lone"], ".claude/worktrees/lone", null, null, { by: ["sib"], why: "the user asked" }, "2026-12-10T08:00:00Z"]],
    );
    assert.deepEqual(status.idle, [], "a claimed story is not idle");
  });

  it("writes a standing epic's refill story, commits it alone, and refuses a second while it is open", async () => {
    const r = (await replayAsync(SCENES, "refill")).result;
    // Named by the server's clock.
    const id = "opt-refill-2026-12-10";
    const rel = `${STORIES_DIR}/${id}.md`;
    assert.deepEqual(r.first, { status: 200, ok: true, message: `wrote ${id} for opt.md` });
    assert.deepEqual(r.written, [`${id}.md`]);
    assert.deepEqual(r.firstCalls, [`ls-files -s -z -- ${rel}`, `add --all -- ${rel}`, `commit --only --quiet -m refill ${id}: written for opt.md (runner UI) -- ${rel}`, "rev-parse HEAD"]);
    assert.deepEqual(r.second, { status: 409, ok: false, message: `open refill ${id}` });
    assert.deepEqual(r.plain, { status: 409, ok: false, message: "not a standing epic" });
    assert.deepEqual(r.bad, [400, 400]);
    assert.deepEqual(r.commits, [`refill ${id}: written for opt.md (runner UI)`], "the refusals commit nothing");
    const items = r.backlog.items as { kind: string; name: string; priority: number | null; refill: { open: string | null; refusal: string | null } | null }[];
    const epic = items.find((item) => item.name === "opt.md");
    assert.deepEqual(epic?.refill && [epic.refill.open, epic.refill.refusal], [id, `open refill ${id}`]);
    const story = items.find((item) => item.name === id);
    assert.deepEqual([story?.kind, story?.priority], ["story", null]);
  });

  it("writes a follow-ups epic's urgent refill with `urgent: true`, beside a full one, and shows its tagged items and open urgent refill", async () => {
    const r = (await replayAsync(SCENES, "urgentRefill")).result;
    const id = "fu-urgent-refill-2026-12-10";
    const full = "fu-refill-2026-12-10";
    assert.deepEqual(r.first, { status: 200, ok: true, message: `wrote ${id} for fu.md` });
    assert.deepEqual(r.written, [`${id}.md`]);
    assert.deepEqual(r.second, { status: 409, ok: false, message: `open refill ${id}` });
    assert.deepEqual(r.full, { status: 200, ok: true, message: `wrote ${full} for fu.md` }, "an open urgent refill does not refuse a full one");
    assert.deepEqual(r.noSource, { status: 409, ok: false, message: "no urgent items" });
    assert.equal(r.bad, 400);
    assert.deepEqual(r.commits, [`refill ${id}: written for fu.md (runner UI)`, `refill ${full}: written for fu.md (runner UI)`], "the refusals commit nothing");
    const items = backlogBodySchema.parse(r.backlog).items;
    assert.deepEqual(items.find((item) => item.name === "fu.md")?.refill, {
      open: full,
      refusal: `open refill ${full}`,
      last: null,
      urgent: { count: 1, oldest: "2026-12-07", days: 3 },
      urgentRefill: { open: id, refusal: `open refill ${id}` },
    });
    assert.equal(items.find((item) => item.name === "opt.md")?.refill?.urgentRefill, null, "an epic with no Source: line has no urgent refill");
  });

  it("moves a story and sets its flags, committing its file alone, keeping the areas it took from the epic it leaves, and refuses a taken-up story or an epic not READY", async () => {
    const r = (await replayAsync(SCENES, "storyEdit")).result;
    const rel = `${STORIES_DIR}/mover.md`;
    const front = (text: string): unknown => JSON.parse(/^---\n([\s\S]*?)\n---\n/.exec(text)![1]!);
    assert.deepEqual(r.movedCalls, [`ls-files -s -z -- ${rel}`, `add --all -- ${rel}`, `commit --only --quiet -m mover: moved into epic b.md from the runner UI -- ${rel}`, "rev-parse HEAD"]);
    assert.deepEqual(front(r.movedText), { epic: "b.md", after: [], related: [], size: null, defer_until: null, areas: ["tooling"] });
    assert.equal(r.again.message, "runner-ui: mover is already in epic b.md; nothing to change");
    assert.deepEqual([r.madeLone.status, front(r.loneText)], [200, { epic: null, after: [], related: [], size: null, defer_until: null, areas: ["tooling"] }]);
    assert.deepEqual(r.refused, [
      { status: 409, ok: false, message: "runner-ui: story taken is running: only a story the runner has not taken up moves" },
      { status: 409, ok: false, message: "runner-ui: epic c.md is not READY: a story moves only into a ready epic" },
      { status: 404, ok: false, message: "runner-ui: no epic named gone.md" },
    ]);
    assert.equal((front(r.flagText) as { global?: boolean }).global, true);
    assert.equal(r.flagAgain.message, "runner-ui: solo's global is already on; nothing to change");
    assert.deepEqual(front(r.offText), { epic: null, after: [], related: [], size: null, defer_until: null, areas: ["learner"] }, "a cleared flag is left out");
    assert.deepEqual(r.commits, ["mover: moved into epic b.md from the runner UI", "mover: made a lone story from the runner UI", "solo: global on from the runner UI", "solo: global off from the runner UI"]);
  });

  it("answers a decide in each body shape as ui and commits once for each, and a second answer to a decision adds no commit", async () => {
    const r = (await replayAsync(SCENES, "decide")).result;
    // Each commit's hash is the one git gave it in the recording.
    assert.deepEqual(r.first, { status: 200, ok: true, message: "runner-ui: pick: answered decision 1; committed 22046c50e471" });
    assert.deepEqual(r.firstCommits, ["pick: user decision 1"]);
    assert.deepEqual(r.again, { status: 200, ok: true, message: "runner-ui: pick: decision 1 answered already; no commit: the file holds the answers" });
    assert.equal(r.againCommits, 1);
    assert.deepEqual(r.accepted, { status: 200, ok: true, message: "runner-ui: pick: answered decision 2; committed de4eb1225066; the park is lifted" });
    assert.deepEqual(r.all, { status: 200, ok: true, message: "runner-ui: e.md: answered decision 1; committed b5e59c892191; the park is lifted" });
    assert.deepEqual(r.commits, ["pick: user decision 1", "pick: user decision 2", "e.md: user decisions"]);
    assert.deepEqual(r.answered, [{ by: "ui", n: 1 }, { by: "ui", n: 2 }, { by: "ui", n: 1 }]);
    assert.equal(r.epicPark, undefined);
    assert.match(r.text, /\*\*User decision \(2026-12-10\):\*\* B, for speed/);
    assert.ok(!r.text.includes("C\n"), r.text);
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
        optimize: { runLogged: never("the optimize's launcher"), measure: never("the optimize's measure") },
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

  it("D6: marks a card the runner launched, and leaves a launch by hand unmarked", () => {
    assert.deepEqual(cloudRows({ ...fired, byRunner: true })[0], ["by", { text: "launched by the runner" }]);
    assert.deepEqual(cloudRows({ ...fired, byRunner: false }), cloudRows(fired), "a launch by hand shows as before");
    assert.ok(!cloudRows({ ...held, byRunner: false }).some(([name]) => name === "by"));
  });

  it("D6: heads the cloud with its count against cloudCap and why the runner's launches stopped, in --status's words", () => {
    const status = (cloudCap: number, cloudCount: number, byRunner: boolean[], cloudStop: string | null) => ({ cloud: byRunner.map((b) => ({ byRunner: b })), cloudCount, cloudCap, cloudStop });
    assert.deepEqual(cloudHead(status(2, 3, [true, false, false], null)), { count: "cloud: 3 stories of cloudCap 2, full", stop: null });
    assert.deepEqual(cloudHead(status(3, 1, [false], null)), { count: "cloud: 1 story of cloudCap 3", stop: null });
    assert.deepEqual(cloudHead(status(2, 1, [true], "the fire failed: no ROUTINE_TOKEN in .env")), {
      count: "cloud: 1 story of cloudCap 2",
      stop: "cloud: the runner's launches stopped: the fire failed: no ROUTINE_TOKEN in .env; set cloudCap to start them again",
    });
    assert.deepEqual(cloudHead(status(0, 1, [true], null))?.count, "cloud: 1 story of cloudCap 0, full", "a runner launch still in the cloud keeps the head after cloudCap goes to 0");
    assert.equal(cloudHead(status(0, 2, [false, false], null)), null, "cloudCap 0 with no runner launch or stop: the cloud view stays as it is");
    assert.equal(cloudHead(status(0, 0, [], null)), null);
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

  it("marks an open story split at the phase cap with no priority as waiting on one, and none with a priority, unsplit or done", () => {
    const split = { capSplitFrom: "parent", priority: null, status: "todo" };
    assert.deepEqual(capSplitMark(split), { text: "split, no priority", title: "Split from parent at the phase cap; its parent had no priority, so it waits on one" });
    assert.equal(capSplitMark({ ...split, priority: 2.001 }), null);
    assert.equal(capSplitMark({ ...split, capSplitFrom: null }), null);
    assert.equal(capSplitMark({ status: "running" }), null, "a slot's story carries no backlog fields");
    assert.equal(capSplitMark({ ...split, status: "done" }), null);
    assert.deepEqual(storyMarkList({ ...split, reload: true, global: false, areas: ["workflow"] }).map((m) => m.text), ["reload", "split, no priority", "workflow"]);
  });

  it("marks an open story's areas after its other marks, and none for a story with none, a global one or a done one", () => {
    assert.deepEqual(storyMarkList({ reload: true, global: false, areas: ["language", "engine"], status: "todo" }).map((m) => m.text), ["reload", "language · engine"]);
    assert.deepEqual(storyMarkList({ reload: false, global: false, areas: [], status: "todo" }), []);
    assert.match(areasMark({ areas: ["workflow"], global: false, status: "running" })!.title, /^Areas of the repo it changes: workflow;/);
    assert.equal(areasMark({ areas: ["workflow"], global: true, status: "todo" }), null);
    assert.equal(areasMark({ areas: ["workflow"], global: false, status: "done" }), null);
  });

  it("leaves a missing priority and the status out of a story's block row, and leads each block line with its kind's chip", () => {
    const blocks: Block[] = [block("status", "status finishing"), block("priority", "no priority"), block("priority", "epic has no priority"), block("waiting", "after a (todo)", "a")];
    assert.deepEqual(shownBlocks(blocks), [block("waiting", "after a (todo)", "a")]);
    assert.deepEqual([kindChip("decision"), kindChip("broken"), kindChip("incomplete"), kindChip("waiting")], [
      { text: "needs decision", tone: "parked" },
      { text: "broken ref", tone: "bad" },
      { text: "incomplete", tone: "warn" },
      { text: "waiting", tone: null },
    ]);
  });

  it("badges an item with the most urgent kind among its waiting stories' blocks, the others counted after it", () => {
    const todo = (...blocks: Block[]) => ({ status: "todo", ready: blocks.length === 0, blocks });
    const shown = (item: Parameters<typeof itemReadiness>[0]) => {
      const badge = itemReadiness(item);
      return badge === null ? null : [badge.text, badge.tone];
    };
    // One item of each badge kind.
    assert.deepEqual(shown({ priority: 1, stories: [todo(block("decision", "user decision open"))] }), ["needs decision", "parked"]);
    assert.deepEqual(shown({ priority: 1, stories: [todo(block("broken", "after gone (no such story)", "gone"))] }), ["broken ref", "bad"]);
    assert.deepEqual(shown({ priority: 1, stories: [todo(block("incomplete", "epic refining"))] }), ["incomplete", "warn"]);
    assert.deepEqual(shown({ priority: 1, stories: [todo(block("waiting", "after a (todo)", "a"))] }), ["waiting", null]);
    assert.deepEqual(shown({ priority: 1, stories: [todo(block("deferred", "deferred until 2027-01-01"))] }), ["deferred", null]);
    assert.deepEqual(shown({ priority: null, stories: [todo(block("priority", "epic has no priority"))] }), ["no priority", null]);
    assert.deepEqual(shown({ priority: null, stories: [] }), ["no priority", null]);
    // The others counted, by how many stories each holds back; the title names the first block of each.
    const mixed = { priority: 1, stories: [todo(block("waiting", "after a (todo)", "a")), todo(block("decision", "parked: 1 open decisions")), todo(block("waiting", "after b (todo)", "b"))] };
    assert.equal(itemReadiness(mixed)?.text, "needs decision · 2 waiting");
    assert.equal(itemReadiness(mixed)?.title, "needs decision: parked: 1 open decisions\nwaiting: after a (todo)");
    // A decision beside a ready sibling still shows; a waiting story beside a ready or running sibling does not.
    assert.deepEqual(shown({ priority: 1, stories: [todo(block("decision", "user decision open")), todo()] }), ["needs decision", "parked"]);
    assert.equal(itemReadiness({ priority: 1, stories: [todo(block("waiting", "after a (todo)", "a")), todo()] }), null);
    assert.equal(itemReadiness({ priority: 1, stories: [todo(block("waiting", "after a (todo)", "a")), { status: "running", ready: false, blocks: [block("status", "status running")] }] }), null);
    // A story that lacks only its own priority shows through its `set` input, and an empty item shows nothing.
    assert.equal(itemReadiness({ priority: 1, stories: [todo(block("priority", "no priority"))] }), null);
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

  it("gives a story under way Pause, Pause now, Cut, Cut now and Abort, each confirming with its Landable cut: line, and Resume and a pressed Cut once paused or cut", () => {
    const slot = { id: "s", status: "running", step: null, paused: false, cut: null, landable: "C3: D1 and D2 hold through it" };
    const texts = (controls: { action: { text: string } }[]) => controls.map((c) => c.action.text);
    assert.deepEqual(texts(stopControls(slot, false)), ["Pause", "Pause now", "Cut", "Cut now", "Abort"]);
    assert.deepEqual(texts(stopControls(slot, true)), ["Pause", "Pause now", "Cut", "Abort"], "an idle story has no phase to end now");
    assert.deepEqual(texts(stopControls({ ...slot, landable: "none (C2's parser change is still without its page)" }, false)), ["Pause", "Pause now", "Cut", "Abort"]);
    assert.deepEqual(texts(stopControls({ ...slot, status: "finishing", step: "merge" }, false)), [], "a merge once begun runs on");
    const retro = stopControls({ ...slot, status: "finishing", step: "retro" }, false);
    assert.deepEqual(texts(retro), ["Pause now"], "a finishing story before its merge can be paused now, as `backlog pause --now` takes it");
    assert.deepEqual([retro[0]!.action.path, retro[0]!.action.body], ["pause", { id: "s", on: true, now: true }]);
    for (const c of stopControls(slot, false)) assert.match(c.action.confirm!, /Landable cut: C3: D1 and D2 hold through it|lands at C3/);
    assert.match(stopControls({ ...slot, landable: null }, false)[0]!.action.confirm!, /has no Landable cut: line yet/);
    const [pause, pauseNow, cut, now, abort] = stopControls(slot, false);
    assert.deepEqual([pause!.action.path, pause!.action.body, pause!.ask], ["pause", { id: "s", on: true }, null]);
    assert.deepEqual([pauseNow!.action.path, pauseNow!.action.body, pauseNow!.ask], ["pause", { id: "s", on: true, now: true }, null]);
    assert.deepEqual([cut!.action.path, cut!.action.body], ["cut", { id: "s" }]);
    assert.deepEqual(now!.action.body, { id: "s", now: true });
    assert.deepEqual([abort!.action.path, abort!.action.body], ["abort", { id: "s" }]);
    assert.ok([cut, now, abort].every((c) => c!.ask !== null), "a cut and an abort ask for their reason");
    assert.deepEqual(withReason(cut!.action.body, "  enough "), { id: "s", reason: "enough" });
    assert.deepEqual([withReason(cut!.action.body, null), withReason(cut!.action.body, " ")], [null, null], "a cancelled or blank reason posts nothing");
    const held = { ...slot, paused: true, cut: { reason: "enough", rest: "story" as const, by: "ui", at: "2026-12-19T10:00:00Z" } };
    const [resume, raise, uncut] = stopControls(held, false);
    assert.deepEqual([resume!.action.text, resume!.action.body], ["Resume", { id: "s", on: false }]);
    assert.deepEqual([raise!.action.text, raise!.action.body], ["Pause now", { id: "s", on: true, now: true }], "a plain pause can be raised to one with now");
    assert.deepEqual([uncut!.action.text, uncut!.action.body, uncut!.ask], ["Cut", { id: "s", clear: true }, null]);
    assert.deepEqual(texts(stopControls({ ...held, cut: { ...held.cut, now: true } }, false)), ["Resume", "Pause now", "Cut", "Abort"], "a cut now already has no second");
    assert.deepEqual(texts(stopControls({ ...held, pauseNow: true }, false)), ["Resume", "Cut", "Cut now", "Abort"], "a pause now already has no second");
    assert.deepEqual(texts(stopControls({ ...held, status: "todo", cut: null }, false)), ["Resume"], "a pause can always be taken off");
    assert.ok(namesCluster("C12: D1") && !namesCluster("none (x)") && !namesCluster(null));
  });

  it("shows a slot's cut and its Landable cut: line on its card, and a paused story as paused", () => {
    const slot: CardSlot = { epic: null, status: "running", step: null, phase: "P2", size: 3, cap: 6, rest: false, stop: null, held: null };
    const cut = { reason: "enough", rest: "idea" as const, by: "ui", at: "2026-12-19T10:00:00Z", now: true as const, phase: "P2" };
    assert.equal(cutText(cut), "enough; rest idea, now, at phase P2");
    const card = storyCardView({ ...slot, cut, landable: "C3: D1 holds through it" }, false, true);
    assert.deepEqual(card.rows, [["cut", { text: "enough; rest idea, now, at phase P2", tone: "warn", title: "cut by ui at 2026-12-19T10:00:00Z" }], ["landable cut", { text: "C3: D1 holds through it" }]]);
    assert.deepEqual(storyCardView(slot, false, true).rows, []);
    assert.match(storyCardView({ ...slot, paused: true }, true, true).stage.word, /^paused at /);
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
    assert.deepEqual([idle.word, idle.tone], ["awaiting launch at retro", "queued"]);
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
    assert.equal(epicSummary([backlog, todo, { ...todo, id: "u" }], [local]), "3 stories · 1 running, 2 todo · ~2 units (2 unsized) · spend 0.14 pts");
    // A story in progress counts as running whatever its stage, under way or not.
    assert.equal(epicSummary([{ ...backlog, status: "planned" }, { ...backlog, id: "f", status: "finishing" }, todo], []), "3 stories · 2 running, 1 todo · ~4 units (1 unsized) · spend 0.14 pts");
    // The epic's own spend, from the server, counts its done stories, which the list no longer shows.
    assert.equal(epicSummary([backlog], [], { usd: 10, unpriced: 2 }), "1 story · 1 running · ~2 units · spend 0.47 pts (+2 unpriced)");
    assert.doesNotMatch(epicSummary([backlog], [], { usd: 10, unpriced: 0 }), /\$/);
  });

  it("reads a cloud story's park as awaiting decisions, a `parked …` stop giving way to it, and a slot's park in its backlog cell", () => {
    const record: CloudView = { id: "c", session: "s", url: null, fired: "2026-12-10T09:00:00Z", watcher: null, watching: true, seen: { tip: "t", status: "running", phase: "P1", stop: null, at: "2026-12-10T09:05:00Z" } };
    const park = { at: "2026-12-10T09:01:00Z", by: "phase" as const, decisions: [{ n: 1, text: "which?", recommendation: null, confidence: null }] };
    assert.match(cloudStep({ ...record, park }).word, /^awaiting decisions/);
    assert.doesNotMatch(cloudStep({ ...record, park, stop: "parked on decision 1" }).word, /stopped/);
    assert.match(cloudStep({ ...record, stop: "parked on decision 1" }).word, /^stopped/, "with no park, a stop like any other");
    const [cloud] = liveStories({ running: false, stories: [], cloud: [{ ...record, park }] });
    assert.match(statusCell({ status: "running" }, cloud ?? null, "running").word, /^awaiting decisions/);
    const slot = { id: "s", epic: null, status: "running", step: null, phase: "P1", size: 2, cap: 6, rest: false, stop: null, held: null, park: { decisions: [{}] } };
    const [local] = liveStories({ running: true, stories: [slot], cloud: [] });
    assert.match(statusCell({ status: "running" }, local ?? null, null).word, /^awaiting decisions/);
  });

  it("tells a story awaiting decisions from one awaiting a slot, in the backlog cell and on the idle card", () => {
    const slot = { id: "s", status: "running", step: null, phase: "2", size: 3, cap: 6, rest: false, stop: null, held: null };
    const [idle] = liveStories({ running: true, stories: [], idle: [slot], cloud: [] });
    assert.deepEqual([idle?.where, idle?.stage.word, idle?.stage.tone], ["idle", "awaiting slot at P2", "queued"]);
    assert.equal(backlogWhere(idle ?? null, null), null, "an idle story carries no where badge");
    const [launch] = liveStories({ running: false, stories: [], idle: [slot], cloud: [] });
    assert.equal(launch?.stage.word, "awaiting launch at P2");
    const parked = statusCell({ status: "running" }, null, null, true);
    assert.deepEqual([parked.word, parked.tone, parked.title], ["awaiting decisions", "park", "status: running"]);
    assert.deepEqual(idleWhyRow(true, 2, 2)[1].text, "parallel is 2 and 2 stories hold its slots: it gave up its slot and goes on before any new story once one frees");
    assert.match(idleWhyRow(true, 2, 1)[1].text, /^a slot is free/);
    assert.match(idleWhyRow(false, 2, 0)[1].text, /next launch/);
    assert.deepEqual(idleWhyRow(true, 0, 0)[1].text, "parallel is 0: it gave up its slot and goes on before any new story once parallel is raised");
    assert.deepEqual(idleWhyRow(true, 2, 1, 1)[1].text, "parallel is 2, and 1 story in a slot and 1 session build fill it: it gave up its slot and goes on before any new story once there is room");
  });

  it("shows on a slot's card what it waits for, and on its next row the story it starts in yellow or why nothing starts for want of room", () => {
    const slot: CardSlot = { epic: null, status: "running", step: null, phase: "P2", size: 3, cap: 6, rest: false, stop: null, held: null, wait: "for the driver session" };
    assert.deepEqual(storyCardView(slot, false, true).rows, [["waiting", { text: "for the driver session", tone: "warn" }]]);
    const why = "parallel 0 starts no story";
    assert.deepEqual([nextEndsRow({ ends: "s", id: "t" }), nextEndsRow({ ends: "s", id: null, why }), nextEndsRow({ ends: "s", id: null })], [
      ["next when this ends", { text: "t", tone: "next-up" }],
      ["next when this ends", { text: "none: parallel 0 starts no story", tone: "muted" }],
      ["next when this ends", { text: "none", tone: "muted" }],
    ]);
  });

  it("lays the advice on parallel out as a line per number of stories, the heavy slots' busy share on each, the current one marked", () => {
    const row = { stories: 2, seconds: 9300, overShare: 0.02, memorySamples: 1, guardStops: 0, slotBusy: 0.41, waitP90Ms: 38_800, waitRuns: 69 };
    assert.deepEqual(adviceLines([{ ...row, stories: 3, memorySamples: 0, waitRuns: 0 }, row, { ...row, stories: 4, guardStops: 2 }], 2), [
      { cells: ["2", "2h35m", "2% · 1 memory", "41%", "39s (69 runs)"], current: true },
      { cells: ["3", "2h35m", "2%", "41%", "—"], current: false },
      { cells: ["4", "2h35m", "2% · 1 memory · 2 guard stops", "41%", "39s (69 runs)"], current: false },
    ]);
    assert.deepEqual(adviceLines([row], 4).at(-1), { cells: ["4", "—", "—", "—", "—"], current: true }, "the current parallel shows with no time measured");
    assert.deepEqual(adviceLines([row], 0), adviceLines([row], 9).filter((line) => !line.current), "parallel 0 marks no line and adds none");
  });

  it("shows a park in a row of its own with its decision count, apart from the stop", () => {
    const slot: CardSlot = { epic: "e", status: "running", step: null, phase: "P2", size: 2, cap: 6, rest: false, stop: null, held: null };
    const answer = { text: "yes", accepted: true, at: "2026-12-10T10:00:00Z" };
    const parked = storyCardView({ ...slot, park: { decisions: [{}, { answer }] } }, false, true);
    assert.equal(parked.stage.word, "awaiting decisions at P2");
    assert.deepEqual(parked.rows, [["park", { text: "2 decisions, 1 answered", tone: "parked" }]]);
    const stop = { reason: "verify failed" };
    const both = storyCardView({ ...slot, park: { decisions: [{}] }, stop }, false, true);
    assert.equal(both.stage.word, "stopped, awaiting decisions at P2");
    assert.deepEqual(both.rows, [
      ["park", { text: "1 decision", tone: "parked" }],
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
    assert.deepEqual([sessionBuildStage(claim, { ...story, park: {} }).word, sessionBuildStage(claim, { ...story, park: {} }).tone], ["awaiting decisions", "park"]);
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

  it("gives a story's flag buttons, each pressed while set and posting the other value, and the places it can move to", () => {
    const flags = flagActions({ id: "s", global: true, reload: false, cloudSafe: true });
    assert.deepEqual(flags.map((f) => [f.text, f.on, f.body]), [
      ["Global", true, { id: "s", flag: "global", on: false }],
      ["Reload after", false, { id: "s", flag: "reload", on: true }],
      ["Cloud-safe", true, { id: "s", flag: "cloud", on: false }],
    ]);
    const todo = { status: "todo", cloud: null };
    const free = { elsewhere: false, refill: false };
    assert.deepEqual(moveTargets(todo, "a.md", ["a.md", "b.md"], free), [{ epic: null, label: "lone story" }, { epic: "b.md", label: "b.md" }]);
    assert.deepEqual(moveTargets(todo, null, ["a.md"], free), [{ epic: "a.md", label: "a.md" }], "a lone story is offered no lone story");
    assert.deepEqual(
      [moveTargets({ status: "planned", cloud: null }, null, ["a.md"], free), moveTargets({ status: "todo", cloud: "held" }, null, ["a.md"], free), moveTargets(todo, null, ["a.md"], { ...free, elsewhere: true }), moveTargets(todo, null, ["a.md"], { ...free, refill: true })],
      [[], [], [], []],
      "a story taken up, in the cloud, in a slot or claimed, or a refill story does not move",
    );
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
    assert.deepEqual(settingsBody("transport", typed("session")), { transport: "session" });
    assert.deepEqual(settingsBody("modelOverrides", typed("opus=fable sonnet=haiku")), { modelOverrides: "opus=fable sonnet=haiku" }, "D5: the field's pairs go to the server's parser as typed");
    assert.deepEqual(settingsBody("modelOverrides", typed("  ")), { modelOverrides: null }, "D5: an emptied field clears the map");
    assert.deepEqual(settingsBody("haltOnPark", typed("", true)), { haltOnPark: true });
    assert.deepEqual([settingsBody("autoReload", typed("", true)), settingsBody("autoReload", typed(""))], [{ autoReload: true }, { autoReload: false }]);
    assert.deepEqual(settingsBody("phaseCap", typed("4")), { phaseCap: 4 });
    assert.deepEqual(settingsBody("cloudCap", typed("2")), { cloudCap: 2 });
    assert.deepEqual(settingsBody("cloudCap", typed("")), { cloudCap: null }, "an emptied cloudCap clears it, which reads as 0");
    const now = new Date(2026, 11, 8, 12, 0);
    assert.deepEqual(settingsBody("stopAt", typed("18:00"), now), { stopAt: new Date(2026, 11, 8, 18, 0).toISOString() }, "a time still ahead is today's");
    assert.deepEqual(settingsBody("stopAt", typed("07:30"), now), { stopAt: new Date(2026, 11, 9, 7, 30).toISOString() }, "a time already passed is tomorrow's");
    assert.deepEqual(settingsBody("stopAt", typed(""), now), { stopAt: null }, "a cleared picker clears stopAt");
  });

  it("bug K: a poll refreshes every settings input but the ones being edited, so a refused edit comes back to the server's value", () => {
    const settings = { ceiling: 80, stories: 1, parallel: 2, skipRetro: true, transport: "session", modelOverrides: { opus: "fable", sonnet: "haiku" } };
    const all = refreshedInputs(settings, new Set());
    assert.deepEqual([...all.keys()], [...SETTINGS_FIELDS]);
    assert.deepEqual(Object.fromEntries(all), {
      ceiling: typed("80"),
      stories: typed("1"),
      parallel: typed("2"),
      prioritize: typed(""),
      skipRetro: typed("", true),
      transport: typed("session"),
      modelOverrides: typed("opus=fable sonnet=haiku"),
      haltOnPark: typed(""),
      autoReload: typed(""),
      stopAt: typed(""),
      phaseCap: typed(""),
      contextThreshold: typed(""),
      cloudCap: typed("0"),
    });
    assert.deepEqual(refreshedInputs({ ...settings, cloudCap: 4 }, new Set()).get("cloudCap"), typed("4"), "D1: the control shows the stored cloudCap");
    assert.deepEqual(refreshedInputs({ ...settings, cloudCap: null }, new Set()).get("cloudCap"), typed("0"), "D1: a null cloudCap shows as 0");
    const editing = refreshedInputs(settings, new Set(["ceiling"] as const));
    assert.deepEqual([...editing.keys()], SETTINGS_FIELDS.filter((f) => f !== "ceiling"), "the input being edited is left alone, the others refresh");
    assert.deepEqual(refreshedInputs({ ...settings, haltOnPark: true }, new Set()).get("haltOnPark"), { value: "", checked: true }, "the checkbox shows the file's haltOnPark");
    assert.deepEqual(refreshedInputs({ ...settings, autoReload: true }, new Set()).get("autoReload"), typed("", true), "the checkbox shows the stored autoReload");
    assert.deepEqual(refreshedInputs({ ...settings, prioritize: "largest" }, new Set()).get("prioritize"), typed("largest"), "the select shows the file's prioritize");
    assert.deepEqual(refreshedInputs({ ...settings, modelOverrides: null }, new Set()).get("modelOverrides"), typed(""), "D5: no map shows an empty field");
    const none = refreshedInputs(null, new Set());
    assert.deepEqual([none.get("ceiling"), none.get("stories"), none.get("parallel"), none.get("skipRetro"), none.get("transport"), none.get("modelOverrides"), none.get("stopAt")], [typed(""), typed(""), typed("1"), typed(""), typed("session"), typed(""), typed("")]);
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

  it("shows Focus pressed on the focus epic's head only", () => {
    assert.equal(focusPressed("e.md", { focusEpic: "e.md" }), true);
    assert.equal(focusPressed("f.md", { focusEpic: "e.md" }), false);
    assert.equal(focusPressed("e.md", null), false);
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
    const plain = { readOnly: false, idleMs: 15 * 60_000, root: REPO_ROOT };
    assert.deepEqual(parseUiArgs([]), { port: 4780, verbose: false, ...plain });
    assert.deepEqual(parseUiArgs(["--port", "5000", "--verbose"]), { port: 5000, verbose: true, ...plain });
    for (const port of ["nope", "0", "65536", "1.5"]) {
      assert.throws(() => parseUiArgs(["--port", port]), (e) => e instanceof CliRefusal && /a port number/.test(e.message), port);
    }
  });
});
