// The named functions of the word shapes (grammar-tables.md#shape-terms): what a shape's `check` part tests and a
// `fn` field value computes, where no part or field can state it, held as the functions that stay are
// (grammar-tables.md#functions-that-stay): a key, its code, and one line on why it stays code. A shape names a key;
// the shape check (src/grammar/check-word-shape.ts) fails a name that is no key. No shape names one yet.

/** A named function: `test` for a `check` part (the word, and the place the shape has reached in it), `why` it stays code. */
export type WordShapeFn = { why: string; test?: (text: string, at: number) => boolean };

/** The named functions, by key. */
export const WORD_SHAPE_FNS: Readonly<Record<string, WordShapeFn>> = {};
