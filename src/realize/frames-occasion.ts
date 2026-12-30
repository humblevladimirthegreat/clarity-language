/**
 * Restrictors for the realizer (restrictors.md#restrictors, more-occasions.md): a `/h/` restrictor with its occasions,
 * the run of `/h/` words right before it (restrictors.md#only-when-never-hal), written after the verb as the pages write
 * it (`zazozon vowurol herulal hal`), or first in the body when it covers another frame (restrictors.md#always-hual:
 * `hual zazozon vowurol thomam`) or when it is asked. An asked `har` (fill-ask-jobs.md#when: `yel har zahelan vowurol`)
 * is no restrictor but a blank in the occasion place (claim.ts).
 */
import { ENDING, ROLE } from "../grammar/jobs.generated.js";
import { membersOfText } from "../forms/set-jobs.js";
import type { MeaningDetail, MeaningFrame } from "./meaning.js";
import { hostedLandmark, type FrameSlots } from "./frames.js";
import { frameDegrees, ungraded } from "./frame-degrees.js";
import { adverb, degreeLeaf, landmarkOf, unit } from "./terms.js";
import { restrictorLeaf } from "./words.js";
import { Unrealized } from "./gaps.js";
import { coversLater } from "./frames-order.js";
import { frameEntry } from "./entries.js";
import { preferOf } from "./rows.js";
import { frontLeaf } from "../forms/leaf-front.js";
import { HOOK_MEMBER_SETS, hookParts } from "../forms/hook-members.js";

const noRule = (detail: string): Unrealized => new Unrealized("noRule", detail);

/**
 * The frame slot that keeps the words a frame writes in the body position `position` (body-order.ts), a row's
 * `preferSlot`: the positions a frame writes words to directly. Any other is a `noRule` gap.
 */
export function wordsAt(slots: FrameSlots, position: string | undefined): string[] {
  const kept: Partial<Record<string, string[]>> = { restrictors: slots.restrictors, zones: slots.zones, stanceList: slots.stanceList, grounds: slots.grounds, detailsBefore: slots.detailsBefore };
  const words = position === undefined ? undefined : kept[position];
  if (!words) throw noRule(`a frame's words in the position ${position ?? "(none)"}`);
  return words;
}

/**
 * One occasion before a restrictor: a hooked one (more-occasions.md: `zahelan vozuyel halam blozulul hal`,
 * `[h-after | bl-storm]`) as its word by its gloss with its landmark as the `bl-` word right after it, as
 * joinRelationWord writes a hooked relation; any other as an adverb.
 */
function occasionWord(detail: MeaningDetail, slots: FrameSlots): string {
  if (!detail.hosted) return adverb(detail, slots.tables, slots.writers.style);
  const gloss = detail.values["gloss"];
  if (detail.key !== "unit:adverb" || !gloss || detail.values["root"] || detail.content || detail.frames?.length || detail.details?.length) {
    throw noRule(`a hooked occasion ${detail.key} that is not one plain word`);
  }
  return unit([frontLeaf(ROLE.adverb, gloss), landmarkOf(detail.hosted, slots.tables, slots.writers.style)]);
}

/**
 * A restrictor's pieces: its occasions in their order, then the restrictor, read with occasions or bare
 * (restrictors.md#only-when-never-hal: `h-only-when`, `h-never`); a hooked one (hooked-joins.md#hooked-joins) with its
 * landmark as the `bl-` word right after it, unless its hook points back (a hook on `-r`, hooked-joins.md#hooked-joins-time:
 * "after `ul blarl` *since*, `hurxal` is *never since then*"), which takes no `bl-` word: the reader hosts the landmark
 * pronoun it points back to (interpreter.md), which the hook alone writes; an asked one (`values.ask`) by
 * its fill-ask gloss (restrictorLeaf). A clause landmark (hooked-joins.md#hooked-joins-clause: "`blarl` fills the
 * landmark's slot, and the sentence after it is the time that bounds the restrictor") is its stand-in word, the clause
 * after the body.
 */
