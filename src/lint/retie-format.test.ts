import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { createClassifyTablesFromRows, type ClassifyTables } from "../parse/classify.js";
import { emptyPosEnglish } from "../lexicon-search.js";

import { letterNameTable, respellLetterNames } from "../retie/letter-names.js";
import { lintRetieFormat } from "./retie-format.js";
import { ab } from "../ageben-marks.js";

function tablesOf(roots: string[]): ClassifyTables {
  return createClassifyTablesFromRows(
    roots.map((root) => ({
      emoji: "",
      concrete: "gloss",
      abstract: "",
      root,
      mnemonic: "",
      englishByPos: "",
      posEnglish: emptyPosEnglish(),
    })),
    [], [],
  );
}

const tables = tablesOf(["abaha", "adahe", "ezeba", "ezebo"]);

describe("lintRetieFormat", () => {
  it("requires an English id when a heading spells a published root", () => {
    const findings = lintRetieFormat("### Gravity (`abaha` / `adahe`)\n", tables);
    assert.equal(findings.length, 1);
    assert.match(findings[0]!.detail, /pin an English/);
  });

  it("leaves a pinned heading and a closed letter alone", () => {
    const markdown = ab("### Gravity (`abaha`) {#gravity}\n\n### Always (`hual`)\n");
    assert.deepEqual(lintRetieFormat(markdown, tables), []);
  });

  it("leaves italic prose alone, even a word that spells Ageben", () => {
    // Italics are English by policy; a root placement can make one spell Ageben (*buyer*: b + uye + r).
    assert.deepEqual(lintRetieFormat("A *buyer* pays; *abaha* is italic.\n", tablesOf(["uye", "abaha"])), []);
  });

  it("rejects retie: skip", () => {
    const markdown = "<!-- retie: skip -->\n\nSee `abaha`.\n";
    const details = lintRetieFormat(markdown, tables).map((finding) => finding.detail);
    assert.equal(details.length, 1);
    assert.match(details[0]!, /retie: skip/);
  });
});

describe("retie-format — letter names", () => {
  const table = "| Ageben | Name | Cue |\n|--|--|--|\n| `d` | `da` | x |\n| `g` | `ga` | x |\n| `th` | `tho` | x |\n| `a` | `a` | x |\n| `u` | `u` | x |\n";
  it("flags a marked spell-out line whose names no longer spell its word", () => {
    // Not a word (`agad`): the next retie must not respell this fixture.
    const page = `${table}\n<!-- retie: letter-names -->\n\`\`\`text\n\`agad\` → \`a\` \`ga\` \`u\`\n\`\`\`\n`;
    const findings = lintRetieFormat(page, tablesOf([]));
    assert.equal(findings.length, 1);
    assert.match(findings[0]!.detail, /`a` `ga` `a` `da`/);
  });

  it("respells the names after a retie, reading th as one letter", () => {
    const page = `${table}\n<!-- retie: letter-names -->\n\`\`\`text\n\`athu\` → \`a\`\n\`\`\`\n`;
    assert.match(respellLetterNames(page).text, /`athu` → `a` `tho` `u`/);
  });
});

describe("retie-format — tagged letter names", () => {
  const tagged = "| Ageben | Name | Cue |\n|--|--|--|\n| `a`{data-form=form.letter.a} | `a`{data-form=form.letterName.a} | x |\n| `th`{data-form=form.letter.th} | `tho` | x |\n| `u` | `u`{data-form=form.letterName.u} | x |\n";
  it("reads a table whose spans carry tags, and keeps the tags when it respells", () => {
    assert.deepEqual([...letterNameTable(tagged)], [["a", "a"], ["th", "tho"], ["u", "u"]]);
    const page = `${tagged}<!-- retie: letter-names -->\n\`\`\`text\n\`athu\` → \`a\`\n\`\`\`\n`;
    const out = respellLetterNames(page).text;
    assert.match(out, /`athu` → `a` `tho` `u`/);
    assert.ok(out.startsWith(tagged));
  });
});
