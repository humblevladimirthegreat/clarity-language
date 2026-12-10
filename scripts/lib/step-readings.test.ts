import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { stepPoints } from "./step-readings.ts";

const at = "2026-12-14T00:00:00.000Z";

describe("stepPoints", () => {
  it("takes the entry's points when it has them", () => {
    assert.equal(stepPoints({ points: 2.5, before: { used: 10, resets_at: at }, after: { used: 20, resets_at: at } }), 2.5);
    assert.equal(stepPoints({ points: 0 }), 0);
  });

  it("derives the points from the readings when the entry has none", () => {
    assert.equal(stepPoints({ before: { used: 10.2, resets_at: at }, after: { used: 13.5, resets_at: at } }), 3.3);
  });

  it("is null when a reading is missing", () => {
    assert.equal(stepPoints({ after: { used: 13, resets_at: at } }), null);
    assert.equal(stepPoints({ before: { used: 13, resets_at: at } }), null);
    assert.equal(stepPoints({}), null);
  });

  it("is null when the window reset between the readings", () => {
    assert.equal(stepPoints({ before: { used: 90, resets_at: at }, after: { used: 3, resets_at: "2026-12-21T00:00:00.000Z" } }), null);
  });

  it("is null when the entry's points are null and its readings do not give them", () => {
    assert.equal(stepPoints({ points: null }), null);
  });
});
