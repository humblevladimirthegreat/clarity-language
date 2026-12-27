import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { machineStops, recentStops, stopBefore, type StopSample } from "./machine-stops.ts";

const sample = (t: string, more: Partial<StopSample> = {}): StopSample => ({ t, stories: ["a"], ...more });

describe("machine-stops", () => {
  it("tells a stop from an asked end, each as the runner's samples held it", () => {
    // The samples around each long gap of 2026-12-20 to 2026-12-26, `ended` where the runner's log says the run ended as asked.
    const slept = { from: Date.parse("2026-12-23T10:25:45.035Z"), to: Date.parse("2026-12-23T12:25:34.335Z"), stories: ["a", "b"] };
    const cases: [string, StopSample | null, StopSample, ReturnType<typeof stopBefore>][] = [
      ["the machine slept and the runner went on", sample("2026-12-23T10:25:45.035Z", { stories: ["a", "b"] }), sample("2026-12-23T12:25:34.335Z", { intervalS: 7189.3 }), slept],
      ["the runner died, or reloaded before its next sample", sample("2026-12-22T09:52:13.680Z"), sample("2026-12-22T12:35:37.828Z", { stories: [] }), { from: Date.parse("2026-12-22T09:52:13.680Z"), to: Date.parse("2026-12-22T12:35:37.828Z"), stories: ["a"] }],
      ["the run ended at its stopAt and the user started the next", sample("2026-12-26T07:14:10.000Z", { ended: true }), sample("2026-12-26T10:18:12.947Z"), null],
      ["a reload", sample("2026-12-27T05:12:53.169Z"), sample("2026-12-27T05:13:26.043Z"), null],
      ["a slow sample", sample("2026-12-27T05:12:00.000Z"), sample("2026-12-27T05:17:00.000Z", { intervalS: 300 }), null],
      ["the log's first sample", null, sample("2026-12-27T05:12:00.000Z"), null],
      ["the first sample read, late", null, sample("2026-12-23T12:25:34.335Z", { intervalS: 7189.3 }), { ...slept, stories: ["a"] }],
    ];
    assert.deepEqual(cases.map(([name, prev, next]) => [name, stopBefore(prev, next)]), cases.map(([name, , , stop]) => [name, stop]));
  });

  it("gives the stops that overlap a span", () => {
    const samples = [sample("2026-12-23T10:00:00.000Z"), sample("2026-12-23T12:00:00.000Z", { intervalS: 7200 })];
    const [from, to] = [Date.parse("2026-12-23T10:00:00.000Z"), Date.parse("2026-12-23T12:00:00.000Z")];
    assert.deepEqual([machineStops(samples, from, to), machineStops(samples, to, to + 1), machineStops(samples, from - 1, from)], [[{ from, to, stories: ["a"] }], [], []]);
  });

  it("shows the last day's stops with a story under way, and the one still open", () => {
    const samples = [
      sample("2026-12-21T09:00:00.000Z"),
      sample("2026-12-21T11:00:00.000Z", { intervalS: 7200 }),
      sample("2026-12-22T14:00:00.000Z", { intervalS: 3600, stories: [] }),
      sample("2026-12-22T15:00:00.000Z", { intervalS: 3600 }),
      sample("2026-12-22T15:30:00.000Z", { intervalS: 30 }),
    ];
    const over = { from: "2026-12-22T13:00:00.000Z", to: "2026-12-22T14:00:00.000Z", stories: ["a"] };
    assert.deepEqual(recentStops(samples, new Date("2026-12-22T15:35:00.000Z")), [over]);
    const later = new Date("2026-12-22T15:36:00.000Z");
    assert.deepEqual(recentStops(samples, later), [over, { from: "2026-12-22T15:30:00.000Z", to: null, stories: ["a"] }]);
    assert.deepEqual(recentStops([...samples.slice(0, -1), { ...samples.at(-1)!, ended: true }], later), [over]);
    assert.deepEqual(recentStops([], later), []);
  });
});
