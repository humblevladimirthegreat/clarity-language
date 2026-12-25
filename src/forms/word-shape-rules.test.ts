// The shape rules generator (word-shape-rules.ts): each row written as the alternative it mirrors, its set parts from
// the inventory and its fields through `shapeFields`, the frame (the word's `raw`, the probes), and a refusal for a row
// it cannot write.
import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { defaultFormInventory } from "./inventory.js";
import { ENDING } from "../grammar/jobs.generated.js";
import { grammar as shapeRows } from "../grammar/shape-rows.js";
import type { ShapeRow } from "../grammar/types.js";
import { GENERATED_SHAPE_RULES, renderShapeRules } from "./word-shape-rules.js";
import { type JobSet, memberSpelling, memberText, type MemberJob } from "./set-jobs.js";
import { inventoryTraded } from "./test-spelling.js";

const base = defaultFormInventory();

/** The alternatives a set part is written as: each spelling, returning its code (the tree's spelling of its job). */
const returning = (...members: [spelling: string, code?: string][]): string => members.map(([spelling, code = spelling]) => `"${spelling}" { return "${code}"; }`).join(" / ");
/** A map literal from the members' codes to what `value` gives each. */
const byCode = <S extends JobSet>(set: S, jobs: readonly MemberJob<S>[], value: (job: MemberJob<S>) => unknown): string =>
  `{${jobs.map((job) => `${JSON.stringify(memberText(set, job))}:${JSON.stringify(value(job))}`).join(",")}}`;
const has = (text: string | undefined, part: string): void => assert.ok(text?.includes(part), `${part}\nis not in\n${text}`);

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
    const { concrete, abstract, named, resume, standInLocked, standInOpen, standInNamed } = ENDING;
    const byMark = byCode("form.numberEndingMark", [abstract, named, resume], (job) => job);
    const byEnding = byCode("parser.WORD_ENDING_CONSTRUCTIONS", [standInLocked, standInOpen, standInNamed, concrete, abstract, named, resume], (job) => job);
    has(rule("freeNumber"), `makeWord(text(), { ...role, ...shapeFields([["ending", ((${byMark})[mark] ?? (${byEnding})[ending] ?? "concrete")]`);
    const vowel = (job: MemberJob<"form.vowelSeries">, vowels: string[]): string => byCode("form.vowelSeries", [job], () => vowels).slice(1, -1);
    has(rule("tagWord"), `["family.vowels", ({${vowel("openBack", ["open", "back"])},`);
    has(rule("tagWord"), `${vowel("close", ["close"])}})[vowels]]`);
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
    const [approximate, compound, reach] = [memberText("form.wordMark", "approximateSeam"), memberText("form.wordMark", "compoundSeam"), memberText("form.wordMark", "reachSeam")];
    assert.equal(ruleText(rows), [
      "SeamVowel",
      `  = reach:(${returning([approximate], [compound])}) _g1:((${returning([reach])}) plural:PluralSuffix { return { plural: plural }; })? WordEnd`,
      '    { return shapeFields([["reach", reach], ["plural", (_g1?.plural != null)], ["family.kind", "x"]]); }',
    ].join("\n"));
    const traded = inventoryTraded(base, ["form.wordMark", "compoundSeam", "reachSeam"]);
    const seam = (job: "approximateSeam" | "compoundSeam"): string => memberSpelling("form.wordMark", job, traded);
    assert.deepEqual([seam("compoundSeam"), seam("approximateSeam")], [reach, approximate.replace(compound, reach)]);
    has(ruleText(rows, traded), `reach:(${returning([seam("approximateSeam"), approximate], [seam("compoundSeam"), compound])})`);
  });

  it("gives a member a value names as the tree spells it, whatever the inventory writes", () => {
    const rows: ShapeRow[] = [{
      id: "HookPrefixVowels.1",
      shape: { parts: [{ name: "vowels", set: "form.vowelSeries", jobs: ["open", "front"] }], value: { concat: [{ text: "vowels" }, { member: "parser.WORD_ENDING_CONSTRUCTIONS.concrete" }] } },
    }];
    const value = `{ return shapeConcat([vowels, "${memberText("parser.WORD_ENDING_CONSTRUCTIONS", ENDING.concrete)}"]); }`;
    has(ruleText(rows), value);
    has(ruleText(rows, inventoryTraded(base, ["parser.WORD_ENDING_CONSTRUCTIONS", ENDING.concrete, ENDING.named])), value);
  });

  it("writes a repeat with its separator, a capture's code and a check of the parts before it", () => {
    const rows: ShapeRow[] = [{
      id: "RootTail.1",
      shape: {
        parts: [{ name: "roots", repeat: { shape: "ContentRoot" }, separator: { set: "form.wordMark", jobs: ["compoundSeam"] } }, { check: "numericBodyOk", of: ["roots"] }, { name: "tail", capture: { repeat: { set: "form.letter", jobs: ["openVowel"] }, min: 0 } }],
        fields: { roots: { list: "roots" }, tail: { text: "tail" } },
      },
    }];
    const [seam, open] = [memberText("form.wordMark", "compoundSeam"), memberText("form.letter", "openVowel")];
    has(ruleText(rows), `roots:(ContentRoot|1.., (${returning([seam])})|) &{ return numericBodyOk(roots); } tail:((${returning([open])})*)\n`);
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
    const marker = (job: MemberJob<"form.numberMarker">): string => memberText("form.numberMarker", job);
    const mark = (job: MemberJob<"form.writtenMarker">): string => memberText("form.writtenMarker", job);
    const [up, down] = [memberText("form.writtenExponent", "exponentUp"), memberText("form.writtenExponent", "exponentDown")];
    assert.ok(text.startsWith(`NumberTest\n  = !(m:(${returning([marker("rankFromEnd")])} / `), text);
    has(text, `) &{ return !["${marker("label")}"].includes(m); } { return { m: m }; }) marker:`);
    const refused = (["labelRank", "errorBound"] as const).map(marker);
    has(text, ` &{ return !${JSON.stringify(refused)}.includes(marker); } written:("${mark("rank")}" / "${mark("plus")}" / "${mark("minus")}") digits:([0-9]+) exp:("0${down}" / "0${up}" / "1${down}" / "1${up}")?\n`);
    has(text, `{ return foldBareExponent(foldDigitlessTail(shapeFields([["marker", ({"${marker("rankFromEnd")}":"${mark("rankFromEnd")}","${marker("labelRank")}":"${mark("label")}",`);
    const jobs = byCode("form.writtenMarker", ["rank", "plus", "minus"], (job) => job);
    const end = `"${marker("label")}":"${mark("label")}"})[marker]], ["calendarOrdinal", ({"${marker("labelRank")}":true})[marker]], ["job", (${jobs})[written]], ["exp", exp]]))); }`;
    assert.ok(text.endsWith(end), `${end}\nis not the end of\n${text}`);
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
