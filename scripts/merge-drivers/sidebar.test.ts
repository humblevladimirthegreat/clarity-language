// The sidebar JSON merge driver: mergeSidebar on texts, and real `git merge` and `git cherry-pick` in throwaway
// repositories (test-repo.ts) whose config runs the driver.
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { afterEach, describe, it } from "node:test";

import { mergeSidebar } from "./sidebar.ts";
import { dropRepo, makeDriverRepo, mergeBranches } from "./test-repo.ts";

type Item = { text: string; link: string };
type Unit = { text: string; items: Item[] };
type Sidebar = { orientation: Item[]; beginnerUnits: Unit[]; intermediateUnits: Unit[]; advancedUnits: Unit[]; claritishLessons: Item[]; recipePages: Item[] };

const FILE = "docs/grammar/.vitepress/lib/reading-order.json";
const item = (name: string): Item => ({ text: name.toUpperCase(), link: `/${name}` });
const unit = (text: string, ...items: string[]): Unit => ({ text, items: items.map(item) });
const sidebar = (beginner: Unit[], intermediate: Unit[] = [unit("Middle", "m1")]): Sidebar => ({
  orientation: [{ text: "Why Ageben", link: "/" }],
  beginnerUnits: beginner,
  intermediateUnits: intermediate,
  advancedUnits: [],
  claritishLessons: [item("lesson")],
  recipePages: [],
});
const text = (data: Sidebar): string => `${JSON.stringify(data, null, 2)}\n`;
const BASE = sidebar([unit("First words", "phonology", "words", "sentences"), unit("Second", "s1", "s2")]);

describe("sidebar mergeSidebar", () => {
  it("keeps both items added after the same item, ours first", () => {
    const ours = sidebar([unit("First words", "phonology", "o1", "words", "sentences"), unit("Second", "s1", "s2")]);
    const theirs = sidebar([unit("First words", "phonology", "t1", "words", "sentences"), unit("Second", "s1", "s2")]);
    const want = sidebar([unit("First words", "phonology", "o1", "t1", "words", "sentences"), unit("Second", "s1", "s2")]);
    assert.deepEqual(mergeSidebar(text(BASE), text(ours), text(theirs)), { text: text(want), conflict: false });
  });

  it("applies one side's move and drop beside the other's add, and merges an item's text like a cell", () => {
    const ours = sidebar([unit("First words", "words", "phonology", "sentences"), unit("Second", "s2")]);
    const theirs = structuredClone(BASE);
    theirs.beginnerUnits[0]!.items.push(item("t1"));
    theirs.beginnerUnits[1]!.items[1]!.text = "Second two";
    const want = sidebar([unit("First words", "words", "phonology", "sentences", "t1"), unit("Second", "s2")]);
    // Ours dropped s1 and theirs left it; theirs renamed s2, which ours left in place.
    want.beginnerUnits[1]!.items[0]!.text = "Second two";
    assert.deepEqual(mergeSidebar(text(BASE), text(ours), text(theirs)), { text: text(want), conflict: false });
  });

  it("conflicts on an item moved to different places, around its lines only", () => {
    const ours = sidebar([unit("First words", "words", "phonology", "sentences"), unit("Second", "s1", "s2")]);
    const theirs = sidebar([unit("First words", "words", "sentences", "phonology"), unit("Second", "s1", "s2")]);
    const merged = mergeSidebar(text(BASE), text(ours), text(theirs));
    assert.equal(merged?.conflict, true);
    const phonology = ['        {', '          "text": "PHONOLOGY",', '          "link": "/phonology"', '        },'];
    const lines = merged!.text.split("\n");
    const at = lines.indexOf("<<<<<<< ours");
    assert.deepEqual(lines.slice(at - 4, at + 12), [
      '        {', '          "text": "WORDS",', '          "link": "/words"', '        },',
      "<<<<<<< ours", ...phonology, "=======", ">>>>>>> theirs",
      '        {', '          "text": "SENTENCES",', '          "link": "/sentences"', '        },',
      "<<<<<<< ours",
    ]);
    assert.deepEqual(lines.slice(at + 12, at + 18), ["=======", ...phonology.slice(0, 3), '        }', ">>>>>>> theirs"]);
    assert.equal(lines.filter((l) => l.startsWith("<<<<<<<")).length, 2);
  });

  it("conflicts on an item's text changed differently, and on an item changed on one side and dropped on the other", () => {
    const ours = structuredClone(BASE);
    ours.beginnerUnits[1]!.items[0]!.text = "One";
    const theirs = structuredClone(BASE);
    theirs.beginnerUnits[1]!.items[0]!.text = "Uno";
    const merged = mergeSidebar(text(BASE), text(ours), text(theirs))!;
    assert.equal(merged.conflict, true);
    assert.match(merged.text, /<<<<<<< ours\n {8}\{\n {10}"text": "One",\n {10}"link": "\/s1"\n {8}\},\n=======\n {8}\{\n {10}"text": "Uno",\n {10}"link": "\/s1"\n {8}\},\n>>>>>>> theirs\n/);
    const dropped = sidebar([unit("First words", "phonology", "words", "sentences"), unit("Second", "s2")]);
    assert.equal(mergeSidebar(text(BASE), text(ours), text(dropped))?.conflict, true);
  });

  it("falls back to the text merge when a side is not JSON", () => {
    assert.equal(mergeSidebar(text(BASE), "{", text(BASE)), null);
  });
});

