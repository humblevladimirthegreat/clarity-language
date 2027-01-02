/**
 * The new nouns a question brings in itself (docs/meta/solver-jobs.md): who of the talk is such a one, by whatever
 * sentences say so, and one thing for each noun in every part of the question.
 */
import { CLAIM_ROLES } from "./claim-roles.js";
import { type Model } from "./solve-clingo.js";
import { splitAtom } from "./atom-text.js";
import { ELSE } from "./translate-closed.js";
import type { Translation } from "./translate-types.js";
import type { Claim, ReadingId } from "./types.js";
import { memberText } from "../forms/set-jobs.js";
import { isPlural } from "./value.js";

/** How the program's term for a new noun of the question starts. */
export const ownNoun = (qid: ReadingId | undefined): string => `nm(${JSON.stringify(qid)},`;

/** The question's own new nouns that a text speaks of. */
export function ownNounsIn(text: string, qid: ReadingId | undefined): string[] {
  const out = new Set<string>();
  const start = ownNoun(qid);
  for (let at = text.indexOf(start); at >= 0; at = text.indexOf(start, at + 1)) out.add(text.slice(at, text.indexOf(")", at) + 1));
  return [...out];
}

/** Whether a text is one thing or person of the talk: not a mere kind, not the kind itself, no group, nor whoever the log does not name. */
export const isOne = (translation: Translation, text: string): boolean => text.startsWith("nm(") || (translation.individuals.has(text) && text !== ELSE && !/^(?:kind|we)\(|^we$/.test(text));

/** The facts the question's own noun brings in: its kind, its count and its details, or undefined when one waits on something else. */
function broughtBy(translation: Translation, qid: ReadingId, noun: string): string[] | undefined {
  const on = ` :- on(${JSON.stringify(qid)}).`;
  const facts = [...(translation.witnesses.get(qid)?.keys() ?? [])].filter((line) => !/^(?:fired|used)\(/.test(line) && line.includes(noun));
  return facts.length && facts.every((line) => line.endsWith(on)) ? facts.map((line) => line.slice(0, -on.length)) : undefined;
}

/**
 * The facts by which someone of the talk is what the question's own noun is, as conclusions of the program, or
 * undefined: *Alazun is a police officer* makes Alazun one a question about *a police officer* may be about.
 */
export function isSuch(model: Model, translation: Translation, qid: ReadingId, noun: string, who: string): string[] | undefined {
  if (!isOne(translation, who) || who.startsWith(ownNoun(qid))) return undefined;
  // *Some police officers* is more than one (plurality.md#plural), and `who` is one.
  const term = translation.individuals.get(noun);
  if (term?.kind === "thing" && isPlural(term)) return undefined;
  const facts = broughtBy(translation, qid, noun)?.map((fact) => fact.replaceAll(noun, () => who));
  return facts?.every((fact) => model.atoms.has(fact)) ? facts.map((fact) => (fact.startsWith("holds(") ? fact.slice("holds(".length, -1) : fact)) : undefined;
}

/**
 * What the question asks but of the nouns that a held atom says of someone who is such a one ({@link isSuch}): the claim
 * without them, and the facts that make each one it. Undefined when the atom has no such person.
 */
export function askedOfSuch(model: Model, translation: Translation, qid: ReadingId, asked: { text: string; claim: Claim }, held: string): { claim: Claim; facts: string[] } | undefined {
  const [a, h] = [splitAtom(asked.text), splitAtom(held)];
  const nouns = ownNounsIn(asked.text, qid);
  const roles = { ...asked.claim.roles };
  const facts: string[] = [];
  for (const role of CLAIM_ROLES) {
    const letter = memberText("form.roleLetter", role);
    const noun = nouns.find((n) => a.args.includes(`${letter}(${n})`));
    const filled = noun && h.args.find((arg) => arg.startsWith(`${letter}(`));
    const who = filled && splitAtom(filled).args[0];
    const such = who && isSuch(model, translation, qid, noun, who);
    if (!such) continue;
    delete roles[role];
    facts.push(...such);
  }
  return facts.length ? { claim: { ...asked.claim, roles }, facts } : undefined;
}

/**
 * What a held atom says where the asked one speaks of `noun`, or undefined where it does not show it. An event named by a
 * noun alone (`hahom blezuvel`, *so that there is sleep*) is written by its kind, `ezuve`, where the question's own is
 * `isa(noun, ezuve)`, so there the one it has is that event's, `one(ezuve)`.
 */
function filler(asked: string, held: string, noun: string): string | undefined {
  if (asked === noun) return held;
  const [a, h] = [splitAtom(asked), splitAtom(held)];
  if (a.name === "isa" && a.args[0] === noun && h.name !== "isa") return `one(${held})`;
  const i = a.args.findIndex((arg) => arg.includes(noun));
  if (i < 0) return undefined;
  // A role is found by its letter, since an atom that says more has more of them; anything else by its place.
  const role = /^[a-z]\(/.exec(a.args[i]!)?.[0];
  const arg = role ? h.args.find((x) => x.startsWith(role)) : h.args[i];
  return arg === undefined ? undefined : filler(a.args[i]!, arg, noun);
}

/** The hits of one part of a question, with who each held atom has in place of a new noun. */
type Shared = { yes: string[]; who?: Map<string, [noun: string, who: string][]> | undefined };

/** Whether a text is a kind of thing (`odoze`, *a dog*), which a denial has for every one of them. */
const isKind = (translation: Translation, text: string): boolean => !translation.individuals.has(text) && text !== ELSE && !/^(?:nm|kind|we|one)\(|^we$/.test(text);

/**
 * One thing for a new noun in every part that speaks of it: *does a dog walk and sit?* asks for one dog that does both.
 * So of what is held of each part, only the atoms with someone all the parts have in its place count, and none with a
 * mere kind there. A denial of the kind (*no dog sits*) is of each of them, so it goes with whoever the others have.
 */
export function keepOne(translation: Translation, parts: readonly { asked: string; hits: Shared }[], noun: string): void {
  const who = (asked: string, held: string): string | undefined => {
    const x = filler(asked, held, noun);
    return x === undefined ? undefined : x.startsWith("one(") || isOne(translation, x) ? x : held.startsWith("neg(") && isKind(translation, x) ? "any" : undefined;
  };
  const found = parts.map(({ asked, hits }) => new Set(hits.yes.flatMap((held) => who(asked, held) ?? [])));
  const named = found.filter((one) => !one.has("any"));
  const same = named.length ? named.reduce((all, one) => all.intersection(one)) : found.reduce((all, one) => all.union(one), new Set<string>());
  for (const { asked, hits } of parts) {
    const of = new Map(hits.yes.flatMap((held) => { const x = who(asked, held); return x === "any" || same.has(x ?? "") ? [[held, x!] as const] : []; }));
    hits.yes = [...of.keys()];
    hits.who ??= new Map();
    for (const [held, x] of of) if (x !== "any") hits.who.set(held, [...(hits.who.get(held) ?? []), [noun, x]]);
  }
}
