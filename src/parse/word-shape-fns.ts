// The named functions of the word shapes (grammar-tables.md#shape-terms): what a shape's `check` part tests and a
// `fn` field value computes, where no part or field can state it, and the rules of the word grammar that stay
// hand-written, held as the functions that stay are (grammar-tables.md#functions-that-stay): a key, its code, and one
// line on why it stays code. A shape names a key; the shape check (src/grammar/check-word-shape.ts) fails a name that
// is no key.

/** The parts a shape has read so far, by name: where each began and ended (the last time, in a repeat). */
export type PartSpans = Readonly<Record<string, { from: number; to: number }>>;

/**
 * A named function, `why` it stays code, and what it does:
 * - `test`, for a `check` part: whether the word goes on, given the word, the place reached and the parts read so far;
 * - `ends`, for a rule of `src/parse/word.peggy` that stays hand-written, which a `shape` part names by the rule's own
 *   name (the key): where the rule, started at `from`, ends; and `samples`, texts of it for the strings drawn from a
 *   shape;
 * - neither, for a field's `fn`: the code of the word grammar's template computes it.
 */
export type WordShapeFn = {
  why: string;
  test?: (text: string, at: number, parts: PartSpans) => boolean;
  ends?: (text: string, from: number) => number[];
  samples?: readonly string[];
};

/** The named functions, by key. */
export const WORD_SHAPE_FNS: Readonly<Record<string, WordShapeFn>> = {};
