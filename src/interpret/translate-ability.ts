/**
 * Row 61, the ability row (can-and-cant.md#ability, #ability-fallback): *can* / *can't* wraps the claim it covers,
 * `able(V, T)` with `V` the ability vowel by its job (`open` can, `back` can't for now, `front` can't yet, `close` never) and no `holds(T)`,
 * since an ability claims no act. It reads normal readings (normalize.ts), so each claim comes in one spelling: the vowel
 * in the verb (`zazozon vozuyexul.`, and a verbless claim's one plain quality, `zazozon gozuyexal.`), `oda` on `/h/`
 * over the clause (`zazozon hodaxol dodozel vowurol.`), and the vowel on an adjective, whose detail is then
 * `able(V, Adj)` (`zazozon dogozel guzemexal vayebel.`, as `oda` on `/w/` before `guzemel`). With no verb, `hodaxol`
 * names no activity: `T` is `act(unnamed(Id), ..)`, an activity new to the reading, which answers no question about a
 * named act. A role word with the vowel (`zalazun gwuzaruyoxam.`) has no verb form: the verbless claim is
 * `able(V, isa(X, K))`. A stated quality gives *can* of its verb form (`asact(Q, A)`, {@link qualityForm}). A denied
 * *can* (`zazozon vozuyexal vul.`, {@link deniedAbility}) is row 2's denial of the ability, `neg(able(V, T))`, and marks
 * its act `unable(T)`, which a stated act then gives no *can* of, so the two never clash.
 *
 * A program with an ability term gets the row's own section: the clashes that hold at any time, and *a stated act gives
 * `able(open, T)`*, over the domain `abl(T)`, one fact per act an ability term names (a question's included), so the
 * entailment never nests `able(open, able(open, ..))`. An act stated with more said of it (`zazozon vowurol han.`) is
 * still the act, so it gives *can* of the act too ({@link fullerActs}).
 */
import { rowRules } from "./translate-rows.js";
import { claimTerms, replaceTerm, seamVowelOf, str, termFrames } from "./translate-helpers.js";
import { denies } from "./translate-steps.js";
import { match } from "./match.js";
import { siteTable } from "./translate-hinge-members.js";
import { readingFrames } from "./translate-frames.js";
import { only } from "./translate-holder.js";
import { VOWEL } from "../grammar/jobs.generated.js";
import type { VowelJob } from "../forms/vowel-parts.js";
import type { Ctx, Frames, Why, Wrap } from "./translate-types.js";
import type { ListTerm } from "./steps.js";
import type { Translator } from "./translate.js";
import type { Claim, Detail, Frame, Link, Reading, ReadingId, Term } from "./types.js";

export type AbilityWrap = Extract<Wrap, { kind: "ability" }>;

/** The four ability vowels. */
const VOWELS: ReadonlySet<string> = new Set([VOWEL.open, VOWEL.back, VOWEL.front, VOWEL.close]);

const vowelOf = (f: Frame): VowelJob | undefined => {
  const vowel = seamVowelOf(f, "stanceVowel");
  return vowel && VOWELS.has(vowel) ? vowel : undefined;
};

/**
 * The denial of the claim's one verb or predicate word (`vozuyexal vul`, `gwuzaruyoxam gum`): a `u` list of one item, the
 * claim's only list. "Because the denial is a join, it reaches only the items in its list" (joins.md#negation-u), and the
 * item is the word with *can* in it, so the being able is what is denied.
 */
function loneDenial(claim: Claim): ListTerm | undefined {
  const lists = claimTerms(claim).filter((t): t is ListTerm => t.kind === "list");
  const [list] = lists;
  const own = claim.verb ?? (claim.predicate.length === 1 ? claim.predicate[0] : undefined);
  return list && lists.length === 1 && list === own && denies(list, "joinSeries:not") && list.members.length === 1 && list.parts.length === 1 ? list : undefined;
}

/** The claim a {@link loneDenial} denies, its item in the list's place; the claim itself when it has none. */
function undenied(claim: Claim): Claim {
  const list = loneDenial(claim);
  return list ? replaceTerm(claim, list, list.members[0]!) : claim;
}

/** The denial of a claim whose denied word holds the ability vowel (`zazozon vozuyexal vul.`), or undefined. */
export function deniedAbility(claim: Claim): ListTerm | undefined {
  const list = loneDenial(claim);
  return list && (verbAbility(claim) ?? predicateAbility(claim)) ? list : undefined;
}

