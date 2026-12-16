/**
 * Row 59 (dependents.md#hinges): *although*, the hinge `thezem`. The event and the obstacle are
 * both claimed, and the marker `although(Cond, Out)` is your expectation that the obstacle would normally have stopped
 * the event; no rule derives anything from the marker, and it clashes with nothing. A holder right before `thezem`
 * (its frame marked `values.reach: "expectation"` when the reading copies its scope) takes only the marker,
 * `view(H, although(Cond, Out))`, and the event and the obstacle stay your claim (holder.md#what-the-holder-covers); a
 * holder elsewhere in the clause wraps all three. A `bl-` name as the obstacle (`thezem blalazun`, *despite Alazun*) is
 * the named one: the event and the marker are claimed, and nothing says the name is there, which no row claims of a name.
 */
import type { Claim, Frame, Reading, Term } from "./types.js";
import type { Ctx, Frames, Literal, Why } from "./translate-types.js";
import { claimTerms, isOrList, termFrames } from "./translate-helpers.js";
import { condition, nounCondition, pool } from "./translate-conditions.js";
import type { Translator } from "./translate.js";

/** Whether the reading's other frames leave *although* a row: only a holder with its seam channel beside it. */
export function althoughAlone(frames: Frames): boolean {
  const others = [frames.hinge, frames.universal, frames.restrictor, frames.may, frames.mayHost, frames.likely, frames.because, frames.zone, frames.say, frames.notional, frames.intention, frames.motive, frames.attitude, frames.heldChannel];
  return !others.some(Boolean) && !frames.standalone.length && (!frames.holder || !!frames.channel);
}

/** A holder whose seam word is right before `thezem`: it takes only the hinge's expectation. */
export function expectationHolder(frames: Frames): boolean {
  return !!frames.although && frames.holder?.values["reach"] === "expectation";
}

/** A `bl-` name as the obstacle (`thezem blalazun`); one of a name (`-ln`), a kind named as one and a described name have no row. */
function namedObstacle(frame: Frame): Term | undefined {
  const t = frame.hosted;
  if (t?.kind !== "thing" || !t.named || t.details.length || t.values?.["ending"] === "ln" || t.values?.["reading"] === "kind") return undefined;
  return t;
}

/** Row 59's rules into `ctx.out`; true, or why the reading is left out. */
export function although(tr: Translator, reading: Reading, frames: Frames, heads: { text: string; claim: Claim; sign: 1 | -1; body?: Literal[] }[], body: Literal[], ctx: Ctx): true | Why {
  const frame = frames.although!;
  const bad = { construction: frame.construction, key: frame.key, reason: "noRow" };
  // A carried holder, a say word in the view, a choice, a gate or a denial has no row yet.
  const wrap = ctx.wrap;
  if (frame.values["gloss"] !== "although" || !althoughAlone(frames) || (wrap && (!frames.holder || wrap.kind !== "view" || wrap.say || wrap.may))) return bad;
  if (heads.length !== 1 || heads[0]!.sign < 0 || heads[0]!.body?.length || body.length || ctx.deny || ctx.choice || ctx.gate || reading.stanceLists?.length) return bad;
  const noun = nounCondition(tr, frame);
  const named = noun ? undefined : namedObstacle(frame);
  const cond = noun || named ? undefined : condition(tr, reading, frame);
  if (!noun && !named && (!cond || tr.unrowed(cond) || cond.stanceLists?.length || cond.frames.some((f) => f.key !== "slot:newMember") || claimTerms(cond.claim).some((t) => termFrames(t).length || isOrList(t)))) return bad;
  const condText = noun?.text ?? (named ? tr.term(named, "bl", ctx) : tr.claim(cond!.claim, { ...ctx, reading: cond!, asserted: false }));
  if (/\bX\b/.test(condText)) return bad;
  const h = heads[0]!;
  const w = (t: string): string => tr.w(ctx, t);
  const own = expectationHolder(frames) ? (t: string): string => t : w;
  tr.use(frame);
  if (!named) pool(tr, cond ?? reading, condText, noun?.claim ?? cond!.claim, 1);
  pool(tr, reading, h.text, h.claim, h.sign);
  tr.rule(ctx, own(h.text), []);
  if (!named) tr.rule(ctx, own(condText), []);
  tr.rule(ctx, w(`although(${condText},${h.text})`), []);
  return true;
}
