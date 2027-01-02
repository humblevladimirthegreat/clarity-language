/**
 * Row 94, the shortfall (special-values.md#special-number-as-verb-and-adverb): the two tiny amounts measured against a
 * word they grade. *Almost* (`hruwul`, `wruwul`) falls a tiny amount short of it, so it is not reached; *barely*
 * (`hrawul`, `wrawul`) clears it by a tiny amount, so it is.
 * - **On the claim** (`zazozon hruwul vehohel.`), or on `/w/` before its own adverb or its predicate adjective
 *   (`zazozon wruwul gonumul.`): the claim keeps its term T with the word in it, and M, the claim without the word,
 *   follows from it: `holds(neg(M)) :- holds(T)` for *almost*, `holds(M) :- holds(T)` for *barely*. The step runs
 *   wherever T holds: in the worlds MAY gives it, as a hinge's outcome, for each member of a joined subject or a
 *   universal, and inside a holder's view for the holder. It writes nothing from a denied T, nor under a say word,
 *   an intention or an ability, where `match()` alone keeps *almost* from saying the claim without it.
 * - **Before a restrictor** (`zazozon vowurol wruwul hual.`): the restrictor is what is not reached or just reached.
 *   *Almost always* and *almost never* write `almost(E, always(T))` and `almost(E, never(T))`, claim neither T nor its
 *   denial, and clash with *always* or *never*. *Barely always* is row 15's *always* with `barely(E, always(T))` beside
 *   it. *Hardly ever* (`wrawul har`) is a hair over *sometimes*, `barely(E, sometimes(T))`, and clashes with *never*.
 *   E is the ending: `-l` measures the margin, `-m` reports the effort.
 * On an adjective of a role's noun (`zodozel wruwul gonumul vowurol.`) the word stays in the adjective's detail and
 * denies nothing of anyone else; `match()` keeps it from answering a question about the plain adjective.
 */
import { ENDING, ROLE, SERIES } from "../grammar/jobs.generated.js";
import { wordRows } from "./translate-adjective.js";
import { pool as poolClaim } from "./translate-conditions.js";
import { plainView } from "./translate-helpers.js";
import { only } from "./translate-holder.js";
import { resumedDetails } from "./translate-links.js";
import type { Ctx, Frames, Why } from "./translate-types.js";
import type { Translator } from "./translate.js";
import type { Claim, Detail, Frame, Reading, Term } from "./types.js";
import { marginOf, type Margin } from "./value.js";

/** A claim without one of its margin words, and which word it was. */
type Bare = { margin: Margin; claim: Claim };

/** `details` less the one at `i`. */
const without = (details: readonly Detail[], i: number): Detail[] => details.filter((_, j) => j !== i);

/** Each way to take one margin word off a detail that `on` picks. */
function gradedDetails(details: readonly Detail[], on: (d: Detail) => boolean): { margin: Margin; details: Detail[] }[] {
  return details.flatMap((d, i) => {
    if (!on(d) || !d.details) return [];
    return d.details.flatMap((inner, k) => {
      const graded = marginOf(inner);
      if (!graded) return [];
      const left = without(d.details!, k);
      return [{ margin: graded, details: details.map((x, j) => (j === i ? { ...x, details: left.length ? left : undefined } : x)) }];
    });
  });
}

const at = (d: Detail): number => d.words[0]?.at ?? 0;

/** Whether an `/h/` word only measures the act: a number (`hrawul`), or a join-relation with no `/b/` (`han` *including*). */
export function measures(d: Detail): boolean {
  const word = d.words.length === 1 && !d.hosted ? d.words[0] : undefined;
  return word?.pos === ROLE.adverb && (word.family.kind === "number" || (word.family.kind === "joinMarker" && word.ending === ENDING.named));
}

/**
 * What the claim's own margin words leave of it. Each one is about the act with what comes after it, so the claim it
 * reaches or misses is without the measuring words before it: `zazozon vowurol han hruwul.` did not walk. Of two,
 * the earlier is about the later, so *barely almost* did not happen; what *almost almost* or *almost barely* falls short
 * of is itself short of the act or over it, which leaves the act open.
 */
function ownMargins(claim: Claim): Bare[] {
  const own = claim.details.filter((d) => marginOf(d)).sort((a, b) => at(a) - at(b));
  const reached = own.findIndex((d) => marginOf(d)!.name === "almost");
  return own.slice(0, reached < 0 ? own.length : reached + 1).flatMap((d, i) => {
    const margin = marginOf(d)!;
    if (margin.name === "almost" && i < own.length - 1) return [];
    return [{ margin, claim: { ...claim, details: claim.details.filter((x) => x !== d && !(measures(x) && at(x) < at(d))) } }];
  });
}

