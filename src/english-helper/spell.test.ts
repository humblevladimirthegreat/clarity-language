import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { loadDefaultTables } from "../parse/default-tables.js";
import { bareGlossIndex } from "../parse/gloss-inverse.js";
import { loadHelperData } from "./load.js";
import { isGlossDraft, spellGloss, type Spelled } from "./spell.js";

// test-shard-group: english-helper-data

const tables = loadDefaultTables();
const index = bareGlossIndex(tables);
const data = loadHelperData();
const spell = (gloss: string) => spellGloss(gloss, tables, index, data);
const spelled = (gloss: string): Exclude<Spelled, { error: string }> => {
  const out = spell(gloss);
  assert.ok("ageben" in out, JSON.stringify(out));
  return out;
};
const error = (gloss: string): string => {
  const out = spell(gloss);
  assert.ok("error" in out, JSON.stringify(out));
  return out.error;
};

describe("spelling a written gloss", () => {
  it("spells an exact gloss, and says nothing changed", () => {
    const out = spelled("z-dog | v-walk . z-←dog | v-run");
    assert.equal(out.gloss, "z-dog | v-walk . z-←dog | v-run");
    assert.deepEqual([out.relabeled, out.differs, out.attached], [[], undefined, undefined]);
  });

  it("spells one with its brackets missing, wrong or unpaired, by its order", () => {
    const { ageben } = spelled("z-dog | v-sleep | [in | bl-house]");
    for (const gloss of ["z-dog | v-sleep | in | bl-house", "[z-dog | v-sleep] | in | [bl-house]", "z-dog | v-sleep | [in | bl-house", "`z-dog | v-sleep | in | bl-house.`"]) assert.equal(spelled(gloss).ageben, ageben, gloss);
  });

  it("says when the order attaches a word to a noun the brackets keep it from", () => {
    const wrong = spelled("[z-dog | [used-by | bl-speaker]] | g-big");
    assert.match(wrong.attached!, /`g-big` comes right after `bl-speaker`/);
    assert.equal(spelled("[z-dog | g-big | [used-by | bl-speaker]]").attached, undefined);
    // A difference in grouping that attaches nothing elsewhere is no warning.
    assert.equal(spelled("z-Azozon | [d-dog | [near | bl-speaker]] | v-see").attached, undefined);
  });

  it("takes an English word that can mean one label for it, and offers the labels when it may mean several", () => {
    assert.deepEqual(spelled("z-dog | v-wander").relabeled, [{ from: "v-wander", to: "v-walk" }]);
    assert.match(error("z-dog | v-exam"), /no word has the label `v-exam`; it may be `v-/);
  });

  it("offers the prefixes a label does take", () => {
    assert.match(error("z-dog | w-about | bl-house | v-walk"), /`w-about`; it may be .*`g-about`/);
  });

  it("gives a refusal of the grammar in glosses, not in Ageben", () => {
    const message = error("z-dog | z-cat | v-walk");
    assert.match(message, /z-dog z-cat/);
    assert.doesNotMatch(message, /`za|zodoz/);
  });
});

describe("isGlossDraft", () => {
  const cases: [string, boolean][] = [["z-dog | v-walk", true], ["z-dog", true], ["zodozel vowurol.", false], ["om.", false]];
  for (const [draft, gloss] of cases) it(`${draft}: ${gloss ? "a gloss" : "Ageben"}`, () => assert.equal(isGlossDraft(draft), gloss));
});
