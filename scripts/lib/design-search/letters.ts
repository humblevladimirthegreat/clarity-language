/**
 * The alphabet as the design search reads it (docs/meta/design-search.md#form-space): the letters of `form.letter`, and
 * which of them are vowels. The form space, the cost terms and the program's letter facts split every spelling through
 * {@link alphabetOf}, and no other file of the design search writes a letter out.
 */
import { defaultFormInventory, formOfJob, membersByJob, perInventory, type FormInventory } from "../../../src/forms/inventory.js";

export type Alphabet = {
  /** The letters, in the table's order; a letter may be written with two characters (`th`). */
  letters: readonly string[];
  vowels: readonly string[];
  /** The lateral, a syllable of its own where no vowel stands beside it. */
  syllabic: string;
  isVowel: (letter: string | undefined) => boolean;
  /** A spelling as letters; a character that is in no letter stands as itself, so a reader can refuse it. */
  lettersOf: (form: string) => string[];
  /** Whether a spelling is one letter or more of the alphabet, and nothing else. */
  spells: (form: string) => boolean;
};

const SET = "form.letter";

/** An inventory's alphabet. A vowel is a letter whose job names one (`openVowel`): this is the one place that is read. */
export const alphabetOf = perInventory((inventory: FormInventory): Alphabet => {
  const byJob = Object.entries(membersByJob(inventory, SET));
  const letters = byJob.map(([, letter]) => letter as string);
  const vowels = byJob.filter(([job]) => job.endsWith("Vowel")).map(([, letter]) => letter as string);
  const known = new Set(letters);
  const vowelSet = new Set(vowels);
  // The longest letter first, so `th` is never read as two; then any one character.
  const letter = new RegExp([...letters.toSorted((a, b) => b.length - a.length).map((l) => RegExp.escape(l)), "."].join("|"), "gsu");
  const lettersOf = (form: string): string[] => form.match(letter) ?? [];
  return {
    letters,
    vowels,
    syllabic: formOfJob(inventory, SET, "lateral"),
    isVowel: (l) => l !== undefined && vowelSet.has(l),
    lettersOf,
    spells: (form) => form !== "" && lettersOf(form).every((l) => known.has(l)),
  };
});

/**
 * The tree's alphabet, for what is given a spelling and no design. It is every design's: the alphabet spells the
 * roots, which no candidate moves (`spellingRoot`, src/forms/inventory.ts).
 */
export const treeAlphabet = (): Alphabet => alphabetOf(defaultFormInventory());

/** A witness word without the marks at its edges: whatever is no lowercase letter, of the alphabet or a foreign payload's. */
export const bareWord = (word: string): string => word.replace(/^\P{Ll}+|\P{Ll}+$/gu, "");
