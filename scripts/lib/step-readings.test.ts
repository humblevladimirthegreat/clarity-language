import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { stepPoints } from "./step-readings.ts";

const at = "2026-12-14T00:00:00.000Z";

describe("stepPoints", () => {
  it("takes the entry's points, else derives them from two readings in one window, else is null", () => {
    const cases: [string, Parameters<typeof stepPoints>[0], number | null][] = [
      ["its own points", { points: 2.5, before: { used: 10, resets_at: at }, after: { used: 20, resets_at: at } }, 2.5],
      ["its own points of 0", { points: 0 }, 0],
      ["derived from the readings", { before: { used: 10.2, resets_at: at }, after: { used: 13.5, resets_at: at } }, 3.3],
      ["no reading before", { after: { used: 13, resets_at: at } }, null],
      ["no reading after", { before: { used: 13, resets_at: at } }, null],
      ["a window reset between the readings", { before: { used: 90, resets_at: at }, after: { used: 3, resets_at: "2026-12-21T00:00:00.000Z" } }, null],
      ["null points and no readings", { points: null }, null],
    ];
    assert.deepEqual(
      cases.map(([name, entry]) => [name, stepPoints(entry)]),
      cases.map(([name, , points]) => [name, points]),
    );
  });
});
