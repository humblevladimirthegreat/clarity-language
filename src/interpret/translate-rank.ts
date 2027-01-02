/** The terms a rank or tie list claims (`Translator.ranked`, translate.ts), the frame of a rank turned round, and a claim with its list terms replaced by their items. */
import { memberText } from "../forms/set-jobs.js";
import { SERIES, ENDING, ROLE } from "../grammar/jobs.generated.js";
import type { Series } from "../parse/types.js";
import { openKey, WHILE } from "./looser.js";
import { claimTerms, placeOf, replaceTerm } from "./translate-helpers.js";
import { thingKind } from "./translate-numeric.js";
import { asMember, listedAction, type ListTerm } from "./steps.js";
import { NoRow } from "./translate-speech-acts.js";
import { rowHead } from "./translate-steps.js";
import type { Ctx, Subst } from "./translate-types.js";
import type { Translator, RankHead } from "./translate.js";
import type { Reading, Claim, Detail, Frame, Term } from "./types.js";
import { detailNumber, wordStem } from "./value.js";

/**
 * Whether `f` is the frame of a `uo` list in a role of the claim, which the rows read as plain `o` with the ranking
 * turned round ("with `uo` it ranks last", rank-joins.md#invert-u-stacks). A place counted from the bottom
 * (`zuol wrodol`) has no row.
 */
export function rankTurned(reading: Reading, f: Frame): boolean {
  const list = f.hosted;
  if (f.key !== "joinSeries:rankLess" || list?.kind !== "list" || !claimTerms(reading.claim, false).includes(list)) return false;
  return !(list.sharedDetails ?? []).some((d) => (d.details ?? []).some((n) => detailNumber(n)));
}

/** The joins that rank their items or put them in order. */
const RANKING: ReadonlySet<string | undefined> = new Set([SERIES.rankMore, SERIES.rankLess, SERIES.equalRank, SERIES.inOrder]);

/**
 * The claim with the `om` after a ranking's join word on each item, as an item with an `om` of its own has it: it
 * "belongs to every item", and so does one after the word the items share there (social-ties.md#genitive). The ranking
 * is then read as it is with no `om`. Undefined where none has one. Beside a verb, a ranking with *I* or a pronoun in
 * it keeps its `om`, which no row writes of them, so the reading is left out, as an *and* list's is.
 */
export function ownedItems(tr: Translator, said: Claim): Claim | undefined {
  const owner = (d: Detail): boolean => d.key === "hookJob:genitive" && d.values["role"] === "distribute" && !!d.hosted;
  let claim = said;
  for (const t of claimTerms(said, false)) {
    if (t.kind !== "list" || !RANKING.has(t.values["series"]) || !t.members.length || t.parts.length !== 1 || t.frames?.length || t.bound) continue;
    const owners = (t.sharedDetails ?? []).filter(owner);
    if (!owners.length || (said.verb && !t.members.every((m) => m.kind === "thing"))) continue;
    const members = t.members.map((m) => asMember(m, { ...t, sharedDetails: owners }));
    const list: ListTerm = { ...t, members, sharedDetails: t.sharedDetails!.filter((d) => !owner(d)), parts: [{ ...t.parts[0]!, members }] };
    tr.use(...owners);
    tr.madeFrom.set(list, t);
    claim = replaceTerm(claim, t, list);
  }
  return claim === said ? undefined : claim;
}

/**
 * One name before `zol` (R4c-1): the superlative `most(S, A)`, or before `zuol` the lowest, `least(S, A)`, its `/w/`
 * degree to the notes; or (D22) its place on the scale, `place(S, A, N)`, when an ordinal is on the `/w/`.
 */
