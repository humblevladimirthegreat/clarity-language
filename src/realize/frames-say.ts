/**
 * Say words for the realizer (permission-consent.md#say-words): `h`, `w`, a reach vowel, whose say it is, the answer
 * and an ending, read off the gloss index by that spelling; the one who has the say, or the party a pair-reach say is
 * given toward, as the `bl-` word right after it (permission-consent.md#permission, permission-consent.md#say-reach).
 */
import { sayWordOf, viewVowelText } from "./words.js";
import type { ClassifyTables } from "../parse/classify.js";
import { seamGloss } from "../parse/gloss-inverse.js";
import type { MeaningFrame, MeaningReading } from "./meaning.js";
import { gradedWord, ungraded } from "./frame-degrees.js";
import { landmarkOf, ownFrames, unit } from "./terms.js";
import { attempt, PLACEHOLDER, Unrealized } from "./gaps.js";
import type { ListStyle } from "./lists.js";
import { coversLater } from "./frames-order.js";
import type { FrameSlots } from "./frames.js";
import { frameEntry } from "./entries.js";
import { preferOf } from "./rows.js";
import type { Pos } from "../parse/types.js";
import { memberText } from "../forms/set-jobs.js";

/** The say words' grammar row: its `implied` is the party a say word leaves unwritten. */
const SAY_ROW = "word.family.say";

const noRule = (detail: string): Unrealized => new Unrealized("noRule", detail);

/**
 * A say word's own gloss (`h-episode-event-ALLOW-said`), from its reach, whose say, answer and ending; the reader's
 * `source` restates the ending (permission-consent.md#say-words: `-l` a rule, `-m` a person, `-r` nobody said), so the
 * word does not write it again.
 */
function sayWord(frame: MeaningFrame, tables: ClassifyTables): string {
  const { reach, part: job, answer, ending, source, ...rest } = frame.values;
  void source;
  if (Object.keys(rest).length || frame.content || ungraded(frame).details?.length || ownFrames(frame.inner).length) throw noRule("a say word with its own parts");
  if (!reach || !job || !answer || !ending) throw new Unrealized("missingValue", "a say word with no reach, part, answer or ending in the view");
  const gloss = seamGloss(sayWordOf(reach, job as Pos, answer, ending), tables);
  if (!gloss) throw new Unrealized("noSpell", `a say word ${viewVowelText(reach)}-${memberText("form.roleLetter", job as Pos)}-${viewVowelText(answer)} on -${ending}`);
  return gloss;
}

/**
 * A say word with its `bl-` word (permission-consent.md#permission: "On `-m` that person is the speaker, unless a `bl-`
 * word right after names someone else"): the speaker the reader supplies for a bare `v` on `-m` (a `speaker` party with
 * no ending of its own) is left unwritten; a named one who has the say, or the party a pair-reach say is given toward,
 * is its `bl-` word right after it.
 */
export function sayGloss(frame: MeaningFrame, tables: ClassifyTables, style: ListStyle): string {
  const word = gradedWord(frame, sayWord(frame, tables), tables);
  if (frame.party && frame.hosted) throw noRule("a say word with both a party and a hosted phrase");
  // The party left unwritten is the row's `implied` one (`word.family.say`), with no ending of its own.
  const implied = preferOf(SAY_ROW).implied;
  const named = implied !== undefined && frame.party?.kind === implied && !("values" in frame.party && frame.party.values) ? undefined : (frame.party ?? frame.hosted);
  return named ? unit([word, landmarkOf(named, tables, style)]) : word;
}

/**
 * The frame pairs a say word is in: one that covers another frame goes first in the body (frames-order.ts), else after
 * the outcome; an unordered pair is a gap, and so is a denied verb list whose denial the view does not show the say
 * word covering (`termOrder`, coversVerb).
 */
function checkPlace(view: MeaningReading, index: number): void {
  const says = (i: number): boolean => view.frames[i]?.family === "say";
  for (const [a, b] of view.unordered) if ((a === index || b === index) && !(says(a) && says(b))) throw noRule("a say word unordered against another frame");
  const verb = view.claim.verb;
  if (verb?.kind === "list" && verb.frames?.some((f) => f.family === "polarity") && !coversVerb(view, index)) {
    throw new Unrealized("missingValue", "a say word beside a denied verb: the view does not say which covers which");
  }
}

/**
 * True when the say word covers a frame on the verb (`termOrder`), as a denied verb list's denial (say-tense.md: "Put
 * permission before the verb and deny the act", `zazozon hwuvam vowurol vul`): it goes first in the body, before it.
 */
function coversVerb(view: MeaningReading, index: number): boolean {
  return (view.termOrder ?? []).some((pair) => pair.over === index && pair.term === "verb");
}

/** The say words' indices in the order they cover each other (clause.md#which-covers-which), else in text order. */
function sayOrder(view: MeaningReading, indices: readonly number[]): number[] {
  const rank = new Map(indices.map((i) => [i, 0]));
  for (const pair of view.order) if (rank.has(pair.over) && rank.has(pair.under)) rank.set(pair.under, rank.get(pair.under)! + 1);
  return [...indices].sort((a, b) => rank.get(a)! - rank.get(b)! || a - b);
}

// ── Frame realizers (frames.ts) ──

/** The `say` family: a say word, kept by index until the body is written. */
export function sayFrame(frame: MeaningFrame, index: number, slots: FrameSlots): boolean {
  if (frame.key !== "wordFamily:say") return false;
  slots.says.push(index);
  return true;
}

/**
 * The say words, written after the outcome (permission-consent.md#say-words: it "covers the whole clause"), each with
 * its `bl-` word, in the order they cover each other, or first in the body when one covers another frame
 * (frames-order.ts); a failed one leaves a placeholder.
 */
export function placeSays(slots: FrameSlots): string[] {
  const { view, tables } = slots;
  const late: string[] = [];
  for (const index of sayOrder(view, slots.says)) {
    const word = attempt(view.frames[index]!.key, () => (checkPlace(view, index), sayGloss(view.frames[index]!, tables, slots.writers.style)), PLACEHOLDER);
    if (word !== PLACEHOLDER && (coversLater(view, index) || coversVerb(view, index))) slots.early.push({ index, pieces: [word] });
    else late.push(word);
  }
  return late;
}

/** Say words, written after the outcome. */
export const SAY_FRAMES = frameEntry(["say"], sayFrame);
