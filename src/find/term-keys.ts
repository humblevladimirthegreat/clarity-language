/**
 * The keys a find term matches on (`key=regex`), in the order help lists them. A leaf with no imports, so the
 * find CLI's spec (cli-args.ts) can load it from the sources for `--help`.
 */
export const TERM_KEYS = [
  "role",
  "ending",
  "root",
  "family",
  "overlay",
  "overlayKind",
  "frame",
  "reach",
  "unit",
  "job",
  "raw",
  "series",
  "form",
  "marker",
  "xFamily",
  "reading",
  "scope",
  "answer",
  "stance",
  "pointer",
  "locus",
] as const;
export type TermKey = (typeof TERM_KEYS)[number];
