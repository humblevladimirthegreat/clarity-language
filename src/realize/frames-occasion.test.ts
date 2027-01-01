/**
 * The realizer on restrictors and their occasions (frames-occasion.ts): a hooked occasion before the restrictor with
 * its landmark as the `bl-` word right after it (more-occasions.md), and a plain occasion as an adverb.
 */
import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { loadDefaultTables } from "../parse/default-tables.js";
import { readTurn } from "../round-trip/corpus.js";
import { project } from "./meaning.js";
import { realize, type Line } from "./realize.js";
import { ab } from "../ageben-marks.js";

const tables = loadDefaultTables();

/** Each reading of a text realized after the lines before it: its gloss and spelling, or its gap's detail. */
function realized(text: string): string[] {
  const context: Line[] = [];
  return project(readTurn(text, tables), tables).map((view) => {
    const out = realize(view, tables, { context });
    if ("ageben" in out) context.push(out);
    return "ageben" in out ? `${out.gloss} → ${out.ageben}` : out.gap.detail;
  });
}

describe("realizer: occasions", () => {
  it(ab("spells a hooked occasion before hal with its landmark (more-occasions.md), a plain one as an adverb (restrictors.md#only-when-never-hal)", "hal"), () => {
    const cases: [string, string][] = [
      [ab("zahelan vozuyel halam blozulul hal."), ab("z-Ahelan | v-sing | [h-after | bl-storm] | h-only-when", "Ahelan")],
      [ab("zazozon vowurol herulal hal."), ab("z-Azozon | v-walk | h-rain | h-only-when", "Azozon")],
    ];
    for (const [text, gloss] of cases) assert.deepEqual(realized(text), [`${gloss} → ${text}`]);
  });
  it("spells a /w/ restrictor before the degree word that grades the adjective, after the one that grades it (very-and-slightly.md#grading-a-quality)", () => {
    const cases: [string, string][] = [
      [ab("zodozel wal welazem guzemel vowurol."), "[z-dog | [w-never | w-very | g-sleepy]] | v-walk"],
      [ab("zodozel welazem wal guzemel vowurol."), "[z-dog | [w-very | w-never | g-sleepy]] | v-walk"],
      [ab("zodozel werulal wal welazem guzemel vowurol."), "[z-dog | [w-rain | w-only-when | w-very | g-sleepy]] | v-walk"],
    ];
    for (const [text, gloss] of cases) assert.deepEqual(realized(text), [`${gloss} → ${text}`]);
  });
  it("spells a restrictor whose hook points back with no landmark (hooked-joins.md#hooked-joins-time)", () => {
    assert.equal(realized(ab("zazozon vowurol halam blozulul. zawan vebal hurxal."))[1], ab("z-listener | v-hear | h-since.then-x-never → zawan vebal hurxal."));
  });

  it("spells a restrictor bounded by a clause with the clause's stand-in word, the clause last (hooked-joins.md#hooked-joins-clause)", () => {
    const text = ab("zawan vebal huxal blarl zayan vavobol al blohahal.");
    assert.deepEqual(realized(text), [`z-listener | v-hear | [h-from-x-never | bl-that-clause] | z-interlocutors | v-go | [in | bl-house] → ${text}`]);
  });

  it(ab("spells hal after a verb list's shared occasion inside the list's bracket, the occasion once (restrictors.md#only-when-never-hal)", "hal"), () => {
    const text = ab("zazozon vowurol veruvol val herulal hal.");
    assert.deepEqual(realized(text), [ab(`z-Azozon | [v-walk | v-run | v-and | h-rain | h-only-when] → ${text}`, "Azozon")]);
  });
});
