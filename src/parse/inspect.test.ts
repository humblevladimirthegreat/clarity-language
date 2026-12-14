import assert from "node:assert/strict";
import { describe, it } from "node:test";

import type { Letter, SlotTemplate } from "../grammar/types.js";
import { inspectErrorFrom, inspectText } from "./inspect.js";
import { SentenceParseError } from "./sentence-shapes.js";
import { type WordShapeRow, withWordShapeRows } from "./word-shape-rows.js";
import { loadDefaultTables } from "./default-tables.js";

const tables = loadDefaultTables();

// Roots are picked from the lexicon, so a retie that respells them leaves these cases standing.
const FIVE = /^[aeou][^aeou][aeou][^aeou][aeou]$/;
const fives = [...tables.published.keys()].filter((root) => FIVE.test(root) && tables.published.get(root)!.concrete);
/** A stem `left + l + right` that is no lexicon word and has only that split: no other join letter follows a published prefix. */
function unlistedStem(): { left: string; right: string; stem: string } {
  for (const left of fives) {
    for (const right of fives) {
      const stem = `${left}l${right}`;
      if (tables.published.has(stem) || tables.compounds.has(stem)) continue;
      const otherSplit = [...stem].some((letter, i) => i !== left.length && "lmnr".includes(letter) && tables.published.has(stem.slice(0, i)));
      if (!otherSplit) return { left, right, stem };
    }
  }
  throw new Error("no unlisted two-root stem in the lexicon");
}

