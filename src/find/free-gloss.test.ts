import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { describe, it } from "node:test";
import { fileURLToPath } from "node:url";

import { loadDefaultTables } from "../parse/default-tables.js";
import type { Example } from "./examples.js";
import { freeGlossNear } from "./free-gloss.js";
import { collectFileSpans } from "./walk.js";
import { ab } from "../ageben-marks.js";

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
      [ab("zazozon godozel."), ab('"Azozon is a dog."', "Azozon")],
      [ab("zalazun vehohel."), null],
      [ab("zodozel vowurol."), "*A dog walks.*"],
      [ab("zogozel veruvol."), "*a cat runs*"],
      [ab("zalazun vowurol."), ab('"Alazun walks."', "Alazun")],
      [ab("zazozon vezuvel."), ab("Azozon sleeps", "Azozon")],
      [ab("zazozon vowurol."), ab("*Azozon walks* (plain)", "Azozon")],
      [ab("zalazun vezuvel."), ab("*Alazun sleeps*", "Alazun")],
      [ab("zogozel vehohel."), null],
    ];
    for (const [source, gloss] of rows) assert.equal(glossOf(PAGE, page, source), gloss, source);
  });

  it("clips a long gloss", () => {
    const long = ab(`\`zazozon vowurol.\` *${"a dog walks and ".repeat(10)}then stops*\n`);
    const gloss = glossOf("long.md", long, ab("zazozon vowurol."));
    assert.ok(gloss && gloss.length <= 100 && gloss.endsWith("…"), String(gloss));
  });
});

describe("freeGlossNear in a TSV", () => {
  it("takes the english column on the example's row", () => {
    const tsv = ab("ageben\tmorph\tenglish\nzazozon vowurol.\tz-Azozon | v-walk\tAzozon walks.\n", "zazozon vowurol", "Azozon");
    assert.equal(glossOf("rows.tsv", tsv, ab("zazozon vowurol.")), ab("Azozon walks.", "Azozon"));
  });

  it("takes a sentence-like cell when no column is headed english, never a morph cell", () => {
    const tsv = ab("# comment\nzazozon vowurol.\tz-Azozon | v-walk\tAzozon walks.\n", "zazozon vowurol", "Azozon");
    assert.equal(glossOf("rows.tsv", tsv, ab("zazozon vowurol.")), ab("Azozon walks.", "Azozon"));
    const morphOnly = ab("zazozon vowurol.\tz-Azozon | v-walk\n", "zazozon vowurol", "Azozon");
    assert.equal(glossOf("rows.tsv", morphOnly, ab("zazozon vowurol.")), null);
  });
});

describe("freeGlossNear in source", () => {
  const source = [
    "export const ROWS = [",
    ab('  { ageben: "zazozon vowurol.", gloss: "z-Azozon | v-walk", english: "Azozon walks." },', "zazozon vowurol", "Azozon"),
    ab('  { gloss: "z-Alazun | v-sit", ageben: "zalazun vehohel." },', "Alazun", "zalazun vehohel"),
    ab('  { ageben: "zodozel vowurol.", nested: { english: "Not this one." } },', "zodozel vowurol"),
    "];",
    ab('export const ACCEPT = { english: "Row title.", accept: ["zogozel veruvol."] };', "zogozel veruvol"),
    "",
  ].join("\n");

  it("takes the english property of the literal's own object, never a morph gloss or a nested one", () => {
    const rows: [string, string | null][] = [
      [ab("zazozon vowurol."), ab("Azozon walks.", "Azozon")],
      [ab("zalazun vehohel."), null],
      [ab("zodozel vowurol."), null],
      [ab("zogozel veruvol."), null],
    ];
    for (const [ageben, gloss] of rows) assert.equal(glossOf("rows.ts", source, ageben), gloss, ageben);
  });

  it("gives null for a file type with no gloss shape", () => {
    const example = { index: 0, source: ab("zazozon vowurol.") } as Example;
    assert.equal(freeGlossNear("rows.json", ab('"zazozon vowurol." "Azozon walks."', "zazozon vowurol", "Azozon"), example), null);
  });
});
