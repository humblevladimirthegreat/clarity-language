import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { defaultFormInventory, formOfJob, movedFormInventory } from "../forms/inventory.js";
import { frontText, frontLeaf, frontOf, frontOfText, frontSpelling, HOSTED, LEAF_FRONTS, leafLabel, leafPattern, LEFT_BOUND, refront, splitLeaf } from "./leaf-front.js";
import { memberText } from "./set-jobs.js";
import { ROLE } from "../grammar/jobs.generated.js";
import { spellingMoves } from "../forms/spelling.js";

describe("leaf fronts", () => {
  it("spells each front and reads it back, a bound one as its role letter and l", () => {
    for (const front of LEAF_FRONTS) assert.equal(frontOfText(frontText(front)), front);
    assert.deepEqual([frontText(LEFT_BOUND), frontText(HOSTED)], [`${memberText("form.roleLetter", ROLE.adjective)}l`, `${memberText("form.roleLetter", ROLE.extraNoun)}l`]);
    assert.equal(frontOfText("q"), undefined);
  });

  it("spells a front as the given inventory spells its job", () => {
    const [b, d] = [formOfJob(defaultFormInventory(), "form.roleLetter", "extraNoun"), formOfJob(defaultFormInventory(), "form.roleLetter", "object")];
    const traded = movedFormInventory(defaultFormInventory(), "form.roleLetter", spellingMoves([[b, d], [d, b]]), "traded");
    assert.deepEqual([frontSpelling(ROLE.object, traded), frontSpelling(HOSTED, traded)], [b, `${d}l`]);
  });

  it("takes a word's bound front before its role", () => {
    assert.deepEqual([frontOf({ pos: ROLE.adjective, gl: true }), frontOf({ pos: ROLE.extraNoun, bl: true }), frontOf({ pos: ROLE.verb }), frontOf({})], [LEFT_BOUND, HOSTED, ROLE.verb, undefined]);
  });

  it("splits a leaf at its front, and moves it to another", () => {
    assert.deepEqual(splitLeaf(frontLeaf(HOSTED, "at-x-swan")), { front: HOSTED, label: "at-x-swan" });
    assert.deepEqual(splitLeaf("in-order"), { front: undefined, label: "in-order" });
    assert.equal(leafLabel(frontLeaf(ROLE.stance, "CLUES")), "CLUES");
    assert.equal(refront(frontLeaf(ROLE.subject, "swan"), HOSTED), frontLeaf(HOSTED, "swan"));
  });

  it("matches a leaf only under the fronts given", () => {
    assert.equal(leafPattern("(swan)").exec(frontLeaf(HOSTED, "swan"))?.[1], frontText(HOSTED));
    assert.equal(leafPattern("(swan)", [ROLE.subject]).test(frontLeaf(HOSTED, "swan")), false);
  });
});
