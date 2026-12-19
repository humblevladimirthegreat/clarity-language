import assert from "node:assert/strict";
import { describe, it } from "node:test";

import type { SlotLiveView } from "./lib/runner-api.ts";
import { liveRows } from "./runner-ui/live-stats-view.ts";

const NOW = new Date("2026-12-18T10:30:00.000Z");
const at = (minAgo: number): string => new Date(NOW.getTime() - minAgo * 60_000).toISOString();
const base: SlotLiveView = {
  activity: { word: "editing", since: at(3), title: null, sub: null },
  lastCheck: null,
  quietSince: null,
  context: { tokens: 142_000, limit: 180_000, warned: false },
  memory: { kb: 5.6 * 1024 * 1024, at: at(0), parts: [{ checkout: "run/s1", kb: 5.6 * 1024 * 1024 }] },
  waits: [],
  phaseWaits: null,
};
const row = (live: SlotLiveView, name: string) => liveRows(live, NOW).find(([n]) => n === name)?.[1];

describe("runner UI: a slot's live readouts", () => {
  it("shows the activity and its age, a subagent's beside it, and `—` with no transcript", () => {
    assert.deepEqual(row(base, "now"), { text: "editing 3m" });
    const sub = { ...base, activity: { word: "subagent", since: at(9), title: "worker: C1", sub: { type: "worker", word: "tests", since: at(1), title: null } } };
    assert.deepEqual(row(sub, "now"), { text: "subagent (worker): tests 1m", title: "worker: C1" });
    assert.equal(row({ ...base, activity: null }, "now")?.text, "—");
  });

  it("shows a lock wait in place of the activity, its holders in the title", () => {
    const waits: SlotLiveView["waits"] = [
      { lock: "heavy lock", since: at(4), checkout: "/wt", holders: [{ checkout: "/other", command: "scripts/build.mjs", since: at(6), pid: 7 }] },
      { lock: "merge lock", since: at(2), checkout: null, holders: [{ checkout: null, command: null, since: null, pid: 4242 }] },
    ];
    const now = row({ ...base, waits }, "now");
    assert.equal(now?.text, "waiting for the heavy lock 4m (+1 more)");
    assert.equal(now?.tone, "warn");
    assert.equal(now?.title, "/wt waits behind /other (scripts/build.mjs), held 6m\nwaits behind pid 4242");
  });

  it("shows the last check passed or failed with its age, a subagent's marked", () => {
    assert.deepEqual(row({ ...base, lastCheck: { word: "scoped verify", passed: true, at: at(4), agent: null } }, "last check"), { text: "scoped verify passed 4m ago", title: `ended ${at(4)}` });
    const failed = row({ ...base, lastCheck: { word: "tests", passed: false, at: at(2), agent: "worker" } }, "last check");
    assert.equal(failed?.text, "tests failed 2m ago (worker)");
    assert.equal(failed?.tone, "bad");
    const ended = row({ ...base, lastCheck: { word: "full verify", passed: null, at: at(3), agent: null } }, "last check");
    assert.equal(ended?.text, "full verify ended 3m ago");
    assert.equal(ended?.tone, "muted");
  });

  it("shows `quiet for` only once quiet, naming the activity still open", () => {
    assert.equal(row(base, "quiet"), undefined);
    const quiet = row({ ...base, quietSince: at(18) }, "quiet");
    assert.equal(quiet?.text, "quiet for 18m");
    assert.match(quiet?.title ?? "", /still open: editing/);
  });

  it("shows the context against its threshold, orange once warned", () => {
    assert.deepEqual(row(base, "context"), { text: "142k / 180k" });
    assert.equal(row({ ...base, context: { tokens: 190_000, limit: 180_000, warned: true } }, "context")?.tone, "warn");
  });

  it("shows the checkouts' memory, and `—` with no recent sample", () => {
    assert.equal(row(base, "memory")?.text, "5.6 GB");
    assert.match(row(base, "memory")?.title ?? "", /run\/s1 5\.6 GB; sampled .* up to 30 seconds old/);
    assert.equal(row({ ...base, memory: null }, "memory")?.text, "—");
  });

  it("shows the phase's lock waits so far, and nothing when both are zero", () => {
    const held = { heldMs: 0, sharedMs: 0 };
    assert.equal(row(base, "lock waits"), undefined);
    assert.equal(row({ ...base, phaseWaits: { heavyMs: 3 * 60_000, testMs: 0, ...held } }, "lock waits")?.text, "heavy lock 3m");
    assert.equal(row({ ...base, phaseWaits: { heavyMs: 3 * 60_000, testMs: 30_000, ...held } }, "lock waits")?.text, "heavy lock 3m, test slot <1m");
    assert.equal(row({ ...base, phaseWaits: { heavyMs: 3 * 60_000, testMs: 0, ...held } }, "lock held"), undefined);
  });

  it("shows the phase's time holding the heavy lock, exclusive and shared summed, the split in its title", () => {
    const live = { ...base, phaseWaits: { heavyMs: 0, testMs: 0, heldMs: 4 * 60_000, sharedMs: 6 * 60_000 } };
    assert.equal(row(live, "lock waits"), undefined);
    assert.equal(row(live, "lock held")?.text, "10m");
    assert.match(row(live, "lock held")?.title ?? "", /exclusive 4m .* shared 6m/);
  });
});
