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
  it("windowPoints: the rounded rise of a window that did not reset", () => {
    assert.equal(windowPoints({ used_percentage: 10.04, resets_at: 100 }, { used_percentage: 12.1, resets_at: 100 }), 2.1);
    assert.equal(windowPoints({ used_percentage: 10, resets_at: 100 }, { used_percentage: 3, resets_at: 200 }), null);
    assert.equal(windowPoints(undefined, { used_percentage: 3, resets_at: 200 }), null);
    assert.equal(windowPoints({ used_percentage: 3, resets_at: 200 }, null), null);
  });

  it("windowPoints: a field that is not a number is no reading", () => {
    assert.equal(windowPoints({ used_percentage: 5, resets_at: null } as never, { used_percentage: 7, resets_at: 100 }), null);
    assert.equal(windowPoints({ used_percentage: 5, resets_at: null } as never, { used_percentage: 7, resets_at: null } as never), null);
    assert.equal(windowPoints({ used_percentage: null, resets_at: 100 } as never, { used_percentage: 7, resets_at: 100 }), null);
  });

  it("windowDeltas: a normal pair, a reset and a missing five_hour", () => {
    assert.deepEqual(
      pair({ five_hour: { used_percentage: 1, resets_at: 50 }, seven_day: { used_percentage: 10, resets_at: 100 } }, { five_hour: { used_percentage: 4.5, resets_at: 50 }, seven_day: { used_percentage: 12, resets_at: 100 } }),
      { fiveHour: "+3.5", sevenDay: "+2" },
    );
    assert.deepEqual(pair({ seven_day: { used_percentage: 80, resets_at: 100 } }, { five_hour: { used_percentage: 4, resets_at: 50 }, seven_day: { used_percentage: 2, resets_at: 700 } }), {
      fiveHour: "–",
      sevenDay: "window reset",
    });
  });

  it("windowDeltas: a null resets_at on one or both sides reads –, never a reset or a rise", () => {
    const both = pair({ seven_day: { used_percentage: 10, resets_at: null } }, { seven_day: { used_percentage: 23, resets_at: null } });
    assert.equal(both.sevenDay, "–");
    const one = pair({ seven_day: { used_percentage: 10, resets_at: 100 } }, { seven_day: { used_percentage: 23, resets_at: null } });
    assert.equal(one.sevenDay, "–");
    const nullUsed = pair({ seven_day: { used_percentage: 13, resets_at: 100 } }, { seven_day: { used_percentage: null, resets_at: 100 } });
    assert.equal(nullUsed.sevenDay, "–");
  });

  it("history keeps a line whose rate_limits is null", () => {
    const file = join(mkdtempSync(join(tmpdir(), "usage-window-")), "rate-limits.jsonl");
    writeFileSync(file, [JSON.stringify(reading("before s", 0, null)), JSON.stringify(reading("after s", 60, null)), '{"captured_at":'].join("\n"));
    const rows = history(file);
    assert.equal(rows.length, 2);
    assert.equal(rows[0]?.rate_limits, null);
    assert.deepEqual(
      windowDeltas(rows).map((d) => [d.fiveHour, d.sevenDay, d.minutes]),
      [["–", "–", 1]],
    );
  });
});
