/**
 * Row 59 (dependents.md#hinges): *although*, the hinge `thezem`. The event and the obstacle are
 * both claimed, and the marker `although(Cond, Out)` is your expectation that the obstacle would normally have stopped
 * the event; no rule derives anything from the marker, and it clashes with nothing. A holder wraps all three,
 * wherever its seam word sits (holder.md#what-the-holder-covers). MAY right before `thezem` (its frame marked
 * `values.reach: "expectation"` when the reading copies its scope) hedges only the marker,
 * as MAY right before *because* hedges only the link (contrary-to.md#contrary-to-holder): the event and the obstacle stay
 * your claim, the marker waits on the gate `maybe(Id)`, and `may(although(Cond, Out))` holds. MAY earlier in the clause
 * hedges the whole, as before *because*: one gate takes the event, the obstacle and the marker, and each is claimed as
 * `may(..)`. MAY after the hinge stays left, as does MAY with *even if* or, earlier in the clause, beside a holder. A `bl-` name as the obstacle (`thezem blalazun`, *despite Alazun*) is
 * the named one: the event and the marker are claimed, and nothing says the name is there, which no row claims of a name.
 * A word that takes something back right before `thezem` (`waburom thezem`) holds back the marker alone, as it does the
 * link of *because* (`holdLink`, translate-conditions.ts).
 * *Even if* (`thezem thohem`, because-and-iff.md#unless-and-even-if) claims the event and the marker, not the condition.
 * A say word before either is data over the whole (`sayDataOver`, translate-steps.ts), never these rules.
 */
import type { Claim, Frame, Reading } from "./types.js";
import type { Ctx, Frames, Literal, Why } from "./translate-types.js";
import { claimTerms, heldBack, isOrList, linkHedge, termFrames } from "./translate-helpers.js";
import { conditionText, deniedItems, joinedClauses } from "./translate-condition-items.js";
import { condition, heldOff, holdLink, namedObstacle, nounCondition, outcomeTerm, pool, secondClause, splitDenial } from "./translate-conditions.js";
import { inOwnView, viewed } from "./translate-marks.js";
import { readingPair } from "./translate-pairs.js";
import type { Translator } from "./translate.js";
import { frontText, HOSTED } from "../forms/leaf-front.js";

/**
 * *Even if* (because-and-iff.md#unless-and-even-if): the *if* hinge right under `thezem`, sharing its condition, as the
 * `hinge.although` over `hinge.if` pair (hinge.ts) gives its own rules.
 */
export function evenIf(reading: Reading, frames: Frames): boolean {
  const { although: a, hinge: h } = frames;
  if (!a || !h || h.values["gloss"] !== "if" || h.hosted !== a.hosted) return false;
  const pair = readingPair(reading, frames, a, h);
  return pair.over === a && pair.rule === "rules";
}

/**
 * Whether the pair rows let `f` stand beside *although*: `f` covers `thezem` and their pair composes or has rules of its
 * own, or `f` is the *if* hinge of *even if*. A frame after the hinge stays left, whatever its pair says. A universal and
 * a standalone stance list have no `frameRefs` line, so the caller refuses them first.
 */
export function besideAlthough(reading: Reading, frames: Frames, f: Frame): boolean {
  if (f === frames.hinge) return evenIf(reading, frames);
  const pair = readingPair(reading, frames, f, frames.although!);
  return pair.over === f && (pair.rule === "rules" || pair.rule === "composes");
}

/**
 * Whether the reading's other frames leave *although* a row: each stands beside it by its pair. A pair sees two frames
 * only, so three conditions on more are stated here: a holder needs its seam channel, MAY beside a holder stands only
 * right before `thezem`, and *even if* stands beside neither MAY nor a holder (`although` refuses the holder).
 */
export function althoughAlone(reading: Reading, frames: Frames): boolean {
  if (frames.universal || frames.standalone.length || (frames.holder && !frames.channel)) return false;
  if (frames.may && (frames.hinge || (frames.holder && !expectationMay(frames)))) return false;
  const others = [frames.hinge, frames.restrictor, frames.may, frames.mayHost, frames.likely, frames.because, frames.zone, frames.say, frames.notional, frames.intention, frames.motive, frames.attitude, frames.heldChannel];
  return others.every((f) => !f || besideAlthough(reading, frames, f));
}

