/**
 * Short replies and blank answers (docs/meta/realizer.md#canonical-choices): a reading that carries parts of the
 * sentence before it (fill-ask-jobs.md#short-replies, questions.md#fill-ask) is written as the parts it said, which the
 * reader carries back in again when it reads the reply after the sentence before.
 */
import { claimTerms, type MeaningReading } from "./meaning.js";

/**
 * The part of a reading its spelling writes: the reading itself, or for a short reply (`replyTo`) the reading without
 * the roles, verb, predicate words, details, frames and stance lists it shares with the sentence before. The order pairs
 * keep the frames that stay, renumbered.
 */
export function saidPart(view: MeaningReading): MeaningReading {
  const before = view.replyTo;
  if (!before) return view;
  const carried = new Set<object>([...claimTerms(before), ...before.claim.details, ...before.frames, ...(before.stanceLists ?? [])]);
  const own = <T extends object>(part: T): boolean => !carried.has(part);
  const claim = view.claim;
  const kept = view.frames.map((frame, index) => [frame, index] as const).filter(([frame]) => own(frame));
  const at = new Map(kept.map(([, index], to) => [index, to]));
  const both = (a: number, b: number): boolean => at.has(a) && at.has(b);
  const stanceLists = view.stanceLists?.filter(own);
  return {
    id: view.id,
    frames: kept.map(([frame]) => frame),
    order: view.order.filter((pair) => both(pair.over, pair.under)).map((pair) => ({ ...pair, over: at.get(pair.over)!, under: at.get(pair.under)! })),
    unordered: view.unordered.filter(([a, b]) => both(a, b)).map(([a, b]): [number, number] => [at.get(a)!, at.get(b)!]),
    ...(stanceLists?.length ? { stanceLists } : {}),
    claim: {
      ...(claim.verb && own(claim.verb) ? { verb: claim.verb } : {}),
      roles: Object.fromEntries(Object.entries(claim.roles).filter(([, term]) => own(term))),
      predicate: claim.predicate.filter(own),
      details: claim.details.filter(own),
      ...(claim.clauses ? { clauses: claim.clauses } : {}),
    },
    links: view.links,
  };
}
