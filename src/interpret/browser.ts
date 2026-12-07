/**
 * Browser entry for the reader, as src/parse/browser.ts is for the parser: no Node APIs, and data only
 * through the tables (docs/meta/code-layout.md#browser-entries; src/browser-entries.test.ts checks it).
 */
export { allReadings, readParse, readText } from "./read.js";
export { wordKey } from "./read-context.js";
export type { ReadOptions } from "./read-context.js";
export { CLASSES, classOf, constructionKey, overlayClassKey } from "./classes.js";
export type { ClassName, ClassRow, OverlayRef } from "./classes.js";
export type * from "./types.js";
export { appendTurn, buildLog, emptyLog, entryOf, sentenceSpeakers } from "./log.js";
export type { Log, LogEntry, LogOptions, Rejected, Turn } from "./log.js";
export { framePath, listStandings, match, negated, readingTree, throughAntecedent } from "./match.js";
export type { Binding, BlankBinding, FramePath, ListStanding, MatchOptions, Parent, PathFrame, Switch, TermSite, Via } from "./match.js";
export { compareValues, measureValue, numberValue, sameNumberWord, samePayload, sameValue, termValue } from "./value.js";
export type { MeasureValue, NumberValue } from "./value.js";
export { ask, questionFilters } from "./ask.js";
export type { Host, Match } from "./ask.js";
export { clashes, couldBe, fill, follows, giveUp, stands, whyNot } from "./solve-browser.js";
export type { Answer, BlankSite, Clash, ClashResult, FillAnswer, Filler, FillOptions, FillVerdict, GiveUpResult, Label, Semantics, SolveOptions, SolveSwitch, SolveVerdict, Standing, StandsOptions, StandsResult, WhyNotResult } from "./solve-browser.js";
export { canonicalReadings, compareCanonical, diffCanonical, sameReadings } from "./equal.js";
export type { CanonicalReadings, ChangedFrame, ChangedSentence, DiffFrame, EqualResult, EqualVerdict, ReadingsDiff, UnorderedPair } from "./equal.js";
export { evidenceOf } from "./evidence.js";
export type { Evidence } from "./evidence.js";
export { FAMILY_LABELS, frameLabel } from "./labels.js";
export { FAMILY_TERMS, REACH_LINES, inspectNotes, notesForToken } from "./inspect-notes.js";
export type { CarriedNote, CoverNote, FamilyTerm, FrameNote, InspectNotes, SentenceNote } from "./inspect-notes.js";
