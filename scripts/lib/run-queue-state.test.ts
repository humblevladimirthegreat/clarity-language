import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { nextPhase, planPhases } from "./run-queue-state.ts";

/**
 * The `### Phases` section of `grammar-tables-feelings-topic.md` after its P2 (commit `838921536`, P3 trimmed): the
 * folded `Done` bullet reads as a phase P1 with no units, which made the runner relaunch P1.
 */
const FOLDED = `### Phases

- **P1 Surveys** and **P2 The four row files.** Done 2026-12-05. What they settled is under *Settled in P1 and P2*.
- **P3 The engines and the end.** Units: E1, E2.
`;

/** A plain plan of three phases of two units each. */
const THREE = ["### Phases", "", ...[1, 2, 3].map((n) => `- **P${n}, part ${n}.** Units: U${n}a, U${n}b.`), ""].join("\n");

describe("nextPhase", () => {
  it("reads the folded Done bullet as a phase with no units", () => {
    assert.deepEqual(
      planPhases(FOLDED).map((p) => [p.name, p.units]),
      [
        ["P1", 0],
        ["P3", 2],
      ],
    );
  });

  it("skips a phase with no units and the phases the story finished", () => {
    const phases = planPhases(FOLDED);
    assert.equal(nextPhase(phases, ["P1", "P2"])?.name, "P3");
    assert.equal(nextPhase(phases, ["P2"])?.name, "P3");
    assert.equal(nextPhase(phases, ["P1", "P2", "P3"]), undefined);
  });

  it("takes only the phases past `after` when the list holds it, else from the start", () => {
    const phases = planPhases(THREE);
    assert.deepEqual(
      phases.map((p) => p.units),
      [2, 2, 2],
    );
    assert.equal(nextPhase(phases, [], "P1")?.name, "P2");
    assert.equal(nextPhase(phases, [], "P0")?.name, "P1");
    assert.equal(nextPhase(phases, ["P1"])?.name, "P2");
  });
});
