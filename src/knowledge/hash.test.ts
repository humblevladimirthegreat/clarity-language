/** Identity by hash (docs/meta/knowledge-store.md#hash): one hash for one meaning, whatever its words' order and its roots' spelling. */
import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { canonicalText, sameReadings } from "../interpret/equal.js";
import { readText } from "../interpret/read.js";
import type { ClassifyTables } from "../parse/classify.js";
import { loadDefaultTables } from "../parse/default-tables.js";
import { hashOf } from "./hash.js";
import { readPack } from "./read-pack.js";
import { spellGloss } from "./spell.js";

const tables = loadDefaultTables();
const hash = (text: string, of: ClassifyTables = tables): Promise<string> => hashOf(readText(text, of), of);
const spell = (gloss: string, of: ClassifyTables): string => {
  const spelled = spellGloss(gloss, of);
  assert.ok("text" in spelled, gloss);
  return spelled.text;
};

/** The tables with the spellings of the two rows of each pair traded. */
function traded(pairs: readonly (readonly [string, string])[]): ClassifyTables {
  const published = new Map(tables.published);
  const rowOf = (sense: string) => [...tables.published].find(([, row]) => row.concrete === sense)!;
  for (const [a, b] of pairs) {
    const [[rootA, rowA], [rootB, rowB]] = [rowOf(a), rowOf(b)];
    published.set(rootA, { ...rowB, root: rootA }).set(rootB, { ...rowA, root: rootB });
  }
  return { ...tables, published };
}

describe("an entry's hash", () => {
  it("stays when a root is respelled, wherever the reading keeps the root", async () => {
    const other = traded([["dog", "penguin"], ["lion", "hibiscus"], ["money", "book"]]);
    // Nouns, a describing word, names, the name a place is seen from, and a name of two roots.
    for (const gloss of ["z-dog | d-money | v-hold", "z-door | g-dog", "z-{lion} | d-money | v-pay | b-{hibiscus}", "z-door | v-sit | h-west-th-{lion}", "z-{hibiscus}-x-{lion} | v-walk"]) {
      const [before, after] = [spell(gloss, tables), spell(gloss, other)];
      assert.notEqual(before, after, gloss);
      assert.equal(await hash(after, other), await hash(before), gloss);
      // The same words under the other lexicon say something else.
      assert.notEqual(await hash(before, other), await hash(before), gloss);
    }
  });

  it("is one for two texts that say the same, and two for two that do not", async () => {
    for (const [a, b] of [
      ["zahelan dazozon vayebel.", "dazozon vayebel zahelan."],
      ["zahelan dazozon vayebel.", "yal zahelan dazozon vayebel."],
      ["zazozon vowurol. zwuzer vehohel.", "zazozon vowurol. zazozor vehohel."],
      ["zahelan dazozon vayebel.", "zazozon dahelan vayebel."],
      ["zazozon vowurol.", "zalazun vowurol."],
      ["zazozon vowurol.", "zazozon vowurol vul."],
      ["zazozon vowurol.", "yel zazozon vowurol."],
      ["zodozel gegunum.", "zodozel gelazem."],
      ["zalazun d[odoze] varuyol.", "zalazun dodozel varuyol."],
    ] as const) {
      const { verdict } = sameReadings(a, b, tables);
      assert.equal((await hash(a)) === (await hash(b)) ? "same" : "different", verdict, `${a} / ${b}`);
    }
  });

  it("tells the entries of the packs apart as their canonical forms do", async () => {
    const byForm = new Map<string, string>();
    const byHash = new Map<string, string>();
    for (const name of ["core", "methods", "wizard", "taxonomy"])
      for (const { readings, text } of readPack(name, tables).entries) {
        const form = canonicalText(text, tables).sentences.join("\n");
        const own = await hashOf(readings, tables);
        assert.deepEqual([byForm.get(form) ?? own, byHash.get(own) ?? form], [own, form], text);
        byForm.set(form, own);
        byHash.set(own, form);
      }
    assert.ok(byHash.size > 200);
  });
});
