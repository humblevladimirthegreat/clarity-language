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

const reading = (id: string): MeaningReading => ({ id, frames: [], order: [], unordered: [], claim: { roles: {}, predicate: [], details: [] }, links: [] }) as MeaningReading;
const write = (r: MeaningReading): string => `z-${r.id} | v-sleep`;

describe("citeGloss", () => {
  it("writes the quoted sentence in square brackets after the role letter (spans.md#writing)", () => {
    assert.equal(citeGloss("d", [reading("Alazun")], write), "d-CITE[z-Alazun | v-sleep]");
  });
  it("has no rule for a cite of several sentences", () => {
    assert.throws(() => citeGloss("d", [reading("A"), reading("B")], write), Unrealized);
  });
});

describe("realizer: a cite with a tone mark", () => {
  it("keeps the quoted speaker's tone mark inside the brackets (tone-marks.md)", () => {
    const tables = loadDefaultTables();
    const text = "zazozon d[?azozon] vezuyol.";
    const out = project(readTurn(text, tables), tables).map((view) => {
      const r = realize(view, tables);
      return "ageben" in r ? r.ageben : r.gap.detail;
    });
    assert.deepEqual(out, [text]);
  });
});
