/**
 * The realizer on binder frames (frames-binder.ts): a new member a hook's landmark brings in is written by the word
 * that writes the landmark, here a channel's `bl-` word (evidentiality.md#source, joins.md#new-member-in-a-statement).
 */
import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { loadDefaultTables } from "../parse/default-tables.js";
import { readTurn } from "../round-trip/corpus.js";
import { project } from "./meaning.js";
import { realize } from "./realize.js";

const tables = loadDefaultTables();

/** Each reading of a text realized: its spelling, or its gap's detail. */
function realized(text: string): string[] {
  return project(readTurn(text, tables), tables).map((view) => {
    const out = realize(view, tables);
    return "ageben" in out ? out.ageben : out.gap.detail;
  });
}

describe("realizer: binder frames", () => {
  it("spells a new member under a channel's bl- word, and an everything join's shared hook after the join", () => {
    const texts = [
      // A new member in an el phrase under a channel's bl- word (evidentiality.md#source).
      "zanal thebam blazozon el blubogal.",
      "zanal thebam blazozon el blubogam.",
      // An everything join's shared hook after the join, its landmark on its new member's ending (of-relations.md).
      "zual ul blanaham vowurol.",
      "zual ul blazozon vowurol.",
      // A one-vowel join's -r list with items brings in a new member, as an and-list does (joins.md#everything-ua).
      "zazozon dur vayebel.",
      // A tone mark on a two-vowel join, which the join word writes, and on its shared adjective, in front of it
      // (tone-marks.md#showing-your-tone).
      "?zual godozel vowurol.",
      "zual ?godozel vowurol.",
    ];
    for (const text of texts) assert.deepEqual(realized(text), [text], text);
  });

  it("leaves a gap when no word writes the noun: a new member's, and an everything join's landmark, on a root outside the lexicon", () => {
    assert.deepEqual(
      ["zanalohahan danel om blegayaxeyel vayebel hwovom blalazun.", "zual gegayaxeyel dageram om blegayaxeyel bul vayebel hwovul."].map(realized),
      [
        ["slot:newMember: frame slot:newMember"],
        [
          "[z-everything | g-group-x-person] | [d-credit | [used-by | [bl-group-x-person | bl-not]]] | v-see | h-role-event-FORBID-rule: no Ageben form glosses as bl-group-x-person",
        ],
      ],
    );
  });
});
