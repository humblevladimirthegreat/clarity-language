/**
 * Who is at a place, for a closed `zual` a place hook bounds (row 92, `zexual blohahal vowurol.`). Its rule reads the
 * verbless claim that a member is there, `be(z(X),w(P))`. An act done at the place puts its doer there too: "`er` is
 * where something happens …: `zalazun vowurol er.` has Alazun already at the house, walking around in it"
 * (in-clause-hooks.md#hook-resume). So each such act T gets `placed(T, B)`, B the verbless claim of its doer, and B holds
 * where T does: never from a denied act, nor from a planned, seen or possible one, whose term holds only in its wrap.
 *
 * Only for the places a row 92 rule of the log or the question reads, so no other program grows. Only the three place
 * hooks: a path's landmark is where the act goes or comes from, and a purpose's is no place (hooks.md#extra-noun-intermediate).
 * An act with a time of its own puts its doer there then, which says nothing of the plain claim.
 */
import { splitAtom } from "./atom-text.js";
import type { Translator } from "./translate.js";
import type { Claim, Detail } from "./types.js";
import { hookParts } from "../forms/hook-members.js";
import { memberText } from "../forms/set-jobs.js";
import { ROLE, VOWEL } from "../grammar/jobs.generated.js";
import { invariant } from "../assert.js";
import { hookMembersOf } from "./looser.js";

export const PLACED_TITLE = "Who an act puts at a place that bounds an *everyone* (row 92).";
export const LOOSER_TITLE = "Who is near for being at it, where a looser hook bounds an *everyone* (row 92).";

/** Whether a hook's detail names the place an act is done at: *in*, *on* or *at* its landmark, or the zone round it. */
export function isPlaceHook(detail: Detail): boolean {
  const members = hookMembersOf(detail.words[0]);
  if (detail.key !== "hookJob:extraNoun" || !members) return false;
  const { column } = hookParts(members);
  return column === VOWEL.open || column === VOWEL.openFront || column === VOWEL.front;
}

/** Whether a detail leaves the act done, there and now: a plain adverb, or a word that puts someone beside a phrase. */
const leavesDone = (d: Detail): boolean => isPlaceHook(d) || d.key === "lexReading:sameRole" || (d.key === "unit:adverb" && d.words.every((w) => !w.overlay));

/** Whether a claim says that one doer does a plain act at a place. */
function doneThere(claim: Claim): boolean {
  const { verb, roles, details } = claim;
  return verb?.kind === "thing" && !verb.frames?.length && !!roles.subject && roles.subject.kind !== "list" && details.some(isPlaceHook) && details.every(leavesDone);
}

/** The section: whoever stands in the exact relation to a landmark stands in the looser one a bound reads ({@link Translator.looser}). */
export function looserSection(tr: Translator): string[] {
  return [...tr.looser].flatMap(([near, at]) => {
    const [head, body] = [near, at].map((d) => `be(Z,w(${d}))`);
    return [`holds(${head}) :- holds(${body}).`, `fired(looser,${head}) :- holds(${body}).`, `used(looser,${head},${body}) :- holds(${body}).`];
  });
}

/** The section: a `placed(T, B)` fact for each act of the log at a place {@link Translator.places} holds, and their one rule with its trace. */
export function placedSection(tr: Translator): string[] {
  if (!tr.places.size) return [];
  const subject = `${memberText("form.roleLetter", ROLE.subject)}(`;
  const facts: string[] = [];
  for (const [text, { claim }] of tr.terms) {
    if (!doneThere(claim)) continue;
    const { args } = splitAtom(text);
    const who = args.find((a) => a.startsWith(subject));
    const details = args.at(-1);
    invariant(who !== undefined && details !== undefined, () => `an act at a place with no doer or no place: ${text}`);
    for (const place of splitAtom(details).args) if (tr.places.has(place)) facts.push(`placed(${text},be(${who},w(${place}))).`);
  }
  if (!facts.length) return [];
  const body = "holds(T), placed(T, B)";
  return [`holds(B) :- ${body}.`, `fired(placed, B) :- ${body}.`, `used(placed, B, T) :- ${body}.`, ...facts];
}
