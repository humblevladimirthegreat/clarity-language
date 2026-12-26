/**
 * Browser entry for the argument map, as src/interpret/browser.ts is for the reader: no Node APIs, and data only through
 * the tables (docs/meta/code-layout.md#browser-entries; src/browser-entries.test.ts checks it).
 */

export { ENDINGS, endingOf, exchangeLog, nameProblem, readExchange, sameEnding, withConfirmed, withTurn, writeExchange } from "./exchange.js";
export type { Ending, EndingName, Exchange, ExchangeTurn } from "./exchange.js";
export { sidesOf } from "./sides.js";
export type { Said, SentenceNo, Side, Sides, Stand } from "./sides.js";
export { sameClaim } from "./same.js";
export { LISTS, listsOf } from "./lists.js";
export type { ArgumentLists, Line, ListName } from "./lists.js";
export { WHAT_THE_LISTS_HOLD, formatLists, standText, waitedOn } from "./format.js";
export { cruxOf } from "./crux.js";
export type { Crux, CruxResult, NotChecked, Sentence } from "./crux.js";
export { claimsToSettle, endingsFor } from "./ending.js";
export type { Suggestion } from "./ending.js";
export { sakeQuestions } from "./sakes.js";
export { openSteps } from "./steps.js";
export { hasEarlierTurn, noteOf } from "./note.js";
export type { Conflict, Exit, Note } from "./note.js";
export { claimAt, wholeAnswer } from "./reply.js";
export type { WholeAnswer } from "./reply.js";
export { LINK_LIMIT, readLink, writeLink } from "./link.js";
