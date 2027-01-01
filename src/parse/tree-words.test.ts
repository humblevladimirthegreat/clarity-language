import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { tokenizeUtterance } from "../forms/tokenize.js";
import { withLexiconClosedRoots } from "../closed-roots.js";
import { loadDefaultTables } from "./default-tables.js";
import { parse } from "./index.js";
import { accountTokens, unwalkedWords, wordsInTree } from "./tree-words.js";
import { ab } from "../ageben-marks.js";

// The parser's half of the word accounting (interpreter.md#every-word). The doc examples are held to the walk by the
// reader's sweep (src/interpret/sweep.test.ts), which parses them all.

const tables = loadDefaultTables();
const treeRaws = (text: string): string[] => wordsInTree(parse(text, tables).utterances).map(({ word }) => word.raw);

describe("interpreter.md#every-word: the tree holds every word of the text", () => {
  it("throws, naming the word, when the tree lacks one", () => {
    const text = ab("zazozon guzemel vowurol.");
    const { utterances } = parse(text, tables);
    const tokens = withLexiconClosedRoots(tables.published, () => tokenizeUtterance(text, tables));
    accountTokens(tokens, utterances);
    const np = utterances[0]!.bodies[0]!.clause.units[0]!;
    if (np.kind !== "np") throw new Error("fixture: the first unit is the subject");
    const item = np.coord.parts[0]!.items[0]!;
    if (item.kind !== "package") throw new Error("fixture: the subject is a noun");
    item.package.adjs = [];
    assert.throws(() => accountTokens(tokens, utterances), ab(/dropped "guzemel" of "zazozon guzemel vowurol \."/, "guzemel", "zazozon guzemel vowurol"));
  });

  it("keeps the `/b/` of a join-relation and the `/w/` word before it: it closes no list (join-relations.md#join-relations)", () => {
    for (const text of [ab("gan bluwedal zodozel."), ab("welazem gun zugedal gun blumudel"), ab("zazozon thebam gun blazurom grabal vowurol.")]) {
      assert.deepEqual(treeRaws(text), text.replace(".", "").split(" "), text);
    }
    // With no `/b/` it is an adjective too, so it makes no list of the words before it.
    const kinds = (text: string) => parse(text, tables).utterances[0]!.bodies[0]!.clause.units.map((unit) => unit.kind);
    assert.deepEqual(kinds(ab("gan zodozel gelazem.")), kinds(ab("guzemel zodozel gelazem.")));
  });

  it("keeps the `/w/` word before a join that closes a list with an island in it (list-structure.md#respectively)", () => {
    const text = ab("zazozon { zalazun zahelan zal } wubam zal dogozel dodozel dal vayebel.");
    assert.deepEqual(treeRaws(text), text.replace(/[{}.]/g, "").split(/\s+/).filter(Boolean));
  });
});

describe("interpreter.md#every-word: the shared walk meets every word of the tree", () => {
  it("meets a clause join after a linker and a reply of `/w/` words alone", () => {
    for (const text of [ab("zazozon vehohel. xahom xan zazozor vowurol."), ab("zodozel welazem gelazem. wal.")]) {
      assert.deepEqual(unwalkedWords(parse(text, tables)).map(({ word, slot }) => `${word.raw} ${slot}`), [], text);
    }
  });
});
