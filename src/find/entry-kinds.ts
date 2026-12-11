/** The kinds of English–Ageben pair `find-english` indexes. A leaf module, so its CLI's spec can import it by its `.ts` name. */
export const ENTRY_KINDS = ["gloss", "example", "table", "practice", "root"] as const;
export type EntryKind = (typeof ENTRY_KINDS)[number];
