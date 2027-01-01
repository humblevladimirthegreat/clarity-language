import assert from "node:assert/strict";
import { describe, it } from "node:test";

import type { WordShape } from "../grammar/types.js";
import { inspectErrorFrom, inspectText } from "./inspect.js";
import { SentenceParseError } from "./sentence-shapes.js";
import { type WordShapeRow, withWordShapeRows } from "../forms/word-shape-rows.js";
import { onEnding } from "../forms/word-endings.js";
import { loadDefaultTables } from "./default-tables.js";
import { ENDING, ROLE } from "../grammar/jobs.generated.js";
import { ab } from "../ageben-marks.js";

const tables = loadDefaultTables();

// Roots are picked from the lexicon, so a retie that respells them leaves these cases standing.
const FIVE = /^[aeou][^aeou][aeou][^aeou][aeou]$/;
const fives = [...tables.published.keys()].filter((root) => FIVE.test(root) && tables.published.get(root)!.concrete);
/** The join letter of an unlisted stem. */
const CONCRETE = onEnding("", ENDING.concrete);
/** A stem `left + CONCRETE + right` that is no lexicon word and has only that split: no other join letter follows a published prefix. */
function unlistedStem(): { left: string; right: string; stem: string } {
  for (const left of fives) {
    for (const right of fives) {
      const stem = `${left}${CONCRETE}${right}`;
      if (tables.published.has(stem) || tables.compounds.has(stem)) continue;
      const otherSplit = [...stem].some((letter, i) => i !== left.length && "lmnr".includes(letter) && tables.published.has(stem.slice(0, i)));
      if (!otherSplit) return { left, right, stem };
    }
  }
  throw new Error("no unlisted two-root stem in the lexicon");
}

