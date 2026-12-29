import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { ipaPairs, respellDerived, syllableHint, wordPairsOf } from "./derived.js";

const NAMES = new Map([
  ["a", "a"], ["e", "e"], ["o", "o"], ["u", "u"],
  ["g", "ga"], ["d", "da"], ["z", "ze"], ["w", "we"], ["l", "lo"], ["n", "nu"],
]);

describe("wordPairsOf", () => {
  it("pairs the words of each change, a cite's words included, and drops a word changed two ways", () => {
    const pairs = wordPairsOf([
      { from: "zazawan", to: "zuzazon", index: 0 },
      { from: "d[zalahen vezehel]", to: "d[zolozun vezeyol]", index: 9 },
      { from: "vowogal", to: "voworel", index: 20 },
      { from: "vowogal", to: "vowozul", index: 30 },
    ]);
    assert.deepEqual([...pairs], [["zazawan", "zuzazon"], ["zalahen", "zolozun"], ["vezehel", "vezeyol"]]);
  });
});

describe("syllableHint", () => {
  it("starts each syllable with its consonant and closes the last with a final one", () => {
    assert.equal(syllableHint("oworelul"), "o-wo-re-lul");
    assert.equal(syllableHint("uzazon"), "u-za-zon");
    assert.equal(syllableHint("zovayalal"), "zo-va-ya-lal");
    assert.equal(syllableHint("thahor"), "tha-hor");
  });
});

describe("respellDerived", () => {
  const pairs = new Map([["zazawan", "zuzazon"], ["gamadam", "gumahom"], ["owogalul", "oworelul"], ["zavahal", "zovayal"], ["agada", "egazo"]]);

  it("respells whole-line IPA, with or without stress marks, and leaves IPA inside prose", () => {
    const text = "`zuzazon gumahom.`\n\n/ zä.zä.wän ɡä.mä.däm /\n\n> / ˈzä.zä.wän ˈɡä.mä.däm. /\n\n| `a` | /ä/ zä.zä.wän |\n";
    const { text: out } = respellDerived(text, pairs);
    assert.equal(out, "`zuzazon gumahom.`\n\n/ zʉ.zä.zo̞n ɡʉ.mä.ɦo̞m /\n\n> / ˈzʉ.zä.zo̞n ˈɡʉ.mä.ɦo̞m. /\n\n| `a` | /ä/ zä.zä.wän |\n");
  });

  it("never matches a shorter word's IPA inside a longer one", () => {
    const { text } = respellDerived("/ zä.zä.wän.mʉm /\n", new Map([["zazawan", "zuzazon"]]));
    assert.equal(text, "/ zä.zä.wän.mʉm /\n");
  });

  it("respells syllable hints, across a word edge too, and leaves other italics", () => {
    const text = "`oworelul` is *o-wo-ga-lul*; `zovayal al` sounds like *za-va-ha-lal*; *well-known* stays.";
    const { text: out } = respellDerived(text, pairs);
    assert.equal(out, "`oworelul` is *o-wo-re-lul*; `zovayal al` sounds like *zo-va-ya-lal*; *well-known* stays.");
  });

  it("respells a word spelled aloud inline only when the names spell its old letters", () => {
    const text = "Pause: `egazo` is `a` `ga` `a` `da` `a`. And `egazo` is `e` `ga` `a` `ze` `o`.";
    const { text: out, fixes } = respellDerived(text, pairs, NAMES);
    assert.equal(out, "Pause: `egazo` is `e` `ga` `a` `ze` `o`. And `egazo` is `e` `ga` `a` `ze` `o`.");
    assert.deepEqual(fixes, [{ index: 7, from: "`egazo` is `a` `ga` `a` `da` `a`", to: "`egazo` is `e` `ga` `a` `ze` `o`" }]);
  });
});

describe("respellDerived on a word in a sentence", () => {
  it("moves a short word of a hint only beside the rest of the hint", () => {
    const pairs = new Map([["ol", "on"], ["zuvayal", "zuvayan"], ["al", "an"]]);
    const { text } = respellDerived("`zuvayan an` can sound like *zu-va-ya-lal*. A *pro-policy* hook is `on`.", pairs);
    assert.equal(text, "`zuvayan an` can sound like *zu-va-ya-nan*. A *pro-policy* hook is `on`.");
  });

  it("keeps the cuts of a hint that splits in its own way, and moves the IPA of one word", () => {
    const { text } = respellDerived("`blragen` /bl̩.ɹä.ɡe̞l/ is *bl-ra-gel*, not /blä.zo̞/.", new Map([["blragel", "blragen"]]));
    assert.equal(text, "`blragen` /bl̩.ɹä.ɡe̞n/ is *bl-ra-gen*, not /blä.zo̞/.");
  });

  it("moves the IPA of a stressed word, with and without a space inside the slashes", () => {
    const { text } = respellDerived("`azozol` / ˈä.zo̞.zo̞n /, `azozol` /ˈä.zo̞.zo̞n/ and / ä.zo̞.zo̞n / (the mark ˈ comes first)", new Map([["azozon", "azozol"]]));
    assert.equal(text, "`azozol` / ˈä.zo̞.zo̞l /, `azozol` /ˈä.zo̞.zo̞l/ and / ä.zo̞.zo̞l / (the mark ˈ comes first)");
  });

  it("reads a hint whose word the text does not spell by its letters, and leaves one that is no word", () => {
    const words = new Map([["owurolul", "owuronun"], ["guemxohol", "guemxohon"]]);
    const { text } = respellDerived("The ending starts a syllable (*o-wu-ro-lul*, *guem-xo-hol*), *pro-policy*.", new Map(), undefined, (letters) => words.get(letters));
    assert.equal(text, "The ending starts a syllable (*o-wu-ro-nun*, *guem-xo-hon*), *pro-policy*.");
  });

  it("reports a syllable named alone beside its word, and no other word in italics", () => {
    const { text, reviews } = respellDerived("Hear `azozol` stop at the *zon*.\nThe *zon* here is English.", new Map([["azozon", "azozol"]]));
    assert.equal(text, "Hear `azozol` stop at the *zon*.\nThe *zon* here is English.");
    assert.deepEqual(reviews.map(({ index, text: syllable }) => [index, syllable]), [[26, "*zon*"]]);
  });
});

describe("ipaPairs", () => {
  it("skips a pair with a spelling that is not native", () => {
    assert.deepEqual(ipaPairs(new Map([["zazawan", "zuzazon"], ["cat", "zazawan"]])), [["zä.zä.wän", "zʉ.zä.zo̞n"]]);
  });

  it("rethrows a phoneme failure on a native spelling instead of dropping the pair", () => {
    const broken = (): { ipa: string } => {
      throw new TypeError("stub phoneme bug");
    };
    assert.throws(() => ipaPairs(new Map([["zazawan", "zuzazon"]]), broken), TypeError);
  });
});
