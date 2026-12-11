/** The three learning bands, in order (docs/meta/learning-levels.md). A leaf module, so a CLI's spec can import it by its `.ts` name. */
export const BANDS = ["beginner", "intermediate", "advanced"] as const;
export type Band = (typeof BANDS)[number];
