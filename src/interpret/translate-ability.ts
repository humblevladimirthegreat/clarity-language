/**
 * Row 61, the ability row (can-and-cant.md#ability, #ability-fallback): *can* / *can't* wraps the claim it covers,
 * `able(V, T)` with `V` the ability vowel (`a` can, `o` can't for now, `e` can't yet, `u` never) and no `holds(T)`,
 * since an ability claims no act. Its three forms: the vowel in the verb (`zazozon vozuyexul.`), `oda` on `/h/` over
 * the clause (`zazozon hodaxol dodozel vowurol.`), and `oda` on `/w/` before an adjective, whose detail is then
 * `able(V, Adj)` (`zazozon dogozel wodaxam guzemel vayebel.`). With no verb, `hodaxol` names no activity: `T` is
 * `act(unnamed(Id), ..)`, an activity new to the reading, which answers no question about a named act. The fourth
 * form, the vowel on a `/ɡ/` quality (`zazozon gozuyexal.`), is the verbless claim's `able(V, isa(X, K))`, and
 * the program says it is one ability with the verb form's (`asact(Q, A)`, {@link qualityAsVerb}).
 *
 * A program with an ability term gets the row's own section: the clashes that hold at any time, and *a stated act gives
 * `able(a, T)`*, over the domain `abl(T)`, one fact per act an ability term names (a question's included), so the
 * entailment never nests `able(a, able(a, ..))`.
 */
import { rowRules } from "./translate-rows.js";
import { termFrames } from "./translate-helpers.js";
import { only } from "./translate-holder.js";
import type { Frames, Why, Wrap } from "./translate-types.js";
import type { Translator } from "./translate.js";
import type { Claim, Detail, Frame, Reading } from "./types.js";

export type AbilityWrap = Extract<Wrap, { kind: "ability" }>;

const VOWELS: ReadonlySet<string> = new Set(["a", "o", "e", "u"]);

const vowelOf = (f: Frame): string | undefined => (VOWELS.has(f.values["stanceVowel"] ?? "") ? f.values["stanceVowel"] : undefined);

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
 * The ability frame on an adjective detail, when it is the detail's one frame: `oda` on `/w/` (`wodaxam guzemel`), or the
 * ability vowel in a role word (`gwuzaruyoxam`, can-and-cant.md#role-ability), which says the same.
 */
export function detailAbility(d: Detail): Frame | undefined {
  const f = d.frames?.length === 1 ? d.frames[0]! : undefined;
  const key = f?.key === "overlay:ability:w" || (f?.key === "xFamily:ability" && d.values["built"] === "role");
  return f && key && d.key === "slot:adj" && vowelOf(f) && !f.hosted && !f.inner?.length && !f.content?.length ? f : undefined;
}

/** The ability vowel built into a plain quality word (`gozuyexal`, can-and-cant.md#can-xa), the one frame of the word's own detail. */
function builtAbility(d: Detail): Frame | undefined {
  const f = d.frames?.length === 1 ? d.frames[0]! : undefined;
  const own = f?.key === "xFamily:ability" && d.key === "xFamily:ability" && !d.hosted && !d.details?.length && !d.content?.length;
  return f && own && vowelOf(f) && !f.hosted && !f.inner?.length && !f.content?.length ? f : undefined;
}

/**
 * The ability on a verbless claim's one predicate adjective (`zalazun gwuzaruyoxam.`, `zalazun wodaxam gwuzaruyom.`,
 * `zazozon gozuyexal.`): *can* covers the classification, as the vowel in a verb covers its act, so the claim is
 * `able(V, isa(X, K))`.
 */
export function predicateAbility(claim: Claim): Frame | undefined {
  if (claim.verb || claim.predicate.length !== 1) return undefined;
  const [t] = claim.predicate;
  return t?.kind === "thing" && t.details.length === 1 ? (detailAbility(t.details[0]!) ?? builtAbility(t.details[0]!)) : undefined;
}

/**
 * A verbless ability claim on a plain quality (`zazozon gozuyexal.`, `zazozon wodaxal gozuyel.`) as its verb form
 * has it, the quality in the verb's place (`zazozon vozuyexal.`): "As a quality, the same word goes on `/ɡ/`"
 * (can-and-cant.md#can-xa), so the two are one ability. A role word has no verb form (`gwuzaruyoxam`, `/ɡ/` only),
 * and a name is no quality.
 */
export function qualityAsVerb(claim: Claim): Claim | undefined {
  if (!predicateAbility(claim)) return undefined;
  const t = claim.predicate[0]!;
  if (t.kind !== "thing" || t.named || t.values?.["built"]) return undefined;
  return { ...claim, verb: { ...t, details: [] }, predicate: [] };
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
  if ([reading.claim.verb, reading.claim.roles.z, reading.claim.roles.d, reading.claim.roles.b, ...reading.claim.predicate].some((t) => t?.kind === "list")) return bad;
  tr.use(frames.ability);
  return { kind: "ability", vowel };
}

/** The acts each translator's ability terms name, for the `abl(T)` domain. */
const ACTS = new WeakMap<Translator, Set<string>>();

/** Record `inner`, the act an ability term names. */
export function noteAct(tr: Translator, inner: string): void {
  const acts = ACTS.get(tr) ?? new Set<string>();
  acts.add(inner);
  ACTS.set(tr, acts);
}

/** The quality claims each translator's ability terms name, each with its verb form's act, for the `asact(Q, A)` facts. */
const QUALITIES = new WeakMap<Translator, Map<string, string>>();

/** Record that the quality claim `quality` and the act `act` are one ability; both join the `abl(T)` domain. */
export function noteQuality(tr: Translator, quality: string, act: string): void {
  const pairs = QUALITIES.get(tr) ?? new Map<string, string>();
  pairs.set(quality, act);
  QUALITIES.set(tr, pairs);
  noteAct(tr, quality);
  noteAct(tr, act);
}

/** The verbless claim's act: one this reading does not name, `act(unnamed(Id), Roles..)`. */
export function unnamedAct(id: string, args: readonly string[]): string {
  return `act(${[`unnamed(${id})`, ...args].join(",")})`;
}

export const ABILITY_TITLE = "Ability (row 61): clashes at any time, and a stated act gives can.";

/**
 * Row 61's section for a program with an ability term: the `abl(T)` facts and the row's `program` rules, each `holds`
 * rule with its `fired` / `used` twins (trace `able`). Empty when no reading wrote one. With a quality's ability
 * among them, also the row's `quality` rules and one `asact(Q, A)` fact per quality claim.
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
