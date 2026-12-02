/**
 * Sentence linkers for the realizer (sentence-linkers.md#sentence-linkers): a linker is its `/x/` word starting the
 * sentence's body, after the `/y/` turn words and a fronted discourse hook (the `linker` opening position,
 * body-order.ts), which links the sentence to the one before it again when read; its link carries its gloss. A linker
 * resumed on `-r` carries none, and is not written here.
 */
import { linkEntry } from "./entries.js";

/** A linker link with its gloss, written as its `/x/` word at the start of the body. */
export const LINKER_LINKS = linkEntry(["linker"], (link, words) => {
  if (!link.values?.gloss || link.values.ending === "r") return false;
  words.linkers.push(`x-${link.values.gloss}`);
  return true;
});