/** The claim without each margin word that grades the claim itself: its adverb ({@link ownMargins}), or the word before its adverb or its predicate adjective, one word off at a time. */
export function bareClaims(claim: Claim): Bare[] {
  const onClaim = [...ownMargins(claim), ...gradedDetails(claim.details, (d) => d.kind === "adverb").map(({ margin, details }) => ({ margin, claim: { ...claim, details } }))];
  const onPredicate = claim.predicate.flatMap((p, i) => {
    if (p.kind !== "thing") return [];
    const put = (details: Detail[]): Term[] => claim.predicate.map((x, j) => (j === i ? { ...p, details } : x));
    return gradedDetails(p.details, (d) => d.key === "slot:adj").map(({ margin, details }) => ({ margin, claim: { ...claim, predicate: put(details) } }));
  });
  return [...onClaim, ...onPredicate];
}

/** {@link bareClaims} of a reading's claim, each at the place or the time that the claim itself resumes (*almost sits there* denies the sitting there). */
export function bareClaimsOf(tr: Translator, reading: Reading, claim: Claim): Bare[] {
  const bare = bareClaims(claim);
  const resumed = bare.length ? resumedDetails(tr, claim, reading) : [];
  return resumed.length ? bare.map(({ margin, claim: c }) => ({ margin, claim: { ...c, details: [...c.details, ...resumed] } })) : bare;
}

/**
 * Row 94 on a claim: `text`, the term of `claim`, brings the claim without the word, denied for *almost*. `member`: the
 * claim about one member of a joined role, which `ctx.subst` writes, as a question is matched against it. What any other
 * word before its predicate adjective brings comes with it ({@link wordRows}).
 */
export function marginRows(tr: Translator, reading: Reading, text: string, claim: Claim, ctx: Ctx, member?: Claim): void {
  if (ctx.wrap && !plainView(ctx.wrap)) return;
  const members = member && bareClaimsOf(tr, reading, member);
  for (const [i, { margin, claim: bare }] of bareClaimsOf(tr, reading, claim).entries()) {
    const m = tr.claim(bare, ctx);
    const plain: Ctx = { ...ctx, choice: false, gate: undefined };
    tr.fromRow(plain, 94, { when: margin.name, values: { M: m, T: text }, wrap: (t) => tr.w(ctx, t) });
    poolClaim(tr, reading, m, members?.[i]?.claim ?? bare, margin.name === "almost" ? -1 : 1);
  }
  wordRows(tr, reading, text, claim, ctx, member);
}

/** The margin word right before a restrictor, if it has one. */
export function restrictorMargin(restrictor: Frame): Margin | undefined {
  return restrictor.details?.map(marginOf).find((m) => !!m);
}

/** Why a restrictor with a margin word has no row beside the reading's other frames: it is read alone, or inside a holder's view. */
export function marginWhy(frames: Frames): Why | undefined {
  const r = frames.restrictor;
  if (!r || !restrictorMargin(r) || only(frames, ["restrictor", "holder", "channel"])) return undefined;
  return { construction: "frameCombination", reason: "noRow" };
}

/**
 * Row 94 on a restrictor over the claim T: true when its rules are all the restrictor writes, `"beside"` when row 15
 * writes *always* too (*barely always*), or why it has no row: listed occasions, *usually*, *barely never*, and
 * *sometimes* but for *hardly ever*.
 */
export function restrictorMarginRow(tr: Translator, restrictor: Frame, margin: Margin, text: string, ctx: Ctx): true | "beside" | Why {
  const bad: Why = { construction: restrictor.construction, key: restrictor.key, reason: "noRow" };
  if (restrictor.occasions?.length || restrictor.hosted || (ctx.wrap && !plainView(ctx.wrap))) return bad;
  const { series, ending } = restrictor.values;
  const always = series === SERIES.everythingBut && ending === ENDING.concrete;
  const never = series === SERIES.and && ending === ENDING.concrete;
  const sometimes = series === SERIES.and && ending === ENDING.resume;
  if (margin.name === "almost" ? !(always || never) : !(always || sometimes)) return bad;
  tr.write(...(restrictor.details ?? []).filter((d) => marginOf(d)));
  const mark = `${always ? "always" : never ? "never" : "sometimes"}(${text})`;
  tr.fromRow(ctx, 94, { when: `${margin.name}Mark`, values: { E: margin.ending, M: mark }, wrap: (t) => tr.w(ctx, t) });
  if (margin.name === "barely" && always) return "beside";
  // The markers of row 15 hold the wrapped term (`always(view(H, T))`), and `fits` relates only bare ones.
  const when = always ? "notAlways" : "notNever";
  tr.fromRow(ctx, 94, { when, values: { T: tr.w(ctx, text) } });
  if (!ctx.wrap) tr.fromRow(ctx, 94, { when: `${when}Fits`, values: { T: text } });
  return true;
}
