// retie: skip roots
// Digit speech is closed grammar, not the lexicon: a lexicon retie never moves these spellings, a closed-form retie does.

import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { parseWord } from "../forms/word.js";
import {
  digitsToSyllables,
  markerToSpeech,
  NUMBER_SYLLABLES,
  numberStemToSpeech,
  numberWordToSpeech,
  numberWordToSpeechStressed,
} from "./numbers.js";
import { onEnding } from "../forms/word-endings.js";
import { ENDING } from "../grammar/jobs.generated.js";
import { ab } from "../ageben-marks.js";

describe("numberWordToSpeech", () => {
  it("maps markers per numbers.md", () => {
    assert.deepEqual((["+", "-", "#", "#-", "_"] as const).map((m) => markerToSpeech(m)), ["ra", "ru", "ro", "ruo", "re"]);
  });

  it("maps digits per numbers.md digit table", () => {
    assert.equal(digitsToSyllables("1234567890"), "badogehuzavorelunamo");
  });

  it("speaks each number shape per numbers.md and special-values.md", () => {
    const cases: [string, string][] = [
      ["g+3", ab("gragel")],
      ["g+", ab("gral")],
      ["g#-2", ab("gruodol")],
      ["g~+3", ab("gragem")], // approximate
      ["g=+", ab("grar")], // anaphor
      ["g+e", ab("grawal")], // +∞
      // A counted hyperbole: its mantissa before the bare wa / wu (special-values.md#hyperbole).
      ["g+3e", ab("gragewal")],
      ["g#12e-", ab("grobadowul")],
      ["g+1.1e", ab("grabayebawal")],
      ["g+0e-1", ab("grawubayamol")],
      ["g+27e12", ab("grawabadoyadorel")],
      ["g+5e3,860,4e-2", ab("grawageyazatheluvomothewudoyahul")], // the separators
      ["d_555,123,4567", ab("drezazazathebadogethehuzavorel")], // digit string
      ["h_15,30", ab("hrebazathegemol")],
      ["g-1e9,265e3,4", ab("gruwanayabathewageyadovozathehul")], // the between groups of a negative scalar
      ["h_#22,7", ab("hroedodotherel")], // calendar date: the roe marker
      ["h_#22,7,2026", ab("hroedodotherethedomodovol")], // the year stays one group
      // Bare OoM bands.
      ["g+e0", ab("grawamol")],
      ["g#e-2", ab("growudol")],
      // Letter codes: each letter by name, with a break before a vowel.
      ["z_b12", ab("zrebubadol")],
      ["z@_nl", ab("zrenulan")],
      ["z_vba", ab("zrevebu'al")],
      ["z_thw", ab("zrethowal")],
      ["z_e1", ab("zre'ebal")],
      ["z_2,1", ab("zredothebal")],
      ["g_101.9vm", ab("grebamobayenavemel")],
      // Speech-shaped words round-trip; mantissa digits stay before a digitless exponent.
      [ab("gragel"), ab("gragel")],
      [ab("grawanal"), ab("grawanal")],
      [ab("groedodotherel"), ab("groedodotherel")],
      [ab("gramowal"), ab("gramowal")],
    ];
    assert.deepEqual(cases.map(([form]) => [form, numberWordToSpeech(parseWord(form))]), cases);
  });

  it("serializes stem without pos/ending", () => {
    const { family } = parseWord("g+3");
    assert.equal(family.kind === "number" && numberStemToSpeech(family.stem), "rage");
  });
});

describe("numberWordToSpeechStressed", () => {
  function stressedLetters(form: string): string[] {
    const s = numberWordToSpeechStressed(parseWord(form));
    return s.stress.map((i) => s.raw[i]!);
  }

  it("stresses each group's last exponent digit, else its last mantissa digit, else its marker", () => {
    const cases: [string, string[]][] = [
      ["g+27e12", ["o"]], // wa ba DO ya do re
      ["g+139", ["a"]], // ra ba ge NA
      ["g+5e3,860,4e-2", ["e", "o", "o"]], // gE · mO · dO
      ["g+", ["a"]], // RA
      ["g+e", ["a"]], // ra WA
      ["d_555,123,4567", ["a", "e", "e"]], // zA · gE · rE
    ];
    assert.deepEqual(cases.map(([form]) => [form, stressedLetters(form)]), cases);
  });

  it("keeps raw text identical to numberWordToSpeech", () => {
    for (const form of ["g+3", "g+27e12", "g+5e3,860,4e-2", "d_555,123,4567"]) {
      const s = numberWordToSpeechStressed(parseWord(form));
      assert.equal(s.raw, numberWordToSpeech(parseWord(form)));
    }
  });

  it("marks group-final stress in IPA", async () => {
    const { previewPhonemes } = await import("./plan.js");
    const stressed = (text: string) => previewPhonemes(text).words[0]!.syllables.filter((s) => s.ipa.includes("ˈ")).length;
    assert.deepEqual([stressed("g+27e12."), stressed("g+5e3,860,4e-2.")], [1, 3]);
  });
});

describe("digit table (design-decisions.md § digit syllables)", () => {
  const syllables = Object.values(NUMBER_SYLLABLES.digits);
  // Each consonant with the vowels it takes in a number body: one per digit, `w` on a / u, `y` on all four.
  const vowelsOf = (consonant: string): string[] => {
    if (consonant === "w") return ["a", "u"];
    if (consonant === "y") return ["a", "o", "e", "u"];
    return syllables.filter((s) => s[0] === consonant).map((s) => s[1]!);
  };

  it("never puts an easily misheard consonant pair on the same vowel", () => {
    const hard = ["m/n", "d/g", "b/d", "b/v", "l/r", "b/g", "v/w", "r/w", "l/n", "v/z", "v/h"];
    const soft = ["d/l", "d/n", "d/z", "b/m", "g/h"];
    for (const pair of [...hard, ...soft]) {
      const [a, b] = pair.split("/") as [string, string];
      const shared = vowelsOf(a).filter((v) => vowelsOf(b).includes(v));
      assert.deepEqual(shared, [], pair);
    }
  });

  it("climbs the vowel pitches a o e u from 1, counting 0 as the tenth digit", () => {
    const order = [..."1234567890"].map((d) => NUMBER_SYLLABLES.digits[d]![1]);
    assert.deepEqual(order, [..."aoeuaoeuao"]);
  });

  it("keeps digits off the count and negative markers", () => {
    assert.ok(!syllables.includes("ra") && !syllables.includes("ru"));
  });

  it("is the table the parser reads", () => {
    const read = (syllable: string) => {
      const { family } = parseWord(onEnding(`gra${syllable}`, ENDING.concrete));
      return family.kind === "number" ? family.stem.groups[0]?.mantissa : family.kind;
    };
    assert.deepEqual(Object.values(NUMBER_SYLLABLES.digits).map(read), Object.keys(NUMBER_SYLLABLES.digits));
  });
});
