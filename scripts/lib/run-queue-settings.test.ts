import assert from "node:assert/strict";
import { existsSync, mkdirSync, readdirSync, readFileSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { afterEach, describe, it } from "node:test";

import {
  askRunner,
  countedMerge,
  formatSettings,
  isStopWhen,
  launchSettings,
  limitsLine,
  NO_RUN_KEYS,
  NO_STANDING,
  parseAgentSetting,
  parseSettings,
  readSettings,
  settingsPath,
  setRunKeys,
  setStandingKeys,
  settingsStatusLines,
  standingLine,
  standingOf,
  stopLimits,
  writeAtomic,
  writeSettings,
  type RunLimits,
  type RunnerSettings,
} from "./run-queue-settings.ts";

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
    assert.deepEqual(parseSettings('{"ceiling": 90, "plans": 3, "stop": true, "reload": true}'), run({ ceiling: 90, plans: 3, stop: true, reload: true }));
    assert.deepEqual(parseSettings('{"plans": 1}'), run({ plans: 1 }));
    assert.deepEqual(parseSettings('{"plans": 1, "stop": null}'), run({ plans: 1 }), "an older file's null stop");
    assert.match(parseSettings('{"plans": 1, "reload": "yes"}') as string, /reload must be true or false/);
    assert.match(parseSettings("{") as string, /^not JSON/);
    assert.deepEqual(parseSettings('{"plans": 1, "later": true}'), run({ plans: 1 }), "an unknown key is ignored");
    assert.match(parseSettings('{"ceiling": 0}') as string, /ceiling must be/);
    assert.match(parseSettings('{"plans": 1.5}') as string, /plans must be/);
    assert.deepEqual(parseSettings('{"plans": 0}'), run({ plans: 0 }), "0: no plan left in this run");
    assert.match(parseSettings('{"plans": -1}') as string, /plans must be/);
    assert.match(parseSettings('{"ceiling": 90, "stop": "after-phase"}') as string, /stop must be true or false .*set plans to 0 or 1/);
    assert.match(parseSettings('{"ceiling": null, "plans": null}') as string, /needs a limit/);
    assert.deepEqual(parseSettings('{"plans": 1, "skipRetro": true}'), run({ plans: 1, skipRetro: true }));
    assert.match(parseSettings('{"plans": 1, "skipRetro": "yes"}') as string, /skipRetro must be true or false/);
    const all = settingsOf({ planner: { model: "opus", effort: "max" }, phasePrice: 2, ceiling: 90, reload: true });
    assert.deepEqual(parseSettings(formatSettings(all)), all);
    assert.deepEqual(Object.keys(JSON.parse(formatSettings(all))), ["planner", "checker", "phasePrice", "parallel", "ceiling", "plans", "stop", "stopAfter", "reload", "skipRetro"]);
    assert.deepEqual(parseSettings('{"plans": 0, "stopAfter": {"when": "phase", "plans": 3}}'), run({ plans: 0, stopAfter: { when: "phase", plans: 3 } }));
    assert.match(parseSettings('{"plans": 0, "stopAfter": {"when": "now", "plans": 3}}') as string, /stopAfter must be/);
    assert.match(parseSettings('{"plans": 0, "stopAfter": {"when": "plan", "plans": -1}}') as string, /stopAfter must be/);
  });

  it("reads the standing keys, each null or missing one its default", () => {
    const s = parseSettings('{"plans": 1, "checker": {"model": "opus", "effort": "medium"}, "phasePrice": 2}') as RunnerSettings;
    assert.deepEqual([s.planner, s.checker, s.phasePrice], [null, { model: "opus", effort: "medium" }, 2]);
    assert.deepEqual(standingOf(s), { planner: { model: "opus", effort: "high" }, checker: { model: "opus", effort: "medium" }, phasePrice: 2, parallel: 1 });
    assert.deepEqual(standingOf(NO_STANDING), { planner: { model: "opus", effort: "high" }, checker: { model: "fable", effort: "high" }, phasePrice: 1, parallel: 1 });
    assert.match(parseSettings('{"plans": 1, "phasePrice": 0}') as string, /phasePrice must be null or a positive number/);
    assert.match(parseSettings('{"plans": 1, "checker": {"model": "fable"}}') as string, /checker must be null or/);
    assert.equal(standingLine(s), "planner opus/high (default), checker opus/medium, phase price 2, parallel 1 (default)");
    assert.deepEqual(parseAgentSetting("fable/high"), { model: "fable", effort: "high" });
    assert.equal(parseAgentSetting("fable"), null);
  });

  it("a launch's --ceiling or --plans replaces the run keys only, no flags keep them, and either clears the stop and the reload", () => {
    const file = settingsOf({ phasePrice: 3, ceiling: 90, plans: 3, stop: true, reload: true });
    assert.deepEqual(launchSettings(file, { plans: 1 }), settingsOf({ phasePrice: 3, plans: 1 }), "--plans keeps phasePrice");
    assert.deepEqual(launchSettings(file, {}), settingsOf({ phasePrice: 3, ceiling: 90, plans: 3 }));
    assert.deepEqual(launchSettings(file, {}, true), settingsOf({ phasePrice: 3, ceiling: 90, plans: 3, stop: true }), "a reload keeps the stop");
    assert.equal(launchSettings(null, {}), null);
    assert.equal(launchSettings(null, { phasePrice: 2 }), null, "a standing flag is no limit");
    const skipping = settingsOf({ ceiling: 90, plans: 3, skipRetro: true });
    assert.equal(launchSettings(skipping, {})!.skipRetro, false, "a fresh start clears skipRetro");
    assert.equal(launchSettings(skipping, { plans: 1 }, false, true)!.skipRetro, true, "--resume keeps it, flags or not");
    assert.equal(launchSettings(skipping, {}, true)!.skipRetro, true, "a reload keeps it");
    assert.equal(launchSettings({ ...skipping, skipRetro: false }, { skipRetro: true })!.skipRetro, true, "--skip-retro sets it");
    assert.equal(launchSettings(null, { plans: 1, skipRetro: true })!.skipRetro, true);
  });

  it("each standing flag changes only its own key", () => {
    const file = settingsOf({ planner: { model: "opus", effort: "max" }, phasePrice: 1, ceiling: 90 });
    assert.deepEqual(launchSettings(file, { phasePrice: 2 }), { ...file, phasePrice: 2 });
    assert.deepEqual(launchSettings(file, { checker: { model: "opus", effort: "high" } }), { ...file, checker: { model: "opus", effort: "high" } });
    assert.deepEqual(launchSettings(file, { planner: { model: "fable", effort: "high" }, plans: 2 }), settingsOf({ planner: { model: "fable", effort: "high" }, phasePrice: 1, plans: 2 }));
  });

  it("prints the limits", () => {
    const skipping = settingsOf({ ceiling: 90, skipRetro: true });
    assert.equal(limitsLine(skipping), "ceiling 90%, plans no cap, retro skipped");
    assert.equal(limitsLine(settingsOf({ plans: 2, stop: true }), 70), "ceiling 70% (default), plans 2 left, stop asked");
    assert.equal(limitsLine(settingsOf({ plans: 2 })), "ceiling default (use at launch + 20, at most 98%), plans 2 left");
    assert.equal(limitsLine(settingsOf({ ceiling: 90, reload: true })), "ceiling 90%, plans no cap, reload asked");
  });

  it("--stop now sets the stop; after-phase and after-plan lower plans to 0 or 1, never raise it", () => {
    const file = settingsOf({ ceiling: 90, phasePrice: 2 });
    assert.deepEqual(stopLimits(file, "now"), { ...file, stop: true });
    assert.deepEqual(stopLimits(file, "after-phase"), { ...file, plans: 0, stopAfter: { when: "phase", plans: null } });
    assert.deepEqual(stopLimits(file, "after-plan"), { ...file, plans: 1, stopAfter: { when: "plan", plans: null } });
    assert.deepEqual(stopLimits({ ...file, plans: 3 }, "after-plan"), { ...file, plans: 1, stopAfter: { when: "plan", plans: 3 } });
    assert.deepEqual(stopLimits({ ...file, plans: 0 }, "after-plan"), { ...file, plans: 0, stopAfter: { when: "plan", plans: 0 } });
  });

  it("--stop after-plan with two stories under way lowers plans to 2, never raising it", () => {
    const file = settingsOf({ ceiling: 90 });
    const plan = (plans: number | null) => ({ when: "plan" as const, plans });
    assert.deepEqual(stopLimits(file, "after-plan", 2), { ...file, plans: 2, stopAfter: plan(null) });
    assert.deepEqual(stopLimits({ ...file, plans: 5 }, "after-plan", 2), { ...file, plans: 2, stopAfter: plan(5) });
    assert.deepEqual(stopLimits({ ...file, plans: 1 }, "after-plan", 2), { ...file, plans: 1, stopAfter: plan(1) });
    assert.deepEqual(stopLimits(file, "after-plan", 1), { ...file, plans: 1, stopAfter: plan(null) });
    assert.deepEqual(stopLimits(file, "after-phase", 2), { ...file, plans: 0, stopAfter: { when: "phase", plans: null } });
  });

  it("one stop stands at a time: another stop or a clear takes the one there back, plans included", () => {
    const file = settingsOf({ ceiling: 90, plans: 4 });
    const afterPhase = stopLimits(file, "after-phase");
    assert.deepEqual(stopLimits(afterPhase, "clear"), file, "a clear puts back the plans the stop lowered");
    assert.deepEqual(stopLimits(afterPhase, "now"), { ...file, stop: true });
    assert.deepEqual(stopLimits(afterPhase, "after-plan"), { ...file, plans: 1, stopAfter: { when: "plan", plans: 4 } }, "after-plan raises plans from the phase stop's 0");
    assert.deepEqual(stopLimits(stopLimits(file, "now"), "after-phase"), { ...file, plans: 0, stopAfter: { when: "phase", plans: 4 } });
  });

  it("a merge counts off plans and the plans a stop after the plan puts back", () => {
    const stopped = stopLimits(settingsOf({ ceiling: 90, plans: 4 }), "after-plan", 2);
    assert.deepEqual(countedMerge(stopped), settingsOf({ ceiling: 90, plans: 1, stopAfter: { when: "plan", plans: 3 } }));
    assert.deepEqual(stopLimits(countedMerge(stopped), "clear"), settingsOf({ ceiling: 90, plans: 3 }));
    assert.deepEqual(countedMerge(settingsOf({ plans: 0 })), settingsOf({ plans: 0 }));
  });

  it("a launch takes back a stop after the phase, plans included; a reload keeps it", () => {
    const stopped = stopLimits(settingsOf({ ceiling: 90, plans: 3 }), "after-phase");
    assert.deepEqual(launchSettings(stopped, {}), settingsOf({ ceiling: 90, plans: 3 }));
    assert.deepEqual(launchSettings(stopped, {}, true), stopped);
  });

  it("setRunKeys keeps a stop after the phase while plans stands, and drops it when plans changes", () => {
    checkout();
    writeSettings(root, stopLimits(settingsOf({ ceiling: 90, plans: 3 }), "after-phase"));
    assert.deepEqual(setRunKeys(root, { ceiling: 80, plans: 0 }), settingsOf({ ceiling: 80, plans: 0, stopAfter: { when: "phase", plans: 3 } }));
    assert.deepEqual(setRunKeys(root, { ceiling: 80, plans: 2 }), settingsOf({ ceiling: 80, plans: 2 }));
  });

  it("setRunKeys keeps an absent key, so a merge's count and an asked stop survive a ceiling change; null clears", () => {
    checkout();
    const counted = countedMerge(stopLimits(settingsOf({ ceiling: 90, plans: 4 }), "after-plan", 2));
    writeSettings(root, counted);
    const kept = settingsOf({ ceiling: 80, plans: 1, stopAfter: { when: "plan", plans: 3 } });
    assert.deepEqual(setRunKeys(root, { ceiling: 80 }), kept, "the counted plans and the stop stay");
    assert.deepEqual(readSettings(settingsPath(root)), kept);
    assert.deepEqual(setRunKeys(root, { skipRetro: true }), { ...kept, skipRetro: true }, "no run key given keeps both");
    assert.deepEqual(setRunKeys(root, { ceiling: null }), { ...kept, ceiling: null, skipRetro: true }, "null clears the ceiling");
    assert.deepEqual(setRunKeys(root, { plans: 5 }), settingsOf({ plans: 5, skipRetro: true }), "a plans the user changed still drops the stop");
  });

  it("a launch writes its settings, and --status and --stop read and write them in place", () => {
    checkout();
    writeSettings(root, settingsOf({ phasePrice: 2, ceiling: 75 }));
    assert.deepEqual(settingsStatusLines(root), ["settings: planner opus/high (default), checker fable/high (default), phase price 2, parallel 1 (default)", "limits: ceiling 75%, plans no cap"]);
    const asked = askRunner(root, (s) => stopLimits(s, "after-plan"));
    assert.equal(asked.file, settingsPath(root));
    assert.deepEqual(readSettings(settingsPath(root)), settingsOf({ phasePrice: 2, ceiling: 75, plans: 1, stopAfter: { when: "plan", plans: null } }), "the stop keeps the standing keys");
  });

  it("with no file, --status shows the defaults and --stop finds nothing to write", () => {
    checkout();
    assert.deepEqual(settingsStatusLines(root), ["settings: planner opus/high (default), checker fable/high (default), phase price 1 (default), parallel 1 (default)", "limits: no tmp/state/queues/runner.settings.json"]);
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

  it("--stop clear turns stop off and keeps plans when no stop lowered them", () => {
    const s = settingsOf({ plans: 1, ceiling: 80, stop: true });
    assert.equal(isStopWhen("clear"), true);
    assert.deepEqual(stopLimits(s, "clear"), settingsOf({ plans: 1, ceiling: 80 }));
  });

  it("setRunKeys creates the file, changes only ceiling and plans, and refuses a bad set", () => {
    checkout();
    const made = setRunKeys(root, { ceiling: 85, plans: 2 });
    assert.deepEqual(made, settingsOf({ ceiling: 85, plans: 2 }));
    assert.deepEqual(readSettings(settingsPath(root)), made);
    writeSettings(root, settingsOf({ ceiling: 85, plans: 2, phasePrice: 3, stop: true, reload: true, skipRetro: true }));
    assert.deepEqual(setRunKeys(root, { ceiling: null, plans: 4 }), settingsOf({ plans: 4, phasePrice: 3, stop: true, reload: true, skipRetro: true }));
    const before = readFileSync(settingsPath(root), "utf8");
    assert.match(setRunKeys(root, { ceiling: 0, plans: 1 }) as string, /ceiling must be/);
    assert.match(setRunKeys(root, { ceiling: null, plans: null }) as string, /needs a limit/);
    assert.equal(readFileSync(settingsPath(root), "utf8"), before, "a refusal writes nothing");
  });

  it("parallel reads 1 to 5 or null, defaults to 1, and refuses anything else", () => {
    for (const v of [1, 2, 3, 4, 5] as const) assert.equal((parseSettings(`{"plans": 1, "parallel": ${v}}`) as RunnerSettings).parallel, v);
    const unset = parseSettings('{"plans": 1, "parallel": null}') as RunnerSettings;
    assert.equal(unset.parallel, null);
    assert.equal(standingOf(unset).parallel, 1);
    assert.match(standingLine({ ...NO_STANDING, parallel: 2 }), /, parallel 2$/);
    assert.match(standingLine({ ...NO_STANDING, parallel: 4 }), /, parallel 4$/);
    assert.equal(parseSettings('{"plans": 1, "parallel": 0}'), "parallel must be 1, 2, 3, 4 or 5, not 0");
    assert.equal(parseSettings('{"plans": 1, "parallel": 6}'), "parallel must be 1, 2, 3, 4 or 5, not 6");
    assert.equal(parseSettings('{"plans": 1, "parallel": "2"}'), 'parallel must be 1, 2, 3, 4 or 5, not "2"');
    const file = settingsOf({ phasePrice: 3, ceiling: 90, plans: 2 });
    assert.deepEqual(launchSettings(file, { parallel: 3 }), { ...file, parallel: 3 });
  });

  it("setStandingKeys writes only the keys given, and refuses a bad value without writing", () => {
    checkout();
    writeSettings(root, settingsOf({ plans: 2, phasePrice: 3, stop: true }));
    assert.deepEqual(setStandingKeys(root, { parallel: 2 }), settingsOf({ plans: 2, phasePrice: 3, stop: true, parallel: 2 }));
    assert.equal(readSettings(settingsPath(root)) && (readSettings(settingsPath(root)) as RunnerSettings).parallel, 2);
    const before = readFileSync(settingsPath(root), "utf8");
    assert.equal(setStandingKeys(root, { parallel: 6 as 5 }), "parallel must be 1, 2, 3, 4 or 5, not 6");
    assert.equal(readFileSync(settingsPath(root), "utf8"), before, "a refusal writes nothing");
  });

  it("names a file that does not parse", () => {
    checkout('{"plans": "two"}');
    assert.deepEqual(settingsStatusLines(root), ["settings: tmp/state/queues/runner.settings.json is not usable: plans must be null or a whole number, at least 0"]);
  });
});
