/**
 * The frame registry (docs/meta/realizer.md#round-trip): each whole-clause frame family the meaning view reports, by
 * the realizer that writes its frames. A new family is a `frames-<family>.ts` file that exports its `frameEntry`
 * (entries.ts); `npm run realizer-tables -- --write` lists it for {@link frameRealizers}.
 */
import type { ClassifyTables } from "../parse/classify.js";
import type { FrameFamily, MeaningDetail, MeaningFrame, MeaningReading, MeaningTerm } from "./meaning.js";
import type { Ending } from "./words.js";
import type { Role } from "./frames-binder.js";
import { Unrealized } from "./gaps.js";
import type { EarlyFrame } from "./frames-order.js";
import { tableOf } from "./entries.js";
import { FRAME_ENTRIES } from "./tables.generated.js";

/** What the frame stage collects from the reading's frames, for the later stages to place around the body. */
export type FrameSlots = {
  view: MeaningReading;
  tables: ClassifyTables;
  /** The reading's act frames (`edge:force`, and `reading:bareQuestion` with no body), in its order. */
  acts: readonly MeaningFrame[];
  /** The frames another word writes: a holder in its stance word, a stance list's members in the list. */
  written: Set<number>;
  /** Each holder frame by the stance frame it sits on. */
  holders: Map<number, number>;
  /** Calls and reactions, and a placeholder for each frame that failed. */
  opening: string[];
  actWords: string[];
  /** A free-standing tone mark at the start, which colors the whole sentence. */
  sentenceMark?: string;
  /** Each framed role by its frame's index. */
  framed: Map<number, Role>;
  /** A role's ending, from its new-member frame. */
  endings: Map<Role, Ending>;
  /** A hosted phrase's ending, from its new-member frame. */
  hostedEndings: Map<MeaningTerm, Ending>;
  /** MAY and channel words, by frame index, placed once the framed nouns are known. */
  stances: number[];
  /** Say words, by frame index, written after the outcome. */
  says: number[];
  zones: string[];
  /** Hinges, by frame index, written after the outcome once the hinges they stack with are known. */
  hinges: number[];
  /**
   * A stance word whose holder takes only the *although* hinge's expectation (`values.reach` `expectation`,
   * holder.md#what-the-holder-covers), written right before that hinge.
   */
  beforeAlthough: string[];
  /** The stance list, or a standalone stance join, written last in the body. */
  stanceList: string[];
  /** A channel with grounds and its `blarl`, which ends the body (evidentiality.md#evidence-clause). */
  grounds: string[];
  /** The claim details a restrictor writes as its occasions, which the body leaves out. */
  occasions: Set<MeaningDetail>;
  /** Restrictors with their occasions that cover no other frame, written after the verb. */
  restrictors: string[];
  /**
   * Writes a clause as its stand-in word on `bl-`, the clause kept for after the body (body-stand-in.ts): set once the
   * stand-in words are made, before the clause frames, for a hooked restrictor bounded by a clause (frames-occasion.ts).
   */
  standInLandmark?: (term: Extract<MeaningTerm, { kind: "clause" }>) => string;
  /** The words a frame writes among the adverbs right before the verb (a loan adverb, spans.md#pos), after the claim's own. */
  detailsBefore: string[];
  /** Frames that cover a frame whose own place is later, first in the body (frames-order.ts). */
  early: EarlyFrame[];
};

/**
 * Writes one frame of its family into the slots: true when it wrote it (or left it to the word that writes it), false
 * when it has no rule for it, which files the frame as a `noRule` gap; a frame it can name the gap of throws it.
 */
export type FrameRealizer = (frame: MeaningFrame, index: number, slots: FrameSlots) => boolean;

let frameTable: Readonly<Partial<Record<FrameFamily, FrameRealizer>>> | undefined;

/**
 * Each frame family (the `family` the meaning view reports) the realizer writes, by its realizer: the `frameEntry`
 * constants of the `frames-*.ts` files, from the generated list (`npm run realizer-tables -- --write`). Built on first
 * use, since a family file loaded first reaches this file before its own entry is set.
 */
export function frameRealizers(): Readonly<Partial<Record<FrameFamily, FrameRealizer>>> {
  return (frameTable ??= tableOf(FRAME_ENTRIES));
}

/** Write one frame by its family's realizer, or throw a `noRule` gap. */
export function writeFrame(frame: MeaningFrame, index: number, slots: FrameSlots): void {
  if (slots.written.has(index)) return;
  if (!frameRealizers()[frame.family]?.(frame, index, slots)) throw new Unrealized("noRule", `frame ${frame.key}`);
}
