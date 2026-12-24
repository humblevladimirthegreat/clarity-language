/** The root index (docs/meta/knowledge-store.md#index): it drops no match, with `widen` on and off, and leaves out what cannot match. */
import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { ask } from "../interpret/ask.js";
import { readQuestion, type Log } from "../interpret/log.js";
import { loadDefaultTables } from "../parse/default-tables.js";
import { rootOf } from "../realize/words.js";
import { search } from "../search/search.js";
import { narrowLog, rootIndex } from "./index-roots.js";
import { loadPack } from "./pack.js";
import { spellGloss } from "./spell.js";

const tables = loadDefaultTables();
const pack = loadPack(
  {
    "pack.json": JSON.stringify({ name: "test", layer: "domain", roots: [], closed: false }),
    "facts.gloss": `@ guard
z-{lion} | g-guard

@ bell
z-{lion} | d-bell | v-hold

@ doorbell
z-{bear} | d-doorbell | v-hold

@ room
z-doorbell | [in | bl-school]

@ dogs
[z-everything | g-dog] | v-walk

@ if
z-door | g-openness | [th-if | bl-that-clause] | z-{lion} | v-walk

@ told
z-{bear} | [th-REPORTED | bl-{lion}] | v-walk

@ again
z-{lion} | d-bell | v-find | [th-if | bl-that-clause] | z-←{lion} | d-←bell | v-hold

@ grant
z-{lion} | v-walk | h-episode-event-ALLOW-said

@ ban
z-{lion} | v-walk | h-episode-event-FORBID-said
`,
  },
  tables,
);
const index = rootIndex(pack, tables);
const spell = (gloss: string): string => {
  const spelled = spellGloss(gloss, tables);
  assert.ok("text" in spelled, `${gloss}: ${"why" in spelled ? spelled.why : ""}`);
  return spelled.text;
};
/** Each match as the reading it is on and what it binds: the same objects in the whole log and in a narrowed one. */
const matches = (log: Log, query: string, widen: boolean) =>
  ask(readQuestion(log, query, tables)[0]!, log, { lexicon: tables, switches: { widen, infer: true } }).map((m) => [m.reading.id, m.switches, m.binding.blanks.map((b) => b.at), m.path.frames.length]);
const found = (log: Log, query: string) =>
  search(query, [{ id: "p", log }], { tables }).headings.map((g) => [g.heading.title, g.matches.map((m) => [m.turn, m.force, m.answer.map((a) => a.text), m.switchLabels])]);
const ids = (log: Log): string[] => log.entries.map((e) => pack.entries[e.at]!.id);

describe("the root index", () => {
  const queries = {
    "who holds a bell": "y-question | z-wh | d-bell | v-hold",
    "who holds a doorbell": "y-question | z-wh | d-doorbell | v-hold",
    "who walks": "y-question | z-wh | v-walk",
    "a dog walks": "z-dog | v-walk",
    "what is in the school": "y-question | z-wh | [in | bl-school]",
    "Lion is a guard": "z-{lion} | g-guard",
    "what Lion does": "y-question | z-{lion} | v-wh",
    "who is a guard": "y-question | [z-wh | g-guard]",
  };
  for (const [name, gloss] of Object.entries(queries))
    it(`gives the same matches with and without it: ${name}`, () => {
      const query = spell(gloss);
      for (const widen of [true, false]) {
        const all = matches(pack.log, query, widen);
        assert.deepEqual(matches(narrowLog(pack, index, query, { tables, widen }), query, widen), all, `widen ${widen}`);
        if (widen) assert.ok(all.length, "the query finds something");
      }
      // Structural search always widens, and its marks of what a later entry withdraws are the whole log's.
      const narrow = narrowLog(pack, index, query, { tables, widen: true });
      assert.ok(narrow.entries.length < pack.entries.length);
      assert.deepEqual(found(narrow, query), found(pack.log, query));
    });

  it("maps a root to its entries, a pronoun's and a universal's kind included, and a compound's head apart", () => {
    const at = (sense: string, of: "roots" | "heads"): string[] => [...(index[of].get(rootOf({ sense }, tables)!) ?? [])].map((turn) => pack.entries[turn]!.id);
    assert.deepEqual(at("bell", "roots"), ["bell", "again"]);
    assert.deepEqual(at("bell", "heads"), ["doorbell", "room"]);
    assert.deepEqual(at("dog", "roots"), ["dogs"]);
  });

  it("asks only the entries that hold the query's roots, or with `widen` their heads", () => {
    const query = spell(queries["who holds a bell"]);
    assert.deepEqual(ids(narrowLog(pack, index, query, { tables, widen: false })), ["bell", "again"]);
    assert.deepEqual(ids(narrowLog(pack, index, query, { tables, widen: true })), ["bell", "doorbell", "again"]);
  });

  it("asks only the entries that hold the root of a blank's adjective, on the noun or as the predicate", () => {
    assert.deepEqual(ids(narrowLog(pack, index, spell(queries["who is a guard"]), { tables, widen: true })), ["guard"]);
  });
});
