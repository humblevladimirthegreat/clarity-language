/**
 * Which of two phrases covers the other (docs/grammar/intermediate/word-reach.md#earlier-covers-later): a new noun that
 * comes before an *every* phrase is one thing for all its members (`dogozel zual godozel vayebel.`, *there is a cat that
 * every dog sees*), and one that comes after it may be another for each. `over` in the reading says which. The same holds
 * of a say word and *contrary to* with a noun ({@link contraryToSay}).
 */
import { ownWords } from "./clause-words.js";
import { over } from "./translate-helpers.js";
import type { Ctx, Frames } from "./translate-types.js";
import type { Translator } from "./translate.js";
import type { LexWord } from "../parse/types.js";
import type { Claim, Frame, Reading, Term } from "./types.js";

/** What leaves a new noun under it unclaimed, or another one each time: the sentence then says of none that it is there. */
const HOLDS_BACK: ReadonlySet<Frame["family"]> = new Set(["say", "holder", "hinge", "occasion", "phase", "intention", "residue", "ability", "notional", "polarity"] as const);

/**
 * The new nouns of a reading that cover its universal, or one of its two: `true` for one thing the sentence claims there
 * is, `false` for one that a word before it holds back (`hwuvam dogozel zual godozel vayebel.`). Not under a hinge,
 * whose rules write a new noun as its kind.
 */
export function frontNouns(reading: Reading, frames: Frames): Map<Term, boolean> {
  const out = new Map<Term, boolean>();
  const sets = [frames.universal, frames.universalToo].filter((f) => f !== undefined);
  if (!sets.length || frames.hinge) return out;
  for (const f of reading.frames) {
    if (f.key !== "slot:newMember" || !f.hosted || !sets.some((s) => over(reading, f, s))) continue;
    const claimed = !sets.some((s) => over(reading, s, f)) && !reading.frames.some((o) => HOLDS_BACK.has(o.family) && over(reading, o, f));
    for (const t of f.hosted.kind === "list" ? f.hosted.members : [f.hosted]) out.set(t, claimed);
  }
  return out;
}

/**
 * The new nouns in a role that cover the clause's open attitude (feelings.md#speaker-attitude: `dadal thevemem vumewel.`, *there
 * is a jar, and I doubt it was found*): the sentence claims each is there, though it claims nothing else. One after the
 * attitude is under it (`thevemem dadal vumewel.`).
 */
export function claimedBefore(reading: Reading, attitude: Frame): ReadonlySet<Term> {
  const roles = new Set<Term | undefined>(Object.values(reading.claim.roles));
  return new Set(reading.frames.flatMap((f) => (f.key === "slot:newMember" && f.hosted && roles.has(f.hosted) && over(reading, f, attitude) ? [f.hosted] : [])));
}

/**
 * A new noun that covers the universal, as one term for all its members: a first mention of its own, or `one(K)` where
 * nothing claims it is there. Its kind is kept beside the term ({@link Translator.oneOf}), since *one cat that every dog
 * sees* answers *does every dog see a cat?*.
 */
export function frontNoun(tr: Translator, t: Extract<Term, { kind: "thing" }>, place: string, ctx: Ctx): string {
  const kind = tr.described(t, { ...ctx, asserted: false });
  const text = ctx.front!.get(t) ? tr.firstMention(t, place, ctx) : `one(${kind})`;
  tr.oneOf.set(text, kind);
  if (ctx.front!.get(t) && !tr.isAsked(ctx.reading.id)) tr.front.add(t);
  return text;
}

/** Whether a hook is *contrary to* (extra-noun-hooks.md#extra-noun-intermediate). */
const contrary = ({ family }: LexWord): boolean => family.kind === "hook" && family.members.extraNoun === "contraryTo";

/**
 * *Contrary to* and a noun (`uom blerulal`) before a say word is about the say and not the act
 * (permission-consent.md#say-words): *despite the rain, I allow this: Azozon walks*. The claim without it, and a mark for
 * each (row 100), so neither order answers the other. Undefined with none there.
 */
export function contraryToSay(tr: Translator, reading: Reading, claim: Claim, frames: Frames, ctx: Ctx): { claim: Claim; marks: string[] } | undefined {
  if (!frames.say || ctx.wrap?.kind !== "say") return undefined;
  const words = ownWords(reading);
  const say = words.indexOf(frames.say.words[0]!);
  const before = claim.details.filter((d) => d.key === "hookJob:extraNoun" && d.hosted && contrary(d.words[0]!) && words.indexOf(d.words[0]!) < say);
  if (!before.length) return undefined;
  return { claim: { ...claim, details: claim.details.filter((d) => !before.includes(d)) }, marks: before.map((d) => `contrary(${tr.detail(d, { ...ctx, asserted: false })})`) };
}
