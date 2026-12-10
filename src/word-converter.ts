/**
 * English-to-root conversion: three-letter root candidates ranked by how well they echo a CMU
 * pronunciation, plus root enumeration and letter counts for the root-inventory tools.
 */

import { lookupPronunciation } from "./cmu-dict.ts";
import { echo } from "./echo-metric.ts";
import { ENGLISH_IN_CODE } from "./english-in-code.ts";
import { PHONEME_MAP } from "./pronunciation-map.ts";
import { AGEBEN_CONSONANTS, AGEBEN_VOWELS, isAgebenRootShape } from "./root-shape.ts";

export { AGEBEN_CONSONANTS, AGEBEN_VOWELS, isAgebenRootShape };
export { mappedSourceLetters } from "./letter-map.ts";

/** Consonants the pronunciation generator may write. */
const GENERATED_CONSONANTS = ["b", "d", "g", "h", "y", "l", "m", "n", "r", "v", "w", "z"] as const;
const STOPS = new Set(["b", "d", "g"]);

function phonemeWords(cmu: string): string[][] {
  return cmu.split("|").map((word) => word.trim().split(/\s+/).filter(Boolean));
}

function isConsonantPhone(phone: string): boolean {
  return !/\d$/.test(phone);
}

function letterOf(phone: string): string {
  const letter = PHONEME_MAP[phone.replace(/\d$/, "")];
  if (!letter) throw new Error(`unmapped phoneme ${phone}`);
  return letter;
}

function stopCount(root: string): number {
  return [...root].filter((letter) => STOPS.has(letter)).length;
}

/** Rank by the pronunciation metric, then fewer stops, then alphabetical order. */
function rankRoots(roots: string[], cmu: string): string[] {
  return roots
    .map((root) => [root, echo(root, cmu)] as const)
    .sort((a, b) => b[1] - a[1] || stopCount(a[0]) - stopCount(b[0]) || a[0].localeCompare(b[0]))
    .map(([root]) => root);
}

/** Every three-letter root, ranked by the pronunciation metric against `cmu`; never an English word the doc lint reads as English. */
export function shortRootCandidates(cmu: string): string[] {
  const roots: string[] = [];
  for (const consonant of GENERATED_CONSONANTS) {
    for (const a of AGEBEN_VOWELS) {
      for (const b of AGEBEN_VOWELS) {
        if (!ENGLISH_IN_CODE.has(a + consonant + b)) roots.push(a + consonant + b);
      }
    }
  }
  return rankRoots(roots, cmu);
}

/**
 * Enumerate every legal ordinary root with the given syllable count (VCV, VCVCV, …).
 */
export function allAgebenRoots(syllables: number): string[] {
  if (!Number.isInteger(syllables) || syllables < 1) {
    throw new Error("Syllable count must be a positive integer");
  }

  const out: string[] = [];

  const walk = (prefix: string, syllablesLeft: number): void => {
    if (syllablesLeft === 0) {
      out.push(prefix);
      return;
    }
    if (prefix.length === 0) {
      for (const v of AGEBEN_VOWELS) {
        walk(v, syllablesLeft - 1);
      }
      return;
    }
    for (const c of AGEBEN_CONSONANTS) {
      for (const v of AGEBEN_VOWELS) {
        walk(prefix + c + v, syllablesLeft - 1);
      }
    }
  };

  walk("", syllables);
  return out;
}

export type LetterDistribution = {
  vowels: Record<(typeof AGEBEN_VOWELS)[number], number>;
  consonants: Record<(typeof AGEBEN_CONSONANTS)[number], number>;
  vowelTokens: number;
  consonantTokens: number;
  letters: number;
  skipped: number;
};

/** Count inventory letters in V(CV)+ roots (every occurrence; skip malformed). */
export function letterDistribution(roots: string[]): LetterDistribution {
  const vowels = Object.fromEntries(AGEBEN_VOWELS.map((v) => [v, 0])) as LetterDistribution["vowels"];
  const consonants = Object.fromEntries(AGEBEN_CONSONANTS.map((c) => [c, 0])) as LetterDistribution["consonants"];
  let skipped = 0;

  for (const root of roots) {
    if (!isAgebenRootShape(root)) {
      skipped += 1;
      continue;
    }
    for (let i = 0; i < root.length; i++) {
      const ch = root[i]!;
      if (i % 2 === 0) {
        vowels[ch as (typeof AGEBEN_VOWELS)[number]] += 1;
      } else {
        consonants[ch as (typeof AGEBEN_CONSONANTS)[number]] += 1;
      }
    }
  }

  const vowelTokens = AGEBEN_VOWELS.reduce((n, v) => n + vowels[v], 0);
  const consonantTokens = AGEBEN_CONSONANTS.reduce((n, c) => n + consonants[c], 0);
  return {
    vowels,
    consonants,
    vowelTokens,
    consonantTokens,
    letters: vowelTokens + consonantTokens,
    skipped,
  };
}

/**
 * Best three-letter Ageben root for an English word, from its CMU pronunciation. A five-letter root
 * takes its tail from a kind and shape (`convert-word -- <english> --kind …`, src/root-tails-place.ts).
 */
export function toAgebenWord(input: string): string {
  const best = shortRootCandidates(lookupPronunciation(input))[0];
  if (!best) {
    throw new Error(`Could not build an Ageben root for "${input}"`);
  }
  return best;
}
