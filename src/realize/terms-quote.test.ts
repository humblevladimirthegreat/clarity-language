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
import { ab } from "../ageben-marks.js";

const reading = (id: string): MeaningReading => ({ id, frames: [], order: [], unordered: [], claim: { roles: {}, predicate: [], details: [] }, links: [] }) as MeaningReading;
const write = (r: MeaningReading): string => `z-${r.id} | v-sleep`;

describe("citeGloss", () => {
  it("writes the quoted sentence in square brackets after the role letter (spans.md#writing)", () => {
    assert.equal(citeGloss(ROLE.object, [reading(ab("Alazun", "Alazun"))], write), ab("d-CITE[z-Alazun | v-sleep]", "Alazun"));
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
    assert.deepEqual(written(ab("zazozon d[?azozon] vezuyol.")), [ab("zazozon d[?azozon] vezuyol.")]);
  });
  it("writes words that are no sentence as written: names, a bare root, an aside among them (span-nesting.md#nesting)", () => {
    const texts = [ab("zahelan d[onuren alazun] vozuyel."), ab("zalazun d[odoze] varuyol."), ab("zazozon d[azozon th(hugowul |] vezuyol.")];
    assert.deepEqual(texts.flatMap(written), texts);
  });
  it("writes a cite that is a list's item, in a role, on a verb or a landmark, before any join (joins.md#right-close)", () => {
    const texts = [
      ab("zazozon d[?azozon] der vezuyol."),
      ab("zazozon d[azozon] d[alazun] der vezuyol."),
      ab("zazozon d[azozon] d[alazun] dal vezuyol."),
      ab("zazozon dodozel d[azozon] der vezuyol."),
      // The noun after a cite is on its own ending, not on the one the list's new-member frame has from the cite.
      ab("zazozon d[azozon] dodozem der vezuyol."),
      ab("zazozon v[vezohul] ver."),
      ab("zazozon vezuyol al bl[azozon] ber."),
    ];
    assert.deepEqual(texts.flatMap(written), texts);
  });
  it("writes a sentence that is one bracketed unit as its inside, under the cite's bracket", () => {
    assert.equal(citeGloss(ROLE.object, [reading("x")], () => "[in | bl-bank]"), "d-CITE[in | bl-bank]");
    assert.deepEqual(written(ab("zazozon d[al blabahal] vezuyol.")), [ab("zazozon d[al blabahal] vezuyol.")]);
  });
  it("writes a cite or a loan word on /w/ as a restrictor's occasion, each quote its own (restrictors.md#on-the-following-adjective-w)", () => {
    const texts = [
      ab("zalazun w[azozon] wal guzemel."),
      ab("zalazun w[alazun] wal guzemel."),
      ab("zalazun w[onuren alazun] wal guzemel."),
      ab("zalazun w[odoze] wal guzemel."),
      // Its marks and close are its own.
      ab("zalazun w~[azozon] wal guzemel."),
      ab("zalazun w@[azozon] wal guzemel."),
      ab("zalazun w[azozon#] wal guzemel."),
      ab("zalazun w[azozon|] wal guzemel."),
      ab("zalazun w<allegro> wal guzemel."),
      // Every restrictor takes one, beside another occasion on either side, and before a degree word.
      ab("zalazun w[azozon] wul guzemel."),
      ab("zalazun w[azozon] wem guzemel."),
      ab("zalazun w[azozon] werulal wal guzemel."),
      ab("zalazun werulal w[azozon] wal guzemel."),
      ab("zalazun w[azozon] w[alazun] wal guzemel."),
      ab("zalazun w[azozon] wal welazem guzemel."),
    ];
    assert.deepEqual(texts.flatMap(written), texts);
  });
  it("writes a cite or a loan word on /w/ with no restrictor where a degree word goes (spans.md#pos)", () => {
    const texts = [ab("zalazun w[azozon] guzemel."), ab("zalazun w[azozon] w[alazun] guzemel."), ab("zalazun w<allegro> guzemel."), ab("zalazun w[azozon] huzemel vezuvel.")];
    assert.deepEqual(texts.flatMap(written), texts);
    // The view does not hold its place among the word's degree words.
    assert.match(written(ab("zalazun w[azozon] welazem guzemel."))[0]!, /another word before it/);
  });
});
