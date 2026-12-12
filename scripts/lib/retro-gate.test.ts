import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { type GateInput, type GateReport, type GateSettings, retroGate } from "./retro-gate.ts";

/** A clean phase report: `DONE`, no incident. */
function report(phase: string, over: Partial<GateReport> = {}): GateReport {
  return { phase, outcome: "DONE", incidents: "none", ...over };
}

/** A quiet story done in one phase, its report clean; `over` changes what a case needs. */
function story(over: Partial<GateInput> = {}): GateInput {
  return {
    phases: 1,
    spent: [
      { step: "phase 1", usd: 1.9 },
      { step: "rebase before phase 1", usd: 0.1 },
    ],
    stops: 0,
    carryover: false,
    reports: [report("1")],
    ...over,
  };
}

const SETTINGS: GateSettings = { skipRetro: false };
const SKIP = { kind: "skip", reason: "one phase, no incident", log: "done in one phase, no incident" };
const TWO_PHASES = { kind: "run", why: "2 phases ran" };

describe("retroGate", () => {
  it("skips a story done in one phase with no incident", () => assert.deepEqual(retroGate(story(), SETTINGS), SKIP));
  it("runs a story that ran more than one phase, however little it cost", () => {
    const spent = [
      { step: "phase 1", usd: 0.1 },
      { step: "phase 2", usd: 0.2 },
    ];
    assert.deepEqual(retroGate(story({ phases: 2, spent, reports: [report("1"), report("2")] }), SETTINGS), TWO_PHASES);
  });
  it("skips a one-phase story with a step that has no cost recorded", () => {
    const spent = [{ step: "phase 1" }];
    assert.deepEqual(retroGate(story({ spent }), SETTINGS), SKIP);
  });
  it("skips a story of several phases under skipRetro", () => {
    assert.deepEqual(retroGate(story({ phases: 3 }), { skipRetro: true }), { kind: "skip", reason: "skipRetro", log: "skipRetro in the runner's settings" });
  });
  it("skips under skipRetro, even over an incident", () => {
    const verdict = retroGate(story({ stops: 2, reports: [report("1", { outcome: "HANDOFF" })] }), { skipRetro: true });
    assert.deepEqual(verdict, { kind: "skip", reason: "skipRetro", log: "skipRetro in the runner's settings" });
  });

  const unusual: [string, Partial<GateInput>, string][] = [
    ["a stop", { stops: 1 }, "a stop was recorded"],
    ["a phase run again as a rest", { spent: [...story().spent, { step: "phase 1", usd: 0.5 }] }, "phase 1 ran more than once"],
    ["a report PARKED", { reports: [report("1", { outcome: "PARKED" })] }, "phase 1 ended PARKED"],
    [
      "a report naming a continuation",
      { reports: [report("1", { incidents: "a leaf was restarted" })] },
      "phase 1's report names incidents: a leaf was restarted",
    ],
    ["a report with no Incidents line", { reports: [report("1", { incidents: null })] }, "phase 1's report has no Incidents line"],
    ["a phase step with no report", { reports: [] }, "phase 1 has no report"],
    ["an older story's carryover", { carryover: true }, "an older planner handed back a carryover"],
  ];
  for (const [name, over, why] of unusual) {
    it(`runs a one-phase story on ${name}`, () => assert.deepEqual(retroGate(story(over), SETTINGS), { kind: "run", why }));
  }

  it("skips an interactive build landed in one go: its entry needs no phase report", () => {
    assert.deepEqual(retroGate(story({ spent: [{ step: "phase 1", usd: 3, interactive: true }], reports: [] }), SETTINGS), SKIP);
  });
  it("runs an interactive build stopped and resumed", () => {
    const spent = [
      { step: "phase 1", usd: 3, interactive: true as const },
      { step: "phase 2", usd: 1, interactive: true as const },
    ];
    assert.deepEqual(retroGate(story({ spent, reports: [] }), SETTINGS), { kind: "run", why: "the interactive build was stopped and resumed" });
  });

  it("reads Incidents none whatever its case and spaces", () => {
    assert.deepEqual(retroGate(story({ reports: [report("1", { incidents: "  None " })] }), SETTINGS), SKIP);
  });
});
