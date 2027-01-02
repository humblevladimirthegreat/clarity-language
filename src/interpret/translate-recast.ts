/**
 * Rows 82 and 83, a recast resume read past its own stem (resume-sense.md#resuming-in-a-different-role; the reader's
 * `recast` mark, read-recast.ts).
 * - Row 82: a noun's stem on `/v/` is "the same action again, now involving that entity". The claim's functor is the
 *   action of the sentence that holds the noun (`zazozon vehohel. zalazun vazozor.`: `ehohe(z(alazu))`, written by
 *   `Translator.claim` through {@link recastAction}), and `involving(T, E)` holds wherever that term T does, E the noun's
 *   referent. The page names no role for E (*do the same to / with it*), so E takes none.
 * - Row 83: a verb's stem on `/ɡ/` is "*is doing so*, in the middle of that same event, as the one doing it". The claim
 *   stays the event root on `/ɡ/` (`isa(azozo, owuro)`, predication.md#in-progress), and `sameevent(T, E)` holds
 *   wherever T does, E the resumed verb's own claim term (`owuro(z(alazu))`). So does M, the act with its own doer
 *   (`owuro(z(azozo))`), since *is walking* "tells you that Azozon walks" (predication.md#in-progress), and M is pooled.
 *   A list of people at once is so of each, and a closed one of nobody else. Of an *or* list each item's act follows from
 *   that item ({@link orList}).
 *   A word that grades the `/ɡ/` word (`walem`, *almost*) grades the being under way, so then M is not written.
 * As rows 76 and 78 write theirs, each holds only where the claim's own term is the reading's: under a denial, a
 * universal, a holder's view or a say word, a rank list or a verb join the reading is left out, as it is when the event
 * has no verb (row 82) or no plain term (row 83).
 */
import { pool as poolClaim } from "./translate-conditions.js";
import { bareClaims } from "./translate-margin.js";
import { ENDING, ROLE, SERIES } from "../grammar/jobs.generated.js";
import { claimMemberLists, memberList, saidIn, type ListTerm } from "./steps.js";
import { closedLists } from "./translate-closed.js";
import { isOrList, replaceTerm } from "./translate-helpers.js";
import type { Ctx, Why } from "./translate-types.js";
import type { Translator } from "./translate.js";
import type { Claim, Reading, Recast, Term } from "./types.js";

const noRow = (construction: string): Why => ({ construction, key: "anaphor:content", reason: "noRow" });

/** Row 82: the action a noun recast on `/v/` takes again, the verb of the reading that holds the noun. */
export function recastAction(verb: Term | undefined): Term | undefined {
  const event = verb?.kind === "thing" && verb.recast?.kind === "action" ? verb.recast.event : undefined;
  return event && saidIn(event.claim, ROLE.verb);
}

/**
 * Row 82 where the action taken again is a list of verbs (`zazozon vowurol vozuyel vam. zalazun vazozor.`): the claim
 * with those verbs as its own, on an open join, since the noun takes again what was done and not what a closed list shut
 * out. Undefined for any other claim, a list of anything but plain verbs among them.
 */
export function recastListed(claim: Claim): Claim | undefined {
  const list = recastAction(claim.verb);
  if (!list || !memberList(list) || !list.members.every((m) => m.kind === "thing")) return undefined;
  const { sharedDetails: _, ...own } = list;
  return { ...claim, verb: { ...own, shared: [], values: { ...list.values, ending: ENDING.abstract } } };
}

/** Row 82: the noun recast on `/v/` that a claim's verb is, or undefined. */
export function recastActionOf(claim: Claim): Recast | undefined {
  const verb = claim.verb;
  return verb?.kind === "thing" && verb.recast?.kind === "action" ? verb.recast : undefined;
}

/** Row 82: each noun recast on `/v/` among a claim's verbs, those of a list included. */
export function recastActionsOf(claim: Claim): Recast[] {
  const verbs = (verb: Term | undefined): Recast[] => (verb?.kind === "list" ? verb.members.flatMap(verbs) : verb?.kind === "thing" && verb.recast?.kind === "action" ? [verb.recast] : []);
  return verbs(claim.verb);
}

