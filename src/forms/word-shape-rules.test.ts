// The shape rules generator (word-shape-rules.ts): each row written as the alternative it mirrors, its set parts from
// the inventory and its fields through `shapeFields`, the frame (the word's `raw`, the probes), and a refusal for a row
// it cannot write.
import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { defaultFormInventory, movedFormInventory } from "./inventory.js";
import { grammar as shapeRows } from "../grammar/shape-rows.js";
import type { ShapeRow } from "../grammar/types.js";
import { GENERATED_SHAPE_RULES, renderShapeRules } from "./word-shape-rules.js";
import { spellingMoves } from "./spelling.js";

const base = defaultFormInventory();

/** The shape rows with `rows` in place of their rule's own. */
const only = (rows: ShapeRow[]): ShapeRow[] => {
  const rule = rows[0]!.id.split(".")[0]!;
  const rest = shapeRows.wordShapes.filter((row) => row.id.split(".")[0] !== rule);
  const at = shapeRows.wordShapes.findIndex((row) => row.id.split(".")[0] === rule);
  return [...rest.slice(0, at), ...rows, ...rest.slice(at)];
};

/** The text the generator writes for one rule. */
const ruleText = (rows: ShapeRow[], inventory = base): string => {
  const rule = rows[0]!.id.split(".")[0]!;
  return renderShapeRules(inventory, only(rows)).split("\n\n").find((text) => text.startsWith(`${rule}\n`))!;
};

