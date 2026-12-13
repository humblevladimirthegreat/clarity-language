import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { mkdtempSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";

import { history, windowDeltas, windowPoints, type Reading } from "./usage-window-deltas.ts";

type Limits = NonNullable<Reading["rate_limits"]>;

/** A probe reading labeled `label` at `at` seconds with the windows `limits`. */
const reading = (label: string, at: number, limits: Limits | null): Reading => ({ captured_at: at, source: "probe", session_id: null, label, rate_limits: limits });

/** The 5h and 7d strings of one before/after pair of step `s` with the windows `before` and `after`. */
const pair = (before: unknown, after: unknown): { fiveHour: string; sevenDay: string } => {
  const [d] = windowDeltas([reading("before s", 0, before as Limits), reading("after s", 600, after as Limits)]);
  assert.ok(d);
  return { fiveHour: d.fiveHour, sevenDay: d.sevenDay };
};

describe("usage window deltas", () => {
  it("windowPoints: the rounded rise of a window that did not reset; none across a reset, a missing window or a field that is not a number", () => {
    const w = (used_percentage: number | null, resets_at: number | null) => ({ used_percentage, resets_at }) as never;
    assert.deepEqual(
      [
        windowPoints(w(10.04, 100), w(12.1, 100)),
        windowPoints(w(10, 100), w(3, 200)),
        windowPoints(undefined, w(3, 200)),
        windowPoints(w(3, 200), null),
        windowPoints(w(5, null), w(7, 100)),
        windowPoints(w(5, null), w(7, null)),
        windowPoints(w(null, 100), w(7, 100)),
      ],
      [2.1, null, null, null, null, null, null],
    );
  });

  it("windowDeltas: a normal pair, a reset, a missing five_hour, and – for a null resets_at or used_percentage", () => {
    const seven = (used_percentage: number | null, resets_at: number | null) => ({ seven_day: { used_percentage, resets_at } });
    assert.deepEqual(
      [
        pair({ five_hour: { used_percentage: 1, resets_at: 50 }, seven_day: { used_percentage: 10, resets_at: 100 } }, { five_hour: { used_percentage: 4.5, resets_at: 50 }, seven_day: { used_percentage: 12, resets_at: 100 } }),
        pair(seven(80, 100), { five_hour: { used_percentage: 4, resets_at: 50 }, seven_day: { used_percentage: 2, resets_at: 700 } }),
        pair(seven(10, null), seven(23, null)),
        pair(seven(10, 100), seven(23, null)),
        pair(seven(13, 100), seven(null, 100)),
      ],
      [
        { fiveHour: "+3.5", sevenDay: "+2" },
        { fiveHour: "–", sevenDay: "window reset" },
        { fiveHour: "–", sevenDay: "–" },
        { fiveHour: "–", sevenDay: "–" },
        { fiveHour: "–", sevenDay: "–" },
      ],
    );
  });

  it("history keeps a line whose rate_limits is null", () => {
    const file = join(mkdtempSync(join(tmpdir(), "usage-window-")), "rate-limits.jsonl");
    writeFileSync(file, [JSON.stringify(reading("before s", 0, null)), JSON.stringify(reading("after s", 60, null)), '{"captured_at":'].join("\n"));
    const rows = history(file);
    assert.deepEqual(
      rows.map((r) => r.rate_limits),
      [null, null],
    );
    assert.deepEqual(
      windowDeltas(rows).map((d) => [d.fiveHour, d.sevenDay, d.minutes]),
      [["–", "–", 1]],
    );
  });
});
