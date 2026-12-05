import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { DEFAULT_UNIT_CAP, overCap, phaseOverCap, unitCap } from "./unit-cap.ts";

describe("unit cap", () => {
  it("reads MAX_WORKERS, 4 when it is unset or empty", () => {
    assert.equal(unitCap({}, {}), DEFAULT_UNIT_CAP);
    assert.equal(DEFAULT_UNIT_CAP, 4);
    assert.equal(unitCap({ MAX_WORKERS: "" }, {}), 4);
    assert.equal(unitCap({ MAX_WORKERS: " 8 " }, {}), 8);
  });

  it("falls back to .env when the environment leaves it unset or empty, and the environment wins", () => {
    assert.equal(unitCap({}, { MAX_WORKERS: "8" }), 8);
    assert.equal(unitCap({ MAX_WORKERS: "" }, { MAX_WORKERS: "8" }), 8);
    assert.equal(unitCap({ MAX_WORKERS: "6" }, { MAX_WORKERS: "8" }), 6);
    let read = false;
    assert.equal(
      unitCap({ MAX_WORKERS: "6" }, () => ((read = true), {})),
      6,
    );
    assert.equal(read, false, "a set environment never reads the file");
  });

  it("refuses a value that is not a whole number of at least 1", () => {
    for (const bad of ["0", "-2", "6.5", "eight", "08"]) assert.throws(() => unitCap({ MAX_WORKERS: bad }, {}), /MAX_WORKERS must be a whole number/);
    assert.throws(() => unitCap({}, { MAX_WORKERS: "x" }), /not "x"/);
  });

  it("names a wave over the cap, and passes one at or under it", () => {
    assert.equal(overCap("P1", 4, 4), null);
    assert.equal(overCap("P2", 6, 4), "phase P2 runs 6 units at once, over this machine's unit cap of 4 (MAX_WORKERS, default 4)");
  });

  it("counts a plan phase's wave and not its tail", () => {
    const plan = [
      "## Implementation plan",
      "",
      "### Phases",
      "",
      "- **P1, edits (wave: A1, A2, A3; tail: S).** Text.",
      "- **P2, more (wave: B1).** Text.",
      "",
      "### Units",
      "",
      ...["A1", "A2", "A3", "S", "B1"].map((id) => `**${id} unit.** worker, opus, high.\n`),
    ].join("\n");
    assert.equal(phaseOverCap(plan, "P1", 3), null);
    assert.match(phaseOverCap(plan, "1", 2) ?? "", /^phase 1 runs 3 units at once, over this machine's unit cap of 2/);
    assert.equal(phaseOverCap(plan, "P2", 1), null);
    assert.equal(phaseOverCap(plan, "P9", 1), null);
  });
});
