import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { auditorPrompt, retroPrompt } from "./run-queue-prompts.ts";

describe("retroPrompt", () => {
  const sessions = ["s-1", "p-1"];
  const inefficient = ["alpha-phase-1.md: none"];
  const sameFix = ["alpha-phase-1.md: root-cause/splices.md"];
  const spent = "alpha cost $3.10: phase 1 $1.50, phase 2 $1.60";

  it("names the retro pack in place of the session list, and the fable override on", () => {
    const prompt = retroPrompt("alpha", sessions, inefficient, sameFix, spent, "tmp/state/full-runs/alpha-retro-pack.md", true);
    assert.ok(prompt.includes("Measurement and ledger triage: tmp/state/full-runs/alpha-retro-pack.md; read it first"), prompt);
    assert.ok(!prompt.includes("Session ids"), prompt);
    assert.ok(prompt.includes(`Each step's cost: ${spent}`) && prompt.includes("1. alpha-phase-1.md: none"), prompt);
    assert.ok(prompt.includes("Same fix again lines of the phase reports, the root-cause ideas their owners wrote:\n1. alpha-phase-1.md: root-cause/splices.md"), prompt);
    assert.ok(prompt.includes("The runner's `fableOverride` setting was on: the phase owners, their `opus` subagents and the checker defaults ran on `fable`, so read their spend at Fable prices."), prompt);
  });

  it("lists the sessions when there is no pack, and the fable override off", () => {
    const prompt = retroPrompt("alpha", sessions, inefficient, sameFix, spent, null, false);
    assert.ok(prompt.includes("Session ids (phase owners, merger): s-1, p-1"), prompt);
    assert.ok(!prompt.includes("Measurement and ledger triage"), prompt);
    assert.ok(prompt.includes("The runner's `fableOverride` setting was off."), prompt);
  });
});

describe("auditorPrompt", () => {
  it("names the epic, the refill and each story it added", () => {
    const prompt = auditorPrompt("opt.md", "opt-refill-2026-12-10", ["a", "b"], "/wt");
    assert.ok(prompt.includes("the refill `opt-refill-2026-12-10` of the standing epic `opt.md`") && prompt.includes("`a`, `b`"), prompt);
  });
});