/** The ability vowel built into the claim's own verb (`xFamily:ability`), also under a lone denial, or undefined. */
export function verbAbility(claim: Claim): Frame | undefined {
  const { verb } = undenied(claim);
  if (!verb || verb.kind === "list") return undefined;
  return termFrames(verb).find((f) => f.key === "xFamily:ability");
}

/**
 * Whether `f` on term `t` of `reading`'s claim is one row 61 reads, so `unrowed` passes it: only where the clause's
 * ability is written (`own`), on a reading of its own or as {@link clauseAbility} says. A condition, an item or a step has
 * no row with one, since its term alone would say the act.
 */
export function abilityTermFrame(reading: Reading, t: unknown, f: Frame, own: boolean): boolean {
  return f.key === "xFamily:ability" && own && t === undenied(reading.claim).verb && verbAbility(reading.claim) === f;
}

/**
 * Whether the ability on an adjective detail of term `t` is one a row reads, so `unrowed` passes it: on a role's noun it
 * grades the adjective, and on the claim's one predicate word it is the claim's. In a list of predicate words it has no
 * row (`zazozon gozuyexal gelazem gal.`), since the word alone would say *is singing*. The claim's has one only where it
 * is written (`own`), as {@link abilityTermFrame} says.
 */
export function abilityDetail(claim: Claim, t: Term, d: Detail, own: boolean): boolean {
  const f = detailAbility(d);
  if (!f) return false;
  const quality = claim.predicate.some((p) => p === t || (p.kind === "list" && claimTerms({ roles: {}, predicate: [p], details: [] }).includes(t)));
  return !quality || (predicateAbility(claim) === f && own);
}

/**
 * The ability frame on an adjective detail, when it is the detail's one frame: the vowel built into the adjective
 * (`guzemexal`, a role word's `gwuzaruyoxam`, can-and-cant.md#role-ability), which the normal reading also gives `oda`
 * on `/w/` before the plain word (`wodaxam guzemel`).
 */
export function detailAbility(d: Detail): Frame | undefined {
  const f = d.frames?.length === 1 ? d.frames[0]! : undefined;
  return f?.key === "xFamily:ability" && d.key === "slot:adj" && vowelOf(f) && !f.hosted && !f.inner?.length && !f.content?.length ? f : undefined;
}

/**
 * The ability on a verbless claim's one predicate adjective, when the normal reading keeps the predicate: a role word
 * (`zalazun gwuzaruyoxam.`, `zalazun wodaxam gwuzaruyom.`). *Can* covers the classification, as the vowel in a verb
 * covers its act, so the claim is `able(V, isa(X, K))`. A plain quality's is the verb's (`zazozon gozuyexal.` reads as
 * `zazozon vozuyexal.`). Also under a lone denial (`zalazun gwuzaruyoxam gum.`).
 */
export function predicateAbility(claim: Claim): Frame | undefined {
  if (claim.verb || claim.predicate.length !== 1) return undefined;
  const [t] = undenied(claim).predicate;
  return t?.kind === "thing" && t.details.length === 1 ? detailAbility(t.details[0]!) : undefined;
}

/**
 * The quality an ability on a verb is the act of (`zazozon vozuyexal.`, and `zazozon gozuyexal.`, which the normal
 * reading makes the verb's): the same word on `/ɡ/` as the verbless claim's one predicate (`zazozon gozuyel.`), "As a
 * quality, the same word goes on `/ɡ/`" (can-and-cant.md#can-xa). A stated quality gives *can* of the act, as a stated
 * act does. Undefined for a verb with another role, a detail or another frame, and for a name or a built word.
 */
function qualityForm(claim: Claim): Claim | undefined {
  const { verb, ...rest } = undenied(claim);
  if (verb?.kind !== "thing" || verb.named || verb.values?.["built"] || verb.details.length || verb.frames?.some((f) => f.key !== "xFamily:ability")) return undefined;
  if (!claim.roles.subject || claim.roles.object || claim.roles.extraNoun || claim.predicate.length || claim.details.length || claim.clauses) return undefined;
  return { ...rest, predicate: [{ ...verb, frames: [], details: [] }] };
}

/**
 * Row 61's wrap for a reading: the `/h/` word (`frames.ability`) or the vowel in the verb, alone on the claim (no other
 * frame, no carried frame, no list but the vowel's own denial, not both at once); a `Why` when the reading has one with anything else, and
 * undefined when it has none.
 */
