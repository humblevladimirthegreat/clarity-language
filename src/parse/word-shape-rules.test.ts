// The shape rules generator (word-shape-rules.ts): each row written as the alternative it mirrors, its set parts from
// the inventory and its fields through `shapeFields`, and a refusal for a row it cannot write.
import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { defaultFormInventory, movedFormInventory } from "../forms/inventory.js";
import type { ShapeRow } from "../grammar/types.js";
import { GENERATED_SHAPE_RULES, renderShapeRules } from "./word-shape-rules.js";

const base = defaultFormInventory();

/** The rows of the generated rules with `rows` in place of a rule's own. */
const only = (rows: ShapeRow[]): ShapeRow[] => {
  const rule = rows[0]!.id.split(".")[0]!;
  return GENERATED_SHAPE_RULES.flatMap((name) => (name === rule ? rows : [{ id: `${name}.1`, shape: { parts: [{ name: "x", shape: "Ending" }], value: { given: "x" } } }]));
};

/** The text the generator writes for one rule. */
const ruleText = (rows: ShapeRow[], inventory = base): string => {
  const rule = rows[0]!.id.split(".")[0]!;
  return renderShapeRules(inventory, only(rows)).split("\n\n").find((text) => text.startsWith(`${rule}\n`))!;
};

describe("renderShapeRules", () => {
  it("writes the rules in their order, each row an alternative", () => {
    const rules = renderShapeRules(base).split("\n\n").map((text) => text.split("\n")[0]);
    assert.deepEqual(rules, GENERATED_SHAPE_RULES);
  });

  it("writes a set part as its members, longest first, each returning its code, and a name group through a label", () => {
    const rows: ShapeRow[] = [{
      id: "SeamVowel.1",
      shape: {
        parts: [{ name: "reach", set: "form.wordMark", jobs: ["approximateSeam", "compoundSeam"] }, { optional: { seq: [{ set: "form.wordMark", jobs: ["reachSeam"] }, { name: "plural", shape: "PluralSuffix" }] } }, { notFollowedBy: { rest: true } }],
        fields: { reach: { code: "reach" }, plural: { present: "plural" }, "family.kind": { constant: "x" } },
      },
    }];
    assert.equal(ruleText(rows), [
      "SeamVowel",
      '  = reach:("mx" { return "mx"; } / "x" { return "x"; }) _g1:(("th" { return "th"; }) plural:PluralSuffix { return { plural: plural }; })? WordEnd',
      '    { return shapeFields([["reach", reach], ["plural", (_g1?.plural != null)], ["family.kind", "x"]]); }',
    ].join("\n"));
    assert.match(ruleText(rows, movedFormInventory(base, "form.wordMark", new Map([["x", "th"], ["th", "x"]]), "traded")), /reach:\("mx" \{ return "mx"; \} \/ "th" \{ return "x"; \}\)/);
  });

  it("writes a repeat with its separator, a capture's code and a check of the parts before it", () => {
    const rows: ShapeRow[] = [{
      id: "RootTail.1",
      shape: {
        parts: [{ name: "roots", repeat: { shape: "ContentRoot" }, separator: { set: "form.wordMark", jobs: ["compoundSeam"] } }, { check: "numericBodyOk", of: ["roots"] }, { name: "tail", capture: { repeat: { set: "form.letter", jobs: ["openVowel"] }, min: 0 } }],
        fields: { roots: { list: "roots" }, tail: { code: "tail" } },
      },
    }];
    assert.match(ruleText(rows), /roots:\(ContentRoot\|1\.\., \("x" \{ return "x"; \}\)\|\) &\{ return numericBodyOk\(roots\); \} tail:\(\("a" \{ return "a"; \}\)\*\)\n/);
    assert.match(ruleText(rows), /\["roots", roots\], \["tail", shapeCode\(tail\)\]/);
  });

  it("refuses a rule with no rows, a row out of its place, priorities out of order and a term it does not write yet", () => {
    assert.throws(() => renderShapeRules(base, []), /xWord has no shape rows/);
    const row = (id: string, priority?: number): ShapeRow => ({ id, shape: { parts: [{ name: "x", shape: "Ending" }], value: { given: "x" }, ...(priority !== undefined && { priority }) } });
    assert.throws(() => renderShapeRules(base, only([row("xWord.2")])), /xWord.2 stands at xWord.1/);
    assert.throws(() => renderShapeRules(base, only([row("xWord.1", 1), row("xWord.2", 2)])), /xWord.2 has priority 2, above a row before it/);
    assert.throws(() => ruleText([{ id: "xWord.1", shape: { parts: [{ name: "x", shape: "Ending" }], fields: { y: { fn: "spanEnding", of: ["x"] } } } }]), /xWord.1: the value fn, of is not generated yet/);
  });
});
