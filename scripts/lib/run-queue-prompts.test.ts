import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { auditorPrompt, drillFixPrompt, retroPrompt } from "./run-queue-prompts.ts";

describe("retroPrompt", () => {
  const sessions = ["s-1", "p-1"];
  const inefficient = ["alpha-phase-1.md: none"];
  const sameFix = ["alpha-phase-1.md: root-cause/splices.md"];
  const spent = "alpha cost $3.10: phase 1 $1.50, phase 2 $1.60";

  it("names the retro pack in place of the session list, and the model overrides it ran under", () => {
    const prompt = retroPrompt("alpha", sessions, inefficient, sameFix, spent, "tmp/state/full-runs/alpha-retro-pack.md", { opus: "fable", sonnet: "haiku" }, null);
    assert.ok(prompt.includes("Measurement and ledger triage: tmp/state/full-runs/alpha-retro-pack.md; read it first"), prompt);
    assert.ok(!prompt.includes("Session ids"), prompt);
    assert.ok(prompt.includes(`Each step's cost: ${spent}`) && prompt.includes("1. alpha-phase-1.md: none"), prompt);
    assert.ok(prompt.includes("Same fix again lines of the phase reports, the root-cause ideas their owners wrote:\n1. alpha-phase-1.md: root-cause/splices.md"), prompt);
    assert.ok(prompt.includes("The runner's `modelOverrides` setting was `opus=fable sonnet=haiku`: the phase owners on the default tier, their subagents and the checker defaults ran each alias on the left as the one on the right, so read their spend at the prices of the model they ran on."), prompt);
  });

  it("lists the sessions when there is no pack, and no model overrides", () => {
    const prompt = retroPrompt("alpha", sessions, inefficient, sameFix, spent, null, {}, null);
    assert.ok(prompt.includes("Session ids (phase owners, merger): s-1, p-1"), prompt);
    assert.ok(!prompt.includes("Measurement and ledger triage"), prompt);
    assert.ok(prompt.includes("The runner's `modelOverrides` setting was empty: every model ran as it resolved."), prompt);
  });

  it("names the candidates and phase 1's Resized line when the story ran far from its size, and none otherwise", () => {
    const candidates = ["alpha: first estimate 2, map forecast 5, ran 6: it ran far from its size (over)", "open stories of epic e.md:", "  beta  size 2, ratio 6"];
    const far = retroPrompt("alpha", sessions, inefficient, sameFix, spent, null, {}, { candidates, resized: "2 to 5, call chains in three engines" });
    assert.ok(far.includes(`\`npm run backlog -- resize-candidates alpha\` printed:\n${candidates.join("\n")}\nAdd \`--all\``), far);
    assert.ok(far.includes("Phase 1's Resized line: 2 to 5, call chains in three engines"), far);
    const near = retroPrompt("alpha", sessions, inefficient, sameFix, spent, null, {}, null);
    assert.ok(near.includes("The story did not run far from its size: resize no story.") && !near.includes("resize-candidates"), near);
  });
});

describe("drillFixPrompt", () => {
  it("gives a case each for a difference the story meant, one main brought in, and any other, in that order", () => {
    const cases = drillFixPrompt("alpha", "/wt/alpha", "/wt/alpha/result.json").split("\n\n").flatMap((line) => /^- (A difference [^,(]+[^,( ]|Any other)/.exec(line)?.[1] ?? []);
    assert.deepEqual(cases, ["A difference the story meant", "A difference `main` brought in", "Any other"]);
  });
});

describe("auditorPrompt", () => {
  it("names the epic, the refill and each story it added", () => {
    const prompt = auditorPrompt("opt.md", "opt-refill-2026-12-10", ["a", "b"], "/wt");
    assert.ok(prompt.includes("the refill `opt-refill-2026-12-10` of the standing epic `opt.md`") && prompt.includes("`a`, `b`"), prompt);
  });
});
