/**
 * A word the solver reads as another construction that says the same claim. The pages set the two apart (`gramowal` is
 * *absolutely no*, stronger than a plain zero), so they are not one sentence for equal (equal-readings.md#the-comparison), and
 * only what a log is read for takes them so (the rewrite its readers pass to `normalize`, normalize.ts).
 *
 * **A count of zero.** `zogozelx gramol` (*zero cats*) and `zogozelx gramowal` (*absolutely no cats*,
 * special-values.md#zero-exponent) deny the claim of every cat, as `zul gogozel` does
 * (universals-domains.md#universals-domains-generics). Read as a count, they would bring the cats in. Where *no cat* has no
 * place (a count of zero inside a list), the word stays as it was read, and {@link unsolved} has the translator leave the
 * sentence out rather than claim it.
 *
 * **Zero times.** A count on `/h/` "says how many times the event happens" (number-roles.md#number-as-adverb-by-marker), so
 * `zazozon hramol vowurol.` (*Azozon walks zero times*) and `hramowal` (*zero times, totally*) deny every walk, as the
 * restrictor `hal` (*never*) does. An ordinary adverb takes no part in which word covers which
 * (clause.md#which-covers-which), so each other word on the clause covers it. Zero times a day is zero on each day, so the
 * divider goes with the count. A factor is no count of times: beside *multiply* the number stays as it was read. Beside a
 * denial or another restrictor no page says what zero times is, and *about zero times* and *zero to three times* may be
 * none or some, so {@link unsolved} has those left out.
 *
 * **A list inside a list.** An island in a list that holds a list and nothing else (`vowurol { vehohel val } vam`) is that
 * list, one item of the join around it (scope-islands.md#scope-islands), as a list the first join closes is one
 * (`vehohel val vowurol vam`, list-structure.md#fence-nesting). An *and* list in an *and* list claims each of its items as
 * the outer list does, and its join reaches only its own items, so the two are one list that the outer join closes.
 *
 * **A restrictor on the one adjective a sentence says.** On `/w/` a restrictor limits the next adjective and on `/h/` the
 * whole clause, "with the same vowels and endings" (restrictors.md#on-the-following-adjective-w). Where the sentence says
 * nothing of someone but that adjective, the two limit the same claim: `zazozon werulal wal guzemel.` is
 * `zazozon guzemel herulal hal.` (*sleepy only when it rains*). Beside a verb, a second adjective or a word on the clause, the
 * `/w/` one limits less than the clause, and stays as it was read.
 *
 * **A mood word on that one adjective.** A word that says how things stand or how you know it covers the sentence on its
 * own letter, and on `/w/` "covers only that adjective" (already-still-yet.md#stage-of-change), which here is all there is:
 * `zazozon wuvum guzemel.` is `zazozon huvum guzemel.` (*is no longer sleepy*), and `zazozon wevum guzemel.` is
 * `thevum zazozon guzemel.` CAUSE is no such word, since on the
 * sentence it needs a hinge after it, nor is NOTIONAL, whose imagined scene is the whole sentence's.
 */
import { ENDING, ROLE, SERIES } from "../grammar/jobs.generated.js";
import { stageOf } from "./adjective-words.js";
import { inRole } from "../forms/word-reads.js";
import type { LexWord } from "../parse/types.js";
import { rowOf } from "./classes.js";
import { type ListTerm, collective } from "./steps.js";
import { claimTerms } from "./translate-helpers.js";
import type { Claim, Detail, Frame, Reading, Term } from "./types.js";
import { detailNumber, numberRange, wordStem, wordValue } from "./value.js";

type Thing = Extract<Term, { kind: "thing" }>;

/** Whether a count is exactly none: a plain zero, one measured to a place (`g+0e-1`), or an absolute or a sterile one (`g+0e`, `g+0e-`). */
function countsNone(detail: Detail): boolean {
  const word = detailNumber(detail);
  if (!word || word.ending !== ENDING.concrete || detail.hosted || numberRange(detail)) return false;
  const stem = wordStem(word);
  if (stem?.marker === "+" && !stem.groups.length) return stem.digitlessExp === "0e" || stem.digitlessExp === "0e-";
  const value = wordValue(word);
  return value?.kind === "scalar" && !value.percent && value.value === 0;
}

