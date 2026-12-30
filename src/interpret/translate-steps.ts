/** The free steps a reading's translation calls: row combinations, heads' rows, and the accounting guard's inventory `readingParts`. */
import { type ListTerm, type UniversalSet, claimMemberLists, memberList, verbPlaceList } from "./steps.js";
import { althoughAlone, besideAlthough, evenIf, expectationMay } from "./translate-although.js";
import { causeOf } from "./translate-cause.js";
import { resultAlone } from "./translate-result.js";
import { over, becauseDenied, raws, claimTerms } from "./translate-helpers.js";
import { only } from "./translate-holder.js";
import { marginWhy } from "./translate-margin.js";
import { readingPair } from "./translate-pairs.js";
import { type RuleFill, type FillValues, filledHeads } from "./translate-rows.js";
import type { Frames, Why, MayOver, Literal, Part } from "./translate-types.js";
import type { Head, HeadShape } from "./translate.js";
import type { Detail, Reading, Link, Frame } from "./types.js";
import { hedgedFrames } from "./value.js";

// ── Reading steps ───────────────────────────────────────────────────────────

/**
 * R4c-8: the channel a sentence is carried to, used beside whatever frames the sentence has of its own: a bare one is
 * row 1 too, one with a restrictor row 1 under the restrictor's row (`zalazun thevum vudurul. zazozon hual vozuyel.`).
 * Beside a carried holder the holder's rows read it.
 */
export function carriedChannelOf(reading: Reading): Link | undefined {
  const carried = reading.links.filter((l) => l.kind === "carriedFrame");
  return carried.some((l) => l.key === "carry:holder") ? undefined : carried.find((l) => l.key === "carry:channel");
}

/**
 * R4a-12 (D1): the hinge, *because*, *although*, MAY (the say rows' `data` pairs) or contrary zone a say word keeps the
 * wrap over as data, when it is the one such frame. The two hinges of *even if* are one, named by its *although*.
 */
export function sayDataOver(reading: Reading, frames: Frames): Frame | undefined {
  if (!frames.say) return undefined;
  const sayOver = [evenIf(reading, frames) ? undefined : frames.hinge, frames.because, frames.although, frames.may, frames.zone].filter((f): f is Frame => !!f);
  if (sayOver.length !== 1) return undefined;
  const f = sayOver[0]!;
  const data = f === frames.zone ? over(reading, frames.say, f) : readingPair(reading, frames, frames.say, f).rule === "data";
  return data ? f : undefined;
}

/**
 * Why a reading's frames combine in no row: two of a hinge, a universal and a restrictor, or *because*, a zone or
 * *although* beside a frame no row reads it with.
 */
export function frameCombinationWhy(reading: Reading, frames: Frames): Why | undefined {
  const pair = (a: Frame, b: Frame) => readingPair(reading, frames, a, b);
  const combination = { construction: "frameCombination", reason: "noRow" };
  const kinds = [frames.hinge, frames.universal, frames.restrictor].filter(Boolean).length;
  if (kinds > 1 && !(frames.hinge && frames.universal)) return combination;
  // Row 94: *almost* or *barely* right before a restrictor.
  const margin = marginWhy(frames);
  if (margin) return margin;
  // R2-1 row 8: a hinge beside *because* only as *only because*, `thebem` over `thahum`; contrary to only on a plain claim.
  const onlyBecause = !frames.hinge || (frames.because && pair(frames.hinge, frames.because).rule === "rules" && !becauseDenied(reading));
  // R4b-2: *because* inside a holder's view; R4b-5, R4b-6 (D3, D11): MAY right before or after it; R4b-7 (D12): under
  // `hual` / `huam`, the restrictor over the hinge.
  const becauseOk =
    !(frames.likely || frames.zone) &&
    [frames.mayHost, frames.say].every((f) => !f || !frames.because || pair(f, frames.because).rule === "composes") &&
    onlyBecause &&
    (!frames.may || !(frames.holder || frames.hinge || frames.restrictor)) &&
    (!frames.restrictor || (!frames.holder && !frames.hinge && !!frames.because && over(reading, frames.restrictor, frames.because)));
  if (frames.because && !becauseOk) return combination;
  // Row 14 on a plain claim; R4b-9: beside MAY; R4b-12, R4b-13: on a closed universal; R4b-14: with `hual` / `hal`;
  // R4b-15 (D14, R4e decision 3): with a hinge. One of these at a time.
  const zoneOk = !(frames.mayHost || frames.likely || frames.holder || frames.say) && [frames.may, frames.hinge, frames.universal, frames.restrictor].filter(Boolean).length <= 1;
  if (frames.zone && !zoneOk) return combination;
  // Row 59: *although* beside the frames its pairs give a row.
  if (frames.although && !althoughAlone(reading, frames)) return { construction: frames.although.construction, key: frames.although.key, reason: "noRow" };
  // Row 79: the result hinge alone.
  if (frames.result && !resultAlone(frames)) return { construction: frames.result.construction, key: frames.result.key, reason: "noRow" };
  // Rows 84 and 85: CAUSE right before a hinge, or with its own `bl-` word (translate-cause.ts).
  const cause = causeOf(reading, frames);
  if (cause && "reason" in cause) return cause;
  return undefined;
}