describe("sidebar in git", () => {
  let repo = "";
  afterEach(() => dropRepo(repo));

  for (const how of ["merge", "cherry-pick"] as const) {
    it(`${how}: two branches each adding an item after the same item keep both, ours first`, () => {
      repo = makeDriverRepo({ [FILE]: text(BASE) });
      const ours = sidebar([unit("First words", "phonology", "words", "o1", "sentences"), unit("Second", "s1", "s2")]);
      const theirs = sidebar([unit("First words", "phonology", "words", "t1", "sentences"), unit("Second", "s1", "s2")]);
      assert.equal(mergeBranches(repo, { [FILE]: text(ours) }, { [FILE]: text(theirs) }, how), 0);
      assert.equal(readFileSync(join(repo, FILE), "utf8"), text(sidebar([unit("First words", "phonology", "words", "o1", "t1", "sentences"), unit("Second", "s1", "s2")])));
    });

    it(`${how}: a branch adding a unit merges beside one adding an item to another unit`, () => {
      repo = makeDriverRepo({ [FILE]: text(BASE) });
      const ours = sidebar(BASE.beginnerUnits, [unit("Middle", "m1"), unit("Later", "l1")]);
      const theirs = sidebar([unit("First words", "phonology", "words", "sentences"), unit("Second", "s1", "s2", "s3")]);
      assert.equal(mergeBranches(repo, { [FILE]: text(ours) }, { [FILE]: text(theirs) }, how), 0);
      assert.equal(readFileSync(join(repo, FILE), "utf8"), text(sidebar(theirs.beginnerUnits, ours.intermediateUnits)));
    });
  }

  it("merge: two branches moving one item to different places conflict, and the driver exits 1", () => {
    repo = makeDriverRepo({ [FILE]: text(BASE) });
    const ours = sidebar([unit("First words", "words", "phonology", "sentences"), unit("Second", "s1", "s2")]);
    const theirs = sidebar([unit("First words", "words", "sentences", "phonology"), unit("Second", "s1", "s2")]);
    assert.equal(mergeBranches(repo, { [FILE]: text(ours) }, { [FILE]: text(theirs) }, "merge"), 1);
    const merged = readFileSync(join(repo, FILE), "utf8");
    assert.equal(merged, mergeSidebar(text(BASE), text(ours), text(theirs))!.text);
    // Outside the markers, the rest of the file is ours' and theirs' common text.
    assert.ok(merged.includes('"text": "Second"'));
  });
});
