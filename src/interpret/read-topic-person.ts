/** Whom or what a topic word sets as the topic (topic.md#topic, row `resolve.topic.bound`). */

import { pronounRoot } from "../parse/pronoun-parts.js";
import type { LexWord } from "../parse/types.js";
import { termValues, type Ctx, type Here } from "./read-context.js";
import type { Term } from "./types.js";
import { ENDING, ROLE } from "../grammar/jobs.generated.js";

/**
 * A person topic word (`xuwen`, `xawan`, `xayan`) fixes the topic to that person, or the address set, when it is set
 * (topic.md#topic: "The topic is fixed to that person (or the address set) at the moment it is set, so it is still the
 * same person when the other speaker takes a turn"). Its term is a speaker, listener or *we* term of the word, one per
 * word, which the topic pronoun resolves to; `xeyen` (people in general) and a group (`xawanx`) stay a plain topic word.
 * The term is made by whichever comes first, the topic pronoun in the topic word's own sentence or the topic word's link.
 */
export function personTopicTerm(word: LexWord, ctx: Ctx): Term | undefined {
  const known = ctx.terms.get(word);
  if (known) return known;
  const family = word.family;
  if (family.kind !== "content" || word.ending !== ENDING.named || word.plural || family.roots.length !== 1) return undefined;
  const root = family.roots[0];
  const term: Term | undefined =
    root === pronounRoot("speaker")
      ? { kind: "speaker", word, values: termValues(word) }
      : root === pronounRoot("listener")
        ? { kind: "listener", word, values: termValues(word) }
        : root === pronounRoot("youAndMe")
          ? { kind: "we", word }
          : undefined;
  if (term) ctx.terms.set(word, term);
  return term;
}

/**
 * The word whose thing the topic is: the topic word, or for a return (`xodozer`, `xazozor`) the word it goes back to
 * (topic.md#topic-return: "the return picks up something already in play"). A return with adjectives has a term of its
 * own, that noun resumed and described (`topicDetails`). Undefined with no topic.
 */
export function topicNoun(word: LexWord | undefined, ctx: Ctx): LexWord | undefined {
  const back = word?.pos === ROLE.joiner && word.ending === ENDING.resume && !ctx.terms.has(word) ? ctx.anaphors.get(word)?.antecedent : undefined;
  return back ? topicNoun(back, ctx) : word;
}

/**
 * The topic word's term kept in the `people` of the reading that sets it, so the topic pronoun in a later turn, whoever
 * speaks it, is written as the person of the turn that set the topic (topic.md#topic-pronoun: "After `xawan` *now, about
 * you*, both speakers say `zalen` for the same person").
 */
export function personTopic(word: LexWord, here: Here): void {
  const term = personTopicTerm(word, here.ctx);
  if (term) (here.reading.people ??= new Map()).set(term, here.reading.id);
}
