import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { phaseUnitIds, phaseUnits, planPhases, type RunPhase } from "./old-plans.ts";

/** An old plan's phases after its P2: the folded `Done` bullet reads as a phase P1 with no units. */
const FOLDED = `### Phases

- **P1 Surveys** and **P2 The four row files.** Done 2026-12-05. What they settled is under *Settled in P1 and P2*.
- **P3 The engines and the end.** Units: E1, E2.
`;

/** An old plan whose last phase its conductor did alone. */
const END_ALONE = `### Phases

- **P3 The end.** No unit: the conductor does [the end](#the-end). This is the last phase.
`;

describe("old plans", () => {
  it("reads the folded Done bullet as a folded phase, and a phase with units by its wave and tail", () => {
    assert.deepEqual(planPhases(FOLDED), [
      { name: "P1", kind: "folded" },
      { name: "P3", kind: "units", units: 2, wave: 2 },
    ]);
    assert.deepEqual(planPhases(["### Phases", "", "- **P1 The end.** No wave; Tail: S1.", ""].join("\n")), [{ name: "P1", kind: "units", units: 1, wave: 0 }]);
  });

  it("reads a phase that said it had no unit, and counts each phase's units", () => {
    const phases = planPhases(END_ALONE);
    assert.deepEqual(phases, [{ name: "P3", kind: "conductor" }]);
    assert.deepEqual([...planPhases(FOLDED), ...phases].map(phaseUnits), [0, 2, 0]);
  });

  it("names a phase's unit ids, wave then tail, and none for a phase the plan does not list", () => {
    const two = ["### Phases", "", "- **P1, part 1.** Units: A1, A2.", "- **P2, part 2.** Units: B1. Tail: B2.", ""].join("\n");
    assert.deepEqual(phaseUnitIds(two, "P1"), ["A1", "A2"]);
    assert.deepEqual(phaseUnitIds(two, "2"), ["B1", "B2"]);
    assert.deepEqual(phaseUnitIds(two, "P9"), []);
  });

  it("refuses a phase kind it does not know, as from a cast", () => {
    assert.throws(() => phaseUnits({ name: "P1", kind: "odd" } as unknown as RunPhase), /unexpected phase kind/);
  });
});
