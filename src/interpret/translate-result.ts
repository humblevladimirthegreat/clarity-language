/**
 * Row 79 (more-hinges.md#result-hinge): the result hinge `hahom`, *so … that*. The result really happened: the event,
 * the result (the clause after `blarl`, or a `bl-` noun as its kind, as row 21 writes a condition) and the link
 * `cause(Event, Result)` are all claimed, row 10's terms with the event as the cause. A degree word on the event says
 * only that it led there by being *so much*, so it adds nothing to the link. The hinge beside any other frame, a
 * denial, an *or* list, a `bl-` name as the result, or a result clause with frames of its own has no row.
 */
import type { Claim, Frame, Reading } from "./types.js";
import type { Ctx, Frames, Literal, Why } from "./translate-types.js";
import { claimTerms, isOrList, termFrames } from "./translate-helpers.js";
import { condition, nounCondition, pool } from "./translate-conditions.js";
import type { Translator } from "./translate.js";

/** Whether a frame is the result hinge `hahom`. */
export function resultHinge(f: Frame): boolean {
  return f.key === "overlay:clause_hinge:h" && f.values["gloss"] === "so-result";
}

/** Whether the reading's other frames leave the result hinge a row: none beside it. */
export function resultAlone(frames: Frames): boolean {
  return Object.entries(frames).every(([k, v]) => k === "result" || (k === "standalone" ? !frames.standalone.length : !v));
}

/** Row 79's rules into `ctx.out`; true, or why the reading is left out. */
export function soResult(tr: Translator, reading: Reading, frames: Frames, heads: { text: string; claim: Claim; sign: 1 | -1; body?: Literal[] }[], body: Literal[], ctx: Ctx): true | Why {
  const frame = frames.result!;
  const bad = { construction: frame.construction, key: frame.key, reason: "noRow" };
  if (!resultAlone(frames) || ctx.wrap || ctx.deny || ctx.choice || ctx.gate || body.length || reading.stanceLists?.length) return bad;
  if (heads.length !== 1 || heads[0]!.sign < 0 || heads[0]!.body?.length || claimTerms(heads[0]!.claim, false).some(isOrList)) return bad;
  const noun = nounCondition(tr, frame);
  const result = noun ? undefined : condition(tr, reading, frame);
  if (!noun && (!result || tr.unrowed(result) || result.stanceLists?.length || result.frames.some((f) => f.key !== "slot:newMember") || claimTerms(result.claim).some((t) => termFrames(t).length || isOrList(t)))) return bad;
  const resultText = noun?.text ?? tr.claim(result!.claim, { ...ctx, reading: result!, asserted: false });
  if (/\bX\b/.test(resultText)) return bad;
  const h = heads[0]!;
  tr.use(frame);
  pool(tr, result ?? reading, resultText, noun?.claim ?? result!.claim, 1);
  pool(tr, reading, h.text, h.claim, h.sign);
  tr.rule(ctx, h.text, []);
  tr.rule(ctx, resultText, []);
  tr.rule(ctx, `cause(${h.text},${resultText})`, []);
  return true;
}
