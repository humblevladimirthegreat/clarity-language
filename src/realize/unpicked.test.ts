/**
 * The realizer on the unpicked marker (unpicked.ts, knowing.md#when-unsure): `wohevem` right before the `-m` word it
 * marks, a stance word on `/th/` or `/h/` or a mood word on `/w/` before an adjective, whatever the overlay, and the tie
 * `zoem` or a hooked join on `-m` (lists.ts).
 */
import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { loadDefaultTables } from "../parse/default-tables.js";
import { readTurn } from "../round-trip/corpus.js";
import { project } from "./meaning.js";
import { realize } from "./realize.js";

const tables = loadDefaultTables();

/** Each reading of a text realized: its gloss and spelling, or its gap's detail. */
function realized(text: string): string[] {
  return project(readTurn(text, tables), tables).map((view) => {
    const out = realize(view, tables);
    return "ageben" in out ? `${out.gloss} → ${out.ageben}` : out.gap.detail;
  });
}

describe("realizer: the unpicked marker", () => {
  it("spells the marker in one unit with the word it marks", () => {
    assert.deepEqual(
      [
        // Before the MAY word it marks (knowing.md#when-unsure), a channel word and an /h/ intention word.
        "zahelan wohevem thomam vagamul.",
        "zazozon wohevem thubom vudurul.",
        "zazozon wohevem howam vudurul.",
        // Before a mood word on /w/, in the adjective's unit.
        "zalazun wohevem womam gonumul.",
        // Right before the tie zoem, in the list's unit.
        "zazozon zalazun wohevem zoem gamahum.",
        // Right before a hooked join on -m, its landmark after the join.
        "zazozon wohevem zexam blohahal vowurol.",
      ].flatMap(realized),
      [
        "z-Ahelan | [w-UNPICKED | th-MAY] | v-cry → zahelan wohevem thomam vagamul.",
        "z-Azozon | [w-UNPICKED | th-PATTERN] | v-departure → zazozon wohevem thubom vudurul.",
        "z-Azozon | [w-UNPICKED | h-ATTEMPT-real-go] | v-departure → zazozon wohevem howam vudurul.",
        "z-Alazun | [w-UNPICKED | w-MAY | g-angry] → zalazun wohevem womam gonumul.",
        "[z-Azozon | z-Alazun | w-UNPICKED | z-equal-rank.open | g-challenge] → zazozon zalazun wohevem zoem gamahum.",
        "[z-Azozon | w-UNPICKED | z-at-x-and.open | bl-house] | v-walk → zazozon wohevem zexam blohahal vowurol.",
      ],
    );
  });
});
