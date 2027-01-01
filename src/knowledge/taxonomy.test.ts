/** The taxonomy pack (docs/meta/knowledge-store.md#taxonomy): current for the lexicon, all facts, no cycle, and the rule that picks a root's kind. */
import assert from "node:assert/strict";
import { describe, it } from "node:test";

import type { WordnetLookup } from "../english-helper/wordnet-index.js";
import { loadDefaultTables } from "../parse/default-tables.js";
import { parseDataLine } from "../wordnet.js";
import { entryById } from "./pack.js";
import { packFiles, packFolder, readPack } from "./read-pack.js";
import { packInputs, taxonomy, TAXONOMY_PACK, taxonomyInputs, WRONG_KINDS } from "./taxonomy.js";
import { ab } from "../ageben-marks.js";

const tables = loadDefaultTables();

describe("the taxonomy pack", () => {
  const pack = readPack(TAXONOMY_PACK, tables);
  const above = new Map(pack.entries.map((e) => [e.id.replace(/\.kind$/, ""), /^z-\S+ \| g-(\S+)$/.exec(e.gloss)?.[1]]));

  it("is current for the lexicon", () => {
    assert.equal(packInputs(packFiles(packFolder(TAXONOMY_PACK))), taxonomyInputs([...tables.published.values()]), "stale: run `npm run taxonomy-pack -- --write`");
  });

  it("states every kind as a bare fact", () => {
    // `loadPack` refuses an entry that does not spell, parse or read.
    assert.deepEqual(pack.entries.filter((e) => e.type !== "fact" || e.commitment !== "yes" || e.readings.length !== 1).map((e) => e.id), []);
    assert.deepEqual(
      ["penguin.kind", "canoe.kind", "steak.kind", "dog.kind", "cat.kind", "lion.kind", "horse.kind"].map((id) => entryById(pack, id)?.gloss),
      ["z-penguin | g-bird", "z-canoe | g-boat", "z-steak | g-meat", "z-dog | g-animal", "z-cat | g-animal", "z-lion | g-animal", "z-horse | g-animal"],
    );
    for (const { sense } of WRONG_KINDS) assert.equal(entryById(pack, `${sense}.kind`), undefined, sense);
  });

  it("has no cycle", () => {
    for (const start of above.keys()) {
      const path = [start];
      for (let next = above.get(start); next !== undefined; next = above.get(next)) {
        assert.ok(!path.includes(next), [...path, next].join(" < "));
        path.push(next);
      }
    }
  });
});

describe("a root's kind", () => {
  /** A noun synset: its offset, its word and its hypernyms. */
  const synset = (offset: number, word: string, ...up: number[]) => parseDataLine(`${offset} 03 n 01 ${word} 0 ${up.length} ${up.map((o) => `@ ${o} n 0000`).join(" ")} | x`);
  const synsets = [
    synset(1, "person"),
    synset(2, "doer"),
    synset(3, "guard", 2),
    synset(10, "animal"),
    synset(11, "bird", 10),
    synset(12, ab("wader"), 11),
    synset(13, "ibis", 12),
    synset(14, "crane", 12),
    synset(15, "crane", 20),
    synset(16, "seal", 10),
    synset(17, "seal"),
    synset(20, "machine"),
    synset(21, "bird", 20),
    synset(22, "drone", 21),
    synset(23, "press", 20),
    synset(24, "platypus", 11, 20),
    synset(25, "robot", 20),
    synset(26, "robot"),
    synset(27, "galaxy", 28),
    synset(28, "herb"),
  ];
  const at = new Map(synsets.map((s) => [s.offset, s]));
  const named = (name: string) => synsets.filter((s) => s.words[0] === name.replace(/\.n\.01$/, ""));
  const wn: WordnetLookup = {
    lookup: (name) => named(name),
    offsets: (lemma, pos) => (pos === "n" ? named(lemma).map((s) => s.offset) : []),
    synset: (offset) => at.get(offset)!,
    hyponyms: (root) => synsets.filter((s) => s.hypernyms.includes(root.offset)).map((s) => ({ ...s, depth: 1 })),
  };
  const kinds: Record<string, string> = { person: "person", guard: "person", animal: "creature", bird: "creature", ibis: "creature", crane: "creature", seal: "creature", machine: "tool", drone: "tool", press: "title", platypus: "creature", robot: "tool", galaxy: "nature", herb: "nature", quickly: "mind" };

  it("is the nearest root above every sense its own lexicon kind leaves it", () => {
    const found = taxonomy(Object.entries(kinds).map(([concrete, kind]) => ({ concrete, kind })), wn);
    assert.deepEqual(found, {
      // The guard is a doer, which the helper's link puts under person.
      // A bird is no machine, and an animal's sense that reaches no root (the seal on a letter) is left out.
      kinds: [
        { sense: "bird", above: "animal" },
        { sense: "crane", above: "bird" },
        { sense: "drone", above: "machine" },
        { sense: "guard", above: "person" },
        { sense: "ibis", above: "bird" },
        { sense: "seal", above: "animal" },
      ],
      noSynset: ["quickly"],
      noHypernym: ["animal", "herb", "machine", "person"],
      disagree: [
        { sense: "platypus", reaches: [["bird", "machine"]] },
        { sense: "robot", reaches: [["machine"], []] },
      ],
      otherKind: [{ sense: "press", above: "machine" }],
      wrong: [{ sense: "galaxy", above: "herb" }],
    });
  });
});
