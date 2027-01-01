/** Tests for src/grammar/sounds.ts: the letters, the alphabet and the IPA its rows state are those the code spells and voices words with, and a sound row's words. */
import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { stripFormTags } from "../forms/form-tag.js";
import { AGEBEN_CONSONANTS, AGEBEN_VOWELS } from "../root-shape.js";
import { toPhonemeWord } from "../tts/phonemes.js";
import { grammar } from "./sounds.js";
import { soundRow, soundText } from "./summary-homes.js";
import { templateProblem } from "./summary-templates.js";
import { summaryTextProblems } from "./summary-text.js";
import type { SoundRow, SummaryTexts } from "./claim-types.js";
import { ab } from "../ageben-marks.js";

const row = (id: string): SoundRow => soundRow(id, [grammar]);
const lettersOf = (text: string): string[] => [...stripFormTags(text).matchAll(/`([a-z]+)`/g)].map((m) => m[1]!);

describe("the sound rows of the alphabet", () => {
  it("name the letters a root is spelled with, and the two seam letters", () => {
    assert.deepEqual(row("sound.vowelLetters").each!.flatMap((e) => lettersOf(e.form)).sort(), [...AGEBEN_VOWELS].sort());
    assert.deepEqual(lettersOf(row("sound.consonantLetters").rule).sort(), [...AGEBEN_CONSONANTS, "th", "x"].sort());
    assert.deepEqual([...row("sound.voicedPairs").each!.flatMap((e) => lettersOf(e.form)), ...lettersOf(row("sound.oneSound").rule)].sort(), [...AGEBEN_CONSONANTS, "th", "x"].sort());
  });

  it("give each letter the IPA the voice says it with", () => {
    for (const e of [...row("sound.vowelLetters").each!, ...row("sound.voicedPairs").each!]) {
      const letter = lettersOf(e.form)[0]!;
      assert.equal(/^\/([^/]+)\//.exec(e.says)?.[1], toPhonemeWord(`${letter}a`).syllables[0]!.phones[0]!.ipa, letter);
    }
  });
});

describe("a sound row's words", () => {
  const full: SoundRow = { id: "sound.x", of: "pitch", when: "whisper", rule: "no pitch", each: [{ form: "`a`", says: "low" }, { form: "`u`", says: "high" }], so: "trust the vowels", examples: [ab("`yaol`")], cite: { anchor: "fixture.md#ends", quote: "q" } };

  it("give the case, the rule, each form, what follows and the examples", () => {
    assert.equal(soundText(full), ab("Whisper → no pitch: `a` low, `u` high; trust the vowels (`yaol`)."));
    assert.equal(soundText({ id: "sound.x", of: "pitch", rule: "`y` is a consonant", cite: full.cite }), "`y` is a consonant.");
  });

  it("stand in a section the row cites, and in some section", () => {
    const problems = (summaries: SummaryTexts, sounds: SoundRow[] = [full]) => summaryTextProblems([{ file: "src/grammar/a.ts", sounds, summaries }], templateProblem, new Set(["fixture.md"])).map((p) => p.message);
    assert.deepEqual(problems({ texts: [], order: [{ anchor: "fixture.md#ends", order: ["sound sound.x"] }] }), []);
    assert.deepEqual(problems({ texts: [], order: [{ anchor: "fixture.md#other", order: ["sound sound.x"] }] }), ["the summary of fixture.md#other states the row, which does not cite that section"]);
    assert.deepEqual(problems({ texts: [], order: [] }), ["no section's order list names the sound row, so no summary states it"]);
    assert.deepEqual(problems({ texts: [], order: [{ anchor: "fixture.md#ends", order: ["sound sound.y", "root none"] }] }, []), ["names sound sound.y: sound.y is no one sound row", "names root none: none is no sentence of root-text.ts"]);
  });
});