const noneOf = (t: Term): Detail | undefined => (t.kind === "thing" && !t.named ? t.details.find(countsNone) : undefined);

/** *No K* (`zul gogozel`), in place of a kind with a count of zero. */
function noKind(thing: Thing, count: Detail): ListTerm {
  const { plural: _plural, ...head } = thing.head;
  const word: LexWord = { ...head, pos: ROLE.adjective };
  const kind: Detail = { kind: "adjective", construction: "slot:adj", key: "slot:adj", anchor: rowOf("slot:adj").anchor, words: [word], values: { ending: thing.head.ending!, root: thing.root, role: "kind" } };
  const shared = [kind, ...thing.details.filter((d) => d !== count).map((d): Detail => (d.key === "slot:adj" ? { ...d, values: { ...d.values, role: "kind" } } : d))];
  const values = { series: SERIES.not, ending: ENDING.concrete };
  return { kind: "list", join: count.words[0]!, members: [], shared: [], values, parts: [{ members: [], join: count.words[0]!, shared, values }], sharedDetails: shared };
}

/** Rewrites each kind a claim's role brings in with a count of zero as *no K*, with the frame that brings it in. */
function zeroCounts(reading: Reading): void {
  const { roles } = reading.claim;
  for (const role of ["subject", "object", "extraNoun"] as const) {
    const term = roles[role];
    const count = term && noneOf(term);
    if (term?.kind !== "thing" || !count || term.head.family.kind !== "content" || term.head.family.roots.length !== 1) continue;
    const frame = reading.frames.find((f) => f.key === "slot:newMember" && f.hosted === term);
    if (!frame) continue;
    const list = noKind(term, count);
    const words = count.words;
    const values = { series: SERIES.not, ending: ENDING.concrete };
    roles[role] = list;
    const none: Frame = { family: "binder", construction: "join.not", key: "joinSeries:not:kind", anchor: rowOf("joinSeries:not:kind").anchor, words: frame.words, values, hosted: list, inner: [{ family: "polarity", construction: "join.not", key: "joinSeries:not", anchor: rowOf("joinSeries:not").anchor, words, values }] };
    Object.assign(frame, none);
  }
}

/** The root of the verb *multiply*, beside which a number on `/h/` is a factor (number-roles.md#number-as-adverb-by-marker). */
const MULTIPLY = "emura";

/** A detail of a clause that counts its times with a zero in the count, whether that is exactly none (`hramol`), maybe some (`hramom`, `hramol oel hragel`) or no reading's (`hrumol`). */
function zeroTimes(detail: Detail): boolean {
  const word = detail.kind === "adverb" ? detailNumber(detail) : undefined;
  const value = word && wordValue(word);
  return !!word && (countsNone(detail) || (value?.kind === "scalar" && value.value === 0));
}

/** The zero among the times a clause counts, unless its verb makes it a factor. */
const timesOf = ({ verb, details }: Claim): Detail | undefined => (verb?.kind === "thing" && verb.root === MULTIPLY ? undefined : details.find(zeroTimes));

/** Whether a detail is a divider with what it divides by after it (`hrubal blazurom`, *per day*). */
function isPer(detail: Detail): boolean {
  const word = detail.kind === "adverb" && detail.hosted ? detailNumber(detail) : undefined;
  const value = word && wordValue(word);
  return value?.kind === "scalar" && value.value < 0;
}

