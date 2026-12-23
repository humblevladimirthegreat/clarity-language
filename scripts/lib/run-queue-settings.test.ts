import assert from "node:assert/strict";
import { describe, it } from "node:test";

import {
  clearedStops,
  cloudCapRefusal,
  contextTokens,
  isCloudCap,
  MAX_CLOUD_CAP,
  countedMerge,
  isStopWhen,
  launchSettings,
  limitsLine,
  NO_RUN_KEYS,
  NO_STANDING,
  editedOverrides,
  isModelWord,
  modelOverridesEnv,
  parseModelOverride,
  parseSetting,
  parseSettings,
  parseSettingsValue,
  SETTING_KEYS,
  settingsSchema,
  standingLine,
  standingOf,
  STOP_WHENS,
  stopLimits,
  type RunLimits,
  type RunnerSettings,
  type StoryStanding,
} from "./run-queue-settings.ts";
import { checkerAgent, ownerModel, resolveModel, storyOwnerModel } from "./runner-models.ts";
import { logStamp, parseArgs } from "./run-queue-args.ts";
import { ALIASES, FABLE_OVERRIDE_MAP, TIERS } from "./models/names.ts";
import { resolveAlias } from "./models/registry.ts";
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
    const all = settingsOf({ parallel: 2, ceiling: 90, reload: true });
    assert.deepEqual(parseSettingsValue(all), all);
    // The schema parses every key the store holds, and only those.
    assert.deepEqual(Object.keys(settingsSchema.shape), Object.keys(all));
    assert.equal(parseSettingsValue([]), "not a JSON object");
  });

  it("reads phaseCap, contextThreshold and prioritize, shows them on the standing line, and refuses a bad value", () => {
    const set = parseSettings('{"stories": 1, "phaseCap": 3, "contextThreshold": 200, "prioritize": "widest"}') as RunnerSettings;
    assert.deepEqual([standingOf(set).phaseCap, standingOf(set).contextThreshold, standingOf(set).prioritize], [3, 200, "widest"]);
    assert.equal(standingLine(set), "parallel 1 (default), phaseCap 3, contextThreshold 200, prioritize widest");
    assert.equal(launchSettings(set, { stories: 2 })!.prioritize, "widest", "a limit flag keeps it");
    assert.equal(parseSettings('{"stories": 1, "phaseCap": 2.5}'), "phaseCap must be null or a whole number, at least 1");
    const refusal = "contextThreshold must be null or a whole number of thousands of tokens, from 50 to 1000";
    for (const bad of ['"300k"', "49", "1001", "200000", "120.5"]) assert.equal(parseSettings(`{"stories": 1, "contextThreshold": ${bad}}`), refusal, bad);
    for (const edge of [50, 1000]) assert.equal(standingOf(parseSettings(`{"stories": 1, "contextThreshold": ${edge}}`) as RunnerSettings).contextThreshold, edge);
    assert.equal(contextTokens(standingOf(NO_STANDING).contextThreshold), 300_000);
    assert.equal(parseSettings('{"stories": 1, "prioritize": "smallest"}'), 'prioritize must be null, "largest", "widest" or "blocking"');
  });

  it("reads focusEpic as an epic's file name, shows it on the standing line, keeps it across launches, and refuses anything else", () => {
    const set = parseSettings('{"stories": 1, "focusEpic": "my-epic.md"}') as RunnerSettings;
    assert.equal(standingOf(set).focusEpic, "my-epic.md");
    assert.equal(standingLine(set), "parallel 1 (default), phaseCap 6 (default), contextThreshold 300 (default), focus my-epic.md");
    assert.equal(launchSettings(set, { stories: 2 })!.focusEpic, "my-epic.md", "a limit flag keeps it");
    assert.equal(launchSettings(set, {})!.focusEpic, "my-epic.md", "a launch with no flags keeps it");
    assert.equal(launchSettings(set, {}, true)!.focusEpic, "my-epic.md", "a reload keeps it");
    const refusal = "focusEpic must be null or an epic's file name, such as my-epic.md";
    for (const bad of ['"my-epic"', '"../x.md"', "3", "true"]) assert.equal(parseSettings(`{"stories": 1, "focusEpic": ${bad}}`), refusal, bad);
  });

  it("reads cloudCap from 0 to MAX_CLOUD_CAP, null or missing as 0, shows it on the standing line above 0, keeps it across launches, and refuses anything else", () => {
    assert.equal(standingOf(parseSettings('{"stories": 1}') as RunnerSettings).cloudCap, 0, "missing: 0");
    assert.equal(standingOf(parseSettings('{"stories": 1, "cloudCap": null}') as RunnerSettings).cloudCap, 0, "null: 0");
    for (const edge of [0, 1, MAX_CLOUD_CAP]) assert.equal(standingOf(parseSettings(`{"stories": 1, "cloudCap": ${edge}}`) as RunnerSettings).cloudCap, edge);
    assert.ok(MAX_CLOUD_CAP < 30, "beneath the routine's 30 fires an hour");
    const set = parseSettings('{"stories": 1, "cloudCap": 3}') as RunnerSettings;
    assert.equal(standingLine(set), "parallel 1 (default), phaseCap 6 (default), contextThreshold 300 (default), cloudCap 3");
    assert.equal(standingLine(parseSettings('{"stories": 1, "cloudCap": 0}') as RunnerSettings), "parallel 1 (default), phaseCap 6 (default), contextThreshold 300 (default)", "0 launches none and shows nothing");
    assert.equal(launchSettings(set, { stories: 2 })!.cloudCap, 3, "a limit flag keeps it");
    assert.equal(launchSettings(set, {}, true)!.cloudCap, 3, "a reload keeps it");
    for (const bad of ["-1", String(MAX_CLOUD_CAP + 1), "1.5", '"2"', "true"]) assert.equal(parseSettings(`{"stories": 1, "cloudCap": ${bad}}`), cloudCapRefusal(JSON.parse(bad)), bad);
    assert.equal(cloudCapRefusal(11), `cloudCap must be null or a whole number from 0 to ${MAX_CLOUD_CAP}, not 11`);
    assert.deepEqual([isCloudCap(0), isCloudCap(MAX_CLOUD_CAP), isCloudCap(MAX_CLOUD_CAP + 1), isCloudCap(-1), isCloudCap(2.5), isCloudCap("2")], [true, true, false, false, false, false]);
  });

  it("reads the standing keys, each null or missing one its default, and parallel 0 to 5", () => {
    const s = parseSettings('{"stories": 1, "parallel": 2}') as RunnerSettings;
    assert.deepEqual(standingOf(s), { parallel: 2, modelOverrides: {}, haltOnPark: false, autoReload: false, phaseCap: 6, contextThreshold: 300, prioritize: null, focusEpic: null, cloudCap: 0 });
    assert.deepEqual(standingOf(NO_STANDING), { parallel: 1, modelOverrides: {}, haltOnPark: false, autoReload: false, phaseCap: 6, contextThreshold: 300, prioritize: null, focusEpic: null, cloudCap: 0 });
    assert.equal(standingLine(s), "parallel 2, phaseCap 6 (default), contextThreshold 300 (default)");
    assert.equal(standingLine(NO_STANDING), "parallel 1 (default), phaseCap 6 (default), contextThreshold 300 (default)");
    const old = parseSettings('{"stories": 1, "owner": {"model": "sonnet"}, "checker": {"model": "opus", "effort": "max"}}') as RunnerSettings;
    assert.deepEqual(old, parseSettings('{"stories": 1}'), "an owner or checker an older runner stored is dropped");
    assert.ok([...TIERS, ...ALIASES].every(isModelWord), "every tier and alias of the registry");
    assert.equal(isModelWord("fable/high"), false, "a story's own `effort` sets its phase owners'");
    assert.equal(isModelWord("claude-opus-5-5"), false, "a concrete id is no model word: the registry does not know it");
    for (const v of [0, 1, 2, 3, 4, 5] as const) assert.equal((parseSettings(`{"stories": 1, "parallel": ${v}}`) as RunnerSettings).parallel, v);
    const unset = parseSettings('{"stories": 1, "parallel": null}') as RunnerSettings;
    assert.equal(standingOf(unset).parallel, 1);
    assert.equal(parseSettings('{"stories": 1, "parallel": 6}'), "parallel must be 0, 1, 2, 3, 4 or 5, not 6");
    assert.equal(parseSettings('{"stories": 1, "parallel": -1}'), "parallel must be 0, 1, 2, 3, 4 or 5, not -1");
    assert.equal(parseSettings('{"stories": 1, "parallel": "2"}'), 'parallel must be 0, 1, 2, 3, 4 or 5, not "2"');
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
    const process = settingsOf({ ceiling: 90, transport: "process" });
    assert.equal(launchSettings(process, {})!.transport, "session", "a fresh start sets transport to the default");
    assert.equal(launchSettings(process, { stories: 1 }, false, true)!.transport, "process", "--resume keeps it, flags or not");
    assert.equal(launchSettings(process, {}, true)!.transport, "process", "a reload keeps it");
    assert.equal(launchSettings(settingsOf({ ceiling: 90 }), { transport: "process" })!.transport, "process", "--transport sets it");
    assert.equal(launchSettings(null, { stories: 1, transport: "process" })!.transport, "process");
    assert.equal(parseSettingsValue({ transport: "pipe" }), 'transport must be null, "process" or "session"');
    assert.equal((parseSettingsValue({}) as { transport: string }).transport, "session", "unset reads as the default");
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
    const standing = settingsOf({ modelOverrides: FABLE_OVERRIDE_MAP, parallel: 1, ceiling: 90 });
    assert.deepEqual(launchSettings(standing, { parallel: 2 }), { ...standing, parallel: 2 });
    const [from] = Object.keys(FABLE_OVERRIDE_MAP) as [string];
    assert.deepEqual(launchSettings(standing, { modelOverrides: [{ from, to: null }], stories: 2 }), settingsOf({ parallel: 1, stories: 2 }));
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
    assert.equal(limitsLine(settingsOf({ ceiling: 90, transport: "process" })), "ceiling 90%, stories no cap, transport process");
    assert.equal(limitsLine(settingsOf({ stories: 0 }), 70), "ceiling 70% (default), stories 0 left");
    assert.equal(limitsLine(settingsOf({ stories: 2 })), "ceiling default (use at launch + 20, at most 98%), stories 2 left");
    assert.equal(limitsLine(settingsOf({ ceiling: 90, reload: true })), "ceiling 90%, stories no cap, reload asked");
    assert.equal(limitsLine(settingsOf({ ceiling: 90, parallelNow: true })), "ceiling 90%, stories no cap, parallel now asked");
  });

  it("reads parallelNow as a flag, missing as false, and every launch clears it", () => {
    assert.equal((parseSettingsValue({}) as RunnerSettings).parallelNow, false);
    assert.equal((parseSettingsValue({ parallelNow: true }) as RunnerSettings).parallelNow, true);
    assert.equal(parseSettingsValue({ parallelNow: "yes" }), "parallelNow must be true or false");
    const asked = settingsOf({ ceiling: 90, parallel: 0, parallelNow: true });
    for (const [flags, reloaded, resumed] of [[{}, false, false], [{}, true, false], [{}, false, true], [{ stories: 2 }, false, false]] as const) {
      const launched = launchSettings(asked, flags, reloaded, resumed)!;
      assert.equal(launched.parallelNow, false, JSON.stringify({ flags, reloaded, resumed }));
      assert.equal(launched.parallel, 0, "the lowered parallel stands");
    }
  });

  it("--stop now sets stories to 0, after-story lowers it to the stories under way and never raises it but from a stop now's 0, clear sets null", () => {
    const file = settingsOf({ ceiling: 90, parallel: 2 });
    assert.deepEqual(stopLimits({ ...file, stories: 3 }, "now"), { ...file, stories: 0 });
    assert.deepEqual(stopLimits(file, "after-story"), { ...file, stories: 0 }, "none under way: 0");
    assert.deepEqual(stopLimits(file, "after-story", 2), { ...file, stories: 2 });
    assert.deepEqual(stopLimits({ ...file, stories: 5 }, "after-story", 2), { ...file, stories: 2 });
    assert.deepEqual(stopLimits({ ...file, stories: 1 }, "after-story", 2), { ...file, stories: 1 }, "never raises it");
    assert.deepEqual(stopLimits({ ...file, stories: 0 }, "after-story", 2), { ...file, stories: 2 }, "a stop now's 0 gives way to the stop after story");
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

  it("a stored fableOverride row reads as its map: true as opus to fable unless modelOverrides is set, false or null as none", () => {
    assert.deepEqual(FABLE_OVERRIDE_MAP, { opus: "fable" });
    const on = parseSettingsValue({ stories: 1, fableOverride: true }) as RunnerSettings;
    assert.deepEqual(on, settingsOf({ stories: 1, modelOverrides: { opus: "fable" } }));
    assert.equal(resolveModel("opus", on), "fable", "the override it had before");
    assert.equal(standingLine(on), "parallel 1 (default), phaseCap 6 (default), contextThreshold 300 (default), modelOverrides opus=fable");
    assert.deepEqual([parseSettingsValue({ stories: 1, fableOverride: false }), parseSettingsValue({ stories: 1, fableOverride: null })], [settingsOf({ stories: 1 }), settingsOf({ stories: 1 })]);
    assert.deepEqual((parseSettingsValue({ stories: 1, fableOverride: true, modelOverrides: { sonnet: "haiku" } }) as RunnerSettings).modelOverrides, { sonnet: "haiku" }, "a modelOverrides row wins");
    assert.equal(parseSettings('{"stories": 1, "fableOverride": "true"}'), "fableOverride must be null, true or false");
    assert.deepEqual([parseSetting("fableOverride", true), parseSetting("fableOverride", false), parseSetting("fableOverride", null)], [true, false, null], "the store parses the old row by its key");
    assert.throws(() => parseSetting("fableOverride", "on"), /^Error: fableOverride must be null, true or false$/);
    assert.ok(!(SETTING_KEYS as readonly string[]).includes("fableOverride"), "no key of the settings: the next write's rows leave it out");
  });

  it("resolveModel resolves a tier to its alias, then moves an alias the map names, and leaves the rest; a story's own model takes no override", () => {
    const deep = resolveAlias("deep");
    const [other] = ALIASES.filter((a) => a !== deep);
    const map = { [deep]: other! };
    assert.deepEqual([resolveModel("deep", { modelOverrides: {} }), resolveModel(deep, {}), resolveModel(other!, { modelOverrides: map })], [deep, deep, other], "with no override, and an alias the map does not name");
    assert.deepEqual([resolveModel("deep", { modelOverrides: map }), resolveModel(deep, { modelOverrides: map })], [other, other], "after a tier resolves, and on the alias itself");
    assert.deepEqual([ownerModel({ modelOverrides: {} }), ownerModel({ modelOverrides: map }), checkerAgent({ modelOverrides: map })], [deep, other, { model: other, effort: "high" }]);
    assert.deepEqual([storyOwnerModel("deep", { modelOverrides: map }), storyOwnerModel(other, { modelOverrides: { [other!]: deep } }), storyOwnerModel(null, { modelOverrides: map })], [deep, other, other], "a story's own model over the overrides; none takes the default through them");
    assert.throws(() => resolveModel("gpt-9", { modelOverrides: {} }), /unknown model "gpt-9"; the known tiers and aliases are frontier, deep/);
  });

  it("modelOverrides round-trips through the settings, refuses a tier, an unknown alias or a self-map, shows on the standing line, and a launch's edits change it in order", () => {
    const [a, b, c] = ALIASES as [string, string, string];
    const s = settingsOf({ stories: 1, modelOverrides: { [a]: b } });
    assert.deepEqual(parseSettingsValue(s), s);
    assert.match(parseSettingsValue({ stories: 1, modelOverrides: { deep: a } }) as string, /^modelOverrides must be null or a map from alias to alias: a model override maps an alias to an alias, and "deep" is none; the aliases are /);
    assert.match(parseSettingsValue({ stories: 1, modelOverrides: { [a]: a } }) as string, /an alias to another, not .* to itself$/);
    assert.match(parseSettingsValue({ stories: 1, modelOverrides: [a] }) as string, /^modelOverrides must be null or a map from alias to alias, such as \{"/);
    assert.equal(standingLine({ ...NO_STANDING, modelOverrides: { [a]: b, [c]: b } }), `parallel 1 (default), phaseCap 6 (default), contextThreshold 300 (default), modelOverrides ${a}=${b} ${c}=${b}`);
    assert.deepEqual(launchSettings(s, { stories: 2 })!.modelOverrides, { [a]: b }, "no edit keeps the stored map");
    assert.deepEqual(launchSettings(s, { modelOverrides: [{ from: c, to: b }, { from: a, to: null }, { from: c, to: a }] })!.modelOverrides, { [c]: a }, "the edits apply in order");
    assert.equal(launchSettings(s, { modelOverrides: [{ from: a, to: null }] })!.modelOverrides, null, "an empty map is stored as none");
    assert.deepEqual([parseModelOverride(`${a}=${b}`), parseModelOverride(` ${a}=${b} `)], [{ from: a, to: b }, { from: a, to: b }]);
    assert.match(parseModelOverride(`${a}`) as string, /^a model override is FROM=TO, two aliases/);
    assert.match(parseModelOverride(`fast=${b}`) as string, /"fast" is none/);
    assert.deepEqual([modelOverridesEnv({ [a]: b, [c]: b }), modelOverridesEnv({})], [{ MODEL_OVERRIDES: `${a}=${b},${c}=${b}` }, {}], "the -p owner's environment, unset for none");
    assert.deepEqual(editedOverrides({ [a]: b }, [{ from: b, to: c }]), { [a]: b, [b]: c }, "a map's values are not followed: one step only");
  });

  it("haltOnPark round-trips through the settings, refuses a string, and survives a launch", () => {
    const s = settingsOf({ stories: 1, haltOnPark: false });
    assert.deepEqual(parseSettingsValue(s), s);
    assert.equal(parseSettings('{"stories": 1, "haltOnPark": "true"}'), "haltOnPark must be null, true or false");
    const file = settingsOf({ ceiling: 90, haltOnPark: true });
    assert.deepEqual([launchSettings(file, { stories: 1 })!.haltOnPark, launchSettings(file, {})!.haltOnPark], [true, true], "a limit flag keeps it, and so does a plain launch");
    assert.equal(standingLine({ ...NO_STANDING, haltOnPark: true }), "parallel 1 (default), phaseCap 6 (default), contextThreshold 300 (default), haltOnPark on");
  });

  it("autoReload round-trips through the settings, refuses a string, and survives a launch and a reload", () => {
    const s = settingsOf({ stories: 1, autoReload: true });
    assert.deepEqual(parseSettingsValue(s), s);
    assert.equal(parseSettings('{"stories": 1, "autoReload": "true"}'), "autoReload must be null, true or false");
    assert.deepEqual([launchSettings(s, { stories: 1 })!.autoReload, launchSettings(s, {}, true)!.autoReload], [true, true]);
    assert.equal(standingLine({ ...NO_STANDING, autoReload: true }), "parallel 1 (default), phaseCap 6 (default), contextThreshold 300 (default), autoReload on");
  });
});
