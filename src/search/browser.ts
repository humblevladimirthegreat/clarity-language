/**
 * Browser entry for the structural search, as src/interpret/browser.ts is for the reader: no Node APIs, and data only
 * through the tables (docs/meta/code-layout.md#browser-entries; src/browser-entries.test.ts checks it).
 */

export { CHANNEL_LABELS, SWITCH_LABELS, forceTally, search } from "./search.js";
export type { Force, Hand, HeadingGroup, NotRead, Passage, SearchFilters, SearchMatch, SearchOptions, SearchResult } from "./search.js";
export { PASSAGE_SPEAKER, exampleLink, examplePassages, matchWords, passageOf, shownResult, spanIndexes } from "./passage.js";
export type { ExampleSpan, PassageWord, ShownMatch, ShownResult } from "./passage.js";
export { MODE_ORDER, compareHeadings, headingOf, stepWords, termText } from "./headings.js";
export type { Heading, HeadingKind } from "./headings.js";