describe("renderShapeRules", () => {
  it("writes every rule of the rows in their order, then a probe of each top-level word and the prefixed probes", () => {
    const rules = renderShapeRules(base).split("\n\n").map((text) => text.split("\n")[0]);
    const probes = ["writingSpan", "freeNumber", "hook", "prefixedWord", "citation", "prefixedX", "prefixedPlain", "prefixedJoin"];
    assert.deepEqual(rules, [...GENERATED_SHAPE_RULES, ...probes.map((name) => `probe_${name}`)]);
    assert.equal(GENERATED_SHAPE_RULES.length, 59);
  });

  it("gives a top-level word its raw, and writes a prefixed probe on one body family, less the checks it makes true", () => {
    const text = renderShapeRules(base);
    const rule = (name: string): string => text.split("\n\n").find((block) => block.startsWith(`${name}\n`))!;
    assert.match(rule("hook"), /\{ return makeWord\(text\(\), shapeFields\(\[\["ending", lastLetter\(form\)\]/);
    assert.doesNotMatch(rule("tagWord"), /makeWord/);
    assert.equal(rule("probe_hook"), "probe_hook\n  = word:hook EOF\n    { return word; }");
    assert.match(rule("probe_prefixedX"), /body:xWord &\{ return bodyPosOk\(pos, body\); \} EOF\n/);
    assert.doesNotMatch(rule("probe_prefixedX"), /blBodyOk/);
    assert.equal(rule("probe_prefixedJoin").split("\n  / ").length, 2);
    assert.doesNotMatch(rule("probe_prefixedJoin"), /bodyPosOk|"bl"/);
  });

  it("writes an inherited shape's fields first, a carried value, a series member's vowels, an unset field and a given field", () => {
    const text = renderShapeRules(base);
    const rule = (name: string): string => text.split("\n\n").find((block) => block.startsWith(`${name}\n`))!;
    assert.match(rule("freeNumber"), /makeWord\(text\(\), \{ \.\.\.role, \.\.\.shapeFields\(\[\["ending", \(\(\{"~":"abstract","@":"named","=":"resume"\}\)\[mark\] \?\? \(\{"rl":"standInLocked","rm":"standInOpen","rn":"standInNamed","l":"concrete","m":"abstract","n":"named","r":"resume"\}\)\[ending\] \?\? "concrete"\)\]/);
    assert.match(rule("tagWord"), /\["family\.vowels", \(\{"ao":\["open","back"\],.*"u":\["close"\]\}\)\[vowels\]\]/);
    assert.match(rule("joinMarker"), /\["plural", shapeUnset\]/);
    assert.match(rule("prefixedWord"), /\["plural", shapeGiven\(body, "plural"\)\]/);
    assert.match(rule("ClusterRoot"), /&\{ return clusterRootOk\(shapeText\(root\)\); \}/);
  });

  it("writes a set part as its members, longest first, each returning its code, and a name group through a label", () => {
    const rows: ShapeRow[] = [{
      id: "SeamVowel.1",
      shape: {
        parts: [{ name: "reach", set: "form.wordMark", jobs: ["approximateSeam", "compoundSeam"] }, { optional: { seq: [{ set: "form.wordMark", jobs: ["reachSeam"] }, { name: "plural", shape: "PluralSuffix" }] } }, { notFollowedBy: { rest: true } }],
        fields: { reach: { text: "reach" }, plural: { present: "plural" }, "family.kind": { constant: "x" } },
      },
    }];
    assert.equal(ruleText(rows), [
      "SeamVowel",
      '  = reach:("mx" { return "mx"; } / "x" { return "x"; }) _g1:(("th" { return "th"; }) plural:PluralSuffix { return { plural: plural }; })? WordEnd',
      '    { return shapeFields([["reach", reach], ["plural", (_g1?.plural != null)], ["family.kind", "x"]]); }',
    ].join("\n"));
    assert.match(ruleText(rows, movedFormInventory(base, "form.wordMark", spellingMoves([["x", "th"], ["th", "x"]]), "traded")), /reach:\("mth" \{ return "mx"; \} \/ "th" \{ return "x"; \}\)/);
  });

  it("gives a member a value names as the tree spells it, whatever the inventory writes", () => {
    const rows: ShapeRow[] = [{
      id: "HookPrefixVowels.1",
      shape: { parts: [{ name: "vowels", set: "form.vowelSeries", jobs: ["open", "front"] }], value: { concat: [{ text: "vowels" }, { member: "parser.WORD_ENDING_CONSTRUCTIONS.concrete" }] } },
    }];
    assert.match(ruleText(rows), /\{ return shapeConcat\(\[vowels, "l"\]\); \}/);
    assert.match(ruleText(rows, movedFormInventory(base, "parser.WORD_ENDING_CONSTRUCTIONS", spellingMoves([["l", "n"], ["n", "l"]]), "traded")), /\{ return shapeConcat\(\[vowels, "l"\]\); \}/);
  });

  it("writes a repeat with its separator, a capture's code and a check of the parts before it", () => {
    const rows: ShapeRow[] = [{
      id: "RootTail.1",
      shape: {
        parts: [{ name: "roots", repeat: { shape: "ContentRoot" }, separator: { set: "form.wordMark", jobs: ["compoundSeam"] } }, { check: "numericBodyOk", of: ["roots"] }, { name: "tail", capture: { repeat: { set: "form.letter", jobs: ["openVowel"] }, min: 0 } }],
        fields: { roots: { list: "roots" }, tail: { text: "tail" } },
      },
    }];
    assert.match(ruleText(rows), /roots:\(ContentRoot\|1\.\., \("x" \{ return "x"; \}\)\|\) &\{ return numericBodyOk\(roots\); \} tail:\(\("a" \{ return "a"; \}\)\*\)\n/);
    assert.match(ruleText(rows), /\["roots", roots\], \["tail", shapeText\(tail\)\]/);
  });

  it("writes a glyph class, a letterless member plain, a joined atom, job tests (one in a lookahead), values by code and the rewrites", () => {
    const rows: ShapeRow[] = [{
      id: "NumberTest.1",
      shape: {
        parts: [
          { notFollowedBy: { seq: [{ name: "m", set: "form.numberMarker" }, { jobOf: "m", notJobs: ["label"] }] } },
          { name: "marker", set: "form.numberMarker" },
          { jobOf: "marker", notJobs: ["errorBound", "labelRank"] },
          { name: "written", set: "form.writtenMarker", jobs: ["rank", "plus", "minus"] },
          { name: "digits", capture: { repeat: { letters: "digit" } } },
          { optional: { name: "exp", joined: [{ glyph: ["0", "1"] }, { set: "form.writtenExponent" }] } },
        ],
        fields: {
          marker: { carried: "marker", from: "form.writtenMarker", twin: { labelRank: "label" } },
          calendarOrdinal: { carried: "marker", values: { labelRank: true } },
          job: { job: "written" },
          exp: { text: "exp" },
        },
        rewrite: ["foldDigitlessTail", "foldBareExponent"],
      },
    }];
    const text = ruleText(rows);
    assert.match(text, /^NumberTest\n {2}= !\(m:\("ruo" \{ return "ruo"; \} \/ .*\) &\{ return !\["re"\]\.includes\(m\); \} \{ return \{ m: m \}; \}\) marker:/);
    assert.match(text, / &\{ return !\["roe","rua"\]\.includes\(marker\); \} written:\("#" \/ "\+" \/ "-"\) digits:\(\[0-9\]\+\) exp:\("0e-" \/ "0e" \/ "1e-" \/ "1e"\)\?\n/);
    assert.match(text, /\{ return foldBareExponent\(foldDigitlessTail\(shapeFields\(\[\["marker", \(\{"ruo":"#-","roe":"_",.*"re":"_"\}\)\[marker\]\], \["calendarOrdinal", \(\{"roe":true\}\)\[marker\]\], \["job", \(\{"#":"rank","\+":"plus","-":"minus"\}\)\[written\]\], \["exp", exp\]\]\)\)\); \}$/);
    // A glyph class's letter gives its text as its code, as a glyph does.
    assert.equal(ruleText([{ id: "Digit.1", shape: { parts: [{ name: "digit", letters: "digit" }], value: { text: "digit" } } }]), "Digit\n  = digit:[0-9]\n    { return digit; }");
  });

  it("refuses a rule with no rows, a row out of its place, priorities out of order and a term it does not write yet", () => {
    assert.throws(() => renderShapeRules(base, []), /no rows of Word/);
    const row = (id: string, priority?: number): ShapeRow => ({ id, shape: { parts: [{ name: "x", shape: "Ending" }], value: { given: "x" }, ...(priority !== undefined && { priority }) } });
    assert.throws(() => renderShapeRules(base, only([row("xWord.2")])), /xWord.2 stands at xWord.1/);
    assert.throws(() => renderShapeRules(base, only([row("xWord.1", 1), row("xWord.2", 2)])), /xWord.2 has priority 2, above a row before it/);
    assert.throws(() => ruleText([{ id: "xWord.1", shape: { parts: [{ name: "x", shape: "Ending" }], fields: { y: { job: "x" } } } }]), /xWord.1: the job of x, which is no set part is not generated yet/);
    assert.throws(() => ruleText([{ id: "xWord.1", shape: { parts: [{ name: "x", root: true }], value: { text: "x" } } }]), /xWord.1: the atom name, root is not generated yet/);
    assert.throws(() => ruleText([{ id: "xWord.1", shape: { parts: [{ name: "x", shape: "Ending" }, { jobOf: "x", jobs: ["concrete"] }], value: { given: "x" } } }]), /the job test of x, which is no set part bound before it/);
  });
});