export function abilityOf(tr: Translator, reading: Reading, frames: Frames): AbilityWrap | Why | undefined {
  const word = verbAbility(reading.claim) ?? predicateAbility(reading.claim);
  const f = frames.ability ?? word;
  if (!f) return undefined;
  const bad: Why = { construction: f.construction, key: f.key, reason: "noRow" };
  const vowel = vowelOf(f);
  if (!vowel || (frames.ability && word) || !only(frames, ["ability"]) || reading.links.some((l) => l.kind === "carriedFrame")) return bad;
  if (f.hosted || f.inner?.length || f.content?.length || reading.stanceLists?.length) return bad;
  const denial = word ? deniedAbility(reading.claim) : undefined;
  if (claimTerms(reading.claim, false).some((t) => t.kind === "list" && t !== denial)) return bad;
  const resume = frames.ability ? resumeLink(reading, frames.ability) : undefined;
  const activity = resume ? resumedActivity(tr, resume) : undefined;
  if (resume && !activity) return bad;
  tr.use(frames.ability, resume);
  return { kind: "ability", vowel, ...(activity ? { activity } : {}) };
}

/**
 * Row 61's wrap for a clause that is no reading of its own: a clause of an *and* join (`zalazun vozuyexal xal zazozon
 * vowurol.`), whose rules are its own, and a sentence that is another's term (`zazozon vezuyol balazun darl zahelan
 * vozuyexal.`), which holds `able(V, T)` in its place. A `Why` when the ability stands with anything else, and
 * undefined when the clause has none.
 */
export function clauseAbility(tr: Translator, clause: Reading): AbilityWrap | Why | undefined {
  return verbAbility(clause.claim) ?? predicateAbility(clause.claim) ? abilityOf(tr, clause, readingFrames(clause)) : undefined;
}

/**
 * Records what an ability claim names: its act joins the `abl(T)` domain, and a stated quality gives *can* of it
 * (`asact(Q, A)`): `zazozon gozuyel.` answers `zazozon vozuyexal?`, which `zazozon gozuyexal.` and
 * `zazozon wodaxal gozuyel.` are.
 */
export function noteAbility(tr: Translator, claim: Claim, wrap: AbilityWrap, ctx: Ctx): void {
  const named = abilityAct(claim);
  const act = tr.claim(named, ctx);
  const quality = qualityForm(claim);
  noteAct(tr, act, { reading: ctx.reading.id, claim: named });
  if (wrap.vowel === VOWEL.open && deniedAbility(claim)) noteUnable(tr, ctx.id, act);
  if (quality) noteQuality(tr, tr.claim(quality, ctx), act);
}

/** The resume link of a reading's `oda` word on `-r` (`resumedAbility`, read-resumed-frame.ts), if it has one. */
function resumeLink(reading: Reading, f: Frame): Link | undefined {
  return reading.links.find((l) => l.kind === "anaphor" && l.bind?.antecedent && l.words.includes(f.words[0]!));
}

/**
 * The activity a resumed `oda` word names again, "the same activity, still not named" (can-and-cant.md#ability-fallback):
 * the id its antecedent's verbless ability claim names, through a resume of a resume too. Undefined when the antecedent
 * named its activity (`hodaxol dodozel vowurol`) or is not a hostless ability word of a reading the log holds.
 */
function resumedActivity(tr: Translator, resume: Link, seen = new Set<Link>()): string | undefined {
  const word = resume.bind!.antecedent!;
  const earlier = [...tr.byId.values()].find((r) => r.frames.some((f) => f.key === "overlay:ability:adverb" && f.words[0] === word));
  if (!earlier || seen.has(resume) || earlier.claim.verb || predicateAbility(earlier.claim)) return undefined;
  seen.add(resume);
  const back = earlier.links.find((l) => l.kind === "anaphor" && l.bind?.antecedent && l.words.includes(word));
  return back ? resumedActivity(tr, back, seen) : str(earlier.id);
}

/** The acts each translator's ability terms name, for the `abl(T)` domain, each with the claim that names it. */
const ACTS = new WeakMap<Translator, Map<string, NamedAct>>();
type NamedAct = { reading: ReadingId; claim: Claim };

/** The act a reading's ability names, its denial aside: the claim row 61's term covers. */
const abilityAct = (claim: Claim): Claim => undenied(claim);

/** Each translator's denied *can*s, the reading's id with the act, for the `unable(T)` rules. */
const UNABLE = new WeakMap<Translator, { id: string; act: string }[]>();

/** Record that the reading `id` denies *can* of `act` (`neg(able(open, T))`), so a stated act gives no *can* of it. */
function noteUnable(tr: Translator, id: string, act: string): void {
  UNABLE.set(tr, [...(UNABLE.get(tr) ?? []), { id, act }]);
}

