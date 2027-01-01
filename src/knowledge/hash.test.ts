/** Identity by hash (docs/meta/knowledge-store.md#hash): one hash for one meaning, whatever its words' order and its roots' spelling. */
import assert from "node:assert/strict";
import { dirname, join } from "node:path";
import { before, describe, it } from "node:test";

import { readRequired } from "../fs-required.js";
import { canonicalText, sameReadings } from "../interpret/equal.js";
import { readText } from "../interpret/read.js";
import type { ClassifyTables } from "../parse/classify.js";
import { loadDefaultTables } from "../parse/default-tables.js";
import { hashOf } from "./hash.js";
import { packFolder, readPack } from "./read-pack.js";
import { spellGloss } from "./spell.js";
import type { StoredHashes } from "./stored-hashes.js";
import { ab } from "../ageben-marks.js";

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

/** The lexicon with three pairs of roots traded. */
const other = traded([["dog", "penguin"], ["lion", "hibiscus"], ["money", "book"]]);
// Each lexicon's gloss index, built at its first spelling, and the sentence parser.
before(() => {
  for (const of of [tables, other]) readText(spell("z-dog | v-hold", of), of);
});

describe("an entry's hash", () => {
  it("stays when a root is respelled, wherever the reading keeps the root", async () => {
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
      [ab("zahelan dazozon vayebel."), ab("dazozon vayebel zahelan.")],
      [ab("zahelan dazozon vayebel."), ab("yal zahelan dazozon vayebel.")],
      [ab("zazozon vowurol. zwuzer vehohel."), ab("zazozon vowurol. zazozor vehohel.")],
      [ab("zahelan dazozon vayebel."), ab("zazozon dahelan vayebel.")],
      [ab("zazozon vowurol."), ab("zalazun vowurol.")],
      [ab("zazozon vowurol."), ab("zazozon vowurol vul.")],
      [ab("zazozon vowurol."), ab("yel zazozon vowurol.")],
      [ab("zodozel gegunum."), ab("zodozel gelazem.")],
      [ab("zalazun d[odoze] varuyol."), ab("zalazun dodozel varuyol.")],
    ] as const) {
      const { verdict } = sameReadings(a, b, tables);
      assert.equal((await hash(a)) === (await hash(b)) ? "same" : "different", verdict, `${a} / ${b}`);
    }
  });

  it("tells the entries of the packs apart as their canonical forms do", () => {
    // stored-hashes.test.ts holds each stored hash to its entry's, so no entry is hashed again here.
    const { packs } = JSON.parse(readRequired(join(dirname(packFolder("core")), "hashes.json"))) as StoredHashes;
    const form = (name: string, id: string) => canonicalText(readPack(name, tables).entries.find((entry) => entry.id === id)!.text, tables).sentences;
    const byHash = new Map<string, { name: string; id: string; gloss: string }>();
    for (const [name, entries] of Object.entries(packs))
      for (const [id, [own, gloss]] of Object.entries(entries)) {
        const twin = byHash.get(own);
        // One gloss has one form, so a pack is read only for two glosses under one hash.
        if (twin && twin.gloss !== gloss) assert.deepEqual(form(name, id), form(twin.name, twin.id), `${name}: ${id} has the hash of ${twin.name}: ${twin.id}`);
        byHash.set(own, { name, id, gloss });
      }
    assert.ok(byHash.size > 200);
  });
});
