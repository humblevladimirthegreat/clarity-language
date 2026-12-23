/**
 * The boundary between spellings and codes (docs/meta/grammar-tables.md#boundary): the paths that hold every function
 * which turns a spelling into a code or a code into a spelling, the word grammar and its generated parser, and the
 * tables that state the spellings. This list is the one statement of it: `lint inventory sides`
 * (scripts/lib/spelling-boundary.ts) holds every engine module outside it to codes and jobs. A path ending in `/` is a
 * folder with all it holds.
 */
export const BOUNDARY_PATHS = [
  "src/forms/",
  "src/grammar/forms/",
  "src/grammar/data-forms.generated.ts",
  "src/generated/word-parser.js",
  "src/generated/word-parser.d.ts",
] as const;

/** The folders whose modules read codes and jobs alone, but for those of {@link BOUNDARY_PATHS}: the parser, the reader and the solver, the realizer, the round trip. */
export const INTERIOR_FOLDERS = ["src/parse/", "src/interpret/", "src/realize/", "src/round-trip/"] as const;

/** Whether a path, from the repo root, is in the boundary. */
export function isBoundaryPath(path: string): boolean {
  return BOUNDARY_PATHS.some((its) => (its.endsWith("/") ? path.startsWith(its) : path === its));
}
