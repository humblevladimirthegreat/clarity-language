/**
 * Open steps (docs/meta/argument-map.md#open-steps): each reason of a *because* that nobody has supported or challenged.
 * Browser-safe: no Node APIs.
 */
import { evidenceOf } from "../interpret/evidence.js";
import type { Exchange } from "./exchange.js";
import { hostedId, isVouched, latest, type ArgumentLists } from "./lists.js";
import { claimAt } from "./reply.js";
import { sameClaim } from "./same.js";
import type { Sides, Stand } from "./sides.js";

/** A reason one person gives, and the claim or the call it is given for. */
type Reason = { reason: Stand; outcome: Stand; denied: boolean };

/** The reasons still open, in the order given: each one's giver stands by it, and by what it is given for. */
export function openSteps({ turns }: Exchange, { sides }: Pick<ArgumentLists, "sides">): Stand[] {
  const now = new Set([...latest(sides, 0), ...latest(sides, 1)]);
  const reasons = sides.stands.flatMap((s) => reasonsFor(s, sides));
  const same = (a: Stand, b: Stand): boolean => sameClaim(a, b, sides) === "same";
  const settled = ({ reason, outcome }: Reason): boolean =>
    // The other person claims it too, or denies it.
    [...now].some((s) => s.by !== reason.by && isVouched(s) && same(s, reason)) ||
    // Someone gives a reason for it, or the other person denies that it is why.
    reasons.some((r) => !r.denied && same(r.outcome, reason)) ||
    reasons.some((r) => r.denied && r.reason.by !== reason.by && same(r.reason, reason) && same(r.outcome, outcome)) ||
    // The other person's reply points to how its giver knows it.
    turns.some((t) => t.by !== reason.by && t.target && claimAt(sides, t.target) === reason && isEvidence(reason, t.target.words, sides));
  const open = reasons.filter((r) => !r.denied && now.has(r.reason) && now.has(r.outcome) && !settled(r)).map((r) => r.reason);
  return open.filter((s, i) => !open.slice(0, i).some((earlier) => earlier.by === s.by && same(earlier, s)));
}

/** The reasons a person's own words give for a claim they make or an act they call for. */
function reasonsFor(outcome: Stand, sides: Sides): Reason[] {
  if (outcome.yesTo || outcome.side === "nothing" || outcome.side === "not checked") return [];
  return outcome.path.frames.flatMap(({ frame, reading, lists }): Reason[] => {
    if (frame.family !== "hinge" || frame.values["gloss"] !== "because" || reading !== outcome.reading || !lists.every((l) => l.standing === "denied")) return [];
    const id = hostedId(reading, frame);
    const reason = sides.stands.find((s) => s.from === id && (isVouched(s) || s.side === "passes on"));
    return reason ? [{ reason, outcome, denied: lists.length % 2 === 1 }] : [];
  });
}

/** Whether the words of a target are those of how a claim's writer knows it: a reply to them questions the evidence. */
function isEvidence({ path, turn, reading }: Stand, words: readonly number[], { log }: Sides): boolean {
  const first = log.entries.find((e) => e.at === turn)?.words?.first;
  if (first === undefined) return false;
  return path.frames.some((pf) => {
    const own = new Set(pf.frame.words.map((w) => w.at));
    return pf.reading === reading && words.every((w) => own.has(first + w)) && evidenceOf({ ...path, frames: [pf] }).length > 0;
  });
}