/** Record `inner`, the act an ability term names, and the claim that names it. */
function noteAct(tr: Translator, inner: string, named: NamedAct): void {
  const acts = ACTS.get(tr) ?? new Map<string, NamedAct>();
  if (!acts.has(inner)) acts.set(inner, named);
  ACTS.set(tr, acts);
}

/**
 * The claims of the log that say more than an act an ability term names, `fits(Act, Claim)`: whoever sings *too*, or to
 * someone, sings, "If Azozon sings, he can sing" (can-and-cant.md#ability). An act the claim leaves unnamed is none.
 */
function fullerActs(tr: Translator, acts: ReadonlyMap<string, NamedAct>): string[] {
  const at = siteTable(tr);
  return [...acts].flatMap(([act, { reading, claim }]) => {
    const { verb } = claim;
    if (!verb || verb.kind === "list") return [];
    const plain = { ...claim, verb: { ...verb, frames: termFrames(verb).filter((f) => f.key !== "xFamily:ability") } };
    return [...tr.terms].filter(([text, p]) => text !== act && match(plain, p.claim, at(reading, p.reading))).map(([text]) => `fits(${act},${text}).`);
  });
}

/** The verbless claim's act: one this reading does not name, `act(unnamed(Id), Roles..)`. */
export function unnamedAct(id: string, args: readonly string[]): string {
  return `act(${[`unnamed(${id})`, ...args].join(",")})`;
}

/** Each translator's quality claims, each with the act an ability term names, for the `asact(Q, A)` facts. */
const QUALITIES = new WeakMap<Translator, Map<string, string>>();

/** Record that the quality claim `quality` is the act `act`'s (`asact(Q, A)`), so a stated quality gives *can* of it. */
function noteQuality(tr: Translator, quality: string, act: string): void {
  const pairs = QUALITIES.get(tr) ?? new Map<string, string>();
  pairs.set(quality, act);
  QUALITIES.set(tr, pairs);
}

export const ABILITY_TITLE = "Ability (row 61): clashes at any time, and a stated act gives can.";

/**
 * Row 61's section for a program with an ability term: the `abl(T)` facts and the row's `program` rules, each `holds`
 * rule with its `fired` / `used` twins (trace `able`). Empty when no reading wrote one. With a claim that says more
 * than one of the acts, also the row's `fuller` rule and the {@link fullerActs} facts. With a quality form among them,
 * also the row's `quality` rule and one `asact(Q, A)` fact per quality claim. With a denied *can*, the rules by which a
 * stated act gives *can* stay off its act (`not unable(T)`), and the act meets *can never* by a rule of its own.
 */
export function abilitySection(tr: Translator): string[] {
  const acts = ACTS.get(tr);
  if (!acts?.size) return [];
  const lines: string[] = [];
  const pairs = [...(QUALITIES.get(tr) ?? [])];
  const unable = UNABLE.get(tr) ?? [];
  const fuller = fullerActs(tr, acts);
  const denied = unable.length ? [...rowRules(61, "denied"), ...(fuller.length ? rowRules(61, "deniedFuller") : []), ...(pairs.length ? rowRules(61, "deniedQuality") : [])] : [];
  for (const r of [...rowRules(61, "program"), ...(fuller.length ? rowRules(61, "fuller") : []), ...(pairs.length ? rowRules(61, "quality") : []), ...denied]) {
    // A stated act or quality gives *can* of its act, unless someone denied that *can*.
    const act = unable.length && r.kind === "holds" ? /^holds\(able\(open, (\w+)\)\)$/.exec(r.head)?.[1] : undefined;
    const body = [...r.body, ...(act ? [`not unable(${act})`] : [])].join(", ");
    lines.push(`${r.head} :- ${body}.`);
    if (r.kind !== "holds") continue;
    const c = r.head.replace(/^holds\((.*)\)$/, "$1");
    lines.push(`fired(able, ${c}) :- ${body}.`);
    for (const l of r.body) {
      const m = /^holds\((.*)\)$/.exec(l);
      if (m) lines.push(`used(able, ${c}, ${m[1]}) :- ${body}.`);
    }
  }
  const marks = unable.flatMap(({ id, act }) => rowRules(61, "unable").map((r) => `${r.head.replace(/\bT\b/, () => act)} :- ${r.body.join(", ").replace(/\bId\b/g, () => id)}.`));
  return [...lines, ...[...acts.keys()].map((t) => `abl(${t}).`), ...fuller, ...pairs.map(([q, a]) => `asact(${q},${a}).`), ...marks];
}
