import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { describe, it } from "node:test";
import { fileURLToPath } from "node:url";

import { loadDefaultTables } from "../parse/default-tables.js";
import type { Example } from "./examples.js";
import { freeGlossNear } from "./free-gloss.js";
import { collectFileSpans } from "./walk.js";

const tables = loadDefaultTables();
const PAGE = join(dirname(fileURLToPath(import.meta.url)), "fixtures", "free-gloss.md");

/** Each example in `text` with the gloss beside it, keyed by its stored source. */
function glosses(path: string, text: string): Map<string, string | null> {
  const out = new Map<string, string | null>();
  for (const example of collectFileSpans(path, text, tables).examples) {
    out.set(example.source, freeGlossNear(path, text, example));
  }
  return out;
}

function glossOf(path: string, text: string, source: string): string | null {
  const all = glosses(path, text);
  assert.ok(all.has(source), `no example ${source} in ${[...all.keys()].join(", ")}`);
  return all.get(source)!;
}

describe("freeGlossNear on a Markdown page", () => {
  const page = readFileSync(PAGE, "utf8");

  it("takes the quoted line of a blockquote, past the morph line", () => {
    assert.equal(glossOf(PAGE, page, "zazozon godozel."), '"Azozon is a dog."');
  });

  it("gives null for a blockquote with only a morph line", () => {
    assert.equal(glossOf(PAGE, page, "zalazun vehohel."), null);
  });

  it("takes an inline gloss right after the code span", () => {
    assert.equal(glossOf(PAGE, page, "zodozel vowurol."), "*A dog walks.*");
    assert.equal(glossOf(PAGE, page, "zogozel veruvol."), "*a cat runs*");
    assert.equal(glossOf(PAGE, page, "zalazun vowurol."), '"Alazun walks."');
    assert.equal(glossOf(PAGE, page, "zazozon vezuvel."), "Azozon sleeps");
  });

  it("takes the table's English column, skipping the morph column", () => {
    assert.equal(glossOf(PAGE, page, "zazozon vowurol."), "*Azozon walks* (plain)");
  });

  it("takes an English column left of the example when none is right of it", () => {
    assert.equal(glossOf(PAGE, page, "zalazun vezuvel."), "*Alazun sleeps*");
  });

  it("gives null for an example with no gloss", () => {
    assert.equal(glossOf(PAGE, page, "zogozel vehohel."), null);
  });

  it("clips a long gloss", () => {
    const long = `\`zazozon vowurol.\` *${"a dog walks and ".repeat(10)}then stops*\n`;
    const gloss = glossOf("long.md", long, "zazozon vowurol.");
    assert.ok(gloss && gloss.length <= 100 && gloss.endsWith("…"), String(gloss));
  });
});

describe("freeGlossNear in a TSV", () => {
  it("takes the english column on the example's row", () => {
    const tsv = "ageben\tmorph\tenglish\nzazozon vowurol.\tz-Azozon | v-walk\tAzozon walks.\n";
    assert.equal(glossOf("rows.tsv", tsv, "zazozon vowurol."), "Azozon walks.");
  });

  it("takes a sentence-like cell when no column is headed english, never a morph cell", () => {
    const tsv = "# comment\nzazozon vowurol.\tz-Azozon | v-walk\tAzozon walks.\n";
    assert.equal(glossOf("rows.tsv", tsv, "zazozon vowurol."), "Azozon walks.");
    const morphOnly = "zazozon vowurol.\tz-Azozon | v-walk\n";
    assert.equal(glossOf("rows.tsv", morphOnly, "zazozon vowurol."), null);
  });
});

describe("freeGlossNear in source", () => {
  const source = [
    "export const ROWS = [",
    '  { ageben: "zazozon vowurol.", gloss: "z-Azozon | v-walk", english: "Azozon walks." },',
    '  { gloss: "z-Alazun | v-sit", ageben: "zalazun vehohel." },',
    '  { ageben: "zodozel vowurol.", nested: { english: "Not this one." } },',
    "];",
    'export const ACCEPT = { english: "Row title.", accept: ["zogozel veruvol."] };',
    "",
  ].join("\n");

  it("takes the english property beside the literal", () => {
    assert.equal(glossOf("rows.ts", source, "zazozon vowurol."), "Azozon walks.");
  });

  it("gives null for a morph gloss property", () => {
    assert.equal(glossOf("rows.ts", source, "zalazun vehohel."), null);
  });

  it("reads only the literal's own object", () => {
    assert.equal(glossOf("rows.ts", source, "zodozel vowurol."), null);
    assert.equal(glossOf("rows.ts", source, "zogozel veruvol."), null);
  });

  it("gives null for a file type with no gloss shape", () => {
    const example = { index: 0, source: "zazozon vowurol." } as Example;
    assert.equal(freeGlossNear("rows.json", '"zazozon vowurol." "Azozon walks."', example), null);
  });
});
