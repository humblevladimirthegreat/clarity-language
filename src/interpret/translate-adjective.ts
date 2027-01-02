/** The translator's side of the words right before an adjective (adjective-words.ts): which of them a sentence may have, and the term each gives its adjective. */
import { adjectiveWord, type AdjectiveWord, type Seat } from "./adjective-words.js";
import { claimTerms, termDetails } from "./translate-helpers.js";
import { gradeOf } from "./translate-marks.js";
import { propertySakes } from "./translate-sake.js";
import { wrapText } from "./translate-types.js";
import type { Claim, Detail, Reading, Term } from "./types.js";

/** Where an adjective of `t` stands in its claim. A denial of the one thing said (`gwuzaruyoxam gum`) is about that thing. */
function seatOf(claim: Claim, t: Term): Seat {
  const list = claim.predicate.find((p) => p.kind === "list" && claimTerms({ roles: {}, predicate: [p], details: [] }).includes(t));
  if (!list && !claim.predicate.includes(t)) return "noun";
  const one = !claim.verb && claim.predicate.length === 1 && (list?.kind !== "list" || (list.members.length === 1 && list.parts.length === 1));
  return one ? "said" : "listed";
}

/** Whether the word before the adjective `d` of `t` is one the solver reads there. `own`: the reading is written by itself, and not as a condition, an item or a step. */
export function readsWord(reading: Reading, t: Term, d: Detail, own: boolean): boolean {
  const reach = adjectiveWord(d)?.at[seatOf(reading.claim, t)];
  if (reach === "itself") return own && termDetails(t).length === 1;
  return reach === "plain" ? own && propertySakes(reading) : reach === "every";
}

/** An adjective's term `plain` under the word before it, `still("guzemel")`, with the word's grade around it, `settled(still(..))`. */
export function wordText(word: AdjectiveWord | undefined, plain: string): string {
  if (!word || word.term === "beside") return plain;
  const text = word.term.kind === "word" ? `${word.term.functor}(${plain})` : wrapText(word.term, plain);
  return (word.graded ? gradeOf(word.frame, text) : undefined) ?? text;
}
