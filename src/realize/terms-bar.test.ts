/**
 * The realizer on stance bars (terms.ts `barLeaf`): a WANT or PLAN bar under a holder is the holder's stance word with the
 * holder on its seam, then the bar's own word (stance-bars.md).
 */
import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { tradedOverlays } from "../forms/drill-sets.js";
import { movedFormInventory } from "../forms/inventory.js";
import { parseCompoundCsv } from "../lexicon-compounds.js";
import { parseOverlayCsv, parsePublishedCsv } from "../lexicon-search.js";
import { createClassifyTablesFromRows, type ClassifyTables } from "../parse/classify.js";
import { loadDefaultTables } from "../parse/default-tables.js";
import { readData } from "../repo-paths.js";
import { readTurn } from "../round-trip/corpus.js";
import { project } from "./meaning.js";
import { realize } from "./realize.js";

const tables = loadDefaultTables();

/** Each reading of a text realized under `under`: its gloss and spelling, or its gap's detail. */
function realized(text: string, under: ClassifyTables = tables): string[] {
  return project(readTurn(text, under), under).map((view) => {
    const out = realize(view, under);
    return "ageben" in out ? out.ageben : out.gap.detail;
  });
}

describe("realizer: stance bars", () => {
  it("spells a holder's stance word before a WANT bar in a ranked list (stance-bars.md)", () => {
    for (const text of ["zanal theyomalazun thalom zuol garolem.", "zanal theyomalazun zuol garolem."]) {
      assert.deepEqual(realized(text), [text], text);
    }
  });

  it("spells a bar the rows put on -r by its written form, under overlay rows that trade a plan's senses", () => {
    const [itinerary, sketch] = [tables.inventory.sets["overlay.plan"]!["planItinerary"]!, tables.inventory.sets["overlay.plan"]!["planSketch"]!];
    const cycle = new Map([[itinerary, sketch], [sketch, itinerary]]);
    const traded = createClassifyTablesFromRows(
      parsePublishedCsv(readData("lexicon-published.csv")),
      tradedOverlays("overlay.plan", cycle, parseOverlayCsv(readData("lexicon-overlays.csv"))),
      parseCompoundCsv(readData("lexicon-compounds.csv")),
      movedFormInventory(tables.inventory, "overlay.plan", cycle, "plan traded"),
    );
    const text = `zazozon th${sketch} zol bral vavurol.`;
    assert.deepEqual(realized(text, traded), [text]);
  });
});