export function placeHeads(tr: Translator, reading: Reading, claim: Claim, scale: Detail, ctx: Ctx, series: Series, names: (i: number) => string): RankHead[] | undefined {
  const inner = scale.details ?? [];
  const place = inner.length === 1 ? detailNumber(inner[0]!) : undefined;
  if (place) {
    if (claim.verb) return undefined;
    tr.write(inner[0]!);
    return [{ text: rowHead(32, 0, { S: tr.detail({ ...scale, details: undefined }, ctx), A: names(0), N: tr.value(place) }), claim }];
  }
  if (inner.some((d) => detailNumber(d))) return undefined;
  const text = rowHead(23, series === SERIES.rankLess ? 1 : 0, { S: tr.detail({ ...scale, details: undefined }, ctx), A: names(0) });
  inner.forEach((d) => tr.notes.push({ reading: reading.id, frame: d }));
  return [{ text, claim }];
}

/** Two or more names before `zol` (R1-8, R4c decision 3), or `zuol` or `zaol` low to high: `more(S, A, B)` for each pair. */
export function rankHeads(tr: Translator, scale: Detail, ctx: Ctx, series: Series | undefined, n: number, names: (i: number) => string, pair: (i: number, j: number) => Claim): RankHead[] {
  const heads: RankHead[] = [];
  const s = tr.detail(scale, ctx);
  for (let i = 0; i < n; i++)
    for (let j = i + 1; j < n; j++) {
      const [hi, lo] = series === SERIES.rankMore ? [i, j] : [j, i];
      heads.push({ text: rowHead(17, 0, { S: s, A: names(hi), B: names(lo) }), claim: pair(hi, lo) });
    }
  return heads;
}

/**
 * A tie (R4c-2, D17): `tie(S, A, B, E)` per ordered pair; a closed tie of two with a factor (R4c decision 4) is
 * `ratio(S, A, B, V)` instead.
 */
