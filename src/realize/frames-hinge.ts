/**
 * Hinges for the realizer (causation.md#if, because-and-iff.md#choosing-a-hinge): a condition or cause word on the
 * outcome's letter with its condition as the `bl-` word right after it, written after the outcome; a stacked hinge
 * (`thebem thahum`, *only because*) bare, right before the one that holds the condition.
 */
import type { ClassifyTables } from "../parse/classify.js";
import type { MeaningFrame, MeaningReading, MeaningTerm } from "./meaning.js";
import { attempt, PLACEHOLDER, Unrealized } from "./gaps.js";
import { hingePair } from "./details-hinge.js";
import { plainDegree } from "./frames-sake.js";
import { plainWord, unit } from "./terms.js";
import { hostedLandmark, type FrameSlots, type HostedWriters } from "./frames.js";
import { coversLater, type EarlyFrame } from "./frames-order.js";
import { frameEntry } from "./entries.js";
import { preferOf } from "./rows.js";
import { ROLE } from "../grammar/jobs.generated.js";
import { frontLeaf, type LeafFront } from "../forms/leaf-front.js";

const noRule = (detail: string): Unrealized => new Unrealized("noRule", detail);

/**
 * The hinge keys this file writes, by the letter each is written on: the clause hinges after a verb on `/th/`
 * (causation.md#if, causation.md#only-if, because-and-iff.md#choosing-a-hinge) and their `/h/` form
 * (dependents.md#hinges), and CAUSE, written right before a hinge (cause.md#mechanism). A time hinge's key has a further part, so it is not among them.
 */
const HINGE_FRONT: Readonly<Record<string, LeafFront>> = {
  "overlay:clause_hinge:stance": ROLE.stance,
  "overlay:clause_hinge:adverb": ROLE.adverb,
  // CAUSE (cause.md#mechanism) stands right before a hinge, stacked on it like *only because*.
  "overlay:cause:stance": ROLE.stance,
};

/**
 * True when the frame is a hinge with nothing on it but its gloss, its ending, the condition it hosts and the degree
 * words that grade it ({@link hingeWord}). A hinge with
 * no condition is a hinge word cited on its own (because-and-iff.md#choosing-a-hinge: `thebem thahum`), written bare.
 */
export function isHinge(frame: MeaningFrame): boolean {
  if (frame.family !== "hinge" || !HINGE_FRONT[frame.key]) return false;
  if (frame.party || frame.content || frame.inner?.length || !(frame.details ?? []).every(plainDegree) || frame.occasions || frame.holderHost) return false;
  return Object.keys(frame.values).every((key) => key === "gloss" || key === "ending");
}

/**
 * A hinge's word: its letter and the reader's gloss of its sense (`th-if`, `th-because.share`), which holds its ending's
 * meaning. The degree words on it go right before it (longer-chains.md#complex-chaining: `wuhuram thahum`, *entirely because of*).
 */
export function hingeWord(frame: MeaningFrame, tables: ClassifyTables): string {
  const gloss = frame.values["gloss"];
  if (!gloss) throw new Unrealized("missingValue", `a ${frame.key} frame with no gloss`);
  const word = frontLeaf(HINGE_FRONT[frame.key]!, gloss);
  const degrees = (frame.details ?? []).map((d) => plainWord(d, ROLE.nextDescriber, d.values["root"], tables));
  return degrees.length ? unit([...degrees, word]) : word;
}

/** A clause term: a hinge's condition written by its stand-in word. */
export type ClauseTerm = Extract<MeaningTerm, { kind: "clause" }>;

/**
 * A hinge with its condition as the `bl-` word right after it (causation.md#if: "keep the hinge and its `/b/` together");
 * a clause condition is its stand-in word (`bl-that-clause`, dependents.md#dependent-clauses) or a point-back to an
 * earlier clause (`bl-that-same-claim`, stand-in-vowels.md#pointing-back), written by the writers.
 */
export function hingeGloss(frame: MeaningFrame, tables: ClassifyTables, writers: HostedWriters): string {
  const hosted = frame.hosted;
  if (!hosted) return hingeWord(frame, tables);
  return hingePair(hingeWord(frame, tables), hostedLandmark(hosted, writers, tables));
}

const sameTerm = (a: MeaningFrame, b: MeaningFrame): boolean => JSON.stringify(a.hosted) === JSON.stringify(b.hosted);

/**
 * True when the frame's word is written before the hinges, so it covers them (clause.md#which-covers-which: the earlier
 * word covers the later): an act word, a framed noun or a stance word in the body, or a word that goes first in the body
 * because it covers a hinge (frames-order.ts); a stance list comes after.
 */
function writtenBefore(view: MeaningReading, index: number): boolean {
  const frame = view.frames[index]!;
  return !view.stanceLists?.some((list) => list.members.includes(frame));
}

/**
 * The hinges' pieces after the outcome, in the order they cover each other. A hinge over another with the same
 * condition is stacked (because-and-iff.md#choosing-a-hinge: `thebem` then `thahum` with the condition; cause.md#mechanism:
 * `thewom` right before a hinge): written bare,
 * right before it. A hinge over another with a different condition is not stacked: each is its own pair, the earlier
 * covering the later (clause.md#which-covers-which). Written after the outcome, a hinge is covered by every word before
 * it; a stack with a hinge over another frame goes first in the body (frames-order.ts), in `early`.
 */
