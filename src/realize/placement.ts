/**
 * The realizer's placement check (docs/meta/realizer.md#canonical-choices): the bodies with one word, or a word with the
 * ones that go in front of it, moved from its position to the next one `PLACEMENT_FALLBACKS` (body-order.ts) allows,
 * which `realize` tries when its line reads back otherwise.
 */
import { PLACEMENT_FALLBACKS, type BodyPosition } from "./body-order.js";

/** A body position with the words it holds, in the body's order (`bodyPieces`, claim.ts). */
export type FilledPosition = readonly [BodyPosition, readonly string[]];

/**
 * Each body with one word moved: for each position in order, each fallback of it in turn, each of its words in turn.
 * The word goes to the side of the new position nearest its old place: first in a later position, last in an earlier
 * one. A fallback the order does not hold is skipped. Last, for each fallback with a `behind`, all its words move
 * together, right after the words of those positions.
 */
export function movedBodies(filled: readonly FilledPosition[]): string[][] {
  const out: string[][] = [];
  const together: string[][] = [];
  filled.forEach(([from, words], at) => {
    const fallback = PLACEMENT_FALLBACKS[from];
    if (!fallback) return;
    for (const to of fallback.to) {
      const target = filled.findIndex(([position]) => position === to);
      if (target < 0) continue;
      words.forEach((word, i) => {
        const moved = filled.map(([, held]) => [...held]);
        moved[at]!.splice(i, 1);
        if (target > at) moved[target]!.unshift(word);
        else moved[target]!.push(word);
        out.push(moved.flat());
      });
      const behind = filled.flatMap(([position, held], i) => (fallback.behind?.includes(position) && held.length ? [i] : []));
      if (!behind.length || !words.length) continue;
      const taken = [...behind, at];
      const moved = filled.map(([, held], i) => (taken.includes(i) ? [] : [...held]));
      moved[target]!.push(...taken.flatMap((i) => filled[i]![1]));
      together.push(moved.flat());
    }
  });
  return [...out, ...together];
}
