/** Tests for src/forms/retie.ts: whole words respelled by parse, fragments by their tags, source literals. */
import assert from "node:assert/strict";
import { describe, it } from "node:test";

import type { FormsMap } from "./map.js";
import { formsRetieContext, mapProblems, respellMarkdownForms, respellSourceForms, respellWords } from "./retie.js";

// The concrete and abstract endings trade places: `l` ↔ `m`.
const MAP: FormsMap = {
  rev: "HEAD",
  commit: "0".repeat(40),
  sets: [
    {
      set: "parser.ENDINGS",
      madeOf: { kind: "slot", slot: "ending" },
      moved: [
        { job: "concrete", from: "l", to: "m" },
        { job: "abstract", from: "m", to: "l" },
      ],
      added: [],
      removed: [{ job: "gone", from: "n" }],
    },
  ],
};
const CTX = formsRetieContext(MAP, new Set(["the"]));

const PAGE = [
  "# The ending `-l`{data-form=parser.ENDINGS.concrete} {#ending}",
  "",
  "<!-- Agent summary: `-l`{data-form=parser.ENDINGS.concrete} names a concrete thing. -->",
  "",
  "In prose, `-m`{data-form=parser.ENDINGS.abstract} and `vawalal` and `-l`, and `-l`{data-form=none} as a sound.",
  "",
  "| Ending | Job |",
  "|--------|-----|",
  "| `-l`{data-form=parser.ENDINGS.concrete} | concrete |",
  "| `-r`{data-form=parser.ENDINGS.concrete} | stale |",
  "",
].join("\n");

describe("respellMarkdownForms", () => {
  const result = respellMarkdownForms(PAGE, CTX);
  const lines = result.text.split("\n");

  it("respells a tagged fragment in a heading, an agent summary, prose and a table cell, and a word by parse", () => {
    assert.equal(lines[0], "# The ending `-m`{data-form=parser.ENDINGS.concrete} {#ending}");
    assert.equal(lines[2], "<!-- Agent summary: `-m`{data-form=parser.ENDINGS.concrete} names a concrete thing. -->");
    assert.equal(lines[4], "In prose, `-l`{data-form=parser.ENDINGS.abstract} and `vawalam` and `-l`, and `-l`{data-form=none} as a sound.");
    assert.equal(lines[8], "| `-m`{data-form=parser.ENDINGS.concrete} | concrete |");
  });

  it("leaves an untagged fragment and a stale tag as written, each with its line", () => {
    assert.equal(lines[9], "| `-r`{data-form=parser.ENDINGS.concrete} | stale |");
    assert.deepEqual(
      result.lines.map((line) => [line.level, line.text]),
      [
        ["review", "-l"],
        ["warning", "-r"],
      ],
    );
    assert.match(result.lines[0]!.detail, /untagged fragment spells a moved member \(parser\.ENDINGS\.concrete l → m\)/);
  });
});

describe("respellMarkdownForms on sequence tags", () => {
  const SEQUENCES = [
    "Moved parts: `-lm`{data-form=parser.ENDINGS.concrete+parser.ENDINGS.abstract}, `-lx`{data-form=parser.ENDINGS.concrete+form.roleLetter.joiner}, `-lth`{data-form=parser.ENDINGS.concrete+'th'}.",
    "None moved: `bl-`{data-form=form.roleLetter.extraNoun+'l'}.",
    "Stale and removed: `-rx`{data-form=parser.ENDINGS.concrete+'x'}, `-nx`{data-form=parser.ENDINGS.gone+'x'}.",
  ].join("\n");
  const result = respellMarkdownForms(SEQUENCES, CTX);
  const lines = result.text.split("\n");

  it("respells each member part, a moved one or one the map leaves, and keeps each literal part", () => {
    assert.equal(lines[0], "Moved parts: `-ml`{data-form=parser.ENDINGS.concrete+parser.ENDINGS.abstract}, `-mx`{data-form=parser.ENDINGS.concrete+form.roleLetter.joiner}, `-mth`{data-form=parser.ENDINGS.concrete+'th'}.");
    assert.equal(lines[1], "None moved: `bl-`{data-form=form.roleLetter.extraNoun+'l'}.");
  });

  it("leaves a sequence whose parts joined spell other letters, or one with a removed part, as written with its line", () => {
    assert.equal(lines[2], "Stale and removed: `-rx`{data-form=parser.ENDINGS.concrete+'x'}, `-nx`{data-form=parser.ENDINGS.gone+'x'}.");
    assert.deepEqual(
      result.lines.map((line) => [line.level, line.text, line.detail]),
      [
        ["warning", "-rx", "tagged parser.ENDINGS.concrete+'x', spelled lx before the move, but the span spells rx; left as written"],
        ["review", "-nx", "tagged parser.ENDINGS.gone+'x', whose part parser.ENDINGS.gone the tree removed; left as written"],
      ],
    );
  });

  it("respells a sequence whose written parts spell the span's hyphens, the span as written their joined spelling", () => {
    const written: FormsMap = { ...MAP, sets: [{ set: "form.writtenExponent", madeOf: { kind: "none" }, moved: [{ job: "exponentDown", from: "e-", to: "o-" }], added: [], removed: [] }] };
    const out = respellMarkdownForms("Just short is `-e-`{data-form=form.writtenMarker.minus+form.writtenExponent.exponentDown}.", formsRetieContext(written, new Set()));
    assert.equal(out.text, "Just short is `-o-`{data-form=form.writtenMarker.minus+form.writtenExponent.exponentDown}.");
    assert.deepEqual(out.lines, []);
  });
});

describe("respellSourceForms", () => {
  it("respells a sentence literal and, in a test, a one-word literal with a role letter", () => {
    const source = 'const a = "vawalal";\nconst b = "zazawan vawalal.";\n';
    assert.equal(respellSourceForms(source, "x.ts", CTX).text, 'const a = "vawalal";\nconst b = "zazawan vawalam.";\n');
    assert.equal(respellSourceForms(source, "x.test.ts", CTX).text, 'const a = "vawalam";\nconst b = "zazawan vawalam.";\n');
  });
});

describe("respellWords", () => {
  it("spells a resume as its antecedent is spelled, as the drill's text is", () => {
    const linker: FormsMap = {
      ...MAP,
      sets: [{ set: "closed.linker", madeOf: { kind: "words" }, moved: [{ job: "however", from: "xezem", to: "xugohul" }], added: [], removed: [] }],
    };
    const text = "zalazun veruvol. xezem zazozon vehohel. xezer zahelan vowurol.";
    assert.equal(respellWords(text, formsRetieContext(linker, new Set())), "zalazun veruvol. xugohul zazozon vehohel. xugohur zahelan vowurol.");
  });
});

describe("mapProblems", () => {
  it("blocks a member moved onto a removed member's old spelling", () => {
    const map: FormsMap = { ...MAP, sets: [{ ...MAP.sets[0]!, removed: [{ job: "gone", from: "m" }] }] };
    assert.deepEqual(mapProblems(map, formsRetieContext(map, new Set())), ["parser.ENDINGS.concrete moves to m, which spelled the removed parser.ENDINGS.gone"]);
  });
});
