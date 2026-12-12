import assert from "node:assert/strict";
import { existsSync, mkdirSync, readdirSync, readFileSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { afterEach, describe, it } from "node:test";

import {
  askRunner,
  clearedStops,
  countedMerge,
  formatSettings,
  isStopWhen,
  launchSettings,
  leftoverKeys,
  limitsLine,
  markStopAfter,
  NO_RUN_KEYS,
  NO_STANDING,
  parseAgentSetting,
  parseSettings,
  readSettings,
  resolveAgent,
  resolveModel,
  settingsFileSchema,
  settingsPath,
  setRunKeys,
  setStandingKeys,
  settingsStatusLines,
  standingLine,
  standingOf,
  STOP_WHENS,
  stopLimits,
  writeAtomic,
  writeSettings,
  type RunLimits,
  type RunnerSettings,
  type StoryStanding,
} from "./run-queue-settings.ts";
import { logStamp, parseArgs } from "./run-queue-args.ts";
import { CliRefusal } from "../../src/define-cli.mjs";

/** Settings with every standing key unset and the given run keys. */
function settingsOf(keys: Partial<RunnerSettings>): RunnerSettings {
  return { ...NO_STANDING, ...NO_RUN_KEYS, ...keys };
}

describe("run-queue settings file", () => {
  let root = "";
  afterEach(() => {
    if (root) rmSync(root, { recursive: true, force: true });
    root = "";
  });

  /** A temp checkout, with a settings file of `text` when given. */
  function checkout(text?: string): string {
    root = mkdtempSync(join(tmpdir(), "run-queue-settings-"));
    if (text !== undefined) {
      mkdirSync(dirname(settingsPath(root)), { recursive: true });
      writeFileSync(settingsPath(root), text);
    }
    return root;
  }

  it("reads every key, a missing key as null, and names what is wrong with a bad file", () => {
    const run = (keys: Partial<RunLimits>) => settingsOf(keys);
    assert.deepEqual(parseSettings('{"ceiling": 90, "stories": 3, "reload": true}'), run({ ceiling: 90, stories: 3, reload: true }));
    assert.deepEqual(parseSettings('{"stories": 1}'), run({ stories: 1 }));
    assert.match(parseSettings('{"stories": 1, "reload": "yes"}') as string, /reload must be true or false/);
    assert.match(parseSettings("{") as string, /^not JSON/);
    assert.deepEqual(parseSettings('{"stories": 1, "later": true}'), run({ stories: 1 }), "an unknown key is ignored");
    assert.match(parseSettings('{"ceiling": 0}') as string, /ceiling must be/);
    assert.match(parseSettings('{"stories": 1.5}') as string, /stories must be/);
    assert.deepEqual(parseSettings('{"stories": 0}'), run({ stories: 0 }), "0: the run stops");
    assert.match(parseSettings('{"stories": -1}') as string, /stories must be/);
    assert.deepEqual(parseSettings('{"stories": 1, "skipRetro": true}'), run({ stories: 1, skipRetro: true }));
    assert.match(parseSettings('{"stories": 1, "skipRetro": "yes"}') as string, /skipRetro must be true or false/);
    const all = settingsOf({ owner: { model: "opus", effort: "max" }, parallel: 2, ceiling: 90, reload: true });
    assert.deepEqual(parseSettings(formatSettings(all)), all);
    assert.deepEqual(Object.keys(JSON.parse(formatSettings(all))), ["owner", "checker", "parallel", "fableOverride", "haltOnPark", "phaseCap", "contextThreshold", "prioritize", "ceiling", "stories", "reload", "skipRetro", "stopAt", "stopAfter", "forceNext"]);
    // The schema parses every key the file holds, and only those.
    assert.deepEqual(Object.keys(settingsFileSchema.shape), Object.keys(JSON.parse(formatSettings(all))));
  });

  it("ignores a retroMinUsd a settings file still holds, and drops it on the next write", () => {
    checkout('{"stories": 2, "retroMinUsd": 5}');
    assert.deepEqual(readSettings(settingsPath(root)), settingsOf({ stories: 2 }));
    assert.deepEqual(setStandingKeys(root, { parallel: 2 }), settingsOf({ stories: 2, parallel: 2 }));
    assert.ok(!readFileSync(settingsPath(root), "utf8").includes("retroMinUsd"), "the write drops the key");
  });

  it("ignores a phasePrice a settings file still holds, whatever its value, and drops it on the next write", () => {
    checkout('{"stories": 2, "phasePrice": 2}');
    assert.deepEqual(readSettings(settingsPath(root)), settingsOf({ stories: 2 }));
    assert.deepEqual(parseSettings('{"stories": 1, "phasePrice": 0}'), settingsOf({ stories: 1 }), "a bad value is no refusal");
    assert.deepEqual(leftoverKeys('{"stories": 2, "phasePrice": 2}'), ["phasePrice"]);
    assert.deepEqual(setStandingKeys(root, { parallel: 2 }), settingsOf({ stories: 2, parallel: 2 }));
    assert.ok(!readFileSync(settingsPath(root), "utf8").includes("phasePrice"), "the write drops the key");
  });

  it("loads a file that still holds an older runner's planner, the key ignored, logged as a leftover and dropped on the next write", () => {
    checkout('{"stories": 2, "planner": {"model": "fable", "effort": "max"}}');
    assert.deepEqual(readSettings(settingsPath(root)), settingsOf({ stories: 2 }));
    assert.deepEqual(parseSettings('{"stories": 1, "planner": "nonsense"}'), settingsOf({ stories: 1 }), "a bad value is no refusal");
    assert.deepEqual(leftoverKeys('{"stories": 2, "planner": {"model": "opus", "effort": "high"}}'), ["planner"]);
    assert.deepEqual(setStandingKeys(root, { owner: { model: "opus", effort: "max" } }), settingsOf({ stories: 2, owner: { model: "opus", effort: "max" } }));
    assert.ok(!readFileSync(settingsPath(root), "utf8").includes("planner"), "the write drops the key");
  });

  it("reads phaseCap and contextThreshold, default 6 and 200000, and refuses a value that is not a whole number above 0", () => {
    const set = parseSettings('{"stories": 1, "phaseCap": 3, "contextThreshold": 200000}') as RunnerSettings;
    assert.deepEqual([standingOf(set).phaseCap, standingOf(set).contextThreshold], [3, 200000]);
    assert.deepEqual([standingOf(NO_STANDING).phaseCap, standingOf(NO_STANDING).contextThreshold], [6, 200000]);
    assert.equal(standingLine(set), "owner opus/high (default), checker opus/high (default), parallel 1 (default), phaseCap 3, contextThreshold 200000");
    assert.equal(parseSettings('{"stories": 1, "phaseCap": 0}'), "phaseCap must be null or a whole number, at least 1");
    assert.equal(parseSettings('{"stories": 1, "phaseCap": 2.5}'), "phaseCap must be null or a whole number, at least 1");
    assert.equal(parseSettings('{"stories": 1, "contextThreshold": "300k"}'), "contextThreshold must be null or a whole number of tokens above 0");
  });

  it("reads prioritize, null by default, shows it on the standing line, keeps it at a launch, and refuses a value that is not an order", () => {
    const set = parseSettings('{"stories": 1, "prioritize": "widest"}') as RunnerSettings;
    assert.equal(standingOf(set).prioritize, "widest");
    assert.equal(standingOf(NO_STANDING).prioritize, null);
    assert.equal(standingLine(set), "owner opus/high (default), checker opus/high (default), parallel 1 (default), phaseCap 6 (default), contextThreshold 200000 (default), prioritize widest");
    assert.equal(launchSettings(set, { stories: 2 })!.prioritize, "widest", "a limit flag keeps it");
    assert.equal(parseSettings('{"stories": 1, "prioritize": "smallest"}'), 'prioritize must be null, "largest" or "widest"');
    assert.equal(parseSettings('{"stories": 1, "prioritize": 3}'), 'prioritize must be null, "largest" or "widest"');
    assert.equal((parseSettings('{"stories": 1, "minSize": 3}') as RunnerSettings).prioritize, null, "a leftover minSize is ignored");
  });

  it("reads a file that sets no limit as the run's default ceiling and no stories cap", () => {
    assert.deepEqual(parseSettings('{"ceiling": null, "stories": null}'), settingsOf({}));
    assert.deepEqual(parseSettings('{"parallel": 2}'), settingsOf({ parallel: 2 }));
    assert.equal(limitsLine(parseSettings("{}") as RunnerSettings, 70), "ceiling 70% (default), stories no cap");
  });

  it("ignores an older runner's plans and stop, so a leftover plans is no stories cap", () => {
    const old = '{"ceiling": 90, "plans": 3, "stop": true}';
    assert.deepEqual(parseSettings(old), settingsOf({ ceiling: 90 }));
    assert.deepEqual(parseSettings('{"plans": 2}'), settingsOf({}), "a leftover plans alone: no cap and the run's default ceiling");
    assert.deepEqual(parseSettings('{"stories": 1, "stop": "after-phase"}'), settingsOf({ stories: 1 }), "a stop is not read, whatever it holds");
    assert.deepEqual(leftoverKeys(old), ["plans", "stop"]);
    assert.deepEqual(leftoverKeys('{"stories": 1, "later": true}'), []);
    assert.deepEqual(leftoverKeys("{"), []);
  });

  it("drops a leftover plans or stop at the next write, whichever writes it", () => {
    const old = '{"ceiling": 90, "plans": 3, "stop": true}';
    const writers: [string, () => unknown][] = [
      ["setRunKeys", () => setRunKeys(root, { skipRetro: true })],
      ["setStandingKeys", () => setStandingKeys(root, { parallel: 2 })],
      ["--stop", () => askRunner(root, (s) => stopLimits(s, "after-story", 1))],
      ["a launch", () => writeSettings(root, launchSettings(readSettings(settingsPath(root)) as RunnerSettings, {})!)],
    ];
    for (const [name, write] of writers) {
      if (root) rmSync(root, { recursive: true, force: true });
      checkout(old);
      write();
      const text = readFileSync(settingsPath(root), "utf8");
      assert.deepEqual(leftoverKeys(text), [], name);
      assert.equal((parseSettings(text) as RunnerSettings).ceiling, 90, name);
    }
  });

  it("reads the standing keys, each null or missing one its default", () => {
    const s = parseSettings('{"stories": 1, "checker": {"model": "opus", "effort": "medium"}, "parallel": 2}') as RunnerSettings;
    assert.deepEqual([s.owner, s.checker, s.parallel], [null, { model: "opus", effort: "medium" }, 2]);
    assert.deepEqual(standingOf(s), { owner: { model: "opus", effort: "high" }, checker: { model: "opus", effort: "medium" }, parallel: 2, fableOverride: false, haltOnPark: false, phaseCap: 6, contextThreshold: 200000, prioritize: null });
    assert.deepEqual(standingOf(NO_STANDING), { owner: { model: "opus", effort: "high" }, checker: { model: "opus", effort: "high" }, parallel: 1, fableOverride: false, haltOnPark: false, phaseCap: 6, contextThreshold: 200000, prioritize: null });
    assert.match(parseSettings('{"stories": 1, "checker": {"model": "fable"}}') as string, /checker must be null or/);
    assert.equal(standingLine(s), "owner opus/high (default), checker opus/medium, parallel 2, phaseCap 6 (default), contextThreshold 200000 (default)");
    assert.deepEqual(parseAgentSetting("fable/high"), { model: "fable", effort: "high" });
    assert.equal(parseAgentSetting("fable"), null);
  });

  it("a launch's --ceiling or --stories replaces the run keys only, no flags keep them, and every launch clears the reload", () => {
    const file = settingsOf({ parallel: 3, ceiling: 90, stories: 3, reload: true });
    assert.deepEqual(launchSettings(file, { stories: 1 }), settingsOf({ parallel: 3, stories: 1 }), "--stories keeps parallel");
    assert.deepEqual(launchSettings(file, {}), settingsOf({ parallel: 3, ceiling: 90, stories: 3 }));
    assert.deepEqual(launchSettings(file, {}, true), settingsOf({ parallel: 3, ceiling: 90, stories: 3 }), "a reload's launch clears it too");
    assert.equal(launchSettings(null, {}), null);
    assert.equal(launchSettings(null, { parallel: 2 }), null, "a standing flag is no limit");
    const skipping = settingsOf({ ceiling: 90, stories: 3, skipRetro: true });
    assert.equal(launchSettings(skipping, {})!.skipRetro, false, "a fresh start clears skipRetro");
    assert.equal(launchSettings(skipping, { stories: 1 }, false, true)!.skipRetro, true, "--resume keeps it, flags or not");
    assert.equal(launchSettings(skipping, {}, true)!.skipRetro, true, "a reload keeps it");
    assert.equal(launchSettings({ ...skipping, skipRetro: false }, { skipRetro: true })!.skipRetro, true, "--skip-retro sets it");
    assert.equal(launchSettings(null, { stories: 1, skipRetro: true })!.skipRetro, true);
  });

  it("a plain or --resume launch that finds stories 0 sets it to null, --stories 2 sets 2, and a reload's launch keeps 0", () => {
    const stopped = settingsOf({ ceiling: 90, stories: 0, reload: true });
    assert.deepEqual(launchSettings(stopped, {}), settingsOf({ ceiling: 90 }), "a plain launch");
    assert.deepEqual(launchSettings(stopped, {}, false, true), settingsOf({ ceiling: 90 }), "a --resume launch");
    assert.deepEqual(launchSettings(stopped, { stories: 2 }), settingsOf({ stories: 2 }));
    assert.deepEqual(launchSettings(stopped, { stories: 2 }, false, true), settingsOf({ stories: 2 }));
    assert.deepEqual(launchSettings(stopped, {}, true), settingsOf({ ceiling: 90, stories: 0 }), "a stop asked before the reload stands");
    assert.deepEqual(launchSettings(settingsOf({ stories: 0 }), {}), settingsOf({}), "no limit left: the run's default ceiling");
  });

  it("each standing flag changes only its own key", () => {
    const file = settingsOf({ owner: { model: "opus", effort: "max" }, parallel: 1, ceiling: 90 });
    assert.deepEqual(launchSettings(file, { parallel: 2 }), { ...file, parallel: 2 });
    assert.deepEqual(launchSettings(file, { checker: { model: "opus", effort: "high" } }), { ...file, checker: { model: "opus", effort: "high" } });
    assert.deepEqual(launchSettings(file, { owner: { model: "fable", effort: "high" }, stories: 2 }), settingsOf({ owner: { model: "fable", effort: "high" }, parallel: 1, stories: 2 }));
  });

  it("prints the limits", () => {
    const skipping = settingsOf({ ceiling: 90, skipRetro: true });
    assert.equal(limitsLine(skipping), "ceiling 90%, stories no cap, retro skipped");
    assert.equal(limitsLine(settingsOf({ stories: 0 }), 70), "ceiling 70% (default), stories 0 left");
    assert.equal(limitsLine(settingsOf({ stories: 2 })), "ceiling default (use at launch + 20, at most 98%), stories 2 left");
    assert.equal(limitsLine(settingsOf({ ceiling: 90, reload: true })), "ceiling 90%, stories no cap, reload asked");
  });

  it("--stop now sets stories to 0, after-story lowers it to the stories under way and never raises it, clear sets null", () => {
    const file = settingsOf({ ceiling: 90, parallel: 2 });
    assert.deepEqual(stopLimits(file, "now"), { ...file, stories: 0 });
    assert.deepEqual(stopLimits({ ...file, stories: 3 }, "now"), { ...file, stories: 0 });
    assert.deepEqual(stopLimits(file, "after-story"), { ...file, stories: 0 }, "none under way: 0");
    assert.deepEqual(stopLimits(file, "after-story", 2), { ...file, stories: 2 });
    assert.deepEqual(stopLimits({ ...file, stories: 5 }, "after-story", 2), { ...file, stories: 2 });
    assert.deepEqual(stopLimits({ ...file, stories: 1 }, "after-story", 2), { ...file, stories: 1 }, "never raises it");
    assert.deepEqual(stopLimits({ ...file, stories: 0 }, "after-story", 2), { ...file, stories: 0 });
    assert.deepEqual(stopLimits({ ...file, stories: 0 }, "clear"), file);
    assert.deepEqual(stopLimits(stopLimits({ ...file, stories: 4 }, "now"), "clear"), file, "nothing remembers the earlier value");
    assert.deepEqual(STOP_WHENS, ["now", "after-story", "clear"]);
    assert.equal(isStopWhen("clear"), true);
    assert.equal(isStopWhen("after-phase"), false);
    assert.equal(isStopWhen("after-plan"), false);
  });

  it("a merge counts stories down, not below 0, and leaves no cap alone", () => {
    assert.deepEqual(countedMerge(settingsOf({ ceiling: 90, stories: 2 })), settingsOf({ ceiling: 90, stories: 1 }));
    assert.deepEqual(countedMerge(settingsOf({ stories: 0 })), settingsOf({ stories: 0 }));
    assert.deepEqual(countedMerge(settingsOf({ ceiling: 90 })), settingsOf({ ceiling: 90 }));
  });

  it("--stories and --stop now, after-story or clear parse; --plans, --stop after-phase and --stop after-plan are refused", () => {
    assert.deepEqual(parseArgs(["--stories", "2"]), { mode: "run", resume: false, stories: 2 });
    assert.deepEqual(parseArgs(["--stop"]), { mode: "stop", resume: false });
    for (const when of STOP_WHENS) assert.deepEqual(parseArgs(["--stop", when]), { mode: "stop", resume: false, when });
    for (const argv of [["--plans", "2"], ["--stop", "after-phase"], ["--stop", "after-plan"], ["--stories", "0"]]) {
      assert.throws(() => parseArgs(argv), CliRefusal, argv.join(" "));
    }
  });

  it("bug K: setRunKeys keeps an absent key, so a merge's count survives a ceiling change; null clears", () => {
    checkout();
    writeSettings(root, countedMerge(settingsOf({ ceiling: 90, stories: 4 })));
    const kept = settingsOf({ ceiling: 80, stories: 3 });
    assert.deepEqual(setRunKeys(root, { ceiling: 80 }), kept, "the counted stories stay");
    assert.deepEqual(readSettings(settingsPath(root)), kept);
    assert.deepEqual(setRunKeys(root, { skipRetro: true }), { ...kept, skipRetro: true }, "no run key given keeps both");
    assert.deepEqual(setRunKeys(root, { ceiling: null }), { ...kept, ceiling: null, skipRetro: true }, "null clears the ceiling");
    assert.deepEqual(setRunKeys(root, { stories: 5 }), settingsOf({ stories: 5, skipRetro: true }));
  });

  it("a launch writes its settings, and --status and --stop read and write them in place, never a stop", () => {
    checkout();
    writeSettings(root, settingsOf({ parallel: 2, ceiling: 75 }));
    assert.deepEqual(settingsStatusLines(root), ["settings: owner opus/high (default), checker opus/high (default), parallel 2, phaseCap 6 (default), contextThreshold 200000 (default)", "limits: ceiling 75%, stories no cap"]);
    const asked = askRunner(root, (s) => stopLimits(s, "after-story", 1));
    assert.equal(asked.file, settingsPath(root));
    assert.deepEqual(readSettings(settingsPath(root)), settingsOf({ parallel: 2, ceiling: 75, stories: 1 }), "the stop keeps the standing keys");
    for (const when of STOP_WHENS) {
      askRunner(root, (s) => stopLimits(s, when, 1));
      const keys = Object.keys(JSON.parse(readFileSync(settingsPath(root), "utf8")));
      assert.ok(!keys.includes("stop"), when);
    }
  });

  it("reads stopAt as an ISO timestamp with its zone and stopAfter as a story id, and refuses anything else", () => {
    const at = "2026-12-08T18:00:00.000Z";
    const good = settingsOf({ ceiling: 90, stopAt: at, stopAfter: "alpha-rest" });
    assert.deepEqual(parseSettings(formatSettings(good)), good, "round-trips");
    assert.deepEqual(parseSettings('{"stopAt": "2026-12-08T13:00:00-05:00"}'), settingsOf({ stopAt: "2026-12-08T13:00:00-05:00" }), "an offset is a zone");
    for (const bad of ["18", '"2026-12-08T18:00:00"', '"2026-12-08"', '"tomorrow"', '"2026-13-45T99:00:00Z"', "true"]) {
      assert.equal(parseSettings(`{"stopAt": ${bad}}`), "stopAt must be null or an ISO timestamp, such as 2026-12-08T18:00:00.000Z", bad);
    }
    for (const bad of ["3", '"../alpha"', '"a/b"', '""', '{"when": "plan", "plans": 4}']) {
      assert.equal(parseSettings(`{"stopAfter": ${bad}}`), "stopAfter must be null or a story id", bad);
    }
    const stamp = logStamp(new Date(at));
    assert.equal(limitsLine(good), `ceiling 90%, stories no cap, stop at ${stamp}, stop after alpha-rest`);
  });

  it("clearedStops clears a passed stopAt and a done or missing stopAfter, as the launch is a reload's or not", () => {
    const now = new Date(2026, 11, 8, 17, 0);
    const past = new Date(2026, 11, 8, 16, 0).toISOString();
    const future = new Date(2026, 11, 8, 18, 0).toISOString();
    const status = (s: StoryStanding) => () => s;
    const clear = (k: Partial<RunLimits>, reloaded: boolean, s: StoryStanding = "open") => clearedStops(settingsOf(k), { now, reloaded, storyStatus: status(s) });
    const passed = clear({ stopAt: past }, false);
    assert.equal(passed.limits.stopAt, null);
    assert.equal(passed.notes.length, 1);
    assert.match(passed.notes[0]!, /^stop at .* had passed; this launch cleared it$/);
    assert.deepEqual(clear({ stopAt: past }, true), { limits: settingsOf({ stopAt: past }), notes: [] }, "a reload keeps it");
    assert.deepEqual(clear({ stopAt: future }, false), { limits: settingsOf({ stopAt: future }), notes: [] }, "a future one stays");
    assert.deepEqual(clear({ stopAfter: "alpha" }, false, "done"), { limits: settingsOf({}), notes: ["stop after alpha: the story is done; this launch cleared it"] });
    assert.deepEqual(clear({ stopAfter: "alpha" }, true, "done"), { limits: settingsOf({ stopAfter: "alpha" }), notes: [] }, "a reload keeps a done one");
    assert.deepEqual(clear({ stopAfter: "alpha" }, false, "missing"), { limits: settingsOf({}), notes: ["stop after alpha names no story; this launch cleared it"] });
    assert.deepEqual(clear({ stopAfter: "alpha" }, true, "missing"), { limits: settingsOf({}), notes: ["stop after alpha names no story; this launch cleared it"] }, "a reload clears a missing one too");
    assert.deepEqual(clear({ stopAfter: "alpha" }, false, "open"), { limits: settingsOf({ stopAfter: "alpha" }), notes: [] });
    assert.deepEqual(clear({ forceNext: "alpha" }, true, "done"), { limits: settingsOf({}), notes: ["force next alpha: the story is done; this launch cleared it"] }, "any launch clears a done forceNext");
    assert.deepEqual(clear({ forceNext: "alpha" }, false, "missing"), { limits: settingsOf({}), notes: ["force next alpha names no story; this launch cleared it"] });
    assert.deepEqual(clear({ forceNext: "alpha" }, false, "open"), { limits: settingsOf({ forceNext: "alpha" }), notes: [] });
  });

  it("--stories keeps both stops, and --stop clear takes off stopAfter and leaves stopAt", () => {
    const at = "2026-12-08T18:00:00.000Z";
    const file = settingsOf({ ceiling: 90, stories: 3, stopAt: at, stopAfter: "alpha" });
    assert.deepEqual(launchSettings(file, { stories: 2 }), settingsOf({ stories: 2, stopAt: at, stopAfter: "alpha" }));
    assert.deepEqual(launchSettings(file, { ceiling: 80 }), settingsOf({ ceiling: 80, stopAt: at, stopAfter: "alpha" }));
    assert.deepEqual(launchSettings({ ...file, stories: 0 }, {}), settingsOf({ ceiling: 90, stopAt: at, stopAfter: "alpha" }), "a stories 0 taken back keeps them");
    assert.deepEqual(stopLimits(file, "clear"), settingsOf({ ceiling: 90, stopAt: at }));
  });

  it("markStopAfter writes stopAfter, leaving stories, and refuses a story that is not open", () => {
    checkout();
    writeSettings(root, settingsOf({ ceiling: 90, stories: 2 }));
    assert.deepEqual(markStopAfter(root, "alpha", true), settingsOf({ ceiling: 90, stories: 2, stopAfter: "alpha" }));
    assert.deepEqual(readSettings(settingsPath(root)), settingsOf({ ceiling: 90, stories: 2, stopAfter: "alpha" }));
    assert.equal(markStopAfter(root, "beta", false), "run-queue: no open story beta");
    assert.equal((readSettings(settingsPath(root)) as RunnerSettings).stopAfter, "alpha", "nothing written");
    assert.deepEqual(setRunKeys(root, { stopAt: "2026-12-08T18:00:00.000Z" }), settingsOf({ ceiling: 90, stories: 2, stopAt: "2026-12-08T18:00:00.000Z", stopAfter: "alpha" }));
    assert.match(setRunKeys(root, { stopAt: "soon" }) as string, /^stopAt must be/);
  });

  it("with no file, --status shows the defaults and --stop finds nothing to write", () => {
    checkout();
    assert.deepEqual(settingsStatusLines(root), ["settings: owner opus/high (default), checker opus/high (default), parallel 1 (default), phaseCap 6 (default), contextThreshold 200000 (default)", "limits: no tmp/state/queues/runner.settings.json"]);
    assert.deepEqual(askRunner(root, (s) => stopLimits(s, "now")), { file: settingsPath(root), settings: null });
    assert.equal(existsSync(settingsPath(root)), false);
  });

  it("writeAtomic makes the folder and leaves no temp file", () => {
    checkout();
    const file = join(root, "a", "b", "x.json");
    writeAtomic(file, "one");
    writeAtomic(file, "two");
    assert.equal(readFileSync(file, "utf8"), "two");
    assert.deepEqual(readdirSync(dirname(file)), ["x.json"]);
  });

  it("writeAtomic removes its temp file when the rename fails, and throws", () => {
    checkout();
    // A rename of a file onto a folder that holds a file fails.
    const file = join(root, "a", "dir");
    mkdirSync(join(file, "inner"), { recursive: true });
    assert.throws(() => writeAtomic(file, "one"));
    assert.deepEqual(readdirSync(dirname(file)), ["dir"], "no <file>.<pid>.tmp is left");
  });

  it("setRunKeys creates the file, changes only ceiling and stories, and refuses a bad set", () => {
    checkout();
    const made = setRunKeys(root, { ceiling: 85, stories: 2 });
    assert.deepEqual(made, settingsOf({ ceiling: 85, stories: 2 }));
    assert.deepEqual(readSettings(settingsPath(root)), made);
    writeSettings(root, settingsOf({ ceiling: 85, stories: 2, parallel: 3, reload: true, skipRetro: true }));
    assert.deepEqual(setRunKeys(root, { ceiling: null, stories: 4 }), settingsOf({ stories: 4, parallel: 3, reload: true, skipRetro: true }));
    const before = readFileSync(settingsPath(root), "utf8");
    assert.match(setRunKeys(root, { ceiling: 0, stories: 1 }) as string, /ceiling must be/);
    assert.equal(readFileSync(settingsPath(root), "utf8"), before, "a refusal writes nothing");
    assert.deepEqual(setRunKeys(root, { ceiling: null, stories: null }), settingsOf({ parallel: 3, reload: true, skipRetro: true }), "no limit: the run's default ceiling");
  });

  it("parallel reads 1 to 5 or null, defaults to 1, and refuses anything else", () => {
    for (const v of [1, 2, 3, 4, 5] as const) assert.equal((parseSettings(`{"stories": 1, "parallel": ${v}}`) as RunnerSettings).parallel, v);
    const unset = parseSettings('{"stories": 1, "parallel": null}') as RunnerSettings;
    assert.equal(unset.parallel, null);
    assert.equal(standingOf(unset).parallel, 1);
    assert.match(standingLine({ ...NO_STANDING, parallel: 2 }), /, parallel 2, phaseCap/);
    assert.match(standingLine({ ...NO_STANDING, parallel: 4 }), /, parallel 4, phaseCap/);
    assert.equal(parseSettings('{"stories": 1, "parallel": 0}'), "parallel must be 1, 2, 3, 4 or 5, not 0");
    assert.equal(parseSettings('{"stories": 1, "parallel": 6}'), "parallel must be 1, 2, 3, 4 or 5, not 6");
    assert.equal(parseSettings('{"stories": 1, "parallel": "2"}'), 'parallel must be 1, 2, 3, 4 or 5, not "2"');
    const file = settingsOf({ checker: { model: "opus", effort: "max" }, ceiling: 90, stories: 2 });
    assert.deepEqual(launchSettings(file, { parallel: 3 }), { ...file, parallel: 3 });
  });

  it("resolveModel swaps only opus, and only with fableOverride on", () => {
    assert.equal(resolveModel("opus", { fableOverride: true }), "fable");
    assert.equal(resolveModel("opus", { fableOverride: false }), "opus");
    for (const model of ["sonnet", "haiku", "fable"]) {
      assert.equal(resolveModel(model, { fableOverride: true }), model);
      assert.equal(resolveModel(model, { fableOverride: false }), model);
    }
    assert.deepEqual(resolveAgent({ model: "opus", effort: "max" }, { fableOverride: true }), { model: "fable", effort: "max" }, "the effort is kept");
  });

  it("fableOverride resolves a left-out owner and checker, never an explicit one", () => {
    assert.deepEqual(standingOf({ ...NO_STANDING, fableOverride: true }), { owner: { model: "fable", effort: "high" }, checker: { model: "fable", effort: "high" }, parallel: 1, fableOverride: true, haltOnPark: false, phaseCap: 6, contextThreshold: 200000, prioritize: null });
    assert.deepEqual(standingOf({ ...NO_STANDING, fableOverride: false }), { owner: { model: "opus", effort: "high" }, checker: { model: "opus", effort: "high" }, parallel: 1, fableOverride: false, haltOnPark: false, phaseCap: 6, contextThreshold: 200000, prioritize: null });
    assert.equal(standingOf(NO_STANDING).fableOverride, false, "null reads as false");
    assert.deepEqual(standingOf(NO_STANDING).owner, { model: "opus", effort: "high" });
    const explicit = standingOf({ ...NO_STANDING, owner: { model: "opus", effort: "high" }, fableOverride: true });
    assert.deepEqual(explicit.owner, { model: "opus", effort: "high" }, "an explicit opus owner stays opus");
    assert.deepEqual(explicit.checker, { model: "fable", effort: "high" });
  });

  it("fableOverride round-trips through the file, reads false when missing, and refuses a string", () => {
    for (const v of [true, false]) {
      const s = settingsOf({ stories: 1, fableOverride: v });
      assert.deepEqual(parseSettings(formatSettings(s)), s);
    }
    const missing = parseSettings('{"stories": 1}') as RunnerSettings;
    assert.equal(missing.fableOverride, null);
    assert.equal(standingOf(missing).fableOverride, false);
    assert.equal(parseSettings('{"stories": 1, "fableOverride": "true"}'), "fableOverride must be null, true or false");
    const file = settingsOf({ ceiling: 90, fableOverride: true });
    assert.equal(launchSettings(file, {})!.fableOverride, true, "no flag keeps the file's value");
    assert.equal(launchSettings(file, { stories: 1 })!.fableOverride, true, "a limit flag keeps it too");
    assert.equal(launchSettings(file, { fableOverride: false })!.fableOverride, false, "a flag replaces it");
    assert.equal(launchSettings(settingsOf({ ceiling: 90 }), { fableOverride: true })!.fableOverride, true);
  });

  it("haltOnPark round-trips through the file, reads false when missing, refuses a string, and survives a launch", () => {
    for (const v of [true, false]) {
      const s = settingsOf({ stories: 1, haltOnPark: v });
      assert.deepEqual(parseSettings(formatSettings(s)), s);
    }
    assert.equal(standingOf(parseSettings('{"stories": 1}') as RunnerSettings).haltOnPark, false);
    assert.equal(parseSettings('{"stories": 1, "haltOnPark": "true"}'), "haltOnPark must be null, true or false");
    const file = settingsOf({ ceiling: 90, haltOnPark: true });
    assert.equal(launchSettings(file, {})!.haltOnPark, true);
    assert.equal(launchSettings(file, { stories: 1 })!.haltOnPark, true, "a limit flag keeps it");
    assert.equal(standingLine({ ...NO_STANDING, haltOnPark: true }), "owner opus/high (default), checker opus/high (default), parallel 1 (default), phaseCap 6 (default), contextThreshold 200000 (default), haltOnPark on");
  });

  it("standingLine shows the resolved owner and checker, marked when the override changed one", () => {
    assert.equal(standingLine({ ...NO_STANDING, fableOverride: true }), "owner fable/high (fableOverride) (default), checker fable/high (fableOverride) (default), parallel 1 (default), phaseCap 6 (default), contextThreshold 200000 (default), fableOverride on");
    assert.equal(
      standingLine({ ...NO_STANDING, owner: { model: "opus", effort: "high" }, checker: { model: "opus", effort: "max" }, fableOverride: true }),
      "owner opus/high, checker opus/max, parallel 1 (default), phaseCap 6 (default), contextThreshold 200000 (default), fableOverride on",
      "no mark for an explicit setting",
    );
    assert.equal(standingLine({ ...NO_STANDING, fableOverride: false }), "owner opus/high (default), checker opus/high (default), parallel 1 (default), phaseCap 6 (default), contextThreshold 200000 (default)");
    assert.equal(standingLine(NO_STANDING), "owner opus/high (default), checker opus/high (default), parallel 1 (default), phaseCap 6 (default), contextThreshold 200000 (default)");
  });

  it("setStandingKeys writes only the keys given, and refuses a bad value without writing", () => {
    checkout();
    writeSettings(root, settingsOf({ stories: 2, checker: { model: "opus", effort: "max" } }));
    assert.deepEqual(setStandingKeys(root, { parallel: 2 }), settingsOf({ stories: 2, checker: { model: "opus", effort: "max" }, parallel: 2 }));
    assert.equal(readSettings(settingsPath(root)) && (readSettings(settingsPath(root)) as RunnerSettings).parallel, 2);
    const before = readFileSync(settingsPath(root), "utf8");
    assert.equal(setStandingKeys(root, { parallel: 6 as 5 }), "parallel must be 1, 2, 3, 4 or 5, not 6");
    assert.equal(readFileSync(settingsPath(root), "utf8"), before, "a refusal writes nothing");
  });

  it("names a file that does not parse", () => {
    checkout('{"stories": "two"}');
    assert.deepEqual(settingsStatusLines(root), ["settings: tmp/state/queues/runner.settings.json is not usable: stories must be null or a whole number, at least 0"]);
  });
});
