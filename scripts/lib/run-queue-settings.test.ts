import assert from "node:assert/strict";
import { describe, it } from "node:test";

import {
  clearedStops,
  countedMerge,
  isStopWhen,
  launchSettings,
  limitsLine,
  NO_RUN_KEYS,
  NO_STANDING,
  parseAgentSetting,
  parseOwnerSetting,
  parseSettings,
  parseSettingsValue,
  resolveAgent,
  resolveModel,
  settingsSchema,
  standingLine,
  standingOf,
  STOP_WHENS,
  stopLimits,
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

describe("run-queue settings", () => {
  it("reads every key, a missing, null or unknown key as unset, and names what is wrong with bad settings", () => {
    const run = (keys: Partial<RunLimits>) => settingsOf(keys);
    assert.deepEqual(parseSettings('{"ceiling": 90, "stories": 3, "reload": true}'), run({ ceiling: 90, stories: 3, reload: true }));
    assert.deepEqual(parseSettings('{"ceiling": null, "stories": null}'), settingsOf({}));
    assert.match(parseSettings('{"stories": 1, "reload": "yes"}') as string, /reload must be true or false/);
    assert.match(parseSettings("{") as string, /^not JSON/);
    assert.deepEqual(parseSettings('{"stories": 1, "later": true, "plans": 3, "stop": "after-phase"}'), run({ stories: 1 }), "an unknown or older runner's key is ignored");
    assert.match(parseSettings('{"ceiling": 0}') as string, /ceiling must be/);
    assert.match(parseSettings('{"stories": 1.5}') as string, /stories must be/);
    assert.deepEqual(parseSettings('{"stories": 0}'), run({ stories: 0 }), "0: the run stops");
    assert.deepEqual(parseSettings('{"stories": 1, "skipRetro": true}'), run({ stories: 1, skipRetro: true }));
    assert.match(parseSettings('{"stories": 1, "skipRetro": "yes"}') as string, /skipRetro must be true or false/);
    const all = settingsOf({ owner: { model: "fable" }, parallel: 2, ceiling: 90, reload: true });
    assert.deepEqual(parseSettingsValue(all), all);
    // The schema parses every key the store holds, and only those.
    assert.deepEqual(Object.keys(settingsSchema.shape), Object.keys(all));
    assert.equal(parseSettingsValue([]), "not a JSON object");
  });

  it("reads phaseCap, contextThreshold and prioritize, shows them on the standing line, and refuses a bad value", () => {
    const set = parseSettings('{"stories": 1, "phaseCap": 3, "contextThreshold": 200000, "prioritize": "widest"}') as RunnerSettings;
    assert.deepEqual([standingOf(set).phaseCap, standingOf(set).contextThreshold, standingOf(set).prioritize], [3, 200000, "widest"]);
    assert.equal(standingLine(set), "owner opus (default), checker opus/high (default), parallel 1 (default), phaseCap 3, contextThreshold 200000, prioritize widest");
    assert.equal(launchSettings(set, { stories: 2 })!.prioritize, "widest", "a limit flag keeps it");
    assert.equal(parseSettings('{"stories": 1, "phaseCap": 2.5}'), "phaseCap must be null or a whole number, at least 1");
    assert.equal(parseSettings('{"stories": 1, "contextThreshold": "300k"}'), "contextThreshold must be null or a whole number of tokens above 0");
    assert.equal(parseSettings('{"stories": 1, "prioritize": "smallest"}'), 'prioritize must be null, "largest" or "widest"');
  });

  it("reads the standing keys, each null or missing one its default, and parallel 1 to 5", () => {
    const s = parseSettings('{"stories": 1, "checker": {"model": "opus", "effort": "medium"}, "parallel": 2}') as RunnerSettings;
    assert.deepEqual([s.owner, s.checker, s.parallel], [null, { model: "opus", effort: "medium" }, 2]);
    assert.deepEqual(standingOf(s), { owner: { model: "opus" }, checker: { model: "opus", effort: "medium" }, parallel: 2, fableOverride: false, haltOnPark: false, phaseCap: 6, contextThreshold: 200000, prioritize: null });
    assert.deepEqual(standingOf(NO_STANDING), { owner: { model: "opus" }, checker: { model: "opus", effort: "high" }, parallel: 1, fableOverride: false, haltOnPark: false, phaseCap: 6, contextThreshold: 200000, prioritize: null });
    assert.match(parseSettings('{"stories": 1, "checker": {"model": "fable"}}') as string, /checker must be null or/);
    assert.equal(standingLine(s), "owner opus (default), checker opus/medium, parallel 2, phaseCap 6 (default), contextThreshold 200000 (default)");
    assert.equal(standingLine(NO_STANDING), "owner opus (default), checker opus/high (default), parallel 1 (default), phaseCap 6 (default), contextThreshold 200000 (default)");
    assert.deepEqual(parseAgentSetting("fable/high"), { model: "fable", effort: "high" });
    assert.equal(parseAgentSetting("fable"), null);
    // The owner is a model: a story's own `effort` sets its phase owners'.
    assert.deepEqual(parseOwnerSetting("fable"), { model: "fable" });
    assert.equal(parseOwnerSetting("fable/high"), null);
    const old = parseSettings('{"stories": 1, "owner": {"model": "sonnet", "effort": "max"}}') as RunnerSettings;
    assert.deepEqual([old.owner, standingOf(old).owner], [{ model: "sonnet" }, { model: "sonnet" }], "an owner an older runner stored with an effort reads as its model");
    assert.match(parseSettings('{"stories": 1, "owner": {"effort": "max"}}') as string, /owner must be null or \{ "model": … \}$/);
    for (const v of [1, 2, 3, 4, 5] as const) assert.equal((parseSettings(`{"stories": 1, "parallel": ${v}}`) as RunnerSettings).parallel, v);
    const unset = parseSettings('{"stories": 1, "parallel": null}') as RunnerSettings;
    assert.equal(standingOf(unset).parallel, 1);
    assert.equal(parseSettings('{"stories": 1, "parallel": 6}'), "parallel must be 1, 2, 3, 4 or 5, not 6");
    assert.equal(parseSettings('{"stories": 1, "parallel": "2"}'), 'parallel must be 1, 2, 3, 4 or 5, not "2"');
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
    const session = settingsOf({ ceiling: 90, transport: "session" });
    assert.equal(launchSettings(session, {})!.transport, "process", "a fresh start clears transport to the default");
    assert.equal(launchSettings(session, { stories: 1 }, false, true)!.transport, "session", "--resume keeps it, flags or not");
    assert.equal(launchSettings(session, {}, true)!.transport, "session", "a reload keeps it");
    assert.equal(launchSettings(settingsOf({ ceiling: 90 }), { transport: "session" })!.transport, "session", "--transport sets it");
    assert.equal(launchSettings(null, { stories: 1, transport: "session" })!.transport, "session");
    assert.equal(parseSettingsValue({ transport: "pipe" }), 'transport must be null, "process" or "session"');
    assert.equal((parseSettingsValue({}) as { transport: string }).transport, "process", "unset reads as the default");
  });

  it("a plain or --resume launch that finds stories 0 sets it to null, --stories 2 sets 2, and a reload's launch keeps 0", () => {
    const stopped = settingsOf({ ceiling: 90, stories: 0, reload: true });
    assert.deepEqual(launchSettings(stopped, {}), settingsOf({ ceiling: 90 }), "a plain launch");
    assert.deepEqual(launchSettings(stopped, {}, false, true), settingsOf({ ceiling: 90 }), "a --resume launch");
    assert.deepEqual(launchSettings(stopped, { stories: 2 }), settingsOf({ stories: 2 }));
    assert.deepEqual(launchSettings(stopped, {}, true), settingsOf({ ceiling: 90, stories: 0 }), "a stop asked before the reload stands");
    assert.deepEqual(launchSettings(settingsOf({ stories: 0 }), {}), settingsOf({}), "no limit left: the run's default ceiling");
  });

  it("each standing flag changes only its own key", () => {
    const standing = settingsOf({ owner: { model: "sonnet" }, parallel: 1, ceiling: 90 });
    assert.deepEqual(launchSettings(standing, { parallel: 2 }), { ...standing, parallel: 2 });
    assert.deepEqual(launchSettings(standing, { checker: { model: "opus", effort: "high" } }), { ...standing, checker: { model: "opus", effort: "high" } });
    assert.deepEqual(launchSettings(standing, { owner: { model: "fable" }, stories: 2 }), settingsOf({ owner: { model: "fable" }, parallel: 1, stories: 2 }));
  });

  it("--stories keeps both stops, and --stop clear takes off stopAfter and leaves stopAt", () => {
    const at ="2026-12-08T18:00:00.000Z";
    const stops = settingsOf({ ceiling: 90, stories: 3, stopAt: at, stopAfter: "alpha" });
    assert.deepEqual(launchSettings(stops, { stories: 2 }), settingsOf({ stories: 2, stopAt: at, stopAfter: "alpha" }));
    assert.deepEqual(launchSettings(stops, { ceiling: 80 }), settingsOf({ ceiling: 80, stopAt: at, stopAfter: "alpha" }));
    assert.deepEqual(launchSettings({ ...stops, stories: 0 }, {}), settingsOf({ ceiling: 90, stopAt: at, stopAfter: "alpha" }), "a stories 0 taken back keeps them");
    assert.deepEqual(stopLimits(stops, "clear"), settingsOf({ ceiling: 90, stopAt: at }));
  });

  it("prints the limits", () => {
    const skipping = settingsOf({ ceiling: 90, skipRetro: true });
    assert.equal(limitsLine(skipping), "ceiling 90%, stories no cap, retro skipped");
    assert.equal(limitsLine(settingsOf({ ceiling: 90, transport: "session" })), "ceiling 90%, stories no cap, transport session");
    assert.equal(limitsLine(settingsOf({ stories: 0 }), 70), "ceiling 70% (default), stories 0 left");
    assert.equal(limitsLine(settingsOf({ stories: 2 })), "ceiling default (use at launch + 20, at most 98%), stories 2 left");
    assert.equal(limitsLine(settingsOf({ ceiling: 90, reload: true })), "ceiling 90%, stories no cap, reload asked");
  });

  it("--stop now sets stories to 0, after-story lowers it to the stories under way and never raises it, clear sets null", () => {
    const file = settingsOf({ ceiling: 90, parallel: 2 });
    assert.deepEqual(stopLimits({ ...file, stories: 3 }, "now"), { ...file, stories: 0 });
    assert.deepEqual(stopLimits(file, "after-story"), { ...file, stories: 0 }, "none under way: 0");
    assert.deepEqual(stopLimits(file, "after-story", 2), { ...file, stories: 2 });
    assert.deepEqual(stopLimits({ ...file, stories: 5 }, "after-story", 2), { ...file, stories: 2 });
    assert.deepEqual(stopLimits({ ...file, stories: 1 }, "after-story", 2), { ...file, stories: 1 }, "never raises it");
    assert.deepEqual(stopLimits({ ...file, stories: 0 }, "after-story", 2), { ...file, stories: 0 });
    assert.deepEqual(stopLimits(stopLimits({ ...file, stories: 4 }, "now"), "clear"), file, "nothing remembers the earlier value");
    assert.equal(isStopWhen("clear"), true);
    assert.equal(isStopWhen("after-phase"), false);
  });

  it("a merge counts stories down, not below 0, and leaves no cap alone", () => {
    assert.deepEqual(countedMerge(settingsOf({ ceiling: 90, stories: 2 })), settingsOf({ ceiling: 90, stories: 1 }));
    assert.deepEqual(countedMerge(settingsOf({ stories: 0 })), settingsOf({ stories: 0 }));
    assert.deepEqual(countedMerge(settingsOf({ ceiling: 90 })), settingsOf({ ceiling: 90 }));
  });

  it("--stories and --stop now, after-story or clear parse; --plans and --stop after-phase are refused", () => {
    assert.deepEqual(parseArgs(["--stories", "2"]), { mode: "run", resume: false, stories: 2 });
    assert.deepEqual(parseArgs(["--stop"]), { mode: "stop", resume: false });
    for (const when of STOP_WHENS) assert.deepEqual(parseArgs(["--stop", when]), { mode: "stop", resume: false, when });
    for (const argv of [["--plans", "2"], ["--stop", "after-phase"], ["--stories", "0"]]) {
      assert.throws(() => parseArgs(argv), CliRefusal, argv.join(" "));
    }
  });

  it("reads stopAt as an ISO timestamp with its zone and stopAfter as a story id, and refuses anything else", () => {
    const at = "2026-12-08T18:00:00.000Z";
    const good = settingsOf({ ceiling: 90, stopAt: at, stopAfter: "alpha-rest" });
    assert.deepEqual(parseSettingsValue(good), good, "round-trips");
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
    assert.deepEqual(clear({ stopAt: past }, false), { limits: settingsOf({}), notes: [`stop at ${logStamp(new Date(past))} had passed; this launch cleared it`] });
    assert.deepEqual(clear({ stopAt: past }, true), { limits: settingsOf({ stopAt: past }), notes: [] }, "a reload keeps it");
    assert.deepEqual(clear({ stopAt: future }, false), { limits: settingsOf({ stopAt: future }), notes: [] }, "a future one stays");
    assert.deepEqual(clear({ stopAfter: "alpha" }, false, "done"), { limits: settingsOf({}), notes: ["stop after alpha: the story is done; this launch cleared it"] });
    assert.deepEqual(clear({ stopAfter: "alpha" }, true, "done"), { limits: settingsOf({ stopAfter: "alpha" }), notes: [] }, "a reload keeps a done one");
    assert.deepEqual(clear({ stopAfter: "alpha" }, true, "missing"), { limits: settingsOf({}), notes: ["stop after alpha names no story; this launch cleared it"] }, "a reload clears a missing one too");
    assert.deepEqual(clear({ stopAfter: "alpha" }, false, "open"), { limits: settingsOf({ stopAfter: "alpha" }), notes: [] });
    assert.deepEqual(clear({ forceNext: "alpha" }, true, "done"), { limits: settingsOf({}), notes: ["force next alpha: the story is done; this launch cleared it"] }, "any launch clears a done forceNext");
    assert.deepEqual(clear({ forceNext: "alpha" }, false, "missing"), { limits: settingsOf({}), notes: ["force next alpha names no story; this launch cleared it"] });
    assert.deepEqual(clear({ forceNext: "alpha" }, false, "open"), { limits: settingsOf({ forceNext: "alpha" }), notes: [] });
  });

  it("fableOverride swaps a left-out owner's and checker's opus for fable, never an explicit one's, and marks the standing line", () => {
    assert.equal(resolveModel("opus", { fableOverride: true }), "fable");
    assert.equal(resolveModel("opus", { fableOverride: false }), "opus");
    assert.equal(resolveModel("sonnet", { fableOverride: true }), "sonnet");
    assert.deepEqual(resolveAgent({ model: "opus", effort: "max" }, { fableOverride: true }), { model: "fable", effort: "max" }, "the effort is kept");
    assert.deepEqual(standingOf({ ...NO_STANDING, fableOverride: true }), { owner: { model: "fable" }, checker: { model: "fable", effort: "high" }, parallel: 1, fableOverride: true, haltOnPark: false, phaseCap: 6, contextThreshold: 200000, prioritize: null });
    const explicit = standingOf({ ...NO_STANDING, owner: { model: "opus" }, fableOverride: true });
    assert.deepEqual([explicit.owner, explicit.checker], [{ model: "opus" }, { model: "fable", effort: "high" }], "an explicit opus owner stays opus");
    assert.equal(standingLine({ ...NO_STANDING, fableOverride: true }), "owner fable (fableOverride) (default), checker fable/high (fableOverride) (default), parallel 1 (default), phaseCap 6 (default), contextThreshold 200000 (default), fableOverride on");
    assert.equal(
      standingLine({ ...NO_STANDING, owner: { model: "opus" }, checker: { model: "opus", effort: "max" }, fableOverride: true }),
      "owner opus, checker opus/max, parallel 1 (default), phaseCap 6 (default), contextThreshold 200000 (default), fableOverride on",
      "no mark for an explicit setting",
    );
  });

  it("fableOverride and haltOnPark round-trip through the settings, refuse a string, and survive a launch unless a flag replaces them", () => {
    const s = settingsOf({ stories: 1, fableOverride: true, haltOnPark: false });
    assert.deepEqual(parseSettingsValue(s), s);
    assert.equal(parseSettings('{"stories": 1, "fableOverride": "true"}'), "fableOverride must be null, true or false");
    assert.equal(parseSettings('{"stories": 1, "haltOnPark": "true"}'), "haltOnPark must be null, true or false");
    const file = settingsOf({ ceiling: 90, fableOverride: true, haltOnPark: true });
    assert.deepEqual([launchSettings(file, { stories: 1 })!.fableOverride, launchSettings(file, { stories: 1 })!.haltOnPark], [true, true], "a limit flag keeps them");
    assert.equal(launchSettings(file, { fableOverride: false })!.fableOverride, false, "a flag replaces it");
    assert.equal(standingLine({ ...NO_STANDING, haltOnPark: true }), "owner opus (default), checker opus/high (default), parallel 1 (default), phaseCap 6 (default), contextThreshold 200000 (default), haltOnPark on");
  });
});
