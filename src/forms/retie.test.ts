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
