import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { auditOrder, parseRulings, RULINGS_HEADER, rulingLine, rulingTargets } from "./rulings.js";
import type { GrammarFile } from "./types.js";

const file: GrammarFile = {
  file: "src/grammar/fixture-family.ts",
  wordRules: [
    {
      id: "fixture.rule",
      feature: "f",
      status: "closed",
      decision: "D-58",
      exceptions: [{ id: "fixture.rule.x", status: "open", slot: { letters: ["z"], endings: ["l"] }, note: "No job yet" }],
      accept: [],
      reject: [],
    },
  ],
};
const targets = rulingTargets([file]);
const hasTarget = (t: string) => targets.has(t) || t === "holder.md#seam";
const row = (...cells: string[]) => cells.join("\t");

describe("agent rulings ledger", () => {
  it("names word rules and their exceptions as targets", () => {
    assert.deepEqual([...targets], ["fixture.rule", "fixture.rule.x"]);
  });

  it("parses a line and skips comments, blanks and a line a union merge doubled", () => {
    const line = row("2026-12-04", "plan.md", "fixture.rule", "no-reading", "medium", "", "", "open row for a second seam");
    const { rulings, problems } = parseRulings([...RULINGS_HEADER, line, "", line].join("\n"), hasTarget);
    assert.deepEqual(problems, []);
    assert.equal(rulings.length, 1);
    assert.equal(rulingLine(rulings[0]!), "unreviewed no-reading (medium) fixture.rule: open row for a second seam (plan.md, 2026-12-04)");
  });

  it("reports each wrong cell with its line", () => {
    const text = [
      row("2026-12-04", "plan.md", "fixture.rule", "no-reading", "medium", ""),
      row("4 Dec", "plan", "no.such.row", "guess", "sure", "big", "soon", " "),
    ].join("\n");
    const { rulings, problems } = parseRulings(text, hasTarget);
    assert.equal(rulings.length, 0);
    assert.deepEqual(
      problems.map((p) => `${p.line} ${p.message.split(" ")[0]}`),
      ["1 6", "2 date", "2 plan", "2 target", "2 rule", "2 confidence", "2 marks", "2 reviewed", "2 the"],
    );
  });

  it("requires the marks the policy fixes", () => {
    const text = [
      row("2026-12-04", "plan.md", "fixture.rule", "loosen-page", "high", "", "", "both orders allowed"),
      row("2026-12-04", "plan.md", "fixture.rule", "precedent", "high", "flagged", "", "a prefix takes a free number's body"),
      row("2026-12-04", "plan.md", "fixture.rule", "meaning", "low", "", "", "a slight lean"),
      row("2026-12-04", "plan.md", "fixture.rule", "rule-covers", "medium", "tentative", "", "tripwire: a reject witness parses"),
    ].join("\n");
    assert.deepEqual(
      parseRulings(text, hasTarget).problems.map((p) => p.message),
      ["a loosen-page ruling is marked flagged", "a precedent ruling is marked load-bearing", "a low-confidence ruling is marked flagged", "a tentative ruling is marked flagged"],
    );
  });

  it("orders the audit: load-bearing, flagged, the rest, then what is reviewed", () => {
    const text = [
      row("2026-12-01", "plan.md", "fixture.rule", "page-wins", "high", "", "2026-12-09", "reviewed"),
      row("2026-12-02", "plan.md", "fixture.rule", "name", "high", "", "", "plain"),
      row("2026-12-03", "plan.md", "holder.md#seam", "loosen-page", "medium", "flagged", "", "flagged"),
      row("2026-12-04", "plan.md", "fixture.rule.x", "precedent", "medium", "load-bearing,flagged", "", "load-bearing"),
    ].join("\n");
    const { rulings, problems } = parseRulings(text, hasTarget);
    assert.deepEqual(problems, []);
    assert.deepEqual(auditOrder(rulings).map((r) => r.note), ["load-bearing", "flagged", "plain", "reviewed"]);
  });
});
