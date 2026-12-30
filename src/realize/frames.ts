/**
 * The frame registry (docs/meta/round-trip.md): each whole-clause frame family the meaning view reports, by
 * the realizer that writes its frames. A new family is a `frames-<family>.ts` file that exports its `frameEntry`
 * (entries.ts); `npm run realizer-tables -- --write` lists it for {@link frameRealizers}.
 */
import type { ClassifyTables } from "../parse/classify.js";
import type { FrameFamily, MeaningDetail, MeaningFrame, MeaningReading, MeaningTerm } from "./meaning.js";
import type { Ending } from "./words.js";
import { Unrealized } from "./gaps.js";
import type { EarlyFrame } from "./frames-order.js";
import { tableOf } from "./entries.js";
import { landmarkOf, roleTerm, STANDALONE } from "./terms.js";
import { hostedStyle, type ListStyle } from "./lists.js";
import type { StandInWords } from "./body-stand-in.js";
import { FRAME_ENTRIES } from "./tables.generated.js";
import { ROLE } from "../grammar/jobs.generated.js";
import { frontText, HOSTED, type LeafFront } from "../forms/leaf-front.js";
import type { ClaimRole } from "../interpret/claim-roles.js";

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
  framed: Map<number, ClaimRole>;
  /** A role's ending, from its new-member frame. */
  endings: Map<ClaimRole, Ending>;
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
   * A stance word that takes only the link of the hinge right after it, written right before that hinge: MAY
   * before *although* or *because* (`values.reach` `expectation`, `link`; contrary-to.md#contrary-to-holder, fault.md#fault).
   */
  beforeHinge: string[];
  /** The stance list, or a standalone stance join, written last in the body. */
  stanceList: string[];
  /** A channel with grounds and its `blarl`, which ends the body (evidentiality.md#evidence-clause). */
  grounds: string[];
  /** The claim details a restrictor writes as its occasions, which the body leaves out. */
  occasions: Set<MeaningDetail>;
  /** Restrictors with their occasions that cover no other frame, written after the verb. */
  restrictors: string[];
  /**
   * The bare restrictor whose occasions are a verb list's shared words (restrictors.md#only-when-never-hal), written
   * inside the list's bracket after them (`[v-walk | v-run | v-and | h-rain | h-only-when]`).
   */
  listRestrictors: string[];
  /** The writers of hosted content, which every frame realizer writes a hosted clause, cite or opaque span with. */
  writers: HostedWriters;
  /** The words a frame writes among the adverbs right before the verb (a loan adverb, spans.md#pos), after the claim's own. */
  detailsBefore: string[];
  /** Frames that cover a frame whose own place is later, first in the body (frames-order.ts). */
  early: EarlyFrame[];
};

/**
 * The writers of hosted content (docs/meta/realizer.md#code), one set that the frame slots and the claim writer carry,
 * so any rule writes any hosted content and a rule that can't is a gap under its own key: a clause, a cite span
 * (spans.md#writing) and an opaque span, each as its word on `letter` (a claim's role, or `HOSTED` for a landmark).
 */
export type HostedWriters = {
  /**
   * A hosted clause as its stand-in word (`bl-that-clause`), the clause kept for after the body (body-stand-in.ts), or
   * a point-back to an earlier clause (`bl-that-same-claim`, stand-in-vowels.md#pointing-back); undefined for any other term.
   */
  clause: (term: MeaningTerm, letter: LeafFront) => string | undefined;
  /** A cite span (`bl-CITE[z-Alazun | v-sleep]`), its sentence written as a reading of its own. */
  cite: (term: Extract<MeaningTerm, { kind: "quote" }>, letter: LeafFront) => string;
  /** An opaque span (`bl-OPAQUE["koala"]`). */
  opaque: (term: Extract<MeaningTerm, { kind: "literal" }>, letter: LeafFront) => string;
  /** The claim's style (`hostedStyle`), which writes any other hosted phrase, its tag among its words. */
  style: ListStyle;
};

/**
 * The turn's writers of hosted content: a clause as its stand-in word or a point-back (body-stand-in.ts), from the
 * stand-in words `standIns` gives, none before they are made or in a clause join, whose members write no clause after
 * the body; a cite or opaque span as its term (terms-quote.ts, terms-literal.ts), a landmark on `bl`; any other phrase in
 * the claim's style, `own`.
 */
export function hostedWriters(standIns: () => StandInWords | undefined, tables: ClassifyTables, own: ListStyle = STANDALONE): HostedWriters {
  const style = hostedStyle(own);
  const span = (term: MeaningTerm, letter: LeafFront): string => {
    if (letter === HOSTED) return landmarkOf(term, tables, style);
    if (letter !== ROLE.subject && letter !== ROLE.object && letter !== ROLE.extraNoun) throw new Unrealized("noRule", `a span on /${frontText(letter)}/`);
    return roleTerm(term, letter, undefined, tables, style);
  };
  return {
    clause: (term, letter) => {
      const words = standIns();
      if (!words) return undefined;
      return term.kind === "clause" ? words.clause(term, letter) : words.phrase(term, letter);
    },
    cite: span,
    opaque: span,
    style,
  };
}

/**
 * A hosted term as its `bl-` landmark (relations.md): a clause as its stand-in word or a point-back, a cite or opaque
 * span by its writer, any other phrase as terms.ts writes a landmark.
 */
export function hostedLandmark(term: MeaningTerm, writers: HostedWriters, tables: ClassifyTables): string {
  if (term.kind === "quote") return writers.cite(term, HOSTED);
  if (term.kind === "literal") return writers.opaque(term, HOSTED);
  return writers.clause(term, HOSTED) ?? landmarkOf(term, tables, writers.style);
}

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
