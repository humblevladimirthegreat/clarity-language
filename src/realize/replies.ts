/**
 * Short replies and blank answers: a reading the reader made from a reply and the sentence before it
 * (fill-ask-jobs.md#short-replies, questions.md#fill-ask) is written as the reply said it, which the reader puts the
 * sentence before in again when it reads the reply after it.
 */
import { saidOf, type MeaningReading } from "./meaning.js";
import { preferOf } from "./rows.js";

/** Whether a reply leaves out the parts it carries from the sentence before: its row's `implied` is `carried`. */
function carriedImplied(): boolean {
  return preferOf("reading.shortReply").implied === "carried";
}

/**
 * The part of a reading its spelling writes: the reading itself, or for a short reply (`replyTo`) the reading of its own
 * words, which the reader recorded when it put them in the sentence before (`Said`, src/interpret/reply-record.ts).
 * What the reply carries is left implied (`reading.shortReply`'s `implied: carried`; `reading.blankAnswer` holds the
 * same), whatever part of the sentence before the reply's words went into.
 */
export function saidPart(view: MeaningReading): MeaningReading {
  return (carriedImplied() ? saidOf(view) : undefined) ?? view;
}
