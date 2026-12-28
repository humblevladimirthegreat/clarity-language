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

  it("moves a predicate with the hooks after it in front of it, once no one word moved alone is left to try", () => {
    const filled: [BodyPosition, string[]][] = [["before", ["z-a"]], ["detailsBefore", []], ["verb", ["v-b"]], ["predicate", ["g-c"]], ["resumes", ["there"]]];
    assert.deepEqual(movedBodies(filled), [
      ["z-a", "g-c", "v-b", "there"],
      ["z-a", "there", "g-c", "v-b"],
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
    assert.deepEqual(realized("zazozon hadurom zalazun zol vowurol."), ["zazozon zalazun zol vowurol hadurom."]);
  });

  it("writes each hook where its row allows: a titled -n hook first, a hook on a landmark in it, a /ɡ/ hook after a noun's number", () => {
    assert.deepEqual(realized("aon blohahal zazozon vowurol."), ["aon blohahal zazozon vowurol."]);
    assert.deepEqual(realized("zazozon ael bl_9 oel bl_17 vowurol."), ["zazozon vowurol ael bl_9 oel bl_17."]);
    assert.deepEqual(realized("zazozon dogozelx grazal al grawal vayebel."), ["zazozon dogozelx grazal al grawal vayebel."]);
    assert.deepEqual(realized("zazozon al blurahal g_3 al g_5 vowurol."), ["zazozon vowurol al blurahal g_3 al g_5."]);
  });

  it("writes a /ɡ/ predicate before the verb, and a point-back hook after the predicate", () => {
    assert.deepEqual(realized("zalazun dodozel dogozel dol garolem gelazem vayebel."), ["zalazun dodozel dogozel dol garolem gelazem vayebel."]);
    assert.deepEqual(realized("zazozon gadamul ar guzemel."), ["zazozon gadamul guzemel ar."]);
    assert.deepEqual(realized("zazozon gadamul guzemel ar."), ["zazozon gadamul guzemel ar."]);
  });

  it("writes a point-back hook between a noun and a predicate before the verb, after the landmark it points to (in-clause-hooks.md#hook-resume)", () => {
    for (const text of ["zodozel gragel ar grazal vowurol.", "zazozon al blurahal g_3 ar g_5 vowurol.", "zazozon oer guzemel vowurol."]) assert.deepEqual(realized(text), [text]);
  });
});
