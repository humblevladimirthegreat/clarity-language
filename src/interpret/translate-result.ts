/**
 * The hinges whose clause after `blarl` sits beside the event, each alone in the clause. Row 79
 * (more-hinges.md#result-hinge): the result hinge `hahom`, *so … that*. The result really happened: the event, the
 * result (the clause after `blarl`, or a `bl-` noun as its kind, as row 21 writes a condition) and the link
 * `cause(Event, Result)` are all claimed, row 10's terms with the event as the cause. What else the sentence says of an
 * event, a degree word too, only says how it led there ("it did so by being *so much*"), so the link answers a question
 * that leaves it out (`Sides`, solve-questions.ts), and one that has it only when this sentence says it. Row 90 (dependents.md#so-that): `thovam`,
 * *so that*, your own aim for the event; the event and the marker `aim(Event, Outcome)` are claimed, and "it does not
 * claim the outcome happened"; after `blurl`, *so that … not*, the marker holds `neg(Outcome)`. Row 91 (dependents.md#hinges): `hezem`, *whereas*, "two facts side by side, no
 * expectation": both are claimed, with no marker. The hinge beside any other frame, a denial, an *or* list, a `bl-`
 * name as the result (any `bl-` word on rows 90 and 91), or a second clause with frames of its own has no row.
 */
import type { Claim, Frame, Reading } from "./types.js";
import type { Ctx, Frames, Literal, Why } from "./translate-types.js";
import { claimTerms, isOrList, termFrames } from "./translate-helpers.js";
import { condition, heldOff, nounCondition, outcomeTerm, pool, secondClause } from "./translate-conditions.js";
import { inOwnView } from "./translate-marks.js";
import type { Translator } from "./translate.js";

/** What each of these hinges claims of its second clause, by key and gloss. */
const SIDE_HINGES: Readonly<Record<string, "result" | "aim" | "whereas">> = {
  "overlay:clause_hinge:adverb so-result": "result",
  "overlay:clause_hinge:stance so-that": "aim",
  "overlay:clause_hinge:adverb whereas": "whereas",
};

const sideOf = (f: Frame): "result" | "aim" | "whereas" | undefined => SIDE_HINGES[`${f.key} ${f.values["gloss"] ?? ""}`];

/** Whether a frame is one of these hinges: `hahom`, `thovam` or `hezem`. */
export function resultHinge(f: Frame): boolean {
  return sideOf(f) !== undefined;
}

/** Whether the reading's other frames leave the hinge a row: none beside it. */
export function resultAlone(frames: Frames): boolean {
  return Object.entries(frames).every(([k, v]) => k === "result" || (k === "standalone" ? !frames.standalone.length : !v));
}

/** Rows 79, 90 and 91's rules into `ctx.out`; true, or why the reading is left out. */
export function soResult(tr: Translator, reading: Reading, frames: Frames, heads: { text: string; claim: Claim; sign: 1 | -1; body?: Literal[] }[], body: Literal[], ctx: Ctx): true | Why {
  const frame = frames.result!;
  const side = sideOf(frame)!;
  const bad = { construction: frame.construction, key: frame.key, reason: "noRow" };
  if (!resultAlone(frames) || ctx.wrap || ctx.deny || ctx.choice || ctx.gate || body.length || reading.stanceLists?.length) return bad;
  if (heads.length !== 1 || heads[0]!.sign < 0 || heads[0]!.body?.length || claimTerms(heads[0]!.claim, false).some(isOrList)) return bad;
  const noun = side === "result" ? nounCondition(tr, frame) : undefined;
  const result = noun ? undefined : condition(tr, reading, frame);
  if (!noun && (!result || tr.unrowed(result) || result.stanceLists?.length || result.frames.some((f) => f.key !== "slot:newMember") || claimTerms(result.claim).some((t) => termFrames(t).length || isOrList(t)))) return bad;
  const at: Ctx = { ...ctx, reading: result ?? reading, asserted: false };
  const own = noun?.text ?? tr.claim(result!.claim, at);
  if (/\bX\b/.test(own)) return bad;
  const h = heads[0]!;
  // What *possibly* covers on either side is an event that only may be so.
  const [out, resultText] = [outcomeTerm(tr, h, ctx), result ? inOwnView(tr, result.claim, own, at) : own];
  tr.use(frame);
  if (side !== "aim") pool(tr, result ?? reading, own, noun?.claim ?? result!.claim, 1);
  pool(tr, reading, h.text, h.claim, h.sign);
  tr.rule(ctx, out, []);
  if (side !== "aim") tr.rule(ctx, resultText, []);
  if (side !== "aim" && result) secondClause(tr, result, own, ctx);
  if (side === "result") {
    tr.results.add(reading.id);
    tr.rule(ctx, `cause(${out},${resultText})`, []);
  }
  if (side === "aim") tr.rule(ctx, `aim(${out},${heldOff(frame) ? `neg(${resultText})` : resultText})`, []);
  return true;
}