/** Row 83: the verb recast on `/ɡ/` that is a claim's predicate, or undefined. */
export function recastUnderwayOf(claim: Claim): Recast | undefined {
  const found = claim.predicate.flatMap((p) => (p.kind === "thing" && p.recast?.kind === "underway" ? [p.recast] : []));
  return found.length === 1 ? found[0] : undefined;
}

/**
 * Whether a verbless claim is more than its one plain `/ɡ/` word: a verb, another predicate, a margin, or a word that
 * grades or bounds that one, so the act under way does not follow. The word itself is the predicate's one detail
 * (`slot:adj`).
 */
export function gradedPredicate(claim: Claim): boolean {
  const [p, ...others] = claim.predicate;
  if (claim.verb || others.length || p?.kind !== "thing" || p.frames?.length || bareClaims(claim).length) return true;
  return p.details.length > 1 || p.details.some((d) => d.key !== "slot:adj" || d.frames?.length || d.details?.length || d.hosted);
}

/** Row 83: the act a claim whose one predicate is a recast verb says is under way, `zalazun vowurol` of `zalazun gowuror`. */
function underwayAct(claim: Claim, underway: Recast): Claim | undefined {
  return gradedPredicate(claim) ? undefined : { ...claim, predicate: [], verb: underway.of };
}

/** Rows 82 and 83's rules ({@link recastRows}) from the reading's `heads`: from the claim's own, or from each verb of an action that is a list ({@link recastListed}). */
export function recastHeads(tr: Translator, reading: Reading, claim: Claim, heads: readonly { text: string; claim: Claim }[], ranked: { verbs?: true; paired?: true } | undefined, ctx: Ctx, plain: boolean): true | Why {
  // A verb of a list that takes an action again (`vazozor vezuvel vam`) involves someone in its own claim.
  if (ranked?.verbs && !ranked.paired && plain) for (const h of heads) {
    const why = h.claim === claim ? true : recastRows(tr, reading, h.claim, h.text, ctx, true);
    if (why !== true) return why;
  }
  if (!recastListed(reading.claim)) return recastRows(tr, reading, claim, heads[0]?.text, ctx, plain && !ranked);
  for (const { text } of heads) {
    const why = recastRows(tr, reading, reading.claim, text, ctx, plain && !!ranked?.verbs && !ranked.paired);
    if (why !== true) return why;
  }
  return true;
}

/**
 * Rows 82 and 83's rules from the claim's own term `source`: true when the claim has no recast or its rule is written,
 * else why the reading is left out. `plain`: the claim's term is the reading's own.
 */
export function recastRows(tr: Translator, reading: Reading, claim: Claim, source: string | undefined, ctx: Ctx, plain: boolean): true | Why {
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
    const act = underwayAct(claim, underway);
    // Each member of a list is in the event by itself, and a list closed on `-l` (*and that is all*) says nobody else is.
    const { subject } = claim.roles;
    const pick = subject && isOrList(subject) ? subject : undefined;
    const list = pick ?? [...claimMemberLists(claim, reading).keys()].find((t): t is ListTerm => t.kind === "list" && t === claim.roles.subject);
    const members = list ? list.members.map((m, i) => ({ at: { ...ctx, subst: new Map(ctx.subst).set(list, { text: tr.member(claim, list, i, ctx) }) }, said: (c: Claim) => replaceTerm(c, list, m) })) : [{ at: ctx, said: (c: Claim) => c }];
    const acts: string[] = [];
    for (const { at, said } of members) {
      const own = list ? tr.claim(claim, at) : source;
      tr.fromRow(bare, 83, { when: "event", values: { T: own, E: event } });
      if (!act) continue;
      const text = tr.claim(act, at);
      tr.fromRow(bare, 83, { when: "act", values: { T: own, M: text } });
      poolClaim(tr, reading, text, said(act), 1);
      acts.push(text);
    }
    // Exactly one of them is the one who does it, so where one does, each other one does not.
    if (pick?.values["series"] === SERIES.orExactlyOne) for (const one of acts) for (const other of acts) if (other !== one) tr.rule(bare, `neg(${other})`, [{ atom: `holds(${one})`, premise: one }]);
    if (act && list) closedLists(tr, reading, act, ctx);
  }
  return true;
}
