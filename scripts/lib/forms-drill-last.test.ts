import assert from "node:assert/strict";
import { describe, it } from "node:test";

import type { SavedSet } from "../../src/forms/drill.ts";
import { type DrillInputs, drillInputs, movedSummary, saveLastRefusal } from "./forms-drill-last.ts";
import { commitFiles, testRepo, writeFiles } from "./test-repo.ts";

const BASELINE_PATH = "src/forms/drill-baseline.json";
const inputsOf = (root: string): DrillInputs => drillInputs(root, ["src", "data", "docs/grammar"], BASELINE_PATH);
const FILES = { "src/a.ts": "a\n", "data/b.csv": "b\n", "docs/grammar/c.md": "c\n", "docs/other.md": "o\n", [BASELINE_PATH]: "{}\n" };

describe("drillInputs", () => {
  it("keeps its key over a commit outside the inputs or of the baseline, and changes it for an input", () => {
    const root = testRepo({ files: FILES });
    const first = inputsOf(root);
    assert.equal(first.dirty, false);
    commitFiles(root, { "docs/other.md": "new\n", [BASELINE_PATH]: "{ }\n" });
    assert.deepEqual(inputsOf(root), first);
    commitFiles(root, { "docs/grammar/c.md": "new\n" });
    assert.notEqual(inputsOf(root).key, first.key);
  });

  it("is dirty on an untracked input, not on an edited baseline", () => {
    const root = testRepo({ files: FILES });
    writeFiles(root, { [BASELINE_PATH]: "{ }\n", "docs/other.md": "new\n" });
    assert.equal(inputsOf(root).dirty, false);
    writeFiles(root, { "src/new.ts": "n\n" });
    assert.equal(inputsOf(root).dirty, true);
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
