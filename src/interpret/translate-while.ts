/**
 * The sentence after `herom blarl` (*while*), or `herol blarl` (*only while*), where the main clause says more than one plain act (dependents.md#time-hinges):
 * *While* "place\[s\] this event in time relative to […] the next sentence", so both are said to happen, whatever else the
 * main clause says of its own act: `zazozon vowurol hual herom blarl zalazun vozuyel.` says that Alazun sits, as
 * `zazozon vowurol herom blarl zalazun vozuyel.` does. There the hinge stays a detail of the main clause's claims, and
 * the sentence is claimed beside them; the `while` row (`duringOf`, translate-links.ts) takes a main clause and a
 * sentence with no more than their act, and writes `while(E1, E2)`.
 *
 * The sentence takes part in what the main clause leaves open or denies, so it is not claimed where the main clause does
 * not say that its act happens: under MAY, a likelihood, a holder, a say word, a plan, FORMER or NOTIONAL, as the outcome
 * of another hinge, with a denial, *not yet* or *no longer*, with any restrictor but *always* (*always when it rains*
 * needs no rain), and with a universal over a set that may have no one in it (*every dog* needs no dog, *everyone* has
 * someone).
 */
import { ROLE, SERIES } from "../grammar/jobs.generated.js";
import { openKey, WHILE } from "./looser.js";
import { pool as poolClaim, secondClause } from "./translate-conditions.js";
import { readingFrames } from "./translate-frames.js";
import { claimTerms, isEmptyClaim, isOrList, termFrames } from "./translate-helpers.js";
import { only } from "./translate-holder.js";
import { verbDenial } from "./translate-links.js";
import { restrictorMargin } from "./translate-margin.js";
import { inOwnView, ownViewCtx } from "./translate-marks.js";
import { bareCtx, deniedMemberRows } from "./translate-members.js";
import { useCarried } from "./translate-next-sentence.js";
import { isBareAlways } from "./translate-sake.js";
import { universalSet } from "./steps.js";
import type { Ctx, Frames } from "./translate-types.js";
import type { Translator } from "./translate.js";
import type { Reading } from "./types.js";

/** The slots beside which a clause still says that its act happens. */
const HAPPENS: readonly (keyof Frames)[] = ["universal", "universalToo", "restrictor", "zone", "attitude", "mirative", "motive", "sakes", "ability", "climate", "phase", "standalone"];

/** Whether the reading's main clause says that its act happens. */
function happens(reading: Reading, frames: Frames, ctx: Ctx): boolean {
  if (!only(frames, HAPPENS) || ctx.deny || ctx.choice || ctx.gate || (ctx.wrap && ctx.wrap.kind !== "ability")) return false;
  const r = frames.restrictor;
  if (r && (!isBareAlways(r) || restrictorMargin(r)?.name === "almost")) return false;
  const sets = [frames.universal, frames.universalToo].flatMap((f) => (f ? [f.hosted] : []));
  if (sets.some((s) => !s || universalSet(s)?.row !== 88)) return false;
  return claimTerms(reading.claim, false).every((t) => t.kind !== "list" || sets.includes(t) || (t.members.length > 0 && t.values["series"] !== SERIES.not && t.values["series"] !== SERIES.anythingBut));
}

/** Claims the sentence after a `herom blarl` that stays a detail of the claim, or nothing where the head comment says so. */
export function whileBeside(tr: Translator, reading: Reading, frames: Frames, ctx: Ctx): void {
  const hosted = reading.claim.details.find((d) => openKey(d.key) === WHILE && d.values["pos"] !== ROLE.adjective)?.hosted;
  if (hosted?.kind !== "clause" || !happens(reading, frames, ctx)) return;
  const second = hosted.reading;
  const own = readingFrames(second);
  if (!only(own, ["standalone"]) || tr.unrowed(second) || second.stanceLists?.length || isEmptyClaim(second.claim)) return;
  const denial = verbDenial(second.claim);
  if (claimTerms(second.claim).some((t) => t !== denial && (termFrames(t).length || isOrList(t)))) return;
  const beside: Ctx = { ...bareCtx(ctx), asserted: false };
  const at: Ctx = { ...beside, reading: second };
  if (!tr.visited.includes(second)) tr.visited.push(second);
  tr.use(...own.standalone);
  useCarried(tr, reading, second);
  if (denial) {
    tr.write(denial);
    tr.use(...(denial.frames ?? []));
    const { text, claim } = tr.substituted(second.claim, denial, denial.members[0]!, at);
    tr.rule(beside, inOwnView(tr, claim, `neg(${text})`, at), []);
    poolClaim(tr, second, text, claim, -1);
    deniedMemberRows(tr, second, { text, claim, sign: -1 }, [denial], { ...ownViewCtx(tr, claim, at)! });
    return;
  }
  const text = tr.claim(second.claim, at);
  tr.rule(beside, inOwnView(tr, second.claim, text, at), []);
  poolClaim(tr, second, text, second.claim, 1);
  secondClause(tr, second, text, beside);
}
