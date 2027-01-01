import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { loadDefaultTables } from "../parse/default-tables.js";
import { glossLabels } from "./terminology-docs.js";
import {
  extraParens,
  extractFreeEnglish,
  lintTableEnglish,
  lintFreeEnglish,
  noteFindings,
  parenGroups,
  splitFreeEnglish,
  tableEnglish,
} from "./free-english.js";
import { ab } from "../ageben-marks.js";

const tables = loadDefaultTables();
const labels = glossLabels(tables.overlays.values());

describe("splitFreeEnglish", () => {
  const one = (sentence: string, note: string | null = null) => ({ sentence, note, parts: [sentence], join: "one" });

  it("splits a quoted sentence and its note", () => {
    assert.deepEqual(splitFreeEnglish(ab('"Azozon walks."', "Azozon")), one(ab("Azozon walks.", "Azozon")));
    assert.deepEqual(splitFreeEnglish('"tea or coffee." (pick one)'), one("tea or coffee.", "pick one"));
    assert.deepEqual(splitFreeEnglish('"A." (whose (left))'), one("A.", "whose (left)"));
    assert.deepEqual(splitFreeEnglish("*3 to 5* (`[3, 5)`)", "*"), one("3 to 5", "`[3, 5)`"));
  });

  it("splits alternatives and takes the first as the sentence", () => {
    assert.deepEqual(splitFreeEnglish('"Yes." / "True." / "Got it."'), {
      sentence: "Yes.",
      note: null,
      parts: ["Yes.", "True.", "Got it."],
      join: "alternatives",
    });
    assert.deepEqual(splitFreeEnglish("*No.* / *False.* (the claim does not match)", "*"), {
      sentence: "No.",
      note: "the claim does not match",
      parts: ["No.", "False."],
      join: "alternatives",
    });
  });

  it("splits dialogue turns and joins them as the sentence", () => {
    assert.deepEqual(splitFreeEnglish('"Walk." "Will do." (a promise)'), {
      sentence: "Walk. Will do.",
      note: "a promise",
      parts: ["Walk.", "Will do."],
      join: "turns",
    });
    assert.equal(splitFreeEnglish(ab("*Didn’t Azozon tell?* *True, Azozon didn’t.*", "Azozon"), "*")?.join, "turns");
  });

  it("rejects every other shape", () => {
    assert.equal(splitFreeEnglish('"A." / "B." "C."'), null);
    assert.equal(splitFreeEnglish('"A." (one) (two)'), null);
    assert.equal(splitFreeEnglish('"A." (one).'), null);
    assert.equal(splitFreeEnglish('"A." You name yourself.'), null);
    assert.equal(splitFreeEnglish('"A." (one) "B."'), null);
    assert.equal(splitFreeEnglish(ab("*Azozon sits* (no one is to blame).", "Azozon"), "*"), null);
    assert.equal(splitFreeEnglish(ab("*Didn’t Azozon tell?* Then confirm: *true, Azozon didn’t.*", "Azozon"), "*"), null);
    assert.equal(splitFreeEnglish("A."), null);
  });
});

describe("parenGroups", () => {
  it("counts top-level groups only", () => {
    assert.equal(parenGroups(ab("Azozon walks.", "Azozon")), 0);
    assert.equal(parenGroups(ab("Azozon (A) and Alazun (O) harvest.", "Azozon", "Alazun")), 2);
    assert.equal(parenGroups(ab("Azozon walks (quietly (very)).", "Azozon")), 1);
  });
});

describe("extraParens", () => {
  it("allows one group per aside or scope island", () => {
    assert.equal(extraParens(ab("Azozon walks (quietly).", "Azozon"), ab("z-Azozon | v-walk | ASIDE[th-quiet]", "Azozon")), 0);
    assert.equal(extraParens(ab("Azozon and (just water).", "Azozon"), ab("[z-Azozon | SCOPE[z-water | z-and] | z-and.open]", "Azozon")), 0);
    assert.equal(extraParens(ab("Azozon walks (as mechanism).", "Azozon"), ab("z-Azozon | v-walk", "Azozon")), 1);
  });

  it("allows a letter group only for a tag the gloss sets", () => {
    const gloss = "[[z-dog | z-tag.A] | [z-cat | z-tag.O] | z-and.open] | v-walk . z-←tag.A+O | v-run";
    assert.equal(extraParens("A dog (A) and a cat (O) walk. A and O run.", gloss), 0);
    assert.equal(extraParens("A dog (A) walks (quietly).", gloss), 1);
    assert.equal(extraParens(ab("Azozon (A) punches.", "Azozon"), ab("z-Azozon | d-←tag.A | v-punch", "Azozon")), 1);
  });
});

