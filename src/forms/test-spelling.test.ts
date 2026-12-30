/**
 * What `written` gives on a tree whose `concrete` and `named` endings are traded: the trade is of the tests' own
 * inventory, so each expected text is the same on whatever tree the test runs.
 */
import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { readSpellingInventory } from "./map.js";
import { treeTraded, writtenInventory, writtenOn } from "./test-spelling.js";

const same = writtenInventory(readSpellingInventory());
const tree = treeTraded(same, ["parser.WORD_ENDING_CONSTRUCTIONS", "concrete", "named"]);

describe("a test's text on a tree with the concrete and the named ending traded", () => {
  it("spells a word by its parts, and a gloss by its names", () => {
    assert.deepEqual(["zazozon vowurol.", "zonxual", "z-Azozon | v-walk"].map((text) => writtenOn(same, text)), ["zazozon vowurol.", "zonxual", "z-Azozon | v-walk"]);
    assert.deepEqual(["zazozon vowurol.", "zSELFn vowurol.", "z-Azozon | v-walk"].map((text) => writtenOn(tree, text)), ["zazozol vowuron.", "zSELFl vowuron.", "z-Azozol | v-walk"]);
  });

  it("spells a wrong form by the shape of its fault: a hooked join on the wrong ending, a say word on the named one", () => {
    const wrong = [["zonxual", "zolxuan"], ["zolxual", "zonxuan"], ["zazozon vowurol hwuvan.", "zazozol vowuron hwuval."]] as const;
    for (const [text, expected] of wrong) assert.equal(writtenOn(tree, text), expected);
  });

  it("spells a root the test made up as a root, and a published three-letter root before a hook by its shape", () => {
    assert.deepEqual(["ululom", "zululon", "d[ululom#] vawalal.", "zazozon vanalul."].map((text) => writtenOn(tree, text)), ["ululom", "zululol", "d[ululom#] vawanan.", "zazozol vananun."]);
  });

  it("keeps a root, a listed compound's stem on an ending that stays, and a gloss's English", () => {
    for (const text of ["azozo", "anamurewe", "z-swan | v-walk", "the land and the level"]) assert.equal(writtenOn(tree, text), text);
  });

  it("spells the vowels of a hook prefix, a hook and a join alone in a text, when two stacked vowels are traded", () => {
    const vowels = treeTraded(same, ["form.vowelSeries", "openBack", "openFront"]);
    assert.deepEqual(["daoxarayel", "gaemxohalal", "aol", "zael", "zwaozazozol"].map((text) => writtenOn(vowels, text)), ["daexarayel", "gaomxohalal", "ael", "zaol", "zwaezazozol"]);
  });

  it("throws for a word that no rule spells, naming it", () => {
    // A holder's stem with no role letter, and a wrong form whose shape would spell a root on the traded tree.
    assert.throws(() => writtenOn(tree, "eyonazozo"), /^Error: written: "eyonazozo": `eyonazozo`: a bare stem, .*onEnding/);
    assert.throws(() => writtenOn(tree, "zazozon zolamalrawal."), /`zolamalrawal`: no word before the move or after it/);
  });
});
