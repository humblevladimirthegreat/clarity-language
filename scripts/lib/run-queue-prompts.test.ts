import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { type PlanAsk, type PlannerPromptArgs, type PlanPrices, plannerPrompt, retroPrompt } from "./run-queue-prompts.ts";

const prices: PlanPrices = {
  units: [
    { model: "fable", runsOn: "fable", points: 0.2 },
    { model: "opus", runsOn: "opus", points: 0.1 },
    { model: "sonnet", runsOn: "sonnet", points: 0.05 },
    { model: "haiku", runsOn: "haiku", points: 0.01 },
  ],
  conductor: { model: "opus", points: 0.15 },
};

const args: PlannerPromptArgs = {
  story: { id: "second", epic: null },
  previous: null,
  settings: { ceiling: 90 },
  prices,
  unitCap: 4,
  ask: { mode: "plan", room: 3, fresh: false },
  cwd: "/wt",
  result: "/wt/r.json",
};

const other = { id: "first", plan: "/wt-first/docs/plans/active/first.md", footprint: ["scripts/lib/a.ts", "docs/meta/"] };
const third = { id: "third", plan: "/wt-third/docs/plans/ready/third.md", footprint: ["scripts/lib/b.ts"] };

describe("plannerPrompt beside a story under way", () => {
  it("names the other story, its plan and its footprint, and the overlaps result", () => {
    const prompt = plannerPrompt({ ...args, others: [other] });
    assert.match(prompt, /Story `first` is under way in another slot, with its plan at `\/wt-first\/docs\/plans\/active\/first\.md`/);
    assert.match(prompt, /its footprint `scripts\/lib\/a\.ts`, `docs\/meta\/`\./);
    assert.match(prompt, /Keep this plan's \*\*May edit\*\* lines off those paths and off the hub list/);
    assert.match(prompt, /"overlaps": true, "paths": \[/);
    assert.match(prompt, /holds the plan until `first` merges\./);
  });

  it("names each plan under way when two are", () => {
    const prompt = plannerPrompt({ ...args, others: [other, third] });
    assert.match(prompt, /Story `first` is under way in another slot, with its plan at `\/wt-first\/docs\/plans\/active\/first\.md` and its footprint `scripts\/lib\/a\.ts`, `docs\/meta\/`\. Story `third` is under way in another slot, with its plan at `\/wt-third\/docs\/plans\/ready\/third\.md` and its footprint `scripts\/lib\/b\.ts`\. Keep this plan's/);
    assert.match(prompt, /holds the plan until the first story under way whose plan they touch merges\./);
    assert.equal(prompt.match(/Keep this plan's/g)?.length, 1);
  });

  it("leaves the prompt unchanged without it", () => {
    const plain = plannerPrompt(args);
    assert.equal(plannerPrompt({ ...args, others: [] }), plain);
    assert.doesNotMatch(plain, /other slot|overlaps/);
  });

  it("is ignored by the revise and trim modes", () => {
    const asks: PlanAsk[] = [
      { mode: "revise", room: 3, fresh: false, issues: ["x"] },
      { mode: "revise", room: 3, fresh: false, issues: ["x"], resumed: true },
      { mode: "trim", room: 3, fresh: false, issues: ["x"] },
    ];
    for (const ask of asks) assert.equal(plannerPrompt({ ...args, ask, others: [other, third] }), plannerPrompt({ ...args, ask }));
  });
});

describe("plannerPrompt's budget", () => {
  it("states the room in calculated points, the ceiling, each model's unit price, the conductor price and the phase forecast", () => {
    const prompt = plannerPrompt({ ...args, ask: { mode: "plan", room: 12.5, fresh: false } });
    assert.ok(
      prompt.includes(
        "Budget: a room of 12.50 pts in calculated points, what is left under the 90% ceiling of the 7-day window once the current reading, what the other stories under way still forecast and the planning price are taken off. The runner prices one unit by the model its agent line names: fable 0.20 pts, opus 0.10 pts, sonnet 0.05 pts, haiku 0.01 pts; one phase's conductor, on opus, at 0.15 pts. A phase forecasts at its conductor plus its units, plus a quarter, and the plan's phases together must fit the room.",
      ),
      prompt,
    );
    assert.doesNotMatch(prompt, /phases \(each forecast at|fresh window/);
  });

  it("prices an opus unit at the fable price while the override is on", () => {
    const fable: PlanPrices = { units: prices.units.map((u) => (u.model === "opus" ? { model: "opus", runsOn: "fable", points: 0.2 } : u)), conductor: { model: "fable", points: 0.3 } };
    const prompt = plannerPrompt({ ...args, prices: fable });
    assert.ok(prompt.includes("fable 0.20 pts, opus 0.20 pts (runs on fable), sonnet 0.05 pts"), prompt);
    assert.ok(prompt.includes("one phase's conductor, on fable, at 0.30 pts."), prompt);
  });

  it("plans for a fresh window when less than one phase fits", () => {
    const prompt = plannerPrompt({ ...args, ask: { mode: "plan", room: 85, fresh: true } });
    assert.ok(prompt.includes("so plan for a fresh window: a room of 85.00 pts, the 90% ceiling of the 7-day window less the planning price. The runner will stop before running it. The runner prices one unit"), prompt);
  });

  it("keeps the budget and the unit cap in the resumed revision by reference", () => {
    const prompt = plannerPrompt({ ...args, ask: { mode: "revise", room: 3, fresh: false, issues: ["x"], resumed: true } });
    assert.ok(prompt.includes("Your budget, the unit cap and the carryover and blocked rules stand as given above."), prompt);
    assert.doesNotMatch(prompt, /runner prices one unit/);
  });
});

describe("plannerPrompt's blocked rule", () => {
  it("asks for each decision in the result file's decisions, with its recommendation and confidence, and no edit of the story", () => {
    const prompt = plannerPrompt(args);
    assert.ok(prompt.includes('"outcome": "blocked", "decisions": [{ "text": "<the decision, in Markdown, with its options>", "recommendation": "<the option you recommend, or null>", "confidence": "high" | "medium" | "low" | null }'), prompt);
    assert.ok(prompt.includes("edit no epic and no story"), prompt);
    assert.ok(prompt.includes("The runner parks the story, which keeps it from being ready, in the backlog's store"), prompt);
    assert.doesNotMatch(prompt, /Open decisions|uncommitted|"blocking"/);
  });

  it("names the epic the runner parks for a story in one, and no move to refining/", () => {
    const prompt = plannerPrompt({ ...args, story: { id: "second", epic: "big" } });
    assert.ok(prompt.includes("The runner parks the epic `big.md`, which keeps every story of the epic from being ready"), prompt);
    assert.doesNotMatch(prompt, /refining/);
  });

  it("keeps the decisions in the resumed revision's result", () => {
    const prompt = plannerPrompt({ ...args, ask: { mode: "revise", room: 3, fresh: false, issues: ["x"], resumed: true } });
    assert.ok(prompt.includes("or the `blocked` result with its `decisions`, editing no epic and no story."), prompt);
  });
});

describe("retroPrompt", () => {
  const sessions = ["s-1", "p-1"];
  const inefficient = ["alpha-phase-P1.md: none"];
  const spent = "alpha cost $3.10: planning $1.50, phase P1 $1.60";

  it("names the retro pack in place of the session list", () => {
    const prompt = retroPrompt("alpha", sessions, inefficient, spent, "tmp/state/full-runs/alpha-retro-pack.md", false);
    assert.ok(prompt.includes("Measurement and ledger triage: tmp/state/full-runs/alpha-retro-pack.md; read it first"), prompt);
    assert.ok(!prompt.includes("Session ids"), prompt);
    assert.ok(prompt.includes(`Each step's cost: ${spent}`) && prompt.includes("1. alpha-phase-P1.md: none"), prompt);
  });

  it("lists the sessions when there is no pack", () => {
    const prompt = retroPrompt("alpha", sessions, inefficient, spent, null, false);
    assert.ok(prompt.includes("Session ids (planners, conductors, merger): s-1, p-1"), prompt);
    assert.ok(!prompt.includes("Measurement and ledger triage"), prompt);
  });

  it("names the fable override, on or off for the run", () => {
    const on = retroPrompt("alpha", sessions, inefficient, spent, null, true);
    assert.ok(on.includes("The runner's `fableOverride` setting was on: the conductors, their `opus` units and the checker defaults ran on `fable`, so read their spend at Fable prices."), on);
    const off = retroPrompt("alpha", sessions, inefficient, spent, null, false);
    assert.ok(off.includes("The runner's `fableOverride` setting was off."), off);
    assert.ok(!off.includes("Fable prices"), off);
  });
});
