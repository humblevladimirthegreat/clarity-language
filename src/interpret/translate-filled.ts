/**
 * Row 108 (questions.md#fill-ask, fill-ask-jobs.md#short-replies): the answer to a fill question. The reader gives an
 * answer as the question's own sentence with its blank filled (`replyReader`, reply-clause.ts; `rebuildReplies`,
 * read-reply.ts), so the answer is a claim of its own, which the other rows write as they write the full sentence:
 * *Who walks? Azozon.* says that Azozon walks, and nothing of anyone else. The link to the question adds no term.
 */
import { SERIES } from "../grammar/jobs.generated.js";
import { carriedOf } from "./reply-record.js";
import type { Link, Reading } from "./types.js";

/**
 * Whether a link's blank asks which one ranks highest (`zor`, fill-ask-roles.md#fill-ask-arity). An answer names the
 * one that does, and its claim says nothing of a rank.
 */
const asksForRank = (link: Link): boolean => link.words.some((word) => word.family?.kind === "joinMarker" && word.family.series === SERIES.rankMore);

/** Whether an answer says an act, what someone is like or a place of them: a lone noun or number the reader puts in no sentence says nothing of anyone. */
const saysOf = ({ claim }: Reading): boolean => !!claim.verb || claim.predicate.length > 0 || claim.details.some((d) => d.key === "hookJob:extraNoun");

/**
 * The link of an answer to the question it answers, where the answer's claim says all that the two say together: it is
 * that question's sentence with the blank filled, or a full sentence with no verb (*Azozon is at the house.*). Any other
 * answer's link stays unread, so the answer is reported and claims nothing: the one that ranks highest, and a number the
 * reader puts in no blank (*how big? Three.*: no `/w/` word is a plain number).
 */
export function filledAnswer(reading: Reading): Link[] {
  if (!saysOf(reading)) return [];
  const from = carriedOf(reading)?.from;
  return reading.links.filter((link) => link.kind === "answer" && (from === undefined || (link.to === from && !asksForRank(link))));
}
