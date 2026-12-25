/**
 * Ageben root letter inventory and root shape, with no Node dependencies so the browser parser can use it.
 */

/** Ageben root vowels (phonology inventory). */
export const AGEBEN_VOWELS = ["a", "e", "o", "u"] as const;

/**
 * Ageben root consonants. The glide is `y`. Mid-word `x` is never a root letter.
 */
export const AGEBEN_CONSONANTS = [
  "b",
  "d",
  "g",
  "v",
  "z",
  "m",
  "n",
  "h",
  "w",
  "y",
  "l",
  "r",
] as const;

/** A place-name root with no consonant cluster has at least this many letters and ends in {@link PLACE_CLOSE} and a vowel. */
export const PLACE_MIN_LETTERS = 7;
export const PLACE_CLOSE = "n";

/**
 * Whether `root` is a legal place-name root (place-name-roots.md#place-name-roots): a vowel first and last,
 * consonant runs between single vowels, no **-l** / **-m** + `r` seam, and either a cluster or at least
 * seven letters ending in `n` + a vowel.
 */
export function isPlaceRootShape(root: string): boolean {
  if (!/^[aeou]([bdgvzmnhwylr]+[aeou])+$/.test(root) || /[lm]r/.test(root)) return false; // form: a root's own letters, which no trade of the endings moves
  return /[^aeou]{2}/.test(root) || (root.length >= PLACE_MIN_LETTERS && root.at(-2) === PLACE_CLOSE);
}

/**
 * Whether `root` is a legal ordinary content root: V(CV)+ using the phonology letter inventory.
 */
export function isAgebenRootShape(root: string): boolean {
  if (root.length === 0 || root.length % 2 === 0) {
    return false;
  }
  for (let i = 0; i < root.length; i++) {
    const ch = root[i]!;
    if (i % 2 === 0) {
      if (!(AGEBEN_VOWELS as readonly string[]).includes(ch)) {
        return false;
      }
    } else if (!(AGEBEN_CONSONANTS as readonly string[]).includes(ch)) {
      return false;
    }
  }
  return true;
}
