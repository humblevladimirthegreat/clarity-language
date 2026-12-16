// retie: skip
// IPA fixtures: each spelling is arbitrary, and its IPA is derived from it, so a retie must not move one without the other.

import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { isNativeSurface, toPhonemeWord, wordIpaPhones } from "./phonemes.js";

describe("wordIpaPhones", () => {
  it("joins syllables without the citation dots", () => {
    const words = ["zazozon", "yuon", "gomoldam", "yal"];
    assert.deepEqual(words.map((w) => wordIpaPhones(toPhonemeWord(w))), ["zäzo̞zo̞n", "jʉo̞n", "ɡo̞mo̞ldäm", "jäl"]);
  });
});

describe("toPhonemeWord", () => {
  it("gives each word's IPA, its syllables split by dots", () => {
    const cases: [string, string][] = [
      // The phonology letter table.
      ["e", "e̞"],
      ["u", "ʉ"],
      ["o", "o̞"],
      ["a", "ä"],
      ["h", "ɦ"],
      ["y", "j"],
      ["x", "ʒ"],
      ["r", "ɹ"],
      ["g", "ɡ"],
      ["thodohem", "ðo̞.do̞.ɦe̞m"], // th is one letter /ð/
      // bl- gets its own syllabic beat before r and w.
      ["blral", "bl̩.ɹäl"],
      ["blwar", "bl̩.wäɹ"],
      ["blazozon", "blä.zo̞.zo̞n"],
      ["bral", "bɹäl"],
      ["yuon", "jʉ.o̞n"], // stacked vowels are separate syllables
      ["zazozonx", "zä.zo̞.zo̞nʒ"], // word-final -x is letter x /ʒ/
      ["zugoboxrawon", "zʉ.ɡo̞.bo̞.ʒɹä.wo̞n"], // so is mid-word x
      ["glululul", "ɡlʉ.lʉ.lʉl"], // gl- is an onset cluster
      ["zazozon", "zä.zo̞.zo̞n"], // the phonology try-it line
    ];
    assert.deepEqual(cases.map(([form]) => [form, toPhonemeWord(form).ipa]), cases);
  });
});

describe("isNativeSurface", () => {
  it("accepts ordinary words and rejects writing shorthand and a lone t", () => {
    const forms = ["thodohem", "gragel", "g+3", "d[hi]", "todohom"];
    assert.deepEqual(forms.map(isNativeSurface), [true, true, false, false, false]);
  });
});
