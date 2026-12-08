import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { type GateInput, type GateReport, type GateSettings, retroGate } from "./retro-gate.ts";

/** A clean phase report: `DONE`, no incident. */
function report(phase: string, over: Partial<GateReport> = {}): GateReport {
  return { phase, outcome: "DONE", incidents: "none", ...over };
}

/** A small, quiet story ($3.10 over a planning and one phase, its report clean); `over` changes what a case needs. */
function story(over: Partial<GateInput> = {}): GateInput {
  return {
    spent: [
      { step: "planning", usd: 1.2 },
      { step: "phase P1", usd: 1.9 },
    ],
    stops: 0,
    carryover: false,
    reports: [report("P1")],
    ...over,
  };
}

const SETTINGS: GateSettings = { retroMinUsd: 10, skipRetro: false };
const SKIP = { kind: "skip", reason: "small: $3.10, no incident", log: "small: $3.10 < $10, no incident" };

describe("retroGate", () => {
  it("skips a small story with no incident", () => assert.deepEqual(retroGate(story(), SETTINGS), SKIP));
  it("runs a story over the minimum", () => {
    const spent = [
      { step: "planning", usd: 4.4 },
      { step: "phase P1", usd: 8 },
    ];
    assert.deepEqual(retroGate(story({ spent }), SETTINGS), { kind: "run", why: "$12.40 ≥ $10" });
  });
  it("runs a story exactly at the minimum", () => {
    const spent = [
      { step: "planning", usd: 3.3 },
      { step: "phase P1", usd: 3.3 },
      { step: "audit", usd: 3.4, shared: true },
    ];
    assert.deepEqual(retroGate(story({ spent }), SETTINGS), { kind: "run", why: "$10.00 ≥ $10" });
  });
  it("prints the minimum as its settings number", () => {
    assert.deepEqual(retroGate(story(), { retroMinUsd: 12.5, skipRetro: false }), {
      kind: "skip",
      reason: "small: $3.10, no incident",
      log: "small: $3.10 < $12.5, no incident",
    });
  });
  it("runs every retro when the gate is off", () => {
    assert.deepEqual(retroGate(story(), { retroMinUsd: 0, skipRetro: false }), { kind: "run", why: "the gate is off" });
  });
  it("runs when a step has no cost recorded", () => {
    const spent = [{ step: "planning" }, { step: "phase P1", usd: 1.9 }];
    assert.deepEqual(retroGate(story({ spent }), SETTINGS), { kind: "run", why: "a step has no cost recorded" });
  });
  it("skips under skipRetro, even over an incident", () => {
    const verdict = retroGate(story({ stops: 2, reports: [report("P1", { outcome: "PARTIAL" })] }), { retroMinUsd: 10, skipRetro: true });
    assert.deepEqual(verdict, { kind: "skip", reason: "skipRetro", log: "skipRetro in the settings file" });
  });

  const unusual: [string, Partial<GateInput>, string][] = [
    ["a stop", { stops: 1 }, "a stop was recorded"],
    ["a repeated planning", { spent: [...story().spent, { step: "planning", usd: 0.5 }] }, "planning ran more than once"],
    ["a phase run again as a rest", { spent: [...story().spent, { step: "phase P1", usd: 0.5 }] }, "phase P1 ran more than once"],
    ["a report PARTIAL", { reports: [report("P1", { outcome: "PARTIAL" })] }, "phase P1 ended PARTIAL"],
    [
      "a report naming a continuation",
      { reports: [report("P1", { incidents: "a continuation of A1 was briefed" })] },
      "phase P1's report names incidents: a continuation of A1 was briefed",
    ],
    ["a report with no Incidents line", { reports: [report("P1", { incidents: null })] }, "phase P1's report has no Incidents line"],
    ["a phase step with no report", { reports: [] }, "phase P1 has no report"],
    ["a carryover", { carryover: true }, "the planner handed back a carryover"],
  ];
  for (const [name, over, why] of unusual) {
    it(`runs a small story on ${name}`, () => assert.deepEqual(retroGate(story(over), SETTINGS), { kind: "run", why }));
  }

  it("reads Incidents none whatever its case and spaces", () => {
    assert.deepEqual(retroGate(story({ reports: [report("P1", { incidents: "  None " })] }), SETTINGS), SKIP);
  });
});
