/**
 * A `/th/` resume of a hinge (resume-sense.md#how-english-approximates-r: "`thoher` after `thohem` is the same condition
 * again"): the frame the scope stage filed as a plain stance word (`slot:stance`) is the hinge again, with the same condition.
 * A relation word's resume (`hewer` after `hewem`, `habar` after `habam`) is its detail again, with its noun, the same way.
 */
import { classOf } from "./classes.js";
import { firstResumed, frameOf, link, wordKey, wordValues, type Here } from "./read-context.js";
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

/** The kinds of a relation word's detail (relations.md, of-relations.md, locative-relations.md), a time hinge's among them. */
const RELATIONS: ReadonlySet<string> = new Set(["likeness", "relation", "place", "time"]);

/** Keeps a relation word's detail with the noun or the sentence it hosts, for the word's resume ({@link relationAgain}). */
export function keepRelation(detail: Detail, here: Here): void {
  const word = detail.words[0];
  if (word && detail.hosted && RELATIONS.has(detail.kind)) here.ctx.relations.set(word, detail);
}

/**
 * A relation word's resume on the same letter (`hewer` after `hewem blazozon`, `habar` after `habam blerulal`) is that
 * relation again: "A relation word's resume includes the noun it had" (resume-sense.md#how-english-approximates-r). Its
 * detail is the first one's on the resume's own word, with the one term for the noun. The `/w/` words before the first
 * are other words, so they stay behind, as `welazem` does where `gugowur` resumes `welazem gugowul`. Undefined for any
 * other word, a resume under another letter included (`gewer` after `hewem`: say-people-places.md).
 */
export function relationAgain(word: LexWord, here: Here): Detail | undefined {
  if (word.ending !== ENDING.resume || word.family.kind !== "content" || word.overlay) return undefined;
  const first = firstResumed(word, here.ctx);
  const said = first && first.pos === word.pos ? here.ctx.relations.get(first) : undefined;
  if (!first || !said) return undefined;
  // A SHARED word's job and a collective's `-x` are of the place and the word they stand on.
  const { role: _role, plural: _plural, ...values } = said.values;
  return { kind: said.kind, construction: said.construction, key: said.key, anchor: said.anchor, words: [word], resumes: first, values: { ...values, ...wordValues(word) }, hosted: said.hosted! };
}
