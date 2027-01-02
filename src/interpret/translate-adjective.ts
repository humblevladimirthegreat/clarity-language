/** The translator's side of the words right before an adjective (adjective-words.ts): which of them a sentence may have, and the term each gives its adjective. */
import { memberText } from "../forms/set-jobs.js";
import { ROLE } from "../grammar/jobs.generated.js";
import { adjectiveWord, type AdjectiveWord, type Seat } from "./adjective-words.js";
import { noteAbility } from "./translate-ability.js";
import { plainLabel } from "./translate-body.js";
import { pool as poolClaim } from "./translate-conditions.js";
import { claimTerms, termDetails } from "./translate-helpers.js";
import { gradeOf } from "./translate-marks.js";
import { noteStage } from "./translate-phase.js";
import { propertySakes } from "./translate-sake.js";
import { wrapText, type Ctx } from "./translate-types.js";
import type { Translator } from "./translate.js";
import type { Claim, Detail, Reading, Term } from "./types.js";
import { marginOf } from "./value.js";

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

/**
 * What a predicate adjective's term holds beside its kind, `kd(K, w(D, ..))`, so that `match()` compares it: the whole
 * adjective under a word of adjective-words.ts, or the words that grade it. A degree word (`welazem guzemel`) says more
 * than the adjective, and a likeness only the match (relations.md#likeness); row 94's *almost* and *barely*
 * (`zazozon wruwul gonumul.`) and *sort of* (very-and-slightly.md#grading-a-quality) say less.
 */
export function wordDetails(d: Detail): Detail[] {
  if (d.key !== "slot:adj" || d.hosted) return [];
  return adjectiveWord(d)?.at.listed ? [d] : (d.details ?? []).filter((l) => l.key === "slot:likeness" || l.key === "slot:nextDescriber" || marginOf(l));
}

/**
 * The label a name's `/ɡ/` adjective says, with the words before it, as the one predicate of a verbless claim has them
 * (`zazozon welazem guzemel.`); undefined where the adjective hosts a landmark or has a word the solver does not read.
 */
export function adjectiveLabel(d: Detail): Extract<Term, { kind: "thing" }> | undefined {
  const label = plainLabel({ ...d, details: undefined, frames: undefined });
  const word = adjectiveWord(d);
  if (!label || (d.frames?.length && !word)) return undefined;
  // A landmark of a likeness, and what else grades the adjective, has no row on a name.
  return word || (d.details ?? []).every((x) => wordDetails(d).includes(x)) ? { ...label, details: [d] } : undefined;
}

/**
 * What an adjective of the thing `t`, written `text`, says of it beside the clause it stands in (`zazozon wuvum guzemel
 * vezuvel.`), as the verbless claim of it does (`zazozon wuvum guzemel gelazem gal.`): `isa(Name, K)`, K with the words
 * before the adjective ({@link wordDetails}). With *can* it is row 61's `able(V, T)`, T the act of a quality
 * (can-and-cant.md#can-xa) or the label of a role word. `act` is T, and `atom` what is so.
 */
export function adjectiveClaim(tr: Translator, t: Extract<Term, { kind: "thing" }>, text: string, d: Detail, ctx: Ctx): { atom: string; act: string; claim: Claim } | undefined {
  const label = adjectiveLabel(d);
  if (!label) return undefined;
  const term = adjectiveWord(d)?.term;
  const one: Claim = { roles: { subject: t }, predicate: [label], details: [] };
  if (!term || term === "beside" || term.kind !== "ability") {
    const act = `isa(${text},${tr.kind(label, memberText("form.roleLetter", ROLE.adjective), ctx)})`;
    return { atom: act, act, claim: one };
  }
  const claim: Claim = d.values["built"] === "role" ? one : { ...one, verb: { ...label, details: [], frames: d.frames! }, predicate: [] };
  const own: Ctx = { ...ctx, wrap: term, subst: new Map([...ctx.subst, [t, { text }]]) };
  noteAbility(tr, claim, term, own);
  const act = tr.claim(claim, own);
  return { atom: wrapText(term, act), act, claim };
}

/** A claim without the word before one of its predicate adjectives, for each that has one, with the word. */
const wordlessClaims = (claim: Claim): { word: AdjectiveWord; claim: Claim }[] =>
  claim.predicate.flatMap((p, i) => (p.kind !== "thing" ? [] : p.details.flatMap((d, j) => {
    const word = adjectiveWord(d);
    if (!word?.at.listed) return [];
    const one: Term = { ...p, details: p.details.map((x, k) => (k === j ? { ...x, frames: undefined } : x)) };
    return [{ word, claim: { ...claim, predicate: claim.predicate.map((x, k) => (k === i ? one : x)) } }];
  })));

/**
 * What a word before a predicate adjective brings beside `text`, the term of `claim`, wherever that holds: the denial of
 * the adjective where the word denies it, and the term the same word on the clause writes, which a question with it there
 * asks for (`zazozon wuvum guzemel gelazem gal.`, then `zazozon huvum guzemel.`). `member` is the claim about one member of
 * a list, whose adjective that list may hold.
 */
export function wordRows(tr: Translator, reading: Reading, text: string, claim: Claim, ctx: Ctx, member?: Claim): void {
  const members = member && wordlessClaims(member);
  for (const [i, { word, claim: bare }] of wordlessClaims(member ? { ...claim, predicate: member.predicate } : claim).entries()) {
    const plain: Ctx = { ...ctx, choice: false, gate: undefined };
    const said = tr.w(ctx, text);
    const lead = [{ atom: `holds(${said})`, premise: said }];
    const own = tr.claim(bare, ctx);
    const as = members?.[i]?.claim ?? bare;
    if (word.plain === "denied") {
      tr.fromRow(plain, 1, { values: { T: own }, lead, sign: -1, wrap: (t) => tr.w(ctx, t) });
      poolClaim(tr, reading, own, as, -1);
    }
    if (word.term === "beside") continue;
    if (word.term.kind !== "word") tr.rule(plain, tr.w(ctx, wrapText(word.term, own)), lead);
    // A question asks for a marker by the rule of a sentence that says it outright (solve-questions.ts `statesRule`).
    else if (word.term.marker) tr.rule(plain, tr.w(ctx, own), ctx.out.includes(`holds(${said}) :- on(${ctx.id}).`) ? [] : lead, word.term.marker);
    if (word.term.kind === "phase") noteStage(tr, reading, word.term.name, { text: own, claim: as }, ctx.id);
  }
}

/** An adjective's term `plain` under the word before it, `still("guzemel")`, with the word's grade around it, `settled(still(..))`. */
export function wordText(word: AdjectiveWord | undefined, plain: string): string {
  if (!word || word.term === "beside") return plain;
  const text = word.term.kind === "word" ? `${word.term.functor}(${plain})` : wrapText(word.term, plain);
  return (word.graded ? gradeOf(word.frame, text) : undefined) ?? text;
}
