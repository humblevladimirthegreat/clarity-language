import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { describe, it } from "node:test";

import type { CallResult } from "../models/adapters/claude-cli.js";
import type { Cost, Terms } from "./cost.js";
import { OverCapError } from "./spending.js";
import { costliestFamilies, PROPOSALS_SCHEMA, proposalLine, readProposals, structuralProposals, type FamilyBrief, type StructuralCall } from "./structural.js";

const recorded = JSON.parse(readFileSync(new URL("./structural-reply.json", import.meta.url), "utf8")) as CallResult;
const terms = (t: Partial<Terms>): Terms => ({ exceptions: 0, rules: 0, inventory: 0, speaker: 0, listener: 0, singability: 0, ...t });
const brief = (family: string, rows = "[]"): FamilyBrief => ({ family, terms: terms({ exceptions: 4 }), rows, exceptions: ["wordRule r.e: not on x"] });
const cost = (name: string, t: Partial<Terms>): Cost => ({ name, searchable: true, terms: terms(t) }) as Cost;

describe("design-search structural audit", () => {
  it("guards the spend, calls once per family, and reads the recorded reply's proposals", async () => {
    const lines: string[] = [];
    const asked: object[] = [];
    const call: StructuralCall = async (_system, prompt, schema) => {
      lines.push("call");
      asked.push(schema);
      assert.match(prompt, /family knowing/);
      return recorded;
    };
    const { proposals, estimate, spent } = await structuralProposals([brief("knowing")], { call, overCap: false, log: (l) => lines.push(l) });
    assert.equal(proposals.length, 2);
    assert.ok(proposals.every((p) => p.family === "knowing" && p.lowers.includes("exceptions")));
    assert.deepEqual(asked, [PROPOSALS_SCHEMA]);
    assert.equal(spent, recorded.cost);
    assert.ok(estimate > 0);
    const at = (re: RegExp) => lines.findIndex((l) => re.test(l));
    assert.ok(at(/estimated \$/) >= 0 && at(/estimated \$/) < lines.indexOf("call"));
    assert.match(lines.at(-1)!, /spent \$0\.04, estimated/);
  });

  it("refuses an estimate over the cap with no call made", async () => {
    const big = brief("knowing", "x".repeat(1_000_000));
    let called = false;
    const call: StructuralCall = async () => ((called = true), recorded);
    await assert.rejects(structuralProposals(Array(400).fill(big), { call, overCap: false, log: () => {} }), OverCapError);
    assert.equal(called, false);
  });

  it("throws on a reply that does not match the schema, naming the family", () => {
    assert.throws(() => readProposals({ ...recorded, structured: { ideas: [] } }, "knowing"), /knowing: holds no proposals/);
    assert.throws(() => readProposals({ ...recorded, structured: { proposals: [{ title: "t", move: "m", why: "w", lowers: ["beauty"] }] } }, "knowing"), /knowing.*lowers/);
  });

  it("orders families by the ranked terms in order, ties by name", () => {
    const fams = [cost("b", { exceptions: 2, rules: 1 }), cost("a", { exceptions: 2, rules: 1 }), cost("c", { exceptions: 2, rules: 5 }), cost("d", { exceptions: 9 })];
    assert.deepEqual(costliestFamilies(fams).map((f) => f.name), ["d", "c", "a"]);
  });

  it("prints a proposal as unverified, with its family", () => {
    const [p] = readProposals(recorded, "knowing");
    assert.match(proposalLine(p!), /^unverified structural move on knowing: /);
    assert.match(proposalLine(p!, true), /^built and passed: structural move on knowing: /);
  });
});
