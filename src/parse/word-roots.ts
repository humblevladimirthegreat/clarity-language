/** The content roots a parsed word spells, for tools that compare or count words by their roots. */
import { assertNever } from "../assert.js";
import type { MorphWordFamily } from "./types.js";

/** The content roots a word spells: a plain stem, the host and right roots of an x-family word, a hook compound's left word. */
export function familyRoots(family: MorphWordFamily | undefined): string[] {
  switch (family?.kind) {
    case "content":
      return family.roots;
    case "x":
      return [...family.leftRoots, ...(family.rightRoots ?? [])];
    case "hookCompound":
      return [family.leftRoot];
    case "number":
    case "hook":
    case "joinMarker":
    case "writingSpan":
    case "foreign":
    case "tag":
    case "say":
    case undefined:
      return [];
    default:
      return assertNever(family, "word family");
  }
}
