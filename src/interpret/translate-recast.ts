/**
 * Rows 82 and 83, a recast resume read past its own stem (resume-sense.md#resuming-in-a-different-role; the reader's
 * `recast` mark, read-recast.ts).
 * - Row 82: a noun's stem on `/v/` is "the same action again, now involving that entity". The claim's functor is the
 *   action of the sentence that holds the noun (`zazozon vehohel. zalazun vazozor.`: `ehohe(z(alazu))`, written by
 *   `Translator.claim` through {@link recastAction}), and `involving(T, E)` holds wherever that term T does, E the noun's
 *   referent. The page names no role for E (*do the same to / with it*), so E takes none.
 * - Row 83: a verb's stem on `/ɡ/` is "*is doing so*, in the middle of that same event, as the one doing it". The claim
 *   stays the event root on `/ɡ/` (`isa(azozo, owuro)`, predication.md#in-progress), and `sameevent(T, E)` holds
 *   wherever T does, E the resumed verb's own claim term (`owuro(z(alazu))`).
 * As rows 76 and 78 write theirs, each holds only where the claim's own term is the reading's: under a denial, a
 * universal, a holder's view or a say word, a rank list or a verb join the reading is left out, as it is when the event
 * has no verb (row 82) or no plain term (row 83).
 */
import type { Ctx, Why } from "./translate-types.js";
import type { Translator } from "./translate.js";
import type { Claim, Term } from "./types.js";

type Recast = NonNullable<Extract<Term, { kind: "thing" }>["recast"]>;

const noRow = (construction: string): Why => ({ construction, key: "anaphor:content", reason: "noRow" });

/** Row 82: the action a noun recast on `/v/` takes again, the verb of the reading that holds the noun. */
export function recastAction(verb: Term | undefined): Term | undefined {
  return verb?.kind === "thing" && verb.recast?.kind === "action" ? verb.recast.event?.claim.verb : undefined;
}

/** Row 82: the noun recast on `/v/` that a claim's verb is, or undefined. */
export function recastActionOf(claim: Claim): Recast | undefined {
  const verb = claim.verb;
  return verb?.kind === "thing" && verb.recast?.kind === "action" ? verb.recast : undefined;
}

/** Row 83: the verb recast on `/ɡ/` that is a claim's predicate, or undefined. */
export function recastUnderwayOf(claim: Claim): Recast | undefined {
  const found = claim.predicate.flatMap((p) => (p.kind === "thing" && p.recast?.kind === "underway" ? [p.recast] : []));
  return found.length === 1 ? found[0] : undefined;
}

/**
 * Rows 82 and 83's rules from the claim's own term `source`: true when the claim has no recast or its rule is written,
 * else why the reading is left out. `plain`: the claim's term is the reading's own.
 */
export function recastRows(tr: Translator, claim: Claim, source: string | undefined, ctx: Ctx, plain: boolean): true | Why {
  const action = recastActionOf(claim);
  const underway = recastUnderwayOf(claim);
  if (!action && !underway) return true;
  if (!plain || !source) return noRow("resolve.content.bound");
  const bare: Ctx = { ...ctx, choice: false, gate: undefined };
  if (action) {
    if (!recastAction(claim.verb)) return noRow("resolve.content.bound");
    tr.fromRow(bare, 82, { values: { T: source, E: tr.term(action.of, "e", ctx) } });
  }
  if (underway) {
    const event = underway.event ? tr.plainTerms.get(underway.event.id) : undefined;
    if (!event) return noRow("resolve.content.bound");
    tr.fromRow(bare, 83, { values: { T: source, E: event } });
  }
  return true;
}
