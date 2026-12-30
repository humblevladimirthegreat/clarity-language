/** Cites as role terms (terms-quote.ts): the role letter and the quoted sentence in square brackets. */
import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { loadDefaultTables } from "../parse/default-tables.js";
import { readTurn } from "../round-trip/corpus.js";
import type { MeaningReading } from "./meaning.js";
import { project } from "./meaning.js";
import { realize } from "./realize.js";
import { citeGloss } from "./terms-quote.js";
import { Unrealized } from "./gaps.js";
import { ROLE } from "../grammar/jobs.generated.js";

const reading = (id: string): MeaningReading => ({ id, frames: [], order: [], unordered: [], claim: { roles: {}, predicate: [], details: [] }, links: [] }) as MeaningReading;
const write = (r: MeaningReading): string => `z-${r.id} | v-sleep`;

describe("citeGloss", () => {
  it("writes the quoted sentence in square brackets after the role letter (spans.md#writing)", () => {
    assert.equal(citeGloss(ROLE.object, [reading("Alazun")], write), "d-CITE[z-Alazun | v-sleep]");
  });
  it("has no rule for a cite of several sentences", () => {
    assert.throws(() => citeGloss(ROLE.object, [reading("A"), reading("B")], write), Unrealized);
  });
});

describe("realizer: a cite read back", () => {
  const tables = loadDefaultTables();
  const written = (text: string): string[] =>
    project(readTurn(text, tables), tables).map((view) => {
      const r = realize(view, tables);
      return "ageben" in r ? r.ageben : r.gap.detail;
    });
  it("keeps the quoted speaker's tone mark inside the brackets (tone-marks.md)", () => {
    assert.deepEqual(written("zazozon d[?azozon] vezuyol."), ["zazozon d[?azozon] vezuyol."]);
  });
  it("writes words that are no sentence as written: names, a bare root, an aside among them (span-nesting.md#nesting)", () => {
    const texts = ["zahelan d[onuren alazun] vozuyel.", "zalazun d[odoze] varuyol.", "zazozon d[azozon th(hugowul |] vezuyol."];
    assert.deepEqual(texts.flatMap(written), texts);
  });
  it("writes a cite that is a list's item, in a role, on a verb or a landmark, before any join (joins.md#right-close)", () => {
    const texts = [
      "zazozon d[?azozon] der vezuyol.",
      "zazozon d[azozon] d[alazun] der vezuyol.",
      "zazozon d[azozon] d[alazun] dal vezuyol.",
      "zazozon dodozel d[azozon] der vezuyol.",
      // The noun after a cite is on its own ending, not on the one the list's new-member frame has from the cite.
      "zazozon d[azozon] dodozem der vezuyol.",
      "zazozon v[vezohul] ver.",
      "zazozon vezuyol al bl[azozon] ber.",
    ];
    assert.deepEqual(texts.flatMap(written), texts);
  });
  it("writes a sentence that is one bracketed unit as its inside, under the cite's bracket", () => {
    assert.equal(citeGloss(ROLE.object, [reading("x")], () => "[in | bl-bank]"), "d-CITE[in | bl-bank]");
    assert.deepEqual(written("zazozon d[al blabahal] vezuyol."), ["zazozon d[al blabahal] vezuyol."]);
  });
});