/** Rewrites a clause said to happen zero times as one that never does, as this file's head says. */
function neverSo(reading: Reading): void {
  const { claim, frames } = reading;
  const count = timesOf(claim);
  if (!count || !countsNone(count) || wordStem(count.words[0]!)?.marker !== "+" || claim.details.some((d) => d.kind === "range")) return;
  if (frames.some((f) => f.family === "occasion") || claimTerms(claim).some((t) => t.kind === "list" && t.values["series"] === SERIES.not)) return;
  claim.details = claim.details.filter((d) => d !== count && !isPer(d));
  const { anchor } = rowOf("lexReading:restrictor");
  const never: Frame = { family: "occasion", construction: "word.reading.restrictor", key: "lexReading:restrictor", anchor, words: count.words, values: { series: SERIES.and, ending: ENDING.concrete } };
  for (const over of frames) reading.order.push({ over, under: never, kind: "rule", anchors: [anchor] });
  frames.push(never);
}

/** The list in `role` that an item of a list there is when it is an island with nothing else in it. A sentence a stand-in brings (`darl`) is no island. */
function islandList(item: Term, role: Role, outer: Reading): ListTerm | undefined {
  if (item.kind !== "clause" || item.details?.length || outer.links.some((l) => l.to === item.reading.id)) return undefined;
  const { claim, frames, links, unread, stanceLists } = item.reading;
  if (claim.clauses || claim.details.length || claimTerms(claim, false).length !== 1 || frames.length || links.length || unread.length || stanceLists?.length) return undefined;
  const list = termIn(claim, role);
  return list?.kind === "list" ? list : undefined;
}

type Role = "verb" | "subject" | "object" | "extraNoun";
const termIn = (claim: Claim, role: Role): Term | undefined => (role === "verb" ? claim.verb : claim.roles[role]);

/** Whether `values` are those of an *and* join that says no more than *each of these*: not in turn, not as one act, not one of them. */
const plainAnd = (values: Record<string, string> | undefined): boolean =>
  values?.["series"] === SERIES.and && (values["ending"] === ENDING.concrete || values["ending"] === ENDING.abstract) && !values["plural"];

/** Whether a list is an *and* list with nothing said of it as a group. */
const plainGroup = (list: ListTerm): boolean => plainAnd(list.values) && !list.frames?.length && !list.bound && !list.shared.length && !list.sharedDetails?.length;

/**
 * Whether a clause tells a group of several in a list from its members: it pairs the list's items by position, has them
 * act together, or relates each of them to the others.
 */
const countsGroups = (reading: Reading, list: ListTerm): boolean =>
  reading.links.some((l) => l.kind === "pairing") || collective(reading.claim) || !!list.sharedDetails?.some((d) => d.key !== "unit:adverb") || reading.claim.details.some((d) => !!d.values["role"]);

/** Rewrites each list of a claim's role that has a list inside it, as this file's head says. */
function listsInLists(reading: Reading): void {
  for (const role of ["verb", "subject", "object", "extraNoun"] as const) {
    const list = termIn(reading.claim, role);
    if (list?.kind !== "list") continue;
    const item = (m: Term): Term => islandList(m, role, reading) ?? m;
    list.members = list.members.map(item);
    list.parts = list.parts.map((p) => ({ ...p, members: p.members.map(item) }));
    joinedAsOne(reading, list);
  }
}

/**
 * Rewrites an *and* list with *and* lists inside it as one list, where every list in it is one. A join around one group
 * and nothing else (`zazozon zal zam`) stays: no page says whether it opens the list that the group's join closed.
 */
function joinedAsOne(reading: Reading, list: ListTerm): void {
  const last = list.parts.at(-1);
  if (!last || !plainAnd(list.values) || last.members.length + (list.parts.length > 1 ? 1 : 0) < 2) return;
  const groups = [...list.parts.slice(0, -1).map((p) => p.members.length), ...list.members.flatMap((m) => (m.kind === "list" ? [m.members.length] : []))];
  if (!groups.length || (groups.some((n) => n > 1) && countsGroups(reading, list))) return;
  if (list.parts.some((p) => !plainAnd(p.values) || p.details?.length || (p !== last && (p.shared?.length || !p.members.length)))) return;
  if (list.members.some((m) => m.kind === "list" && !(plainGroup(m) && m.parts.length === 1 && m.members.length && !m.members.some((x) => x.kind === "list")))) return;
  const members = list.members.flatMap((m) => (m.kind === "list" ? m.members : [m]));
  list.members = members;
  list.parts = [{ ...last, members }];
}

