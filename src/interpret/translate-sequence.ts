/**
 * The time of a denied step of a sequence (clause-sequence.md#clause-sequence, sentence-linkers.md#sentence-linkers).
 *
 * *He sang, and then he didn't* tells "both things", and one does not deny the other: its denial is about its own place
 * in the sequence. So a denied step whose act another step claims is denied at a time of its own, a detail of the denied
 * claim, and a question about the act still finds the step that claims it. Beside no such step a denial stays plain, so
 * *he sits, and then he doesn't walk* still answers *does he walk?* with *no*.
 */
import { ENDING, SERIES } from "../grammar/jobs.generated.js";
import { CLAIM_ROLES } from "./claim-roles.js";
import { match } from "./match.js";
import { negativeBody, replaceTerm, statementAct } from "./translate-helpers.js";
import type { Translator } from "./translate.js";
import type { Claim, Detail, Link, Reading, Term } from "./types.js";
import type { LexWord } from "../parse/types.js";

/**
 * The link that puts a sentence in time beside the one before it: *next* (`xevewom`), which `xan` and `xun` at the start
 * of a sentence are in its normal form ("links back to the last one as `xevewom` does", sentence-linkers.md
 * #sentence-linkers; normalize.ts), or *before that* (`xuon`).
 */
const timeLink = (reading: Reading): Link | undefined => reading.links.find((l) => l.key === "unit:linker" && !!l.to && (l.values?.["gloss"] === "next" || l.values?.["series"] === SERIES.rankLess));

/** When `xuon` puts its sentence: before what the sentence it links to says (*before that*). */
export const beforeThat = (reading: Reading): Link | undefined => {
  const l = timeLink(reading);
  return l?.values?.["series"] === SERIES.rankLess ? l : undefined;
};

/**
 * The time a linking word gives its clause, as a detail of the clause's claim. The word points to the sentence it links
 * to, whose claim {@link Translator.term} writes for it; inside one sentence it points to none.
 */
export function timeOf(word: LexWord, anchor: string): Detail {
  return { kind: "time", construction: "unit:linker", key: "unit:linker", anchor, words: [word], values: {}, hosted: { kind: "pronoun", word } };
}

/** A step of a sequence: the clauses it claims, and the word that links it to the step before it in the same sentence. */
type Step = { clauses: Reading[]; word?: LexWord | undefined };

/** The steps a clause or a list of clauses tells: each item of a `xan` or `xun` list, and an *and* list's clauses as one. */
function stepsIn(term: Term): Step[] {
  if (term.kind === "clause") return term.reading.claim.clauses ? stepsIn(term.reading.claim.clauses) : [{ clauses: [term.reading] }];
  if (term.kind !== "list" || term.values["series"] !== SERIES.and) return [];
  const members = term.members.map(stepsIn);
  if (term.values["ending"] !== ENDING.named) return [{ clauses: members.flat().flatMap((s) => s.clauses) }];
  return members.flatMap((steps, i) => steps.map((s, j) => (i && !j ? { ...s, word: term.join } : s)));
}

const stepsOf = (sentence: Reading): Step[] => (sentence.claim.clauses ? stepsIn(sentence.claim.clauses) : [{ clauses: [sentence] }]);

/** The sentences of a sequence that `sentence` is in, in order: each linked to the one before it by {@link timeLink}. */
function sequenceOf(tr: Translator, sentence: Reading): Reading[] {
  const out = [sentence];
  for (let l = timeLink(sentence); l; ) {
    const before = tr.byId.get(l.to!);
    if (!before || out.includes(before)) break;
    out.unshift(before);
    l = timeLink(before);
  }
  for (let at = tr.sentences.indexOf(sentence); at >= 0; at++) {
    const after = tr.sentences[at + 1];
    if (!after || timeLink(after)?.to !== out.at(-1)!.id) break;
    out.push(after);
  }
  return out;
}

/** What `claim` says of each one its *and* lists name, and of `asked`'s own people where it speaks of everyone. */
function saidOfEach(claim: Claim, asked: Claim): Claim[] {
  return CLAIM_ROLES.reduce<Claim[]>((claims, role) => {
    const list = claim.roles[role];
    if (list?.kind !== "list") return claims;
    const { series } = list.values;
    const who = asked.roles[role];
    const each = series === SERIES.and ? list.members : series === SERIES.everythingBut && who && !list.sharedDetails?.length ? [who] : [];
    return claims.flatMap((c) => each.map((m) => replaceTerm(c, list, m)));
  }, [claim]);
}

/** The frames a step can have and still say outright that something happened. */
const PLAIN: ReadonlySet<string> = new Set(["slot:newMember", "edge:vocative", "overlay:evidential:stance", "joinSeries:everythingBut"]);

/** Whether a step says outright that something happened: no question, denial or word that takes something back. */
const claimsPlainly = (step: Reading): boolean => step.frames.every((f) => statementAct(f) || PLAIN.has(f.key)) && !negativeBody(step.claim) && !step.stanceLists?.length;

/** What a step says didn't happen: the claim its one denial denies (`vul`), or the claim of a bare *never* (`hal`). */
function deniedClaim({ claim, frames }: Reading): Claim | undefined {
  const denial = negativeBody(claim);
  if (denial) return replaceTerm(claim, denial, denial.members[0]!);
  const never = frames.some((f) => f.key === "lexReading:restrictor" && f.values["series"] === SERIES.and && f.values["ending"] === ENDING.concrete && !f.hosted && !f.occasions?.length);
  return never ? claim : undefined;
}

/** The time of its own that `reading`, a denied step of a sequence, is denied at, where another step claims its act. */
export function deniedStepTime(tr: Translator, reading: Reading): Detail | undefined {
  const asked = deniedClaim(reading);
  if (!asked) return undefined;
  const sentence = tr.byId.get(reading.id.split("/")[0]!);
  if (!sentence) return undefined;
  const sequence = sequenceOf(tr, sentence);
  const steps = sequence.flatMap(stepsOf);
  const own = steps.findIndex((s) => s.clauses.includes(reading));
  if (own < 0 || steps.length < 2) return undefined;
  // A discourse hook says itself what the denial does to the claim it points to (*except Alazun*, *instead*).
  const hooked = (other: Reading): boolean => reading.links.some((l) => l.kind === "discourse" && l.to === other.id);
  const answers = (other: Reading): boolean =>
    claimsPlainly(other) && !hooked(other) && saidOfEach(other.claim, asked).some((said) => match(asked, said, { querySite: tr.site(reading.id), targetSite: tr.site(other.id), switches: {}, lexicon: tr.options.lexicon }) !== undefined);
  if (!steps.some((step, i) => i !== own && step.clauses.some(answers))) return undefined;
  const link = timeLink(sentence) ?? sequence.slice(sequence.indexOf(sentence) + 1).map(timeLink).find((l) => l);
  const word = steps[own]!.word ?? link?.words[0] ?? steps[own + 1]?.word;
  return word && timeOf(word, "clause-sequence.md#clause-sequence");
}
