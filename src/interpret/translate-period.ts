/**
 * A claim over each of a kind of time (restrictors.md#time-after-restrictor, number-roles.md#number-as-adverb-by-marker): a
 * restrictor with a time after it (row 103, `hual blazurom` *every day*), and a divider with a unit of time (`hrubal
 * blazurom` *once a day*). Neither says anything of the moment a plain sentence is about.
 */
import { pool as poolClaim } from "./translate-conditions.js";
import { resumedDetails } from "./translate-links.js";
import type { Ctx } from "./translate-types.js";
import type { Head, Translator } from "./translate.js";
import type { Claim, Detail, Frame, Reading, Term } from "./types.js";
import { detailNumber, wordValue } from "./value.js";
import { HOSTED_KINDS } from "../grammar/hosted-kinds.js";
import { ENDING, SERIES } from "../grammar/jobs.generated.js";

/**
 * The times or events a restrictor with no hook counts over (`hual blazurom`, *every day*; restrictors.md#time-after-restrictor):
 * its `bl-` noun, or each one of a closed *and* list (`hual blahelom blavelum blal`, *every spring and every fall*).
 * Undefined for a hooked restrictor ({@link timeBound}), a name, a pronoun or a number, which are no time to count over.
 */
export function periodsOf(restrictor: Frame): Term[] | undefined {
  const { hosted } = restrictor;
  const { family } = restrictor.words[0]!;
  if (!hosted || (family.kind === "joinMarker" && family.hook)) return undefined;
  const and = hosted.kind === "list" && hosted.values["series"] === SERIES.and && hosted.values["ending"] === ENDING.concrete && !hosted.frames?.length;
  const items = and ? hosted.members : [hosted];
  return items.length && items.every((t) => t.kind === "thing" && !t.named && !t.frames?.length) ? items : undefined;
}

/**
 * Row 103: a restrictor over each of a kind of time. The marker holds the claim and the time, `each(T, D)`, so it says
 * nothing of the moment a plain sentence is about: neither the claim nor its denial follows or clashes. *Every day*
 * clashes with *never* and with *on no day*, and *never on a Monday* with *always* and *every Monday*. `huam` leaves
 * `each(T, D)` open, as row 15 does the claim. Every moment is in some day, so *on no day*, with a bare unit of time, is
 * *never*. Occasions before `hual` are its exceptions, `except(each(T, D), O)`.
 */
export function periodRows(tr: Translator, reading: Reading, ctx: Ctx, h: Head, periods: readonly Term[], says: "always" | "never" | "usually", occasions: readonly Detail[]): true {
  const claim = { ...h.claim, details: [...h.claim.details.filter((d) => !occasions.includes(d)), ...resumedDetails(tr, h.claim, reading)] };
  const text = tr.claim(claim, ctx);
  const O = occasions.length ? `w(${occasions.map((d) => tr.detail(d, ctx)).join(",")})` : undefined;
  tr.write(...occasions);
  const wrap = (t: string): string => tr.w(ctx, t);
  for (const period of periods) {
    const T = wrap(text);
    const D = tr.term(period, "each", { ...ctx, asserted: false });
    const E = `each(${T},${D})`;
    if (says === "usually") tr.fromRow(ctx, 15, { when: "alwaysOpen", values: { "T[X]": `each(${text},${D})` }, lead: [], leadFor: ["holds(isa(X, K))"], wrap });
    else if (says === "never" && isTimeUnit(period)) {
      tr.fromRow(ctx, 15, { when: "never", values: { T: text }, wrap });
      tr.fromRow(ctx, 15, { when: "neverMark", values: { T: text }, wrap });
    } else {
      const values = { T, E, M: O ? `except(${E},${O})` : E };
      tr.fromRow(ctx, 103, { when: `${says}Each`, values });
      tr.fromRow(ctx, 103, { when: `${says}EachClash`, values });
      if (!ctx.wrap) tr.fromRow(ctx, 103, { when: `${says}EachFits`, values });
    }
  }
  poolClaim(tr, reading, text, claim, says === "never" ? -1 : 1);
  return true;
}

/** A bare unit of time (`blazurom` *day*, `blogorom` *week*; measures-and-percent.md#stock-units), which leaves no moment out. */
export function isTimeUnit(t: Term): boolean {
  const { roots, endings } = HOSTED_KINDS.offset.amountOn;
  return t.kind === "thing" && !t.named && roots.includes(t.root) && endings.includes(t.values?.["ending"] as (typeof endings)[number]) && !t.details.length && !t.frames?.length;
}

/**
 * *Always* in a stretch of time or at a clock time (`held`) says nothing of the time a plain denial is about, which "may
 * be one the claim doesn't cover" (restrictors.md#always-hual), so a denial that names no such time does not clash. A
 * *never* covers every time, and does.
 */
export function boundedAlways(tr: Translator, reading: Reading, ctx: Ctx, held: string, plain: { text: string; claim: Claim }): void {
  poolClaim(tr, reading, plain.text, plain.claim, 1);
  const [same, wider, at] = [plain.text, "Q", held].map((t) => tr.w(ctx, t));
  tr.bounded.add(`apart(${same},${at}) :- not never(${same}).`);
  tr.bounded.add(`apart(${wider},${at}) :- fits(Q,${plain.text}), not never(${wider}).`);
}

/** A divider with a unit of time (`hrudol blazurom`, *once every two days*): how often, not when (number-roles.md#number-as-adverb-by-marker). */
function isTimeRate(d: Detail): boolean {
  const number = detailNumber(d);
  const value = number && wordValue(number);
  return d.kind === "adverb" && value?.kind === "scalar" && value.value < 0 && !!d.hosted && isTimeUnit(d.hosted);
}

/** Whether a claim says how often per unit of time. */
export const howOften = (claim: Claim): boolean => claim.details.some(isTimeRate);

/** A claim so many times per unit of time says nothing of the moment a plain denial is about, as {@link boundedAlways} says of *always* in a stretch; *never* still denies it. */
export function rateRows(tr: Translator, reading: Reading, ctx: Ctx, h: Pick<Head, "text" | "claim">): void {
  const rates = h.claim.details.filter(isTimeRate);
  if (!rates.length) return;
  const claim = { ...h.claim, details: h.claim.details.filter((d) => !rates.includes(d)) };
  boundedAlways(tr, reading, ctx, h.text, { text: tr.claim(claim, ctx), claim });
}