/** The one adjective a clause says of its subject and nothing more, as a predicate or, after a stance word (`thomam zazozon guzemel`), on the noun. */
function soleAdjective({ claim }: Reading): Detail | undefined {
  const { verb, predicate, roles, details, clauses } = claim;
  if (verb || clauses || details.length || predicate.length > 1 || !roles.subject || roles.object || roles.extraNoun) return undefined;
  const holder = predicate[0] ?? roles.subject;
  const [adjective, ...rest] = holder.kind === "thing" ? holder.details : [];
  return rest.length ? undefined : adjective;
}

/** The key each `/w/` word has as the clause's own word, by its key before an adjective. */
const ON_CLAUSE: Readonly<Record<string, string>> = {
  "lexReading:restrictor:nextDescriber": "lexReading:restrictor",
  "overlay:phasal:nextDescriber": "overlay:phasal:adverb",
  "overlay:residue:nextDescriber": "overlay:residue:adverb",
  "overlay:former_climate:nextDescriber": "overlay:former_climate:adverb",
  "overlay:evidential:nextDescriber": "overlay:evidential:stance",
  "overlay:may:nextDescriber": "overlay:may:stance",
};

/** The key `frame` has as the clause's word: *not yet* is a stance word (`thelom`), as the other stages are not. */
const clauseKey = (frame: Frame): string => (stageOf(frame) === "notyet" ? "overlay:phasal:stance" : ON_CLAUSE[frame.key]!);

/** Rewrites a restrictor or a mood word on a clause's one adjective as the same word on the clause, as this file's head says. */
function wordOfAdjective(reading: Reading): void {
  const adjective = soleAdjective(reading);
  const limits = adjective?.frames?.filter((f) => ON_CLAUSE[f.key]) ?? [];
  const [frame] = limits;
  // An asked one (`yel war guzemel zahelan`) is the question's blank (fill-ask-jobs.md#when), and says nothing of a time.
  if (!adjective || !frame || limits.length > 1 || frame.values["ask"]) return;
  const occasions = frame.occasions?.map((d): Detail => ({ ...d, kind: "adverb", construction: "unit:adverb", key: "unit:adverb", anchor: rowOf("unit:adverb").anchor, words: d.words.map((w) => inRole(w, ROLE.adverb)) }));
  const frames = adjective.frames!.filter((f) => f !== frame);
  const details = adjective.details?.filter((d) => !frame.occasions?.includes(d)) ?? [];
  if (frames.length) adjective.frames = frames;
  else delete adjective.frames;
  if (details.length) adjective.details = details;
  else delete adjective.details;
  const key = clauseKey(frame);
  const { anchor } = rowOf(key);
  Object.assign(frame, { key, anchor, values: { ...frame.values, ...(frame.values["pos"] && { pos: ROLE.adverb }) } }, occasions && { occasions });
  reading.claim.details.push(...(occasions ?? []));
  // On the adjective's own word it limits the least of all, so each other word on the clause covers it.
  for (const over of reading.frames) reading.order.push({ over, under: frame, kind: "rule", anchors: [anchor] });
  reading.frames.push(frame);
}

/** Rewrites a reading of the normal pass's own making in place, as this file's head says. */
export function solverForm(reading: Reading): void {
  zeroCounts(reading);
  listsInLists(reading);
  wordOfAdjective(reading);
  neverSo(reading);
}

/** The detail of a claim that {@link solverForm} found no other construction for, and that the claim must not be said without. */
export const unsolved = (claim: Claim): Detail | undefined =>
  timesOf(claim) ?? claimTerms(claim).map((t) => noneOf(t) ?? (t.kind === "list" ? t.sharedDetails?.find(zeroTimes) : undefined)).find((d) => !!d);
