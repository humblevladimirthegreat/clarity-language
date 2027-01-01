/**
 * The realizer on binder frames (frames-binder.ts): a new member a hook's landmark brings in is written by the word
 * that writes the landmark, here a channel's `bl-` word (evidentiality.md#source, joins.md#new-member-in-a-statement).
 */
import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { loadDefaultTables } from "../parse/default-tables.js";
import { readTurn } from "../round-trip/corpus.js";
import { tripEntry } from "../round-trip/round-trip.js";
import { project } from "./meaning.js";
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

describe("realizer: binder frames", () => {
  it("spells a new member under a channel's bl- word, and an everything join's shared hook after the join", () => {
    const texts = [
      // A new member in an el phrase under a channel's bl- word (evidentiality.md#source).
      ab("zanal thebam blazozon el blubogal."),
      ab("zanal thebam blazozon el blubogam."),
      // An everything join's shared hook after the join, its landmark on its new member's ending (of-relations.md).
      ab("zual ul blanaham vowurol."),
      ab("zual ul blazozon vowurol."),
      // A hook between two phrases that the list holds, after the list's phrase (hooks.md#except-ul).
      ab("zual ul zazozon vowurol."),
      ab("zual godozel ul zazozon vowurol."),
      ab("zazozon zalazun zal ul zahelan vowurol."),
      // A topic word's hook, after the word and its adjectives (topic.md#topic).
      ab("xodozel om blazozon zalen vezuvel."),
      ab("xodozel gadamul om blazozon vowurol."),
      // A one-vowel join's -r list with items brings in a new member, as an and-list does (joins.md#everything-ua).
      ab("zazozon dur vayebel."),
      // A tone mark on a two-vowel join, which the join word writes, and on its shared adjective, in front of it
      // (tone-marks.md#showing-your-tone).
      ab("?zual godozel vowurol."),
      ab("zual ?godozel vowurol."),
    ];
    for (const text of texts) assert.deepEqual(realized(text), [text], text);
  });

  it("writes a new member with its hook wherever the hook hangs (`hostedTerms`)", () => {
    const texts = [
      // On a role's noun, on -l and -m, and in a claim with no verb (social-ties.md#genitive).
      ab("zodozel om blodozel vowurol."),
      ab("zodozel om blodozem vowurol."),
      ab("zazozon dodozel om blodozel vayebel."),
      ab("zazozon godozel om blogozel."),
      // On another hook's landmark.
      ab("zazozon vowurol el blohahal om blodozel."),
      // Shared by a list, on -l and as *something*.
      ab("zodozel zogozel zal om blodozel vowurol."),
      ab("zodozel zogozel zal om blar vowurol."),
      // The places the four earlier lookups served: a role noun's *something*, a predicate or relation word's every-join.
      ab("zodozel om blar vowurol."),
      ab("zohahal gaen blual vowurol."),
      ab("zazozon vowurol el blual."),
      // On a relation's landmark and a channel's `bl-` word, each right before the verb.
      ab("zazozon hewem blodozel om blogozel vowurol."),
      ab("zazozon thebam blazozon el blar vowurol."),
    ];
    for (const text of texts) assert.deepEqual(realized(text), [text], text);
  });

  it("writes a relation and a stance word with a hooked new member in their own place before the verb, read the same", () => {
    // clause.md#adverbs-h, clause.md#stance-th (body-order.ts `BODY_POSITIONS`), as with no hook on the landmark.
    const cases = [
      [ab("zazozon vowurol hewem blodozel om blogozel."), ab("zazozon hewem blodozel om blogozel vowurol.")],
      [ab("thebam blazozon el blar zazozon vowurol."), ab("zazozon thebam blazozon el blar vowurol.")],
    ] as const;
    for (const [text, written] of cases) {
      assert.deepEqual(realized(text), [written], text);
      const readings = readTurn(text, tables);
      assert.equal(tripEntry({ source: "test", ageben: text, readings, meanings: project(readings, tables) }, tables).verdict, "ok", text);
    }
  });

  it("orders the roles and a stance word by a new member on a role noun's hook (clause.md#which-covers-which)", () => {
    const texts = [
      // *No dog* covers the member in the subject, or that member covers it.
      ab("dal godozel zazozon om blar vayebel."),
      ab("zazozon om blar dal godozel vayebel."),
      // MAY covers the member, or the member covers MAY.
      ab("thomam zazozon om blogozel vowurol."),
      ab("zazozon om blogozel thomam vowurol."),
      // Outside the roles the member stays in its landmark's place, after MAY.
      ab("zazozon thomam vowurol el blohahal om blodozel."),
    ];
    for (const text of texts) assert.deepEqual(realized(text), [text], text);
  });

  it("leaves a gap when no word writes the noun: a new member's, and an everything join's landmark, on a root outside the lexicon", () => {
    assert.deepEqual(
      [ab("zanalohahan danel om blegayaxeyel vayebel hwovom blalazun."), ab("zual gegayaxeyel dageram om blegayaxeyel bul vayebel hwovul.")].map(realized),
      [
        [ab("z-Analohahan | [d-id | [used-by | bl-group-x-person]] | v-see | [h-role-event-REQUIRE-said | bl-Alazun]: no Ageben form glosses as bl-group-x-person", "Analohahan", "Alazun")],
        [
          "[z-everything | g-group-x-person] | [d-credit | [used-by | [bl-group-x-person | bl-not]]] | v-see | h-role-event-FORBID-rule: no Ageben form glosses as bl-group-x-person",
        ],
      ],
    );
  });
});