describe("noteFindings", () => {
  const kinds = (note: string) => noteFindings(note, labels).map((f) => f.kind);

  it("allows plain English", () => {
    for (const note of ["pick one", ab("the surprise is Azozon's", "Azozon"), "an open list", "a cause, and no one is blamed", ab("Azozon's left", "Azozon"), "he/she/they"]) {
      assert.deepEqual(kinds(note), [], note);
    }
  });

  it("flags forms, labels, and grammar terms", () => {
    assert.deepEqual(kinds(ab("`zwuzer` would be Alazun", "Alazun")), ["note-form"]);
    assert.deepEqual(kinds("/w/ does not retarget it"), ["note-form"]);
    assert.deepEqual(kinds("PATTERN is the baseline"), ["note-label"]);
    assert.deepEqual(kinds(ab("mirative with an Azozon holder", "Azozon")), ["note-term", "note-term"]);
    assert.deepEqual(kinds("say [how you know it](holder.md#naming-a-holder)"), []);
    assert.deepEqual(kinds("takes a [holder](holder.md#naming-a-holder)"), ["note-term"]);
  });

  it("reports the longest matching term", () => {
    const details = noteFindings("loan verb", labels).map((f) => f.detail);
    assert.deepEqual(details, ['the note uses the grammar term "loan verb"']);
  });
});

describe("extractFreeEnglish", () => {
  it("reads example blocks with or without a morph line", () => {
    const md = [
      ab("> `zazozon vowurol.`"),
      ">",
      ab('> "Azozon walks." (alone)', "Azozon"),
      "",
      ab("> `zazozon veduyol.`"),
      ab("> `zwuzeduyor vezuvel.`"),
      ">",
      ab("> z-Azozon | v-teach . z-←episode-agent-teach | v-sleep", "Azozon"),
      ">",
      ab('> "Azozon teaches. The one teaching sleeps."', "Azozon"),
      "",
      '> "English only."',
    ].join("\n");
    const lines = extractFreeEnglish(md);
    assert.equal(lines.length, 2);
    assert.deepEqual(lines[0], {
      kind: "example",
      ageben: ab("zazozon vowurol."),
      morph: null,
      text: ab('"Azozon walks." (alone)', "Azozon"),
      index: md.indexOf(ab('"Azozon walks."', "Azozon")),
      delimiter: '"',
      split: { sentence: ab("Azozon walks.", "Azozon"), note: "alone", parts: [ab("Azozon walks.", "Azozon")], join: "one" },
    });
    assert.equal(lines[1]!.ageben, ab("zazozon veduyol. zwuzeduyor vezuvel."));
    assert.equal(lines[1]!.morph, ab("z-Azozon | v-teach . z-←episode-agent-teach | v-sleep", "Azozon"));
  });

  it("reads checkpoint prompts and answers", () => {
    const md = [
      "### Practice {#beginner-practice}",
      "",
      "#### English → Ageben {#beginner-english-to-ageben}",
      "",
      ab("**1.** *Azozon walks.* (alone)", "Azozon"),
      "",
      "::: details Show answer",
      ab("`zazozon vowurol.`"),
      "",
      ab("z-Azozon | v-walk", "Azozon"),
      ":::",
      "",
      "#### Ageben → English {#beginner-ageben-to-english}",
      "",
      ab("**1.** `zazozon vowurol.`"),
      "",
      "::: details Show answer",
      ab("z-Azozon | v-walk", "Azozon"),
      "",
      ab("*Azozon walks.* (alone)", "Azozon"),
      ":::",
      "",
      "#### Fix it {#beginner-fix-it}",
      "",
      ab("**1.** *Azozon walks.* <!-- lint: error -->`vowurol zazozon.`", "Azozon"),
      "",
      "::: details Show answer",
      ab("`zazozon vowurol.`"),
      ":::",
    ].join("\n");
    const lines = extractFreeEnglish(md).map(({ kind, ageben, morph, text }) => ({ kind, ageben, morph, text }));
    assert.deepEqual(lines, [
      { kind: "en-ag", ageben: ab("zazozon vowurol."), morph: ab("z-Azozon | v-walk", "Azozon"), text: ab("*Azozon walks.* (alone)", "Azozon") },
      { kind: "ag-en", ageben: ab("zazozon vowurol."), morph: ab("z-Azozon | v-walk", "Azozon"), text: ab("*Azozon walks.* (alone)", "Azozon") },
      { kind: "fix", ageben: ab("zazozon vowurol."), morph: null, text: ab("*Azozon walks.*", "Azozon") },
    ]);
  });
});

