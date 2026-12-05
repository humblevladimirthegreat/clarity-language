import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { DEFAULT_UNIT_CAP, overCap, phaseOverCap, unitCap } from "./unit-cap.ts";

describe("unit cap", () => {
  it("reads AGEBEN_MAX_UNITS, 4 when it is unset or empty", () => {
    assert.equal(unitCap({}), DEFAULT_UNIT_CAP);
    assert.equal(DEFAULT_UNIT_CAP, 4);
    assert.equal(unitCap({ AGEBEN_MAX_UNITS: "" }), 4);
    assert.equal(unitCap({ AGEBEN_MAX_UNITS: " 8 " }), 8);
  });

  it("refuses a value that is not a whole number of at least 1", () => {
    for (const bad of ["0", "-2", "6.5", "eight", "08"]) assert.throws(() => unitCap({ AGEBEN_MAX_UNITS: bad }), /AGEBEN_MAX_UNITS must be a whole number/);
  });

  it("names a wave over the cap, and passes one at or under it", () => {
    assert.equal(overCap("P1", 4, 4), null);
    assert.equal(overCap("P2", 6, 4), "phase P2 runs 6 units at once, over this machine's unit cap of 4 (AGEBEN_MAX_UNITS, default 4)");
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
