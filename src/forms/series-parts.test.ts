import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { jobOfParts, PARTS_SETS, partsOf, stemParts } from "./series-parts.js";
import { membersByJob, defaultFormInventory, movedFormInventory } from "./inventory.js";
import { spellingMoves } from "./spelling.js";
import { onEnding } from "./word-endings.js";
import { ENDING } from "../grammar/jobs.generated.js";
import { CLOSED, withLexiconClosedRoots } from "../closed-roots.js";
import { pronounParts, pronounRoot } from "../parse/pronoun-parts.js";

describe("the parts of the closed words", () => {
  it("reads a word's series and ending from its parse, and a bare restrictor's from the vowels its table states", () => {
    assert.deepEqual(partsOf("closed.turn", "question"), { series: "orExactlyOne", ending: "concrete" });
    assert.deepEqual(partsOf("closed.polar", "yesForNow"), { series: "inOrder", ending: "resume" });
    assert.deepEqual(partsOf("overlay.listVerb", "excludes"), { series: "everythingBut", ending: "named" });
    assert.deepEqual(partsOf("parser.TIME_JOINS", "usually"), { series: "everythingBut", ending: "abstract" });
    assert.equal(partsOf("closed.turn", "ask"), undefined);
  });

  it("reads a stem, an ending and a plural mark as the inventory spells them", () => {
    const tree = defaultFormInventory();
    const [concrete, named, locked] = [ENDING.concrete, ENDING.named, ENDING.standInLocked].map((ending) => onEnding("", ending)) as [string, string, string];
    assert.deepEqual(stemParts(`uwe${named}x`, tree), { stem: "uwe", ending: "named", plural: true });
    assert.deepEqual(stemParts(onEnding("evu", ENDING.abstract), tree), { stem: "evu", ending: "abstract", plural: false });
    assert.deepEqual([`azozo${locked}`, "uwe", concrete].map((form) => stemParts(form, tree)), [undefined, undefined, undefined], "a composed ending is no closed word's, and a stem and an ending are both there");
    const traded = movedFormInventory(tree, "parser.WORD_ENDING_CONSTRUCTIONS", spellingMoves([[concrete, named], [named, concrete]]), "traded");
    assert.deepEqual(stemParts(`uwe${named}x`, traded), { stem: "uwe", ending: "concrete", plural: true });
  });

  it("gives a pronoun's root, ending and plural by its job, its root as the lexicon being read spells it", () => {
    assert.deepEqual(pronounParts("speaker"), { root: CLOSED.microphone, ending: "named", plural: false });
    assert.deepEqual(pronounParts("allOfUs"), { root: CLOSED.handshake, ending: "named", plural: true });
    assert.deepEqual(pronounParts("softWe"), { root: CLOSED.handshake, ending: "abstract", plural: false });
    const older = new Map([["omo", { emoji: "🎤", root: "omo" }]]);
    assert.deepEqual(withLexiconClosedRoots(older, () => [pronounRoot("speaker"), pronounRoot("listener")]), ["omo", CLOSED.headphones]);
    assert.equal(pronounRoot("speaker"), CLOSED.microphone);
  });

  it("names parts for every member of each set, and finds each member back by its parts", () => {
    for (const set of PARTS_SETS) {
      for (const job of Object.keys(membersByJob(defaultFormInventory(), set))) {
        const parts = partsOf(set, job);
        assert.ok(parts, `${set}.${job} has parts`);
        assert.deepEqual(jobOfParts([set], parts.series, parts.ending), { set, job }, `${set}.${job}'s parts name no other member`);
      }
    }
  });

  it("gives no two act, stance or polar words the same parts", () => {
    const acts = ["closed.turn", "closed.stance", "closed.polar"] as const;
    const seen = new Map<string, string>();
    for (const set of acts) {
      for (const job of Object.keys(membersByJob(defaultFormInventory(), set))) {
        const { series, ending } = partsOf(set, job)!;
        const key = `${series} ${ending}`;
        assert.equal(seen.get(key), undefined, `${set}.${job} shares its parts with ${seen.get(key)}`);
        seen.set(key, `${set}.${job}`);
      }
    }
  });
});