/** MAY as its own word right before `thezem`: it hedges only the hinge's expectation. */
export function expectationMay(frames: Frames): boolean {
  return !!frames.although && frames.may?.values["reach"] === "expectation";
}

/** Row 59's rules into `ctx.out`; true, or why the reading is left out. */
export function although(tr: Translator, reading: Reading, frames: Frames, heads: { text: string; claim: Claim; sign: 1 | -1; body?: Literal[] }[], body: Literal[], ctx: Ctx): true | Why {
  const frame = frames.although!;
  const bad = heldBack(reading) ?? { construction: frame.construction, key: frame.key, reason: "noRow" };
  // A carried holder, a say word in the view, a choice, a gate or a denial has no row yet.
  const wrap = ctx.wrap;
  // *Even if*: the outcome and the marker, the condition not claimed; under a holder it has no row yet.
  const even = evenIf(reading, frames);
  if (frame.values["gloss"] !== "although" || !althoughAlone(reading, frames) || (even && (frames.holder || wrap)) || (linkHedge(frame) && (even || frames.may)) || (wrap && (!frames.holder || wrap.kind !== "view" || wrap.say || wrap.may))) return bad;
  if (heads.length !== 1 || heads[0]!.body?.length || body.length || ctx.deny || ctx.choice || ctx.gate || reading.stanceLists?.length) return bad;
  const noun = nounCondition(tr, frame);
  const named = noun ? undefined : namedObstacle(frame);
  const { cond, denial } = splitDenial(noun || named ? undefined : condition(tr, reading, frame));
  const several = cond && !even ? deniedItems(tr, cond, { ...ctx, reading: cond, asserted: false }) : undefined;
  if (!noun && !named && (!cond || !(cond.claim.clauses ? joinedClauses(tr, cond, true) : !tr.unrowed(cond)) || cond.stanceLists?.length || cond.frames.some((f) => f.key !== "slot:newMember") || (!several && claimTerms(cond.claim).some((t) => termFrames(t).length || isOrList(t))))) return bad;
  const own = noun?.text ?? (named ? tr.term(named, frontText(HOSTED), ctx) : conditionText(tr, cond!, { ...ctx, reading: cond!, asserted: false }, several));
  if (/\bX\b/.test(own)) return bad;
  // *Unless* (`blurl`, under *even if*) and a denied obstacle each say it must not hold; both together, that it must.
  const signed = heldOff(frame) !== !!denial ? `neg(${own})` : own;
  const condText = cond ? inOwnView(tr, cond.claim, signed, { ...ctx, reading: cond }) : signed;
  const h = heads[0]!;
  const out = outcomeTerm(tr, h, ctx);
  const w = (t: string): string => tr.w(ctx, t);
  const may = expectationMay(frames);
  tr.use(frame);
  if (even) {
    if (cond) condition(tr, reading, frames.hinge!);
    tr.use(frames.hinge);
  }
  if (denial) tr.write(denial.list);
  if (!named && !several) pool(tr, cond ?? reading, own, noun?.claim ?? cond!.claim, denial && !even ? -1 : 1);
  pool(tr, reading, viewed(h.text)?.inner ?? h.text, h.claim, h.sign);
  const marker = `although(${condText},${out})`;
  if (frames.may && !may) {
    // MAY earlier than `thezem` covers the event, the obstacle and the marker, one choice together, as R4b-5's MAY
    // earlier than *because* does.
    for (const t of named ? [out, marker] : [out, condText, marker]) tr.rule(ctx, `may(${t})`, []);
    tr.rule(ctx, `maybe(${ctx.id})`, [], "gate");
    ctx.gate = `maybe(${ctx.id})`;
  }
  tr.rule(ctx, w(out), []);
  if (!named && !even) tr.rule(ctx, w(condText), []);
  if (cond && !even) secondClause(tr, cond, own, ctx, denial, several);
  if (may) {
    // MAY right before `thezem` hedges only the marker, as R4b-5's MAY right before *because* hedges only the link.
    tr.rule(ctx, `may(${marker})`, []);
    tr.rule(ctx, `maybe(${ctx.id})`, [], "gate");
    ctx.gate = `maybe(${ctx.id})`;
  }
  tr.rule(holdLink(tr, frame, [marker], [], ctx), w(marker), []);
  return true;
}