export function tieHeads(tr: Translator, claim: Claim, scale: Detail, ctx: Ctx, ending: string, n: number, names: (i: number) => string, pair: (i: number, j: number) => Claim): RankHead[] | undefined {
  const inner = scale.details ?? [];
  const factor = inner.length === 1 && inner[0]!.kind === "amount" ? detailNumber(inner[0]!) : undefined;
  if (factor) {
    if (ending !== ENDING.concrete || n !== 2 || claim.verb) return undefined;
    // The inverse marker `ru` divides (*half as big*): the same ratio the other way round.
    const inverse = wordStem(factor)?.marker === "-";
    const v = tr.value(factor);
    if (inverse && !/^v\(-/.test(v)) return undefined;
    tr.write(inner[0]!);
    const [a, b] = inverse ? [names(1), names(0)] : [names(0), names(1)];
    return [{ text: rowHead(24, 1, { S: tr.detail({ ...scale, details: undefined }, ctx), A: a, B: b, V: inverse ? v.replace(/^v\(-/, "v(") : v }), claim }];
  }
  if (inner.length) return undefined;
  const heads: RankHead[] = [];
  const s = tr.detail(scale, ctx);
  for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) if (i !== j) heads.push({ text: rowHead(24, 0, { S: s, A: names(i), B: names(j), E: ending }), claim: pair(i, j) });
  return heads;
}

/**
 * The `/h/` words after the join of a claim's verb list, which every verb takes (verb-and-stance-joins.md#vp-clause-forms:
 * "SHARED, which means every verb takes it"), a denied one too. Undefined where a word there does another job, or says
 * more than a detail of the claim holds: a frame over the clause (`hual`, `havem`), or a sentence that is claimed too
 * (`herom blarl`, which claims nothing where the verb is denied: translate-while.ts).
 */
export function sharedAdverbs(verb: Term | undefined): Detail[] | undefined {
  const shared = verb?.kind === "list" ? (verb.sharedDetails ?? []) : [];
  const claimed = (d: Detail): boolean => d.hosted?.kind === "clause" && openKey(d.key) === WHILE && !(verb?.kind === "list" && verb.values["series"] === SERIES.not);
  return shared.every((d) => d.words[0]?.pos === ROLE.adverb && EACH_VERB.has(d.values["role"] ?? "") && !d.frames?.length && !claimed(d)) ? shared : undefined;
}

/**
 * The one frame word after a denied verb's join, and the claim without it. It is SHARED as any word there is, so every
 * denied verb takes it and the denial reaches it: `vowurol vul hual` is *doesn't always walk*. Undefined where no word
 * there has a frame, more than one has, or a word grades it. `lists`: the verb list said, and the one without the word.
 */
export function deniedFrame(claim: Claim): { word: Detail; frame: Frame; claim: Claim; lists: [ListTerm, ListTerm] } | undefined {
  const { verb } = claim;
  if (verb?.kind !== "list" || verb.values["series"] !== SERIES.not) return undefined;
  const framed = (verb.sharedDetails ?? []).filter((d) => d.frames?.length);
  const [word] = framed;
  if (framed.length !== 1 || word!.frames!.length !== 1 || word!.details?.length) return undefined;
  const list: ListTerm = { ...verb, sharedDetails: verb.sharedDetails!.filter((d) => d !== word) };
  return { word: word!, frame: word!.frames![0]!, claim: replaceTerm(claim, verb, list), lists: [verb, list] };
}

/** The keys of the frame words an adverb can be: a restrictor and a stage of change. */
const ADVERB_FRAMES: ReadonlySet<string> = new Set(["lexReading:restrictor", "overlay:phasal:adverb"]);

/**
 * The frame word right after a denied verb's SHARED word (`vowurol vul havem hal`, `vowurol vul herulal hal`), which the
 * reading has on the clause. Every verb takes it too, so the denial reaches it, and no row says what the two words
 * together leave. Undefined where no such word follows.
 */
export function deniedBeside(claim: Claim, frames: readonly Frame[]): Frame | undefined {
  const { verb } = claim;
  const last = verb?.kind === "list" && verb.values["series"] === SERIES.not ? verb.sharedDetails?.at(-1)?.words.at(-1) : undefined;
  return last && frames.find((f) => ADVERB_FRAMES.has(f.key) && last.at !== undefined && f.words[0]?.at === last.at + 1);
}

/** The jobs of a SHARED word that make it each item's: after an *and* list, and after any other that ranks nothing. */
const EACH_VERB: ReadonlySet<string> = new Set(["distribute", "ordinary"]);

/** The claim with each list term replaced by the item paired with it (R4c-4: one item of each of two denial lists). */
export function substitutedAll(tr: Translator, said: Claim, pairs: [Term, Term][], ctx: Ctx): { text: string; claim: Claim } {
  const subst: Subst = new Map(ctx.subst);
  const adverbs = pairs.some(([list]) => list === said.verb) ? sharedAdverbs(said.verb) : undefined;
  const claim = adverbs?.length ? { ...said, details: [...said.details, ...adverbs] } : said;
  tr.use(...(adverbs ?? []));
  let out = claim;
  for (const [list, each] of pairs) {
    const item = list === claim.verb ? listedAction(each) : each;
    if (!item) throw new NoRow({ construction: "resolve.content.bound", key: "anaphor:content", reason: "noRow" });
    // Row 75: a place claim's landmark, written as its place detail writes it.
    const place = out.details.find((d) => d.hosted === list);
    const enc = list === claim.verb && item.kind === "thing"
      ? thingKind(tr, item)
      : claim.predicate.includes(list)
      ? tr.kind(item, memberText("form.roleLetter", ROLE.adjective), ctx)
      : place
      ? tr.term(item, place.kind, { ...ctx, asserted: false })
      : tr.term(item, placeOf(claim, list), ctx);
    subst.set(list, { text: enc, term: item });
    tr.write(list);
    out = replaceTerm(out, list, item);
  }
  return { text: tr.claim(claim, { ...ctx, subst }), claim: out };
}