/**
 * Whether MAY, a seam MAY or a stance number meets a frame no row combines it with (R3-1 rows 4 to 6, R3-6), or
 * NOTIONAL (`notional`, stated or carried) one it has no row beside (`own`, a channel of its own; a holder but row 70's).
 */
export function mayCombinationClash(reading: Reading, frames: Frames, notional: boolean, own: boolean): boolean {
  const pair = (a: Frame, b: Frame) => readingPair(reading, frames, a, b);
  if (frames.may && (frames.mayHost || frames.likely)) return true;
  // R4b-20: MAY over a plain say word (`thomam … hwuvam`); the say word first stays R4a-12's data (`say(.., may(T))`).
  if (frames.may && frames.say && !(pair(frames.may, frames.say).rule === "composes" && !(frames.universal || frames.restrictor || frames.hinge || frames.holder || frames.because || frames.zone))) return true;
  // R4b-21 to R4b-23: MAY with a universal or a restrictor, and nothing else.
  if (frames.may && (frames.universal || frames.restrictor) && (frames.hinge || frames.holder || frames.because || frames.zone)) return true;
  if (frames.may && frames.holder && (frames.hinge || pair(frames.holder, frames.may).rule === "noRow")) return true;
  // MAY as the seam word with a hinge: the holder rows' seam MAY over `hinge` has no row.
  const seamHinge = !!frames.mayHost && !!frames.hinge && pair(frames.mayHost, frames.hinge).rule === "noRow";
  if (frames.mayHost && (seamHinge || frames.universal || frames.restrictor || frames.likely)) return true;
  if (frames.likely && (frames.hinge || frames.universal || frames.restrictor || frames.holder || frames.say)) return true;
  // R4d decision O-6: NOTIONAL, stated or carried, is a view with no holder; MAY, a stance number or a channel of its
  // own beside it has no row. Row 70: a holder whose seam word is a channel covers the scene, on a plain claim only.
  const heldScene = !!frames.notional && !!frames.holder && !!frames.channel && only(frames, ["holder", "channel", "notional"]) && pair(frames.holder, frames.notional).rule === "rules" && pair(frames.channel, frames.notional).rule === "data";
  return notional && !!((frames.holder && !heldScene) || frames.may || frames.mayHost || frames.likely || own);
}

/** How MAY sits over a hinge, *because*, a universal or a restrictor; false when the pair has no row. */
export function mayOverOf(reading: Reading, frames: Frames): MayOver | undefined | false {
  // Row 59 (contrary-to.md#contrary-to-holder): MAY right before `thezem` hedges only the expectation, as MAY right
  // before *because* hedges only the link, and MAY earlier hedges the whole claim (the `stance.may` over
  // `hinge.although` pairs' own rules).
  if (frames.may && frames.although && !frames.hinge && besideAlthough(reading, frames, frames.may)) return expectationMay(frames) ? "link" : "whole";
  if (frames.may && (frames.because || frames.hinge)) {
    // R4b-5 (D3): MAY right before *because* (marked `values.reach: "link"`) hedges only the link, and MAY earlier hedges
    // the whole claim (fault.md#fault); R4b-6 (D11): *because* over MAY makes the outcome possible. R4e-6: MAY over a hinge gates the term; a hinge over MAY makes the outcome possible.
    const p = readingPair(reading, frames, frames.may, (frames.because ?? frames.hinge)!);
    if (p.rule === "noRow" || p.rule === "data") return false;
    return p.over !== frames.may ? "outcome" : frames.because ? (frames.may.values["reach"] === "link" ? "link" : "whole") : "gate";
  }
  if (frames.may && (frames.universal || frames.restrictor)) {
    // R4b-21: MAY first gates the whole generalization; the binder first is a choice per member (no `mayOver`).
    // R4b-22: MAY over `hual` / `hal` gates row 15; R4b-23 (D13): `hual` over MAY is `may(T)` on every occasion.
    const other = (frames.universal ?? frames.restrictor)!;
    if (over(reading, frames.may, other)) return "gate";
    if (over(reading, other, frames.may)) return frames.restrictor ? "outcome" : undefined;
    return false;
  }
  return undefined;
}

/** Whether a list term carries the join frame `key` (`joinSeries:not`, `joinSeries:anythingBut`). */
export function denies(t: ListTerm, key: string): boolean {
  return !!t.frames?.some((f) => f.key === key);
}