describe("lintFreeEnglish", () => {
  const kinds = (md: string) => lintFreeEnglish(md, tables).map((f) => f.kind);

  it("allows parentheses inside the quotes only for an aside span", () => {
    assert.deepEqual(kinds(ab('> `zazozon vowurol.`\n>\n> "Azozon walks (quietly)."', "Azozon")), ["inside-parens"]);
    assert.deepEqual(kinds(ab('> `zazozon vowurol th(hugowul).`\n>\n> "Azozon walks (quietly)."', "Azozon")), []);
    assert.deepEqual(kinds(ab('> `zazozon vowurol th(hugowul).`\n>\n> "Azozon walks, quietly."', "Azozon")), []);
  });

  it("flags the shape and the note", () => {
    assert.deepEqual(kinds(ab('> `zazozon vowurol.`\n>\n> "Azozon walks." You name yourself.', "Azozon")), ["shape"]);
    assert.deepEqual(kinds(ab('> `zazozon vowurol.`\n>\n> "Azozon walks." (a mirative)', "Azozon")), ["note-term"]);
    assert.deepEqual(kinds(ab('> `zazozon vowurol.`\n>\n> "Azozon walks." (alone)', "Azozon")), []);
  });
});

describe("tableEnglish", () => {
  const sheet = (rows: string[], header = "| Job | Example | English | Stage |") =>
    [header, "|-----|---------|---------|-------|", ...rows].join("\n");

  it("reads italic English cells beside an Ageben phrase or sentence", () => {
    const md = sheet([ab("| Walk | `zazozon vowurol.` | *Azozon walks.* (alone) | B |", "Azozon"), ab("| Kin | `growubal` | the layer above the focus | A |")]);
    assert.deepEqual(
      tableEnglish(md).map(({ ageben, text }) => ({ ageben, text })),
      [{ ageben: ab("zazozon vowurol."), text: ab("*Azozon walks.* (alone)", "Azozon") }],
    );
    assert.deepEqual(tableEnglish(sheet([ab("| `hanem` | here | *here*, *this* | B |")], "| Ageben | Use | English | Stage |")), []);
    assert.deepEqual(tableEnglish(sheet([ab("| Join | `A xol B` | *(A or B)* | B |")])), []);
    assert.deepEqual(tableEnglish(ab("| English | Ageben |\n|---|---|\n| *walks, strolls* | `zazozon vowurol.` |")), []);
  });

  it("splits pieces and pairs them with the Example pieces", () => {
    const md = sheet([ab("| Acts | `yol vowurol.` · `yul vowurol.` | *Walk!* · *Don't walk.* (a ban) | B |")]);
    assert.deepEqual(
      tableEnglish(md).map(({ ageben, text }) => ({ ageben, text })),
      [
        { ageben: ab("yol vowurol."), text: "*Walk!*" },
        { ageben: ab("yul vowurol."), text: "*Don't walk.* (a ban)" },
      ],
    );
  });

  it("skips generated blocks", () => {
    const md = ["<!-- generated: overlays kind=x -->", sheet([ab("| A | `zazozon vowurol.` | *Azozon walks (alone).* | B |", "Azozon")]), "<!-- /generated -->"].join("\n");
    assert.deepEqual(tableEnglish(md), []);
  });
});

describe("lintTableEnglish", () => {
  const kinds = (cell: string) =>
    lintTableEnglish(["| Job | Example | English |", "|---|---|---|", ab(`| Walk | \`zazozon vowurol.\` | ${cell} |`)].join("\n"), tables).map(
      (f) => f.kind,
    );

  it("flags the shape and parentheses inside the sentence, not the note", () => {
    assert.deepEqual(kinds(ab("*Azozon walks* (alone).", "Azozon")), ["shape"]);
    assert.deepEqual(kinds(ab("*Azozon walks (alone).*", "Azozon")), ["inside-parens"]);
    assert.deepEqual(kinds(ab("*Azozon walks.* (a mirative)", "Azozon")), []);
    assert.deepEqual(kinds(ab("*Azozon walks.* (alone; quietly)", "Azozon")), []);
  });
});
