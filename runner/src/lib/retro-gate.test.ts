import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { type GateInput, type GateReport, type GateSettings, type GateVerdict, retroGate } from "./retro-gate.ts";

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
    ranFar: false,
    ...over,
  };
}

const SKIP: GateVerdict = { kind: "skip", reason: "one phase, no incident", log: "done in one phase, no incident" };
const run = (why: string): GateVerdict => ({ kind: "run", why });

describe("retroGate", () => {
  it("skips a quiet one-phase story, or any under skipRetro, and runs the rest", () => {
    const resumed = [
      { step: "phase 1", usd: 3, sessionBuild: true as const },
      { step: "phase 2", usd: 1, sessionBuild: true as const },
    ];
    const cases: [string, GateInput, GateSettings, GateVerdict][] = [
      ["one phase, no incident", story(), { skipRetro: false }, SKIP],
      ["skipRetro, even over an incident", story({ phases: 3, stops: 2, reports: [report("1", { outcome: "HANDOFF" })] }), { skipRetro: true }, { kind: "skip", reason: "skipRetro", log: "skipRetro in the runner's settings" }],
      ["more than one phase", story({ phases: 2, reports: [report("1"), report("2")] }), { skipRetro: false }, run("2 phases ran")],
      ["a stop", story({ stops: 1 }), { skipRetro: false }, run("a stop was recorded")],
      ["a phase run again as a rest", story({ spent: [...story().spent, { step: "phase 1", usd: 0.5 }] }), { skipRetro: false }, run("phase 1 ran more than once")],
      ["a report PARKED", story({ reports: [report("1", { outcome: "PARKED" })] }), { skipRetro: false }, run("phase 1 ended PARKED")],
      ["a report naming incidents", story({ reports: [report("1", { incidents: "a leaf was restarted" })] }), { skipRetro: false }, run("phase 1's report names incidents: a leaf was restarted")],
      ["a report with no Incidents line", story({ reports: [report("1", { incidents: null })] }), { skipRetro: false }, run("phase 1's report has no Incidents line")],
      ["Incidents none in any case and spacing", story({ reports: [report("1", { incidents: "  None " })] }), { skipRetro: false }, SKIP],
      ["a phase step with no report", story({ reports: [] }), { skipRetro: false }, run("phase 1 has no report")],
      ["an older story's carryover", story({ carryover: true }), { skipRetro: false }, run("an older planner handed back a carryover")],
      ["one quiet phase on a size of 3: it ran far from its size", story({ ranFar: true }), { skipRetro: false }, run("it ran far from its size")],
      ["skipRetro over a story that ran far", story({ ranFar: true }), { skipRetro: true }, { kind: "skip", reason: "skipRetro", log: "skipRetro in the runner's settings" }],
      ["a session build landed in one go, with no report", story({ spent: [{ step: "phase 1", usd: 3, sessionBuild: true }], reports: [] }), { skipRetro: false }, SKIP],
      ["a session build stopped and resumed", story({ spent: resumed, reports: [] }), { skipRetro: false }, run("the session build was stopped and resumed")],
    ];
    assert.deepEqual(
      cases.map(([name, input, settings]) => [name, retroGate(input, settings)]),
      cases.map(([name, , , verdict]) => [name, verdict]),
    );
  });
});