function hingePieces(view: MeaningReading, hinges: readonly number[], tables: ClassifyTables, early: EarlyFrame[], beforeHinge: readonly string[], writers: HostedWriters): string[] {
  const own = new Set(hinges);
  const pairs = [...view.order.map((p) => [p.over, p.under] as const), ...view.unordered.map(([a, b]) => [a, b] as const)];
  if (pairs.some(([a, b]) => own.has(b) && !own.has(a) && !writtenBefore(view, a))) throw noRule("a hinge ordered against another frame");
  if (view.unordered.some(([a, b]) => own.has(a) || own.has(b))) throw noRule("a hinge no rule orders against another frame");
  // Each stacked hinge by the one it sits on; a hinge over another with a different condition, by the pair.
  const stackedOn = new Map<number, number>();
  const covering: (readonly [number, number])[] = [];
  for (const { over, under } of view.order) {
    if (!own.has(over) || !own.has(under)) continue;
    if (!sameTerm(view.frames[over]!, view.frames[under]!)) covering.push([over, under]);
    else if (stackedOn.has(over)) throw noRule("a hinge stacked on two others");
    else stackedOn.set(over, under);
  }
  const under = new Set(stackedOn.values());
  if (under.size !== stackedOn.size) throw noRule("two hinges stacked on one");
  // Each stack by its top, from the top down to the hinge that holds the condition.
  const stacks = new Map<number, number[]>();
  for (const top of hinges.filter((i) => !under.has(i))) {
    const stack = [top];
    while (stackedOn.has(stack.at(-1)!)) stack.push(stackedOn.get(stack.at(-1)!)!);
    stacks.set(top, stack);
  }
  // The stacks in the order their hinges cover each other: the earlier covers the later.
  const topOf = new Map([...stacks].flatMap(([top, stack]) => stack.map((i) => [i, top] as const)));
  const left = [...stacks.keys()];
  const ordered: number[] = [];
  while (left.length) {
    const next = left.findIndex((top) => !covering.some(([a, b]) => topOf.get(b) === top && topOf.get(a) !== top && left.includes(topOf.get(a)!)));
    if (next < 0) throw noRule("hinges that cover each other");
    ordered.push(...left.splice(next, 1));
  }
  // A stance word that takes only a hinge's link goes right before that hinge (contrary-to.md#contrary-to-holder,
  // fault.md#fault), the only *although* or *because* in the clause, at the top of its stack.
  const linked = hinges.filter((i) => ["although", "because"].includes((view.frames[i]!.values["gloss"] ?? "").split(".")[0]!));
  if (beforeHinge.length && (linked.length !== 1 || !stacks.has(linked[0]!))) throw noRule("a stance word on a hinge's link with no lone although or because hinge");
  const pieces: string[] = [];
  const first: EarlyFrame[] = [];
  for (const top of ordered) {
    const stack = stacks.get(top)!;
    const held = top === linked[0] ? beforeHinge : [];
    const words = [...held, ...stack.slice(0, -1).map((i) => hingeWord(view.frames[i]!, tables)), hingeGloss(view.frames[stack.at(-1)!]!, tables, writers)];
    if (stack.some((i) => coversLater(view, i))) first.push({ index: top, pieces: words });
    else pieces.push(...words);
  }
  early.push(...first);
  return pieces;
}

/**
 * The frame slot that keeps, by index, the frames a later step writes in the body position `position` (body-order.ts),
 * a row's `preferSlot`: the hinges and the say words. Any other is a `noRule` gap.
 */
function indexesAt(slots: FrameSlots, position: string | undefined): number[] {
  const kept: Partial<Record<string, number[]>> = { hinges: slots.hinges, says: slots.says };
  const indexes = position === undefined ? undefined : kept[position];
  if (!indexes) throw noRule(`a hinge in the position ${position ?? "(none)"}`);
  return indexes;
}

/**
 * The `hinge` family's frame realizer (frames.ts): a hinge, kept by index until the hinges it stacks with are known, in
 * the position its row names. Every hinge key reads one row, `overlay.if.stance`'s `preferSlot` (causation.md#if: the
 * hinges, after the outcome), since the hinges that stack are written together.
 */
export function hingeFrame(frame: MeaningFrame, index: number, slots: FrameSlots): boolean {
  if (!isHinge(frame)) return false;
  indexesAt(slots, preferOf("overlay.if.stance").preferSlot).push(index);
  return true;
}

/**
 * The hinge pieces, written after the outcome (causation.md#if: "write the outcome first, then the hinge"); a failure
 * leaves a placeholder. A clause condition is written by the slots' writers.
 */
export function placeHinges(slots: FrameSlots): string[] {
  if (!slots.hinges.length) {
    if (slots.beforeHinge.length) throw noRule("a stance word on a hinge's link with no hinge");
    return [];
  }
  const key = slots.view.frames[slots.hinges[0]!]!.key;
  return attempt(key, () => hingePieces(slots.view, slots.hinges, slots.tables, slots.early, slots.beforeHinge, slots.writers), [PLACEHOLDER]);
}

/** Frame hinges, written after the outcome. */
export const HINGE_FRAMES = frameEntry(["hinge"], hingeFrame);
