/** Candidates (docs/meta/knowledge-store.md#candidates): every fit, how specific it is, its standing, and the store's order. */
import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { ask } from "../interpret/ask.js";
import { readQuestion } from "../interpret/log.js";
import { loadDefaultTables } from "../parse/default-tables.js";
import { rootOf } from "../realize/words.js";
import { candidates } from "./candidates.js";
import { rootIndex } from "./index-roots.js";
import { loadPack } from "./pack.js";
import { spellGloss } from "./spell.js";

const tables = loadDefaultTables();
const store = loadPack(
  {
    "pack.json": JSON.stringify({ name: "test", layer: "domain", roots: [], closed: false }),
    "facts.gloss": `@ textbook
z-{bear} | d-textbook | v-hold

@ told
z-{swan} | [th-REPORTED | bl-{lion}] | d-book | v-hold

@ book
z-{lion} | d-book | v-hold

@ dictionary
z-{lion} | d-dictionary | v-hold

@ none
z-{hibiscus} | d-textbook | [v-hold | v-not]

@ if-reads
z-{lion} | v-walk | [th-if | bl-that-clause] | z-←{lion} | d-book | v-hold

@ may-walk
z-{lion} | v-walk | h-episode-event-ALLOW-said

@ no-walk
z-{lion} | v-walk | h-episode-event-FORBID-said
`,
  },
  tables,
);
const index = rootIndex(store, tables);
const spell = (gloss: string): string => {
  const spelled = spellGloss(gloss, tables);
  assert.ok("text" in spelled, gloss);
  return spelled.text;
};
const found = (gloss: string) => candidates(store, index, spell(gloss), tables);

describe("candidates", () => {
  it("gives every fit in the store's order, with how specific it is and its standing", () => {
    const rows = (gloss: string) => found(gloss).map((c) => [c.entry.id, c.fit, c.standing.commitment]);
    assert.deepEqual(rows("y-question | z-wh | d-textbook | v-hold"), [
      ["textbook", "exact", "yes"],
      ["told", "head", "no"],
      ["book", "head", "yes"],
      ["none", "exact", "denial"],
      ["if-reads", "head", "no"],
    ]);
    assert.deepEqual(rows("y-question | z-wh | d-book | v-hold"), [
      ["textbook", "head", "yes"],
      ["told", "exact", "no"],
      ["book", "exact", "yes"],
      ["dictionary", "head", "yes"],
      ["none", "head", "denial"],
      ["if-reads", "exact", "no"],
    ]);
  });

  it("keeps whose claim it is, and marks a withdrawn entry", () => {
    const party = found("y-question | z-wh | d-book | v-hold")[1]!.standing.owner?.party;
    assert.equal(party?.kind === "thing" && party.root, rootOf({ sense: "lion" }, tables));
    assert.deepEqual(found("z-{lion} | v-walk").map((c) => [c.entry.id, c.live]), [["if-reads", true], ["may-walk", false], ["no-walk", true]]);
  });

  it("asks only the entries the root index names, and loses no fit", () => {
    for (const gloss of ["y-question | z-wh | d-textbook | v-hold", "y-question | z-wh | d-book | v-hold", "y-question | z-{lion} | v-wh"]) {
      const question = readQuestion(store.log, spell(gloss), tables)[0]!;
      const whole = ask(question, store.log, { lexicon: tables, switches: { widen: true, generalize: true } });
      assert.deepEqual(found(gloss).map((c) => c.match.reading.id), whole.map((m) => m.reading.id), gloss);
    }
  });
});
