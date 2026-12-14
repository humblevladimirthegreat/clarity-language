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

  it("takes a blockquote's quoted line, an inline gloss or a table's English column, and gives null where none is", () => {
    const rows: [string, string | null][] = [
      ["zazozon godozel.", '"Azozon is a dog."'],
      ["zalazun vehohel.", null],
      ["zodozel vowurol.", "*A dog walks.*"],
      ["zogozel veruvol.", "*a cat runs*"],
      ["zalazun vowurol.", '"Alazun walks."'],
      ["zazozon vezuvel.", "Azozon sleeps"],
      ["zazozon vowurol.", "*Azozon walks* (plain)"],
      ["zalazun vezuvel.", "*Alazun sleeps*"],
      ["zogozel vehohel.", null],
    ];
    for (const [source, gloss] of rows) assert.equal(glossOf(PAGE, page, source), gloss, source);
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

  it("takes the english property of the literal's own object, never a morph gloss or a nested one", () => {
    const rows: [string, string | null][] = [
      ["zazozon vowurol.", "Azozon walks."],
      ["zalazun vehohel.", null],
      ["zodozel vowurol.", null],
      ["zogozel veruvol.", null],
    ];
    for (const [ageben, gloss] of rows) assert.equal(glossOf("rows.ts", source, ageben), gloss, ageben);
  });

  it("gives null for a file type with no gloss shape", () => {
    const example = { index: 0, source: "zazozon vowurol." } as Example;
    assert.equal(freeGlossNear("rows.json", '"zazozon vowurol." "Azozon walks."', example), null);
  });
});
