/**
 * The placement check (placement.ts, realize.ts): a word whose preferred place reads back otherwise moves to the next
 * position `PLACEMENT_FALLBACKS` allows, and the first line that reads back is kept.
 */
import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { loadDefaultTables } from "../parse/default-tables.js";
import { readTurn } from "../round-trip/corpus.js";
import { PLACEMENT_FALLBACKS, STATEMENT_ORDER, VERB_FIRST_ORDER, type BodyPosition } from "./body-order.js";
import { project } from "./meaning.js";
import { movedBodies } from "./placement.js";
import { realize } from "./realize.js";
import { ab } from "../ageben-marks.js";

const tables = loadDefaultTables();

/** Each reading of a text realized: its spelling, or its gap's detail. */
function realized(text: string): string[] {
  return project(readTurn(text, tables), tables).map((view) => {
    const out = realize(view, tables);
    return "ageben" in out ? out.ageben : out.gap.detail;
  });
}

describe("placement", () => {
  it("moves one word at a time to its position's fallback, on the side nearest its old place", () => {
    const filled: [BodyPosition, string[]][] = [["before", ["z-a"]], ["detailsBefore", ["h-x", "h-y"]], ["verb", ["v-b"]], ["detailsAfter", ["[at | bl-c]"]]];
    assert.deepEqual(movedBodies(filled), [
      ["z-a", "h-y", "v-b", "h-x", "[at | bl-c]"],
      ["z-a", "h-x", "v-b", "h-y", "[at | bl-c]"],
    ]);
  });

  it("falls back only to another position of both orders, never the stand-in clause", () => {
    for (const [from, fallback] of Object.entries(PLACEMENT_FALLBACKS)) {
      for (const to of fallback.to) {
        assert.notEqual(to, from);
        assert.ok(VERB_FIRST_ORDER.includes(to) && STATEMENT_ORDER.includes(to) && to !== "standInClause", `${from} → ${to}`);
      }
    }
  });

  it("writes an /h/ word after the verb when right after a rank join's list it would be the list's scale", () => {
    assert.deepEqual(realized(ab("zazozon hadurom zalazun zol vowurol.")), [ab("zazozon zalazun zol vowurol hadurom.")]);
  });

  it(ab("writes each hook where its row allows: a titled -n hook first, a hook on a landmark in it, a /ɡ/ hook after a noun's number", "-n"), () => {
    assert.deepEqual(realized(ab("aon blohahal zazozon vowurol.")), [ab("aon blohahal zazozon vowurol.")]);
    assert.deepEqual(realized(ab("zazozon ael bl_9 oel bl_17 vowurol.", "zazozon ael", "oel", "vowurol")), [ab("zazozon vowurol ael bl_9 oel bl_17.", "zazozon vowurol ael", "oel")]);
    assert.deepEqual(realized(ab("zazozon dogozelx grazal al grawal vayebel.")), [ab("zazozon dogozelx grazal al grawal vayebel.")]);
    assert.deepEqual(realized(ab("zazozon al blurahal g_3 al g_5 vowurol.")), [ab("zazozon vowurol al blurahal g_3 al g_5.")]);
  });

  it("writes a /ɡ/ predicate before the verb, and a point-back hook after the predicate", () => {
    assert.deepEqual(realized(ab("zalazun dodozel dogozel dol garolem gelazem vayebel.")), [ab("zalazun dodozel dogozel dol garolem gelazem vayebel.")]);
    assert.deepEqual(realized(ab("zazozon gadamul ar guzemel.")), [ab("zazozon gadamul guzemel ar.")]);
    assert.deepEqual(realized(ab("zazozon gadamul guzemel ar.")), [ab("zazozon gadamul guzemel ar.")]);
  });
});
