/**
 * A `/th/` resume of a hinge (resume-sense.md#how-english-approximates-r: "`thoher` after `thohem` is the same condition
 * again"): the frame the scope stage filed as a plain stance word (`slot:stance`) is the hinge again, with the same condition.
 * A time hinge's resume (`habar` after `habam`) is its claim's time detail again, the same way.
 */
import { classOf } from "./classes.js";
import { firstResumed, frameOf, link, wordKey, type Here } from "./read-context.js";
import type { Detail, Frame } from "./types.js";
import type { Clause, LexWord } from "../parse/types.js";
import { ENDING, ROLE } from "../grammar/jobs.generated.js";

/**
 * A resumed ability word (`hodaxor`, `vodaxor`): with `-r` the `oda` word "resumes an earlier one, as `vowuroxar`
 * resumes a verb: it is the same activity, still not named" (can-and-cant.md#ability-fallback). The resolve stage binds
 * it as any `-r` content word, to the latest word with its whole stem (the ability vowel included); its reading gets
 * that bind's link, which row 61 reads for the activity.
 */
export function resumedAbility(word: LexWord, here: Here): void {
  if (word.reading !== "ability" || word.ending !== ENDING.resume) return;
  const bind = here.ctx.anaphors.get(word);
  if (bind?.antecedent) here.reading.links.push(link("anaphor", `anaphor:${bind.kind}`, [word], { bind }));
}

/** The `bl-` word a `/th/` word hosts in the clause it stands in, where it hosts one. */
function hostedWord(word: LexWord, here: Here): LexWord | undefined {
  for (const clause of here.ctx.scopes.keys() as Iterable<Clause>) {
    for (const unit of clause.units) if (unit.kind === ROLE.adverb && unit.unit.word === word) return unit.unit.hosted?.bound;
  }
  return undefined;
}

/**
 * A `/th/` content resume (`thoher`) whose antecedent is a hinge (`thohem blerulal`) is that hinge again: its frame takes
 * the hinge's key, family and values, and hosts the hinge's own condition term, one place for the condition.
 */
export function resumedHinge(frame: Frame, word: LexWord, here: Here): void {
  if (frame.key !== "slot:stance" || word.ending !== ENDING.resume || word.family.kind !== "content" || word.overlay) return;
  const first = firstResumed(word, here.ctx);
  if (!first?.overlay) return;
  const key = wordKey(first);
  if (classOf(key)?.cls !== "frame:hinge") return;
  const bound = hostedWord(first, here);
  const hosted = bound ? here.ctx.terms.get(bound) : undefined;
  if (!hosted) return;
  const hinge = frameOf(key, first, here);
  Object.assign(frame, { family: hinge.family, construction: hinge.construction, key, anchor: hinge.anchor, values: hinge.values, hosted });
}

/**
 * A `/h/` content resume (`habar`) whose antecedent is a time hinge (`habam blerulal`) is that hinge again: the hinge's
 * own detail on the resume's word, with the hinge's one term for its time. Undefined for a resume of any other word.
 */
export function resumedTimeHinge(word: LexWord, here: Here): Detail | undefined {
  if (word.pos !== ROLE.adverb || word.ending !== ENDING.resume || word.family.kind !== "content" || word.overlay) return undefined;
  const first = firstResumed(word, here.ctx);
  const hinge = first && here.ctx.timeHinges.get(first);
  return hinge && { ...hinge, words: [word], resumes: first, values: { ...hinge.values, ending: ENDING.resume } };
}
