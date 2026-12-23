/**
 * Row 61, the ability row (can-and-cant.md#ability, #ability-fallback): *can* / *can't* wraps the claim it covers,
 * `able(V, T)` with `V` the ability vowel by its job (`open` can, `back` can't for now, `front` can't yet, `close` never) and no `holds(T)`,
 * since an ability claims no act. It reads normal readings (normalize.ts), so each claim comes in one spelling: the vowel
 * in the verb (`zazozon vozuyexul.`, and a verbless claim's one plain quality, `zazozon gozuyexal.`), `oda` on `/h/`
 * over the clause (`zazozon hodaxol dodozel vowurol.`), and the vowel on an adjective, whose detail is then
 * `able(V, Adj)` (`zazozon dogozel guzemexal vayebel.`, as `oda` on `/w/` before `guzemel`). With no verb, `hodaxol`
 * names no activity: `T` is `act(unnamed(Id), ..)`, an activity new to the reading, which answers no question about a
 * named act. A role word with the vowel (`zalazun gwuzaruyoxam.`) has no verb form: the verbless claim is
 * `able(V, isa(X, K))`. A stated quality gives *can* of its verb form (`asact(Q, A)`, {@link qualityForm}).
 *
 * A program with an ability term gets the row's own section: the clashes that hold at any time, and *a stated act gives
 * `able(open, T)`*, over the domain `abl(T)`, one fact per act an ability term names (a question's included), so the
 * entailment never nests `able(open, able(open, ..))`.
 */
import { rowRules } from "./translate-rows.js";
import { seamVowelOf, str, termFrames } from "./translate-helpers.js";
import { only } from "./translate-holder.js";
import { VOWEL } from "../grammar/jobs.generated.js";
import type { VowelJob } from "../forms/vowel-parts.js";
import type { Frames, Why, Wrap } from "./translate-types.js";
import type { Translator } from "./translate.js";
import type { Claim, Detail, Frame, Link, Reading } from "./types.js";

export type AbilityWrap = Extract<Wrap, { kind: "ability" }>;

/** The four ability vowels. */
const VOWELS: ReadonlySet<string> = new Set([VOWEL.open, VOWEL.back, VOWEL.front, VOWEL.close]);

const vowelOf = (f: Frame): VowelJob | undefined => {
  const vowel = seamVowelOf(f, "stanceVowel");
  return vowel && VOWELS.has(vowel) ? vowel : undefined;
};

/** The ability vowel built into the claim's own verb (`xFamily:ability`), or undefined. */
export function verbAbility(claim: Claim): Frame | undefined {
  const verb = claim.verb;
  if (!verb || verb.kind === "list") return undefined;
  return termFrames(verb).find((f) => f.key === "xFamily:ability");
}

/** Whether `f` on term `t` of `reading`'s claim is one row 61 reads, so `unrowed` passes it. */
export function abilityTermFrame(reading: Reading, t: unknown, f: Frame): boolean {
  return f.key === "xFamily:ability" && t === reading.claim.verb && verbAbility(reading.claim) === f;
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
 * `zazozon vozuyexal.`).
 */
export function predicateAbility(claim: Claim): Frame | undefined {
  if (claim.verb || claim.predicate.length !== 1) return undefined;
  const [t] = claim.predicate;
  return t?.kind === "thing" && t.details.length === 1 ? detailAbility(t.details[0]!) : undefined;
}

/**
 * The quality an ability on a verb is the act of (`zazozon vozuyexal.`, and `zazozon gozuyexal.`, which the normal
 * reading makes the verb's): the same word on `/ɡ/` as the verbless claim's one predicate (`zazozon gozuyel.`), "As a
 * quality, the same word goes on `/ɡ/`" (can-and-cant.md#can-xa). A stated quality gives *can* of the act, as a stated
 * act does. Undefined for a verb with another role, a detail or another frame, and for a name or a built word.
 */
export function qualityForm(claim: Claim): Claim | undefined {
  const { verb, ...rest } = claim;
  if (verb?.kind !== "thing" || verb.named || verb.values?.["built"] || verb.details.length || verb.frames?.some((f) => f.key !== "xFamily:ability")) return undefined;
  if (!claim.roles.subject || claim.roles.object || claim.roles.extraNoun || claim.predicate.length || claim.details.length || claim.clauses) return undefined;
  return { ...rest, predicate: [{ ...verb, frames: [], details: [] }] };
}

/**
 * Row 61's wrap for a reading: the `/h/` word (`frames.ability`) or the vowel in the verb, alone on the claim (no other
 * frame, no carried frame, no list claim, not both at once); a `Why` when the reading has one with anything else, and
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
  if ([reading.claim.verb, reading.claim.roles.subject, reading.claim.roles.object, reading.claim.roles.extraNoun, ...reading.claim.predicate].some((t) => t?.kind === "list")) return bad;
  const resume = frames.ability ? resumeLink(reading, frames.ability) : undefined;
  const activity = resume ? resumedActivity(tr, resume) : undefined;
  if (resume && !activity) return bad;
  tr.use(frames.ability, resume);
  return { kind: "ability", vowel, ...(activity ? { activity } : {}) };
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

/** The acts each translator's ability terms name, for the `abl(T)` domain. */
const ACTS = new WeakMap<Translator, Set<string>>();

/** Record `inner`, the act an ability term names. */
export function noteAct(tr: Translator, inner: string): void {
  const acts = ACTS.get(tr) ?? new Set<string>();
  acts.add(inner);
  ACTS.set(tr, acts);
}

/** The verbless claim's act: one this reading does not name, `act(unnamed(Id), Roles..)`. */
export function unnamedAct(id: string, args: readonly string[]): string {
  return `act(${[`unnamed(${id})`, ...args].join(",")})`;
}

/** Each translator's quality claims, each with the act an ability term names, for the `asact(Q, A)` facts. */
const QUALITIES = new WeakMap<Translator, Map<string, string>>();

/** Record that the quality claim `quality` is the act `act`'s (`asact(Q, A)`), so a stated quality gives *can* of it. */
export function noteQuality(tr: Translator, quality: string, act: string): void {
  const pairs = QUALITIES.get(tr) ?? new Map<string, string>();
  pairs.set(quality, act);
  QUALITIES.set(tr, pairs);
}

export const ABILITY_TITLE = "Ability (row 61): clashes at any time, and a stated act gives can.";

/**
 * Row 61's section for a program with an ability term: the `abl(T)` facts and the row's `program` rules, each `holds`
 * rule with its `fired` / `used` twins (trace `able`). Empty when no reading wrote one. With a quality form among them,
 * also the row's `quality` rule and one `asact(Q, A)` fact per quality claim.
 */
export function abilitySection(tr: Translator): string[] {
  const acts = ACTS.get(tr);
  if (!acts?.size) return [];
  const lines: string[] = [];
  const pairs = [...(QUALITIES.get(tr) ?? [])];
  for (const r of [...rowRules(61, "program"), ...(pairs.length ? rowRules(61, "quality") : [])]) {
    const body = r.body.join(", ");
    lines.push(`${r.head} :- ${body}.`);
    if (r.kind !== "holds") continue;
    const c = r.head.replace(/^holds\((.*)\)$/, "$1");
    lines.push(`fired(able, ${c}) :- ${body}.`);
    for (const l of r.body) {
      const m = /^holds\((.*)\)$/.exec(l);
      if (m) lines.push(`used(able, ${c}, ${m[1]}) :- ${body}.`);
    }
  }
  return [...lines, ...[...acts].map((t) => `abl(${t}).`), ...pairs.map(([q, a]) => `asact(${q},${a}).`)];
}