function restrictorPieces(frame: MeaningFrame, pos: typeof ROLE.adverb | typeof ROLE.nextDescriber, slots: FrameSlots): string[] {
  const { series, ending, hook, ask, ...rest } = frame.values;
  void series;
  void ending;
  void ask;
  if (Object.keys(rest).length || frame.party || frame.content || frame.inner?.length || ungraded(frame).details?.length) throw noRule("a restrictor with its own parts");
  // Its degree words (`restrictor.degree`: `welazem hual`, `wruwul hual`) right before it, bracketed with it.
  const degrees = frameDegrees(frame, slots.tables);
  const onResume = hook !== undefined && hookParts(membersOfText(HOOK_MEMBER_SETS, hook)).ending === ENDING.resume;
  const pointsBack = onResume && frame.hosted?.kind === "pronoun" && frame.hosted.bind === "landmark";
  const landmark = pointsBack ? undefined : frame.hosted;
  // With no hook the `bl-` word is the time it counts over, which it may take or not (restrictors.md#time-after-restrictor).
  if (hook !== undefined && onResume !== !landmark) throw noRule("a restrictor whose hook and landmark do not match");
  const occasions = frame.occasions ?? [];
  if (hook !== undefined && occasions.length) throw noRule("a hooked restrictor with occasions");
  if (degrees.length && (occasions.length || landmark)) throw noRule("a graded restrictor with occasions or a landmark");
  const leaf = restrictorLeaf(frame.values, pos, occasions.length > 0, slots.tables);
  if (!leaf) throw noRule(`a restrictor of series ${frame.values["series"] ?? "?"} on -${frame.values["ending"] ?? "?"}`);
  // A reply of `/w/` words alone has no bracket: the parser glosses each word by itself (`w-very | w-never`).
  if (degrees.length) return pos === ROLE.nextDescriber ? [...degrees, leaf] : [unit([...degrees, leaf])];
  for (const detail of occasions) slots.occasions.add(detail);
  // Occasions that are the verb list's shared words (`zazozon vowurol veruvol val herulal hal`) are written by the list,
  // and the bare restrictor goes inside its bracket after them (`listRestrictors`, claim.ts `withShared`).
  const listShared = listSharedDetails(slots);
  const own = occasions.filter((detail) => !listShared.has(detail));
  if (own.length < occasions.length) {
    if (own.length || landmark || frame.values["ask"] !== undefined) throw noRule("a restrictor on a verb list's shared words with its own occasions, landmark or ask");
    slots.listRestrictors.push(leaf);
    return [];
  }
  const pieces = occasions.map((detail) => (pos === ROLE.nextDescriber ? degreeLeaf(detail, frame.key, slots.tables, slots.writers.style) : occasionWord(detail, slots)));
  if (!landmark) return [...pieces, leaf];
  return [...pieces, unit([leaf, hostedLandmark(landmark, slots.writers, slots.tables)])];
}

/** The SHARED words of the claim's verb list (the same objects a restrictor's occasions hold), or none. */
function listSharedDetails(slots: FrameSlots): Set<MeaningDetail> {
  const verb = slots.view.claim.verb;
  if (verb?.kind !== "list") return new Set();
  return new Set([...(verb.sharedDetails ?? []), ...verb.parts.flatMap((part) => part.shared ?? [])]);
}

/**
 * The `occasion` family's frame realizer (frames.ts): a restrictor and its occasions, first in the body when the
 * restrictor covers another frame (the earlier word covers the later, clause.md#which-covers-which) or is asked
 * (`values.ask`, as a fill-ask blank goes first), else in the position its row names
 * (`word.reading.restrictor`'s `preferSlot`: after the verb). A `/w/` one
 * stands in the clause only in a reply of `/w/` words alone (fill-ask-jobs.md#short-replies: `yel war guzemel zazozon. wal.`).
 */
export function occasionFrame(frame: MeaningFrame, index: number, slots: FrameSlots): boolean {
  if (frame.key !== "lexReading:restrictor" && frame.key !== "lexReading:restrictor:nextDescriber") return false;
  const pieces = restrictorPieces(frame, frame.key === "lexReading:restrictor" ? ROLE.adverb : ROLE.nextDescriber, slots);
  // Written inside the verb list, it can't stand first to cover another frame.
  if (!pieces.length) {
    if (coversLater(slots.view, index)) throw noRule("a restrictor on a verb list's shared words that covers another frame");
    return true;
  }
  // A `/w/` one goes first, before a degree word that grades the adjective the reply leaves out (`wal welazem`, `loneDegree`).
  const first = frame.key === "lexReading:restrictor:nextDescriber" || frame.values["ask"] !== undefined || coversLater(slots.view, index);
  if (first) slots.early.push({ index, pieces });
  else wordsAt(slots, preferOf("word.reading.restrictor").preferSlot).push(...pieces);
  return true;
}

/** Restrictors with their occasions. */
export const OCCASION_FRAMES = frameEntry(["occasion"], occasionFrame);
