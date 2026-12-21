import assert from "node:assert/strict";
import { mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { describe, it } from "node:test";

import { WHOS, type Who } from "./backlog-record.ts";
import { forgetStore, storeFor } from "./backlog-store-for.ts";
import { seedRoot, seedSettings } from "./backlog-store-seed.ts";
import { cloudCapRefusal, MAX_CLOUD_CAP, NO_RUN_KEYS, NO_STANDING, type RunnerSettings } from "./run-queue-settings.ts";
import { AGENT_SETTINGS, applySettings, launchApplied, MANUAL_RELOAD, SETTINGS_WRITERS, type SettingsCommand, storyFlagReason } from "./runner-settings-commands.ts";
import { askCloudCap, askFocus, askParallel, cloudCapSetSeq, sendSettings, setsCloudCap, settingsWriter, storedSettings } from "./runner-settings-store.ts";
import { tempCheckout } from "./temp-checkout.ts";
import { EPICS_DIR } from "./plan-paths.ts";

const AT = "2026-12-12T10:00:00.000Z";
/** The one subject of every settings command. */
const SETTINGS_SUBJECT = { kind: "settings", id: "runner" } as const;
const settingsOf = (keys: Partial<RunnerSettings>): RunnerSettings => ({ ...NO_STANDING, ...NO_RUN_KEYS, ...keys });
const BASE = settingsOf({ ceiling: 90, stories: 3 });

/** One command of each kind, sent by the first writer `SETTINGS_WRITERS` lists for it, and the settings it leaves over `BASE`. */
const SAMPLES: { command: SettingsCommand; after: RunnerSettings }[] = [
  { command: { kind: "settings-set", keys: { parallel: 2, ceiling: null } }, after: { ...BASE, parallel: 2, ceiling: null } },
  { command: { kind: "settings-stop", when: "after-story", underWay: 1 }, after: { ...BASE, stories: 1 } },
  { command: { kind: "settings-mark", key: "forceNext", id: "alpha", on: true }, after: { ...BASE, forceNext: "alpha" } },
  { command: { kind: "settings-mark", key: "focusEpic", id: "alpha.md", on: true }, after: { ...BASE, focusEpic: "alpha.md" } },
  { command: { kind: "settings-reload", on: true, reason: MANUAL_RELOAD }, after: { ...BASE, reload: true } },
  { command: { kind: "settings-merge-counted" }, after: { ...BASE, stories: 2 } },
  { command: { kind: "settings-parallel", parallel: 0, now: true }, after: { ...BASE, parallel: 0, parallelNow: true } },
  { command: { kind: "settings-launch", flags: { stories: 5 }, reloaded: false, resumed: false, now: AT, standings: {}, stopAt: null, runCeiling: null }, after: { ...BASE, ceiling: null, stories: 5 } },
];

/** A temp checkout whose seeded store holds `settings`. */
function rootWith(settings: RunnerSettings | null): string {
  const root = tempCheckout("runner-settings-");
  seedRoot(root, []);
  seedSettings(root, settings);
  return root;
}

describe("the runner's settings commands", () => {
  it("applies each command for each writer it lists, and logs it as one event by that writer", () => {
    for (const { command, after } of SAMPLES) {
      for (const by of SETTINGS_WRITERS[command.kind]) {
        if (command.kind === "settings-mark" && by === "runner") continue;
        if (command.kind === "settings-reload" && !["user", "ui"].includes(by)) continue;
        if (command.kind === "settings-parallel" && by === "runner") continue;
        const root = rootWith(BASE);
        try {
          const sent = sendSettings(root, command, by);
          assert.deepEqual(sent, { ok: true, settings: after }, `${command.kind} by ${by}`);
          assert.deepEqual(storedSettings(root), after);
          assert.deepEqual(storeFor(root).events(SETTINGS_SUBJECT).map((e) => [e.by, e.command]), [[by, command]], `${command.kind} by ${by} is logged`);
        } finally {
          forgetStore(root);
        }
      }
    }
  });

  it("askFocus sets the focus epic as its writer, moves it, clears it with null, and is refused for a Claude Code session", () => {
    const root = rootWith(BASE);
    mkdirSync(join(root, EPICS_DIR), { recursive: true });
    for (const name of ["alpha.md", "beta.md"]) writeFileSync(join(root, EPICS_DIR, name), `# ${name}\n`);
    try {
      assert.deepEqual(askFocus(root, "gone.md", "user"), { ok: false, message: "run-queue: no epic file gone.md" });
      assert.deepEqual(askFocus(root, null, "user"), { ok: true, message: "run-queue: no focus epic is set" });
      assert.equal(askFocus(root, "alpha.md", "user").ok, true);
      assert.equal(storedSettings(root)?.focusEpic, "alpha.md");
      askFocus(root, "beta.md", "user");
      assert.equal(storedSettings(root)?.focusEpic, "beta.md");
      assert.deepEqual(askFocus(root, null, "user"), { ok: true, message: "run-queue: cleared the focus on beta.md" });
      assert.equal(storedSettings(root)?.focusEpic, null);
      const refused = askFocus(root, "alpha.md", "agent");
      assert.ok(!refused.ok && refused.message.endsWith(AGENT_SETTINGS), refused.message);
      assert.deepEqual(storeFor(root).events(SETTINGS_SUBJECT).map((e) => e.by), ["user", "user", "user"]);
    } finally {
      forgetStore(root);
    }
  });

  it("settings-parallel sets parallel, with now parallelNow, which only the runner clears", () => {
    const asked = applySettings(BASE, { kind: "settings-parallel", parallel: 1, now: true }, "user");
    assert.deepEqual([asked.parallel, asked.parallelNow], [1, true]);
    const plain = applySettings(asked, { kind: "settings-parallel", parallel: 2, now: false }, "ui");
    assert.deepEqual([plain.parallel, plain.parallelNow], [2, true], "a plain set leaves an end at once still owed");
    assert.deepEqual(applySettings(asked, { kind: "settings-parallel", now: false }, "runner"), { ...asked, parallelNow: false });
    assert.throws(() => applySettings(asked, { kind: "settings-parallel", parallel: 0, now: false }, "runner"), /the runner only clears parallelNow/);
    assert.throws(() => applySettings(asked, { kind: "settings-parallel", now: true }, "runner"), /the runner only clears parallelNow/);
    assert.throws(() => applySettings(BASE, { kind: "settings-parallel", now: true }, "user"), /user sets parallel with settings-parallel/);
    assert.throws(() => applySettings(BASE, { kind: "settings-parallel", parallel: 6, now: true }, "user"), /parallel must be 0, 1, 2, 3, 4 or 5, not 6/);
    assert.deepEqual(applySettings(null, { kind: "settings-parallel", parallel: 0, now: false }, "user"), settingsOf({ parallel: 0 }), "no settings yet: the defaults");
    assert.throws(() => applySettings(null, { kind: "settings-parallel", now: false }, "runner"), /the store holds no runner settings yet/);
  });

  it("askParallel sets parallel as its writer, with now parallelNow, and refuses a bad value and a Claude Code session", () => {
    const root = rootWith(BASE);
    try {
      assert.deepEqual(askParallel(root, 7, true, "user"), { ok: false, message: "run-queue: parallel must be 0, 1, 2, 3, 4 or 5, not 7" });
      const now = askParallel(root, 0, true, "user");
      assert.ok(now.ok && now.message.startsWith("run-queue: parallel 0; the runner ends at once the steps of the stories it owes: parallel 0,"), now.message);
      assert.deepEqual([storedSettings(root)?.parallel, storedSettings(root)?.parallelNow], [0, true]);
      sendSettings(root, { kind: "settings-parallel", now: false }, "runner");
      const alone = askParallel(root, 2, false, "ui");
      assert.ok(alone.ok && alone.message.includes("no runner runs, so no step was under way to end"), alone.message);
      assert.deepEqual([storedSettings(root)?.parallel, storedSettings(root)?.parallelNow], [2, false]);
      const refused = askParallel(root, 1, true, "agent");
      assert.ok(!refused.ok && refused.message.endsWith(AGENT_SETTINGS), refused.message);
      assert.deepEqual(storeFor(root).events(SETTINGS_SUBJECT).map((e) => e.by), ["user", "runner", "ui"]);
    } finally {
      forgetStore(root);
    }
  });

  it("askCloudCap sets cloudCap as the user or the UI, refuses a value out of range and a Claude Code session, and cloudCapSetSeq names the last event that set it", () => {
    const root = rootWith(BASE);
    try {
      assert.equal(cloudCapSetSeq(root), 0, "no event set it yet");
      assert.deepEqual(askCloudCap(root, MAX_CLOUD_CAP + 1, "user"), { ok: false, message: `run-queue: ${cloudCapRefusal(MAX_CLOUD_CAP + 1)}` });
      assert.deepEqual(askCloudCap(root, 1.5, "user"), { ok: false, message: `run-queue: ${cloudCapRefusal(1.5)}` });
      const set = askCloudCap(root, 2, "user");
      assert.ok(set.ok && set.message.startsWith("run-queue: cloudCap 2: parallel 1 (default),") && set.message.endsWith(", cloudCap 2"), set.message);
      assert.equal(storedSettings(root)?.cloudCap, 2);
      const first = cloudCapSetSeq(root);
      assert.ok(first > 0);
      sendSettings(root, { kind: "settings-parallel", parallel: 2, now: false }, "user");
      assert.equal(cloudCapSetSeq(root), first, "a write of another key is not one of cloudCap");
      assert.equal(askCloudCap(root, 2, "ui").ok, true, "the same value again");
      assert.ok(cloudCapSetSeq(root) > first, "a write of the same value sets it again");
      assert.equal(askCloudCap(root, 0, "ui").ok, true);
      assert.equal(storedSettings(root)?.cloudCap, 0);
      const refused = askCloudCap(root, 3, "agent");
      assert.ok(!refused.ok && refused.message.endsWith(AGENT_SETTINGS), refused.message);
      assert.equal(storedSettings(root)?.cloudCap, 0);
      assert.deepEqual(storeFor(root).events(SETTINGS_SUBJECT).map((e) => e.by), ["user", "user", "ui", "ui"]);
      assert.deepEqual([setsCloudCap({ kind: "settings-set", keys: { cloudCap: 1 } }), setsCloudCap({ kind: "settings-set", keys: { parallel: 1 } }), setsCloudCap({ kind: "settings-parallel", parallel: 1, now: false })], [true, false, false]);
    } finally {
      forgetStore(root);
    }
  });

  it("refuses every command from a Claude Code session, and from a writer it does not list, logging nothing", () => {
    assert.equal(settingsWriter({ CLAUDECODE: "1" }), "agent");
    assert.equal(settingsWriter({}), "user");
    for (const { command } of SAMPLES) {
      for (const by of WHOS.filter((who) => who === "agent" || !SETTINGS_WRITERS[command.kind].includes(who))) {
        const root = rootWith(BASE);
        try {
          const sent = sendSettings(root, command, by);
          assert.equal(sent.ok, false, `${command.kind} by ${by}`);
          if (by === "agent") assert.ok(!sent.ok && sent.refusal.endsWith(AGENT_SETTINGS), sent.ok ? "" : sent.refusal);
          assert.deepEqual(storedSettings(root), BASE);
          assert.deepEqual(storeFor(root).events(SETTINGS_SUBJECT), []);
        } finally {
          forgetStore(root);
        }
      }
    }
  });

  it("takes a reload's reason by its writer: manual from the user and the UI, a story's flag from the runner, the watcher and a landing", () => {
    const reload = (reason: string): SettingsCommand => ({ kind: "settings-reload", on: true, reason });
    for (const by of ["runner", "watcher", "session"] as const) {
      assert.equal(applySettings(BASE, reload(storyFlagReason("alpha")), by).reload, true, by);
      assert.throws(() => applySettings(BASE, reload(MANUAL_RELOAD), by), /asks for a reload only for a merged story's flag/, by);
      assert.throws(() => applySettings(BASE, { kind: "settings-reload", on: false }, by), /only for a merged story's flag/, `${by} never takes one back`);
    }
    for (const by of ["user", "ui"] as const) {
      assert.equal(applySettings(BASE, reload(MANUAL_RELOAD), by).reload, true, by);
      assert.throws(() => applySettings(BASE, reload(storyFlagReason("alpha")), by), /with the reason manual/, by);
      assert.equal(applySettings({ ...BASE, reload: true }, { kind: "settings-reload", on: false }, by).reload, false);
    }
    assert.throws(() => applySettings(BASE, { kind: "settings-reload", on: true }, "user"), /asked for with its reason/);
    assert.throws(() => applySettings(BASE, { kind: "settings-reload", on: false, reason: MANUAL_RELOAD }, "user"), /taken back with no reason/);
    assert.throws(() => applySettings(BASE, { kind: "settings-set", keys: { reload: true } }, "ui"), /reload is set by settings-reload/);
    assert.throws(() => applySettings(BASE, { kind: "settings-set", keys: { later: 1 } }, "ui"), /is not a key of the runner's settings/);
  });

  it("lets the runner clear a mark only while it names the story, and set none", () => {
    const marked = { ...BASE, stopAfter: "alpha" };
    assert.equal(applySettings(marked, { kind: "settings-mark", key: "stopAfter", id: "alpha", on: false }, "runner").stopAfter, null);
    assert.equal(applySettings(marked, { kind: "settings-mark", key: "stopAfter", id: "beta", on: false }, "runner").stopAfter, "alpha", "a clear for another story changes nothing");
    assert.throws(() => applySettings(BASE, { kind: "settings-mark", key: "forceNext", id: "alpha", on: true }, "runner"), /the runner only clears forceNext/);
    const focused = applySettings(BASE, { kind: "settings-mark", key: "focusEpic", id: "alpha.md", on: true }, "ui");
    assert.equal(applySettings(focused, { kind: "settings-mark", key: "focusEpic", id: "beta.md", on: true }, "user").focusEpic, "beta.md", "a mark on another epic moves the focus");
    assert.equal(applySettings(focused, { kind: "settings-mark", key: "focusEpic", id: "alpha.md", on: false }, "runner").focusEpic, null);
    assert.throws(() => applySettings(BASE, { kind: "settings-mark", key: "focusEpic", id: "alpha", on: true }, "ui"), /focusEpic must be null or an epic's file name/);
    assert.throws(() => applySettings(BASE, { kind: "settings-mark", key: "focusEpic", id: "alpha.md", on: true }, "agent"), new RegExp(AGENT_SETTINGS));
  });

  it("refuses a stop, a reload and a count with no settings in the store, and makes them at a set or a launch", () => {
    for (const command of SAMPLES.map((s) => s.command).filter((c) => ["settings-stop", "settings-reload", "settings-merge-counted"].includes(c.kind))) {
      assert.throws(() => applySettings(null, command, command.kind === "settings-merge-counted" ? "runner" : "user"), /the store holds no runner settings yet/, command.kind);
    }
    assert.deepEqual(applySettings(null, { kind: "settings-set", keys: { parallel: 3 } }, "ui"), settingsOf({ parallel: 3 }));
    assert.throws(() => applySettings(null, { kind: "settings-launch", flags: {}, reloaded: false, resumed: false, now: AT, standings: {}, stopAt: null, runCeiling: null }, "user"), /set a limit/);
  });

  it("a launch clears the reload, a done or missing mark, and fills the run's default ceiling, with a note for each", () => {
    const launch = (more: Partial<Extract<SettingsCommand, { kind: "settings-launch" }>>) => ({ kind: "settings-launch" as const, flags: {}, reloaded: true, resumed: false, now: AT, standings: {}, stopAt: null, runCeiling: 95, ...more });
    const existing = settingsOf({ stories: 0, reload: true, forceNext: "gone", stopAfter: "alpha" });
    const out = launchApplied(existing, launch({ reloaded: false, standings: { gone: "missing", alpha: "done" } }));
    assert.deepEqual(out.settings, settingsOf({ ceiling: 95 }));
    assert.deepEqual(out.notes, ["stop after alpha: the story is done; this launch cleared it", "force next gone names no story; this launch cleared it", "stories held 0; this launch set it to null (no cap)"]);
    assert.equal(launchApplied(settingsOf({ ceiling: 90, reload: true }), launch({})).settings!.reload, false, "a reload's child clears the reload");
  });

  it("keeps both writers' changes when one writes between the other's read and its write", () => {
    // The runner reads stories 3, a user's --stop and reload land, then the runner counts its merge: each command
    // computes from the settings the store holds then, so none undoes another.
    const root = rootWith(BASE);
    try {
      sendSettings(root, { kind: "settings-stop", when: "after-story", underWay: 1 }, "user");
      sendSettings(root, { kind: "settings-reload", on: true, reason: MANUAL_RELOAD }, "ui");
      const counted = sendSettings(root, { kind: "settings-merge-counted" }, "runner");
      assert.deepEqual(counted, { ok: true, settings: { ...BASE, stories: 0, reload: true } }, "the stop's 1, counted down to 0, and the reload both stand");
      assert.deepEqual(storeFor(root).events(SETTINGS_SUBJECT).map((e): [Who, string] => [e.by as Who, e.command.kind]), [["user", "settings-stop"], ["ui", "settings-reload"], ["runner", "settings-merge-counted"]]);
    } finally {
      forgetStore(root);
    }
  });
});
