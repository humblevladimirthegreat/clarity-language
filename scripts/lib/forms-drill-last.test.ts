import assert from "node:assert/strict";
import { describe, it } from "node:test";

import type { SavedSet } from "../../src/forms/drill.ts";
import { movedSummary, saveLastRefusal } from "./forms-drill-last.ts";
import { replay } from "./git-replay.ts";
import { SCENES } from "./git-scenes/forms-drill-last.ts";

describe("drillInputs", () => {
  it("keeps its key over a commit outside the inputs or of the baseline, and changes it for an input", () => {
    const { first, outside, input } = replay(SCENES, "commits").result;
    assert.equal(first.dirty, false);
    assert.deepEqual(outside, first);
    assert.notEqual(input.key, first.key);
  });

  it("is dirty on an untracked input, not on an edited baseline", () => {
    const { baseline, untracked } = replay(SCENES, "uncommitted").result;
    assert.equal(baseline.dirty, false);
    assert.equal(untracked.dirty, true);
  });
});

describe("saveLastRefusal", () => {
  it("passes only the same clean inputs", () => {
    const clean = { key: "k", dirty: false };
    assert.equal(saveLastRefusal(clean, clean), undefined);
    assert.match(saveLastRefusal({ ...clean, dirty: true }, clean) ?? "", /ran with uncommitted/);
    assert.match(saveLastRefusal(clean, { ...clean, dirty: true }) ?? "", /have uncommitted/);
    assert.match(saveLastRefusal(clean, { ...clean, key: "other" }) ?? "", /changed since/);
  });
});

describe("movedSummary", () => {
  it("tells a text count's move from any other", () => {
    const set: SavedSet = { verdict: "row-driven", texts: 5, differ: 0, madeOf: "words", held: [] };
    assert.equal(movedSummary({ a: set }, { a: set }), "0 sets moved, 0 of them in more than the text count");
    assert.equal(movedSummary({ a: set, b: set }, { a: { ...set, texts: 6 }, b: set }), "1 sets moved, 0 of them in more than the text count");
    assert.equal(
      movedSummary({ a: set, b: set }, { a: { ...set, texts: 6 }, b: { ...set, differ: 1 }, c: set }),
      "3 sets moved, 2 of them in more than the text count",
    );
  });
});
