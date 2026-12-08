import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { type GateInput, type GateReport, type GateSettings, retroGate } from "./retro-gate.ts";

/** A clean phase report: `DONE`, no incident. */
function report(phase: string, over: Partial<GateReport> = {}): GateReport {
  return { phase, outcome: "DONE", incidents: "none", ...over };
}

/** A small, quiet story (a planning and one phase, its report clean); `over` changes what a case needs. */
function story(over: Partial<GateInput> = {}): GateInput {
  return {
    small: true,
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

const SETTINGS: GateSettings = { skipRetro: false };
const SKIP = { kind: "skip", reason: "small story, no incident", log: "small story, no incident" };
const NOT_SMALL = { kind: "run", why: "not a small story" };

describe("retroGate", () => {
  it("skips a small story with no incident", () => assert.deepEqual(retroGate(story(), SETTINGS), SKIP));
  it("runs a story that is not small, however little it cost", () => {
    const spent = [
      { step: "planning", usd: 0.1 },
      { step: "phase P1", usd: 0.2 },
    ];
    assert.deepEqual(retroGate(story({ small: false, spent }), SETTINGS), NOT_SMALL);
  });
  it("runs a story that is not small with a step that has no cost recorded", () => {
    const spent = [{ step: "planning" }, { step: "phase P1", usd: 1.9 }];
    assert.deepEqual(retroGate(story({ small: false, spent }), SETTINGS), NOT_SMALL);
  });
  it("skips a small story with a step that has no cost recorded", () => {
    const spent = [{ step: "planning" }, { step: "phase P1", usd: 1.9 }];
    assert.deepEqual(retroGate(story({ spent }), SETTINGS), SKIP);
  });
  it("skips a story that is not small under skipRetro", () => {
    assert.deepEqual(retroGate(story({ small: false }), { skipRetro: true }), { kind: "skip", reason: "skipRetro", log: "skipRetro in the settings file" });
  });
  it("skips under skipRetro, even over an incident", () => {
    const verdict = retroGate(story({ stops: 2, reports: [report("P1", { outcome: "PARTIAL" })] }), { skipRetro: true });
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
