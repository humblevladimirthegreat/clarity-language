import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { jobOfParts, PARTS_SETS, partsOf, stemParts } from "./series-parts.js";
import { membersByJob, defaultFormInventory, movedFormInventory } from "./inventory.js";
import { spellingMoves } from "./spelling.js";
import { memberJobs, memberSpelling } from "./set-jobs.js";
import { pronounParts } from "../parse/pronoun-parts.js";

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
    assert.deepEqual(stemParts("uwenx", tree), { stem: "uwe", ending: "named", plural: true });
    assert.deepEqual(stemParts("evum", tree), { stem: "evu", ending: "abstract", plural: false });
    assert.deepEqual(["azozorl", "uwe", "l"].map((form) => stemParts(form, tree)), [undefined, undefined, undefined], "a composed ending is no closed word's, and a stem and an ending are both there");
    const traded = movedFormInventory(tree, "parser.WORD_ENDING_CONSTRUCTIONS", spellingMoves([["l", "n"], ["n", "l"]]), "traded");
    assert.deepEqual(stemParts("uwenx", traded), { stem: "uwe", ending: "concrete", plural: true });
  });

  it("parses each pronoun into the root, ending and plural its job names", () => {
    const tree = defaultFormInventory();
    for (const job of memberJobs("closed.pronoun")) {
      const { root, ending, plural } = pronounParts(job);
      assert.deepEqual(stemParts(memberSpelling("closed.pronoun", job, tree), tree), { stem: root, ending, plural }, job);
    }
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