/** A join with no row, by its join frame's key. */
export function noJoinRow(key: string): Why {
  return { construction: key.replace("joinSeries:", "join."), key, reason: "noRow" };
}

/** A zone beside a frame it has no row with. */
export function zoneNoRow(frames: Frames): Why {
  return { construction: frames.zone?.construction ?? "", key: frames.zone?.key, reason: "noRow" };
}

/** A head's term, written `neg(T)` when it is denied. */
export function lit(h: { text: string; sign: number }): string {
  return h.sign < 0 ? `neg(${h.text})` : h.text;
}

/** The premise each universal set's row states, which the caller's body writes in its place. */
const SET_PREMISE: Readonly<Record<UniversalSet["row"], string>> = { 8: "holds(isa(X, K))", 88: "any(X)", 89: "holds(C[X])", 92: "holds(B[X])" };

/**
 * The row a head's rule is read from: a closed universal's member (its set's row, the premise and exceptions the
 * caller's body; denied, a denied item too), each pair of two denial lists (row 26), each denied item of `ue` (row 25)
 * or `u` (row 2), whose text carries the denial, else the claim's (row 1); the caller's body before it.
 */
export function headRule(h: Head, frames: Frames, body: Literal[], shape: HeadShape, wrap: (t: string) => string): { row: number; how: RuleFill & { when?: string } } {
  const lead = h.body ? [...body, ...h.body] : body;
  if (shape.row) return { row: shape.row, how: { ...(shape.row === 89 ? { when: "member" } : {}), values: { "T[X]": h.text }, lead, leadFor: [SET_PREMISE[shape.row]], sign: h.sign, wrap } };
  if (shape.second) return { row: 26, how: { values: { "T[a][b]": h.text }, lead, wrap } };
  if (shape.denial) return { row: denies(shape.denial, "joinSeries:anythingBut") ? 25 : 2, how: { values: { "T[k]": h.text }, lead, wrap } };
  return { row: 1, how: { values: { T: h.text }, lead, sign: h.sign, wrap } };
}

/** The head texts of rows 17, 23, 24 and 32, read from the row; which head, and over which members, stays with the caller. */
export function rowHead(row: number, i: number, values: FillValues): string {
  return filledHeads(row, { values })[i]!.term;
}

/**
 * What grades a hook that is a link (`wamezem al` at the front, `wal ar`; read-units.ts `gradeLink`): a page allows the
 * words and none says what the graded hook claims (in-clause-hooks.md#hook-w), so no row takes them. An aside there is
 * said on its own, and a tone mark holds no word.
 */
function linkGrades(link: Link): (Detail | Frame)[] {
  if (link.kind !== "discourse" && link.kind !== "hookResume") return [];
  return [...(link.details ?? []).filter((d) => d.kind !== "aside"), ...(link.frames ?? []).filter((f) => f.words.length > 0)];
}

/**
 * The accounting guard's inventory of one reading: its frames (with the frames held inside them and a stance list's
 * own), the words that take something back of a frame, its links with what grades them, the SHARED details of its lists, its blanks, and (`members`, the reading itself rather than a
 * condition or a clause it holds) each list the matcher reads members of, but a verb's place list, which a claim may
 * keep whole ({@link verbPlaceList}).
 */
export function readingParts(reading: Reading, members = true): Part[] {
  const out: Part[] = [];
  const id = reading.id;
  const add = (kind: Part["kind"], of: object, key: string, words: readonly { raw: string }[]): void => {
    out.push({ kind, of, reading: id, key, text: `${kind} ${key} "${raws(words)}"` });
  };
  const frame = (f: Frame): void => {
    add("frame", f, f.key, f.words);
    f.inner?.forEach(frame);
  };
  for (const { hedge } of hedgedFrames(reading)) add("hedge", hedge, hedge.key, hedge.words);
  reading.frames.forEach(frame);
  for (const list of reading.stanceLists ?? []) list.inner?.forEach(frame);
  for (const l of reading.links) {
    add("link", l, l.key, l.words);
    for (const grade of linkGrades(l)) add("grade", grade, grade.key, grade.words);
  }
  for (const t of claimTerms(reading.claim)) {
    if (t.kind === "list") for (const d of t.sharedDetails ?? []) add("shared", d, d.key, d.words);
    if (t.kind === "blank") add("blank", t, "blank", [t.word]);
  }
  const whole = verbPlaceList(reading.claim);
  if (members) for (const l of claimMemberLists(reading.claim, reading).keys()) if (l.kind === "list" && l !== whole) add("list", l, `joinSeries:${l.values["series"]}`, l.join ? [l.join] : []);
  // R4d findings: an `a` verb list is a part too, which R4d-9's claim per verb uses (`verbJoin()`).
  const verb = reading.claim.verb;
  if (members && verb && memberList(verb)) add("list", verb, `joinSeries:${verb.values["series"]}`, verb.join ? [verb.join] : []);
  return out;
}
