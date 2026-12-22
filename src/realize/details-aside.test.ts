/** Asides (details-aside.ts): `POS-ASIDE[…]`, after the verb on `/th/` and on `/h/`, as their row places them. */
import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { defaultFormInventory } from "../forms/inventory.js";

import type { MeaningDetail, MeaningReading } from "./meaning.js";
import type { DetailContext, PlacedDetails } from "./details.js";
import { asideDetail } from "./details-aside.js";
import { Unrealized } from "./gaps.js";
import { preferRows, withPreferRows, type PreferRow } from "./rows.js";

const out = (): PlacedDetails => ({ lead: [], before: [], after: [], attached: new Map(), hinges: [], named: new Set() });
const context = (clause = true): DetailContext => ({
  phrase: (_term, part) => `${part}-x`,
  degree: () => "w-very",
  endingOf: () => undefined,
  landmark: () => "bl-x",
  adverb: () => "h-x",
  extraNouns: [],
  inventory: defaultFormInventory(),
  ...(clause ? { clause: (reading: MeaningReading) => `said:${reading.id}` } : {}),
});
const SENTENCE: MeaningReading = { id: "t/a2", frames: [], order: [], unordered: [], claim: { roles: {}, predicate: [], details: [] }, links: [] };
const aside = (pos: string, content: MeaningReading[] = [SENTENCE]): MeaningDetail => ({ kind: "aside", key: "unit:writingSpan", values: { bracket: "(", pos, ending: "l" }, content });

describe("asideDetail", () => {
  it("writes an aside on /th/ after the verb, its sentence as a reading (spans.md#pos)", () => {
    const placed = out();
    assert.equal(asideDetail(aside("stance"), placed, context()), true);
    assert.deepEqual(placed.after, ["th-ASIDE[said:t/a2]"]);
  });
  it("writes an aside on /h/ after the verb too, as the page does (spans.md#asides-th)", () => {
    const placed = out();
    assert.equal(asideDetail(aside("adverb"), placed, context()), true);
    assert.deepEqual([placed.before, placed.after], [[], ["h-ASIDE[said:t/a2]"]]);
  });
  it("places an aside on /th/ or /h/ where its row's preferSlot names (spanSlot.aside)", () => {
    const rows = preferRows().map((row): PreferRow => (row.id === "spanSlot.aside" ? { ...row, prefer: { ...row.prefer, preferSlot: "detailsBefore" } } : row));
    const placed = out();
    withPreferRows(rows, () => ["stance", "adverb"].forEach((pos) => asideDetail(aside(pos), placed, context())));
    assert.deepEqual([placed.before, placed.after], [["th-ASIDE[said:t/a2]", "h-ASIDE[said:t/a2]"], []]);
  });
  it("lets the aside's bracket stand for a sentence that is one unit (glosses.md#phrase-brackets)", () => {
    const placed = out();
    const one = (gloss: string): DetailContext => ({ ...context(), clause: () => gloss });
    asideDetail(aside("adverb"), placed, one("[in | bl-bank]"));
    asideDetail(aside("adverb"), placed, one("[z-dog | g-red] | [in | bl-bank]"));
    assert.deepEqual(placed.after, ["h-ASIDE[in | bl-bank]", "h-ASIDE[[z-dog | g-red] | [in | bl-bank]]"]);
  });
  it("leaves an aside on another letter to a gap, and has no rule with no one sentence", () => {
    assert.equal(asideDetail(aside("adjective"), out(), context()), false);
    assert.throws(() => asideDetail(aside("stance", []), out(), context()), Unrealized);
    assert.throws(() => asideDetail(aside("stance"), out(), context(false)), Unrealized);
  });
});
