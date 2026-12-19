/** The bracket scan of a gloss for the realizer: whether a gloss is one bracketed unit, and its inside if so. */

/**
 * A bracketed unit's inside (`[d-dog | g-big]` → `d-dog | g-big`), or undefined for a word or for a gloss of several
 * units (`[a] | b`).
 */
export function bracketInside(unit: string): string | undefined {
  if (!unit.startsWith("[")) return undefined;
  let depth = 0;
  for (let i = 0; i < unit.length; i++) {
    if (unit[i] === "[") depth++;
    else if (unit[i] === "]" && --depth === 0) return i === unit.length - 1 ? unit.slice(1, -1) : undefined;
  }
  return undefined;
}
