/**
 * Row 106, a feeling word (how-you-feel.md#feeling-word): a sake word with an urge vowel and a last ending after it
 * (`thudathum`, then `thudathumum`). It says all that its sake word says, so row 58 takes it wherever it takes that word
 * and writes the same terms, with the sake word's own ending ({@link stakeOf}). What the tail says changes none of
 * them, so it is a mark (docs/meta/solver.md#marks): a feeling word answers its sake word, which does not give it back.
 */
import { isNotionalHolder, name, over } from "./translate-helpers.js";
import { wrapOf } from "./translate-say.js";
import type { Ctx, Frames, Why } from "./translate-types.js";
import type { Translator } from "./translate.js";
import type { Frame, Reading, Term } from "./types.js";

/** The values of a sake word, and those of a feeling word: the sake word's own ending mid-word (`horizon`) and its urge (`locus`). */
const SAKE_VALUES: ReadonlySet<string> = new Set(["root", "pos", "stanceVowel", "ending"]);
const FEELING_VALUES: ReadonlySet<string> = new Set([...SAKE_VALUES, "horizon", "locus"]);

/** Whether a sake frame is a feeling word's. */
export const isFeeling = (f: Frame): boolean => f.key === "lexReading:sake" && !!f.values["horizon"] && !!f.values["locus"];

/** The sake words on `/th/` of a clause, or of a lone turn, in the order they are said. */
export const sakeWords = (frames: Frames): Frame[] => [...(frames.motive ? [frames.motive] : []), ...(frames.sakes ?? [])];

/** What a landmark may be: one person or thing (how-you-feel.md#urge-landmark), so no list, blank, clause or number. */
const LANDMARKS: ReadonlySet<Term["kind"]> = new Set(["thing", "pronoun", "listener", "speaker", "we"]);

/**
 * The sake and the ending a sake word on `/th/` writes in its term, a feeling word's from mid-word, where it "keeps its
 * meaning"; undefined for one with a value, a content or a hosted word that no row reads.
 */
export function stakeOf(f: Frame): { root: string; ending: string } | undefined {
  const feeling = isFeeling(f);
  const { root, horizon, ending } = f.values;
  if (!root || !ending || f.content?.length || f.inner?.length || !Object.keys(f.values).every((k) => (feeling ? FEELING_VALUES : SAKE_VALUES).has(k))) return undefined;
  if (f.hosted && !(feeling && LANDMARKS.has(f.hosted.kind))) return undefined;
  return { root, ending: feeling ? horizon! : ending };
}

/**
 * The context a sake word's term is written in. A feeling word stays yours under a holder carried from an earlier
 * sentence (its member row in sakes/core.ts), and goes to the holder with a seam word in its own (holder.md#what-the-holder-covers).
 */
export function stakeCtx(reading: Reading, f: Frame, ctx: Ctx): Ctx {
  const carried = ctx.wrap?.kind === "view" && !reading.frames.some((h) => h.key === "xFamily:holder");
  if (!isFeeling(f) || !carried) return ctx;
  const { wrap: _, ...own } = ctx;
  return own;
}

/** Whose view a term is written in, who is also the one whose sake and feeling it is; undefined for the speaker's own claim. */
export const heldBy = (ctx: Ctx): string | undefined => (ctx.wrap?.kind === "view" ? ctx.wrap.holder : undefined);

/** Whether a feeling word is part of an imagined scene, which a NOTIONAL carried here covers (notional.md#follow-up-endings-notional): no row writes it. */
export const imagined = (f: Frame, ctx: Ctx): boolean => isFeeling(f) && ctx.wrap?.kind === "view" && isNotionalHolder(ctx.wrap.holder);

/** The degree word before a feeling word (`wohalal thawethumoem`): how strong the feeling is (feelings.md#feeling-strength). */
export const strengthOf = (f: Frame) => (isFeeling(f) ? (f.details ?? []).filter((d) => d.values["degree"] !== undefined) : []);

/**
 * What a feeling word's tail and the words beside it add: `urge(Who, V)`, whose feeling it is and where it pulls them,
 * `landmark(L)` for whom or what that urge moves them by, and `strength(D)`. How long the feeling lasts is a grade, as any other's.
 */
export function feelingMarks(tr: Translator, reading: Reading, frames: Frames, ctx: Ctx, text: (t: Term) => string): string[] {
  return sakeWords(frames).filter(isFeeling).flatMap((f) => {
    const who = heldBy(stakeCtx(reading, f, ctx)) ?? tr.speaker(reading);
    const strength = strengthOf(f);
    tr.write(...strength);
    return [
      `urge(${who},${name(f.values["locus"]!)})`,
      ...(f.hosted ? [`landmark(${text(f.hosted)})`] : []),
      ...strength.map((d) => `strength(${d.values["degree"]!.toLowerCase()})`),
    ];
  });
}

/** The `bl-` word of a sake word: whose stake it is, or a feeling word's landmark. */
export const stakeWords = (f: Frame): Term[] => [f.party, f.hosted].filter((t) => t !== undefined);

/**
 * Row 107: the words beside a lone feeling word that say how its need stands: a seam word with a holder ("the holder makes
 * it someone else's feeling", holder.md#what-the-holder-covers), and MAY before it, with which "the sake word then says what
 * the event may cost" (how-you-feel.md#predicted-feeling). None beside a plain sake word, or for MAY that hosts a word.
 */
export function besideFeeling(reading: Reading, frames: Frame[]): Frame[] {
  const f = frames.find(isFeeling);
  if (!f) return [];
  const seam = frames.filter((h) => h.key === "xFamily:holder" || (h.holderHost && h.key === "overlay:evidential:stance"));
  const may = frames.filter((m) => m.key === "overlay:may:stance" && !m.holderHost && !m.hosted && !m.details?.length && over(reading, m, f));
  return [...(seam.length === 2 ? seam : []), ...(may.length === 1 ? may : [])];
}

/** Row 107: a lone feeling word's holder as the view its term is in, and MAY as the choice of the need, never of the urge; why there is no row. */
export function loneWrap(tr: Translator, reading: Reading, frames: Frames, ctx: Ctx): Why | undefined {
  if (!frames.holder) {
    if (frames.may) ctx.choice = true;
    return undefined;
  }
  const wrap = wrapOf(tr, reading, frames, ctx);
  if (wrap && "reason" in wrap) return wrap;
  if (wrap?.kind !== "view") return { construction: frames.holder.construction, key: frames.holder.key, reason: "noRow" };
  ctx.wrap = frames.may ? { ...wrap, may: true } : wrap;
  return undefined;
}
