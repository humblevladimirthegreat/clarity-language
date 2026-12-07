import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { type PlanAsk, type PlannerPromptArgs, plannerPrompt } from "./run-queue-prompts.ts";

const args: PlannerPromptArgs = {
  story: { id: "second", epic: null },
  previous: null,
  settings: { phasePrice: 5, ceiling: 90 },
  unitCap: 4,
  ask: { mode: "plan", maxPhases: 3, fresh: false },
  cwd: "/wt",
  result: "/wt/r.json",
};

const other = { id: "first", plan: "/wt-first/docs/plans/active/first.md", footprint: ["scripts/lib/a.ts", "docs/meta/"] };

describe("plannerPrompt beside a story under way", () => {
  it("names the other story, its plan and its footprint, and the overlaps result", () => {
    const prompt = plannerPrompt({ ...args, other });
    assert.match(prompt, /Story `first` is under way in the other slot, with its plan at `\/wt-first\/docs\/plans\/active\/first\.md`/);
    assert.match(prompt, /its footprint `scripts\/lib\/a\.ts`, `docs\/meta\/`\./);
    assert.match(prompt, /Keep this plan's \*\*May edit\*\* lines off those paths and off the hub list/);
    assert.match(prompt, /"overlaps": true, "paths": \[/);
  });

  it("leaves the prompt unchanged without it", () => {
    const plain = plannerPrompt(args);
    assert.equal(plannerPrompt({ ...args, other: null }), plain);
    assert.doesNotMatch(plain, /other slot|overlaps/);
  });

  it("is ignored by the revise and trim modes", () => {
    const asks: PlanAsk[] = [
      { mode: "revise", maxPhases: 3, fresh: false, issues: ["x"] },
      { mode: "revise", maxPhases: 3, fresh: false, issues: ["x"], resumed: true },
      { mode: "trim", maxPhases: 3, fresh: false, issues: ["x"] },
    ];
    for (const ask of asks) assert.equal(plannerPrompt({ ...args, ask, other }), plannerPrompt({ ...args, ask }));
  });
});