describe("inspectText", () => {
  it("tokenizes zazozon with PoS, named ending, and published gloss", () => {
    const result = inspectText("zazozon vowurol.", tables);
    const first = result.tokens[0];
    assert.equal(first?.kind, "word");
    if (first?.kind !== "word") return;
    assert.equal(first.raw, "zazozon");
    assert.equal(first.word.pos, "z");
    assert.equal(first.word.ending, "n");
    assert.ok(first.gloss.length > 0);
    assert.ok(first.chips.some((chip) => chip.startsWith("/z/")));
    assert.ok(first.chips.some((chip) => chip.includes("-n")));
    assert.equal(result.sentenceWarning, undefined);

    const punct = result.tokens.at(-1);
    assert.equal(punct?.kind, "punct");
    if (punct?.kind === "punct") assert.equal(punct.punct, "period");
  });

  it("uses overlay definition for closed mood", () => {
    const witnessed = [...tables.overlays.values()].find(
      (o) => o.pos === "th" && /memory evidential/i.test(o.definition),
    );
    assert.ok(witnessed);
    const result = inspectText(`th${witnessed.senseForm}`, tables);
    const token = result.tokens[0];
    assert.equal(token?.kind, "word");
    if (token?.kind !== "word") return;
    assert.equal(token.word.reading, "overlay");
    assert.equal(token.gloss, "MEMORY");
  });

  it("marks unknown foreign payloads", () => {
    const result = inspectText("d<english>l", tables);
    const token = result.tokens[0];
    assert.equal(token?.kind, "word");
    if (token?.kind !== "word") return;
    assert.equal(token.word.reading, "unknown");
    assert.equal(token.gloss, "unknown root");
  });

  it("shows potential dictionary compounds for an unlisted stem", () => {
    const { left, right, stem } = unlistedStem();
    const result = inspectText(`z${stem}l.`, tables);
    const token = result.tokens[0];
    assert.equal(token?.kind, "word");
    if (token?.kind !== "word") return;
    assert.equal(token.word.reading, "unknown");
    assert.deepEqual(
      token.word.potentialCompounds?.map(({ left, join, right }) => [left, join, right]),
      [[left, "l", right]],
    );
    // A split on -l glosses each root by its concrete sense.
    assert.equal(token.gloss, `unknown root (maybe ${tables.published.get(left)!.concrete}-l ${tables.published.get(right)!.concrete})`);
    assert.ok(token.chips.includes("potential compound"));

    const listed = inspectText(`z${[...tables.compounds.keys()][0]}l.`, tables).tokens[0];
    assert.equal(listed?.kind, "word");
    if (listed?.kind !== "word") return;
    assert.equal(listed.word.potentialCompounds, undefined);
  });

  it("keeps a Peggy failure as an error token beside valid words", () => {
    const result = inspectText("zazozon zolovexrabal vowurol.", tables);
    const kinds = result.tokens.map((token) => token.kind);
    assert.deepEqual(kinds, ["word", "error", "word", "punct"]);
    const err = result.tokens[1];
    assert.equal(err?.kind, "error");
    if (err?.kind !== "error") return;
    assert.equal(err.raw, "zolovexrabal");
    assert.ok(err.error.message.length > 0);
    assert.equal(result.sentenceWarning, undefined);
  });

  it("follows a failed word's error and an unknown root's gloss with the row its shape matches", () => {
    const anyWord = (letter: Letter): SlotTemplate => ({
      scope: "word",
      positions: [
        { name: "PoS", slot: { letters: [letter] }, min: 1, max: 1 },
        { name: "rest", rest: true, min: 1, max: 1 },
      ],
    });
    const rows: WordShapeRow[] = [
      { id: "fixture.h", status: "open", note: "no reading yet", advice: "Write the hook in full.", wordShape: anyWord("h") },
      { id: "fixture.d", status: "closed", decision: "D-1", wordShape: anyWord("d") },
    ];
    const text = "zahelan howr dugugul.";
    withWordShapeRows(rows, () => {
      const [, error, unknown] = inspectText(text, tables).tokens;
      assert.equal(error?.kind, "error");
      if (error?.kind === "error") assert.match(error.error.message, / — reserved shape fixture\.h \(open\): no reading yet\. Instead: Write the hook in full\.$/);
      assert.equal(unknown?.kind, "word");
      if (unknown?.kind === "word") assert.equal(unknown.gloss, "unknown root — reserved shape fixture.d (closed): design-decisions.md#D-1");
      const sentence = new SentenceParseError("expected EOF");
      sentence.shape = rows[1]!;
      assert.equal(inspectErrorFrom(sentence).message, "expected EOF — reserved shape fixture.d (closed): design-decisions.md#D-1");
    });
    withWordShapeRows([], () => {
      const [, error, unknown] = inspectText(text, tables).tokens;
      if (error?.kind === "error") assert.doesNotMatch(error.error.message, /reserved shape/);
      if (unknown?.kind === "word") assert.equal(unknown.gloss, "unknown root");
    });
  });

  it("surfaces a sentence warning when words parse but the clause does not", () => {
    const result = inspectText("zazozon vowurol yol.", tables);
    assert.ok(result.tokens.some((token) => token.kind === "word"));
    assert.ok(result.sentenceWarning);
    assert.equal(result.constructions.length, 0);
  });

  it("glosses a hook with only an extra-noun reading on its word card and parses the sentence", () => {
    const plan = [...tables.overlays.values()].find((row) => row.gloss === "plan-itinerary")!;
    const result = inspectText(`z${fives[0]}n v${fives[1]}l uom ${plan.pos}${plan.senseForm}.`, tables);
    assert.deepEqual(result.tokens.filter((token) => token.kind === "error"), []);
    const hook = result.tokens.find((token) => token.raw === "uom");
    assert.equal(hook?.kind === "word" && hook.gloss, "contrary-to");
    assert.ok(result.parsed);
  });

  it("groups a right-close join as a construction", () => {
    const result = inspectText("zezedel zogozel zam", tables);
    const zam = result.tokens.find((token) => token.kind === "word" && token.raw === "zam");
    assert.equal(zam?.kind, "word");
    if (zam?.kind !== "word") return;
    assert.equal(zam.gloss, "and.open");
    const join = result.constructions.find((group) => group.kind === "join");
    assert.ok(join);
    const raws = join!.tokenIndices.map((i) => result.tokens[i]!.raw);
    assert.deepEqual(raws, ["zezedel", "zogozel", "zam"]);
    const zamIdx = result.tokens.findIndex((token) => token.raw === "zam");
    assert.ok(join!.triggerIndices.includes(zamIdx));
  });

  it("reads the mention marker before a span", () => {
    const result = inspectText("glegol z<kimchi> gamezem.", tables);
    const marker = result.tokens.find((token) => token.kind === "word" && token.raw === "glegol");
    assert.ok(marker?.kind === "word");
    assert.equal(marker.word.reading, "mention");
  });

  it("links -r to its antecedent", () => {
    const result = inspectText("zalazun vowurol. zalazur vehohel.", tables);
    const pronoun = result.tokens.find((token) => token.kind === "word" && token.raw === "zalazur");
    assert.equal(pronoun?.kind, "word");
    if (pronoun?.kind !== "word") return;
    const ant = pronoun.related?.find((rel) => rel.label === "antecedent");
    assert.equal(ant?.raw, "zalazun");
    assert.equal(result.tokens[ant!.tokenIndex]?.raw, "zalazun");
  });

  it("Why links hook compounds", () => {
    const token = inspectText("vowurolul", tables).tokens[0];
    assert.equal(token?.kind, "word");
    if (token?.kind !== "word") return;
    assert.equal(token.why?.line, "hook compound");
    assert.equal(token.why?.href, "hook-compounds.html#hook-compounds");
    assert.match(token.gloss, /leave/i);
  });

  it("Why distinguishes sakes from role compounds", () => {
    const sake = inspectText("thunathal", tables).tokens[0];
    assert.equal(sake?.kind, "word");
    if (sake?.kind !== "word") return;
    assert.equal(sake.why?.line, "sakes (sake + th)");
    assert.equal(sake.why?.href, "sakes.html");

    const role = inspectText("zwuzozulal", tables).tokens[0];
    assert.equal(role?.kind, "word");
    if (role?.kind !== "word") return;
    assert.equal(role.why?.line, "role compound");
    assert.equal(role.why?.href, "roles.html#role-compounds");
  });
});

describe("inspectText — phrase brackets", () => {
  it("marks bracket opens and closes on word tokens", () => {
    const shown = inspectText("yaol zuwen zam zawan zal guzemel.", tables)
      .tokens.filter((token) => token.kind === "word")
      .map((token) =>
        token.kind === "word"
          ? `${(token.brackets?.open ?? []).join("")}${token.raw}${(token.brackets?.close ?? []).join("")}`
          : "",
      )
      .join(" ");
    assert.equal(shown, "yaol [[zuwen zam] zawan zal guzemel]");
  });

  it("brackets a mention marker with its span", () => {
    const tokens = inspectText("glegol z<kimchi> gamezem.", tables).tokens;
    const marker = tokens.find((token) => token.raw === "glegol");
    assert.ok(marker?.kind === "word");
    assert.deepEqual(marker.brackets?.open, ["["]);
  });
});