describe("inspectText", () => {
  it(ab("tokenizes zazozon with PoS, named ending, and published gloss", "zazozon"), () => {
    const result = inspectText(ab("zazozon vowurol."), tables);
    const [first] = result.tokens;
    assert.ok(first?.kind === "word");
    assert.deepEqual(
      { pos: first.word.pos, ending: first.word.ending, gloss: first.gloss, chips: first.chips, punct: result.tokens.at(-1), sentenceWarning: result.sentenceWarning },
      { pos: ROLE.subject, ending: "named", gloss: ab("Azozon", "Azozon"), chips: ["/z/", `${onEnding("-", ENDING.named)} named`, "stem azozo", "ordinary"], punct: { kind: "punct", raw: ".", start: 15, end: 16, punct: "period" }, sentenceWarning: undefined },
    );
  });

  it("uses overlay definition for closed mood", () => {
    const witnessed = [...tables.overlays.values()].find((o) => o.pos === "th" && /memory evidential/i.test(o.definition))!;
    const token = inspectText(`th${witnessed.senseForm}`, tables).tokens[0];
    assert.ok(token?.kind === "word");
    assert.deepEqual([token.word.reading, token.gloss], ["overlay", "MEMORY"]);
  });

  it("marks unknown foreign payloads", () => {
    const token = inspectText(ab("d<english>l", ">l"), tables).tokens[0];
    assert.ok(token?.kind === "word");
    assert.deepEqual([token.word.reading, token.gloss], ["unknown", "unknown root"]);
  });

  it("shows potential dictionary compounds for an unlisted stem", () => {
    const { left, right, stem } = unlistedStem();
    const token = inspectText(`z${onEnding(stem, ENDING.concrete)}.`, tables).tokens[0];
    assert.ok(token?.kind === "word");
    // A split on the concrete ending glosses each root by its concrete sense.
    assert.deepEqual(
      [token.word.reading, token.word.potentialCompounds?.map(({ left, join, right }) => [left, join, right]), token.gloss, token.chips.includes("potential compound")],
      ["unknown", [[left, CONCRETE, right]], `unknown root (maybe ${tables.published.get(left)!.concrete}-${CONCRETE} ${tables.published.get(right)!.concrete})`, true],
    );

    const listed = inspectText(`z${onEnding([...tables.compounds.keys()][0]!, ENDING.concrete)}.`, tables).tokens[0];
    assert.ok(listed?.kind === "word");
    assert.equal(listed.word.potentialCompounds, undefined);
  });

  it("keeps a Peggy failure as an error token beside valid words", () => {
    const result = inspectText(ab("zazozon zolovexrabal vowurol."), tables);
    assert.deepEqual(
      [result.tokens.map((token) => [token.kind, token.raw]), result.sentenceWarning],
      [[["word", ab("zazozon")], ["error", "zolovexrabal"], ["word", ab("vowurol")], ["punct", "."]], undefined],
    );
  });

  it("follows a failed word's error and an unknown root's gloss with the row its shape matches", () => {
    const anyWord = (letter: string): WordShape => ({ parts: [{ name: "PoS", glyph: [letter] }, { name: "rest", rest: true }] });
    const rows: WordShapeRow[] = [
      { id: "fixture.h", status: "open", note: "no reading yet", advice: "Write the hook in full.", wordShape: anyWord("h") },
      { id: "fixture.d", status: "closed", decision: "D-1", wordShape: anyWord("d") },
    ];
    const text = ab("zahelan howr dugugul.", "zahelan", "dugugul");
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
    const result = inspectText(ab("zazozon vowurol yol."), tables);
    assert.deepEqual(
      [result.sentenceWarning, result.constructions],
      [ab("vowurol yol: a /y/ word starts a turn, before its body; end the sentence before it with a period — speech-moves.md#turn-y", "vowurol yol"), []],
    );
  });

  it("glosses a hook with only an extra-noun reading on its word card and parses the sentence", () => {
    const plan = [...tables.overlays.values()].find((row) => row.gloss === "plan-itinerary")!;
    const result = inspectText(ab(`z${onEnding(fives[0]!, ENDING.named)} v${onEnding(fives[1]!, ENDING.concrete)} uom ${plan.pos}${plan.senseForm}.`), tables);
    const hook = result.tokens.find((token) => token.raw === ab("uom"));
    assert.equal(hook?.kind === "word" && hook.gloss, "contrary-to");
    assert.ok(result.parsed);
  });

  it("groups a right-close join as a construction", () => {
    const result = inspectText(ab("zezedel zogozel zam"), tables);
    const zam = result.tokens[2];
    assert.deepEqual(
      [zam?.kind === "word" && zam.gloss, result.constructions],
      ["and.open", [{ kind: "join", label: "join a", tokenIndices: [0, 1, 2], triggerIndices: [2] }]],
    );
  });

  it("reads the mention marker before a span", () => {
    const marker = inspectText(ab("glegol z<kimchi> gamezem."), tables).tokens[0];
    assert.ok(marker?.kind === "word");
    assert.equal(marker.word.reading, "mention");
  });

  it(ab("links -r to its antecedent and the antecedent to it", "-r"), () => {
    const result = inspectText(ab("zalazun vowurol. zalazur vehohel."), tables);
    assert.deepEqual(
      result.tokens.map((token) => token.kind === "word" && token.related),
      [[{ label: "anaphor", raw: ab("zalazur"), tokenIndex: 3 }], undefined, false, [{ label: "antecedent", raw: ab("zalazun"), tokenIndex: 0 }], undefined, false],
    );
  });

  it("Why names hook compounds, sakes and role compounds", () => {
    const tokens = [ab("vowurolul"), ab("thunathal"), ab("zwuzozulal")].map((text) => inspectText(text, tables).tokens[0]!);
    assert.deepEqual(
      tokens.map((token) => token.kind === "word" && token.why),
      [
        { line: "hook compound", href: "hook-compounds.html#hook-compounds" },
        { line: "sakes (sake + th)", href: "sakes.html" },
        { line: "role compound", href: "roles.html#role-compounds" },
      ],
    );
    assert.equal(tokens[0]!.kind === "word" && tokens[0]!.gloss, "leave");
  });
});

describe("inspectText — phrase brackets", () => {
  it("marks bracket opens and closes on word tokens", () => {
    const shown = inspectText(ab("yaol zuwen zam zawan zal guzemel."), tables)
      .tokens.filter((token) => token.kind === "word")
      .map((token) =>
        token.kind === "word"
          ? `${(token.brackets?.open ?? []).join("")}${token.raw}${(token.brackets?.close ?? []).join("")}`
          : "",
      )
      .join(" ");
    assert.equal(shown, ab("yaol [[zuwen zam] zawan zal guzemel]"));
  });

  it("brackets a mention marker with its span", () => {
    const marker = inspectText(ab("glegol z<kimchi> gamezem."), tables).tokens[0];
    assert.ok(marker?.kind === "word");
    assert.deepEqual(marker.brackets?.open, ["["]);
  });
});
