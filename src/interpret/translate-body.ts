/** The helpers `Translator.body` writes a reading's rules with: denial lists, *or* gates, universals, restrictors, zones, members; each takes the translator as `tr`. */
import { type ListTerm, type UniversalSet, type UniversalSetOf, claimMemberLists, collective, exceptions, isExistenceVerb, memberList, roleEvent, throughAntecedent, universalInstance, universalSet, unnamedMember, verbPlaceList } from "./steps.js";
import { isPlaceHook } from "./translate-at-place.js";
import { closedLists, closes } from "./translate-closed.js";
import { orList, notNeither, notOne, pool as poolClaim } from "./translate-conditions.js";
import { notOnly } from "./translate-unnamed.js";
import { claimTerms, deniableTerms, elsewhere, joinOf, isOrList, becauseDenied, plainView, over, placeOf, str, termDetails } from "./translate-helpers.js";
import { leftOutOf, openlyExcepted, resumedDetails } from "./translate-links.js";
import { noteKind, thingKind } from "./translate-numeric.js";
import { detailAbility } from "./translate-ability.js";
import { detailPhase, lapsed } from "./translate-phase.js";
import { thing } from "./read-context.js";
import { cancelled, filledRules, type RuleFill } from "./translate-rows.js";
import { only } from "./translate-holder.js";
import { bareClaims, restrictorMargin, restrictorMarginRow } from "./translate-margin.js";
import { memberClaimRows, memberClaimsOf } from "./translate-members.js";
import { boundedAlways, periodRows, periodsOf } from "./translate-period.js";
import { zoneOf } from "./translate-say.js";
import { denies, noJoinRow, zoneNoRow, lit } from "./translate-steps.js";
import { listKey, type Ctx, type Frames, type HingeSet, type Why, type MayOver, type Literal, type TermSource, wrapText, sayOf } from "./translate-types.js";
import type { Translator, BesideSet, Denials, Every, Join, SetVariable, Zone, Head, HeadShape, Ranked } from "./translate.js";
import type { Claim, Reading, ReadingId, Frame, Term, Detail } from "./types.js";
import { match, type MatchOptions } from "./match.js";
import { splitAtom } from "./atom-text.js";
import { siteTable } from "./translate-hinge-members.js";
import { detailNumber, isNameInstance, phraseHookOf, wordValue } from "./value.js";
import { assertNever, invariant } from "../assert.js";
import { hookMemberOfParts, hookParts } from "../forms/hook-members.js";
import { ENDING, ROLE, SERIES, VOWEL } from "../grammar/jobs.generated.js";
import { memberText } from "../forms/set-jobs.js";
import { CLAIM_ROLES } from "./claim-roles.js";
import { writtenAs } from "../forms/word-reads.js";
import { exactHook } from "./looser.js";
import type { LexWord } from "../parse/types.js";

/**
 * The claim's denial lists, the first as `denial` and a second as `second`, and whether `denial` denies its whole
 * list; or why they have no row.
 */
export function deniedLists(tr: Translator, claim: Claim, ctx: Ctx, frames: Frames): Denials | Why {
  // R4c-3 (D7): `ue` (*anything but*) denies each listed item, as `u` does; the outside item adds no rule. Row 75: a `u`
  // join on a verbless place claim's landmark denies the place claim, as one on a role or a predicate does.
  // *Something else* (`zur` after its items) denies none of them ({@link unnamedMember}) but where someone is
  // ({@link elsewhere}).
  const denials = deniableTerms(claim).filter((t): t is ListTerm => t.kind === "list" && (denies(t, "joinSeries:not") || denies(t, "joinSeries:anythingBut")) && (!unnamedMember(t) || t === elsewhere(claim)));
  // R4c-4 (D9): two `u` lists in one clause deny every pairing, on a plain claim only.
  const second = denials[1];
  const listedOnly = (t: ListTerm): boolean => denies(t, "joinSeries:not") && !(t.parts.length > 1 && t.parts.at(-1)!.members.length === 0);
  if (denials.length > 2 || (second && (!denials.every(listedOnly) || frames.universal || frames.because || frames.hinge || frames.restrictor || frames.zone || ctx.deny))) return { construction: "join.not", key: "joinSeries:not", reason: "noRow" };
  // An empty verb list, `vul` with no items (`zazozon godozel vul.`), denies nothing and claims nothing: left, as `…er`
  // with no items and a verb is, so it never counts as kept. `var` (*does something*) is no denial.
  const verbs = claim.verb?.kind === "list" ? claim.verb : undefined;
  if (verbs && denials.includes(verbs) && !verbs.members.length && verbs.values["ending"] !== ENDING.resume) return { construction: "join.not", key: denies(verbs, "joinSeries:anythingBut") ? "joinSeries:anythingBut" : "joinSeries:not", reason: "noRow" };
  const denial = denials[0];
  for (const d of denials) tr.use(...(d.frames ?? []).filter((f) => f.key === "joinSeries:anythingBut"));
  // R3-1 row 7: the list a whole-list denial denies; `vael vul` denies each item, as a plain denial does.
  // A list denied with `-r` is *something other than both*, which no row writes.
  if (denial && (denial.parts.length > 2 || (denial.parts.length > 1 && denial.values["ending"] === ENDING.resume))) return noJoinRow("joinSeries:not");
  const inner = denial && denial.parts.length > 1 && denial.parts.at(-1)!.members.length === 0 ? joinOf(denial.parts[0]!.join) : undefined;
  // R4b-24: `vaem vul` as `vael vul` ("On `ae`, even `-m` still needs at least one of the listed items").
  const whole = !!inner && !(inner.series === SERIES.andOr && (inner.ending === ENDING.concrete || inner.ending === ENDING.abstract));
  return { denial, second, inner, whole };
}

/**
 * What a question's new nouns bring in where it denies its claim. A question takes such a noun to be there
 * (universals-domains.md#universals-domains-generics), so *does some police officer not walk?* is *no* once the talk leaves
 * none, and the noun keeps its facts as a witness, where a statement's denied claim has a mere kind. A question that
 * denies existence (`vuzuvem vul`) asks just whether there is one. What the sentence calls a name or a resumed noun is so
 * in a statement too: a denial "reaches only the items in its list and the rest of the sentence stands"
 * (joins.md#negation-u), and so is each member of `lists`, which the denial is read over one by one.
 */
export function takenAsThere(tr: Translator, reading: Reading, claim: Claim, ctx: Ctx, lists: readonly Term[] = []): void {
  const verbs = claim.verb?.kind === "list" ? claim.verb.members : [claim.verb];
  if (!ctx.asserted || ctx.choice) return;
  const asks = tr.options.asked === reading.id;
  const brings = asks && ctx.asserted === true && !verbs.some(isExistenceVerb);
  for (const role of CLAIM_ROLES) for (const term of eachOf(claim.roles[role], lists)) {
    const t = throughAntecedent(term);
    const known = t.kind === "thing" && !isNameInstance(t) && (t.named || (term !== t && (tr.consts.has(t) || (asks && !tr.newMembers.has(t)))));
    if (known) tr.term(term, memberText("form.roleLetter", role), ctx);
    else if (brings && term.kind === "thing" && !term.named && tr.newMembers.has(term)) tr.firstMention(term, memberText("form.roleLetter", role), ctx);
  }
}

/** A role's term, or each member of the list it is, when that is one of `lists`. */
const eachOf = (term: Term | undefined, lists: readonly Term[]): readonly Term[] => (!term ? [] : term.kind === "list" && lists.includes(term) ? term.members : [term]);

/**
 * The claim's *or* lists and MAY's gate over them or over members: the `mayOver` the body goes on with, an *or*
 * list's own rules, or why they have no row.
 */
export function orGate(tr: Translator, reading: Reading, claim: Claim, frames: Frames, ctx: Ctx, denied: Denials, givenMayOver: MayOver | undefined): { mayOver: MayOver | undefined } | true | Why {
  const { denial, whole } = denied;
  let mayOver = givenMayOver;
  const ors = claimTerms(claim, false).filter(isOrList);
  // R4b-7 (D12): *because* with an *or* list in its outcome, alone. Holders row 4: an *or* list in a plain view, with
  // no seam MAY.
  const becauseOr = !!frames.because && !(frames.may || frames.restrictor || frames.hinge || becauseDenied(reading));
  if (ors.length > 1 || (ors.length && (denial || frames.universal || frames.restrictor || frames.hinge || (frames.because && !becauseOr) || frames.although || frames.zone || (ctx.wrap && !plainView(ctx.wrap)) || frames.mayHost || ctx.deny || frames.likely))) return noJoinRow(`joinSeries:${ors[0]!.values["series"]}`);
  if (ctx.deny && denial) return noJoinRow("joinSeries:not");
  // R3-1 row 5: MAY over an or list gates it, as over a hinge.
  if (ors.length && frames.may) [ctx.choice, mayOver] = [false, "gate"];
  // R4b-18, R4b-19: plain MAY over members or over a whole-list denial gates them, as over an *or* list. Any other
  // choice or gate over them has no row. A verb's place list needs no gate: its members hold from the claim (`memberRules`).
  const listed = whole || (claimMemberLists(claim, reading).size > 0 && !verbPlaceList(claim));
  const plainMay = !!frames.may && !ctx.wrap && !frames.mayHost && !frames.likely && !frames.universal && !frames.restrictor && !frames.zone && !frames.because;
  if (listed && ctx.choice && !mayOver && plainMay) [ctx.choice, mayOver] = [false, "gate"];
  else if (listed && (ctx.choice || mayOver)) return { construction: "frameCombination", reason: "noRow" };
  // R4e-6: MAY over a hinge is row 15 on the conditional term, with no `maybe(Id)` gate (the hinge's rules wait on the term).
  if (mayOver === "gate" && !frames.hinge) {
    tr.rule(ctx, `maybe(${ctx.id})`, [], "gate");
    ctx.gate = `maybe(${ctx.id})`;
  }
  if (ors.length && !frames.because) return orList(tr, reading, claim, ors[0]!, ctx);
  return { mayOver };
}

/**
 * A universal's body (rows 8, 9, R1-2): its list term becomes X, and its kind's `isa` premise and its exceptions go
 * into `body`; its sign, whether it is open, and its list, or true when row 9 wrote it whole, or why it has no row.
 */
export function universalBody(tr: Translator, reading: Reading, claim: Claim, frames: Frames, f: Frame, ctx: Ctx, denied: Denials, body: Literal[]): Every | true | Why {
  // A collective verb (`-x`) says something of the group, not of each member: no per-member rule.
  if (collective(claim)) return { construction: f.construction, key: f.key, reason: "noRow" };
  const list = f.hosted;
  const none = f.key === "joinSeries:not:kind";
  const closed = list && universalInstance(list, none ? SERIES.not : SERIES.everythingBut);
  // Closed `zual` over any other set: *every K but X*, *everything*, *everyone we know*, *everyone at the house*.
  const ranged = !closed && !none && list ? universalSet(list) : undefined;
  if (ranged && !rangeRow(claim, frames, ctx, list!, ranged)) return { construction: f.construction, key: f.key, reason: "noRow" };
  // Open `zuam` + kind: the same kind, read through the closed condition (the step itself never runs on it).
  const instance = closed ?? (ranged?.row === 8 ? ranged.kind : undefined) ?? (list?.kind === "list" && !none && list.values["ending"] === ENDING.abstract ? universalInstance({ ...list, values: { ...list.values, ending: ENDING.concrete } }) : undefined);
  if (!list || (!instance && !ranged) || (instance && instance.kind !== "thing")) return { construction: f.construction, key: f.key, reason: "noRow" };
  const narrower = instance ? kindDetails(claim, instance, frames, ctx) : [];
  if (!narrower) return { construction: f.construction, key: f.key, reason: "noRow" };
  // Row 42: after an open exception (`um`) to a set, others may be excepted too, so of the rest it only could be.
  const open = (!closed && !ranged) || [list, frames.universalToo?.hosted].some((l) => l && openlyExcepted(tr, reading.id, l));
  // R4b-21: MAY with a closed universal only (row 8), never with *no K* and no verb.
  const lone = !claim.verb && !claim.predicate.length && Object.keys(claim.roles).length === 1;
  if (frames.may && (open || lone)) return { construction: "frameCombination", reason: "noRow" };
  const sign = none ? -1 : 1;
  if (denied.denial && (none || denied.whole)) return { construction: "join.not", key: "joinSeries:not", reason: "noRow" };
  // Only row 88 has no kind, and its premise names none.
  const k = instance ? thingKind(tr, instance) : "K";
  if (instance) noteKind(tr, instance);
  const second = frames.universalToo ? secondSet(tr, claim, frames, frames.universalToo, ctx, denied, !ranged || ranged.row === 8 || ranged.row === 88) : undefined;
  if (second && "reason" in second) return second;
  // Each leftover is written as its own constant, before `X` takes the list's place.
  const leftovers = (ranged?.leftovers ?? []).map((m) => tr.term(m, placeOf(claim, list), { ...ctx, asserted: false }));
  const narrowed = narrower.map((d) => tr.detail(d, { ...ctx, asserted: false }));
  ctx.subst.set(list, { text: "X" });
  tr.use(f, ...(f.inner ?? []), ...(list.kind === "list" ? (list.sharedDetails ?? []) : []));
  writeSet(tr, list, instance?.head, ranged);
  if (instance) tr.bound.add(instance.head);
  // R2-5: inside a view, the kind is the holder's too; a say word's kind is your own claim (R4a-10).
  const premise = setPremise(tr, ranged, k, list, ctx);
  const isa = ctx.wrap?.kind === "say" ? premise : tr.w(ctx, premise);
  if (ranged?.row === 89) tr.fromRow({ ...ctx, choice: false, gate: undefined }, 89, { when: "label", values: { "C[X]": premise, "L[X]": domainLabel(tr, ranged, list, ctx) } });
  // Row 88: with no kind the set is everyone, named or not (`everyone`).
  if (ranged?.row === 88) body.push({ atom: "any(X)" });
  else body.push({ atom: `holds(${isa})`, premise: isa });
  for (const d of narrowed) body.push({ atom: `detail(X,${d})` });
  for (const m of leftOut(tr, reading, list, leftovers)) body.push({ atom: `X!=${m}` });
  const own = [...body];
  const other = second ? setLiterals(tr, reading, ctx, second) : [];
  body.push(...other);
  // A hinge and a *because* run per member of a kind, or of any kind, with no leftovers only (rangeRow keeps them off the others).
  if (frames.hinge || frames.because) ctx.every = [{ list, kind: instance ? k : undefined, word: instance?.head, variable: "X" }, ...(second ? [{ list: second.list, kind: second.kind, word: second.word, variable: "Y" as const }] : [])];
  const say = ctx.wrap?.kind === "say" ? ctx.wrap : undefined;
  // The hinge's rules run per member of the sets only, so a list beside them would stay whole and give no member its say.
  if (say && frames.hinge && claimMemberLists(claim, reading, new Set([list, ...(second ? [second.list] : [])])).size) return { construction: "frameCombination", reason: "noRow" };
  const covers = !!say && !!frames.say && over(reading, frames.say, f);
  const coversToo = !!say && !!frames.say && !!frames.universalToo && over(reading, frames.say, frames.universalToo);
  if (covers || coversToo) {
    // R4a-11: over a universal the whole stays one wrapped term, `T[every(K)]`, and the say word, whatever its
    // answer, reaches each one (permission-consent.md#say-reach). The leftovers are inside it, `every(K, but(x, ..))`.
    if (none || open || denied.denial || claim.verb === list) return { construction: "frameCombination", reason: "noRow" };
    // A set the say word doesn't cover keeps its variable and its premises. Under a hinge there is no whole term: it has
    // no condition, so it would say outright what the hinge's rules say of each member.
    const every = (set: string, left: readonly string[]) => ({ text: `every(${[set, ...(left.length ? [`but(${left.join(",")})`] : [])].join(",")})` });
    const whole = new Map(ctx.subst);
    const set = setTerm(tr, ranged, k, ctx);
    if (covers) whole.set(list, every(narrowed.length ? `kd(${set},w(${narrowed.join(",")}))` : set, leftovers));
    if (second && coversToo) whole.set(second.list, every(second.kind ?? "all", second.leftovers));
    if (!frames.hinge) tr.rule(ctx, tr.w(ctx, tr.claim(claim, { ...ctx, subst: whole })), [...(covers ? [] : own), ...(coversToo ? [] : other)]);
  }
  if (lone) {
    // R4a-3: inside a holder's view, *no K* clashes with the holder's own `isa` views.
    if (!none || frames.hinge || frames.because || (ctx.wrap && !plainView(ctx.wrap))) return { construction: f.construction, key: f.key, reason: "noRow" };
    // Row 9: the `isa` premise and the exceptions are the caller's body.
    tr.fromRow(ctx, 9, { values: { Id: ctx.id }, lead: body, leadFor: ["holds(isa(X, K))"], wrap: (t) => tr.w(ctx, t) });
    return true;
  }
  const kind = instance ? k : undefined;
  return ranged ? { sign, open, list, row: ranged.row, leftovers, kind, too: second } : { sign, open, list, row: 8, kind, too: second };
}

/**
 * What the words after a set's kind say of the kind: a second adjective (`zual godozel gelazem`, *every big dog*) or
 * whose it is (`zual godozel om blazozon`, *every dog of Azozon's*). A word right after a join with no items is SHARED
 * and narrows the range the join covers (list-structure.md#a-word-for-the-whole-list, social-ties.md#genitive), so each
 * is one more premise of the set, `detail(X, D)`, as a first mention's own detail is a fact. Undefined where the set has
 * no row with one: any other detail, a hinge, whose rules run per member of the kind
 * alone, a holder's view, where a noun's details are no facts, and a hook the reader leaves on the claim, which says
 * nothing of whose the members are (`zazozon zual godozel om blalazun`).
 */
function kindDetails(claim: Claim, instance: Term, frames: Frames, ctx: Ctx): Detail[] | undefined {
  if (claim.details.some((d) => d.key === "hookJob:genitive")) return undefined;
  const details = instance.kind === "thing" ? instance.details : [];
  if (!details.length) return [];
  if (frames.hinge || (ctx.wrap && ctx.wrap.kind !== "say")) return undefined;
  return details.every((d) => (d.key === "hookJob:genitive" ? d.hosted : d.key === "slot:adj" && !d.hosted) && !d.details?.length && !d.frames?.length && !d.content?.length) ? details : undefined;
}

/**
 * A second closed `zual` in the clause (rows 8 and 88): *any file to any person* holds for every pair, whichever set
 * comes first (joins.md#everything-ua). Its list term becomes `Y`; its leftovers are written before that. A kind, or no
 * kind, beside another such set (`pairs`), on a plain claim, under a say word or under a hinge; any other has no row.
 * `word`: its kind word, which a hinge's condition may resume.
 */
function secondSet(tr: Translator, claim: Claim, frames: Frames, f: Frame, ctx: Ctx, denied: Denials, pairs: boolean): (SetVariable & Pick<HingeSet, "word">) | Why {
  const list = f.hosted;
  const plain = list && universalInstance(list);
  const ranged = !plain && list ? universalSet(list) : undefined;
  const instance = plain ?? (ranged?.row === 8 ? ranged.kind : undefined);
  const placed = !!claim.verb && CLAIM_ROLES.some((r) => claim.roles[r] === list);
  const rowed = instance ? instance.kind === "thing" && !instance.details.length : ranged?.row === 88;
  if (!list || !pairs || !placed || !rowed || denied.denial || (ctx.wrap && ctx.wrap.kind !== "say") || (ranged && !rangeRow(claim, frames, ctx, list, ranged))) return { construction: f.construction, key: f.key, reason: "noRow" };
  const kind = instance?.kind === "thing" ? thingKind(tr, instance) : undefined;
  if (instance?.kind === "thing") {
    noteKind(tr, instance);
    tr.bound.add(instance.head);
  }
  const leftovers = (ranged?.leftovers ?? []).map((m) => tr.term(m, placeOf(claim, list), { ...ctx, asserted: false }));
  ctx.subst.set(list, { text: "Y" });
  tr.use(f, ...(f.inner ?? []), ...(list.kind === "list" ? (list.sharedDetails ?? []) : []));
  writeSet(tr, list, instance?.kind === "thing" ? instance.head : undefined, ranged);
  return { list, kind, leftovers, word: instance?.kind === "thing" ? instance.head : undefined };
}

/**
 * What a universal's premises hold of its list: the list itself, the word that is its kind, and the landmark of a set
 * of its own. A kind word that hosts a landmark (`zual gaham blanaham`) is written as its root alone, so it is not held.
 */
function writeSet(tr: Translator, list: Term, kind: LexWord | undefined, set: UniversalSet | undefined): void {
  tr.wrote.add(list);
  for (const hook of exceptions(list)) tr.write(hook, ...(memberList(hook.hosted!) ? [hook.hosted!] : []));
  if (list.kind !== "list") return;
  // Row 89's one shared word is its role compound, whose event the premise claims.
  for (const d of list.sharedDetails ?? []) if (set?.row === 89 || (kind && d.words.includes(kind) && !d.hosted)) tr.wrote.add(d);
  if (list.bound && set?.row === 92) tr.wrote.add(list.bound);
}

/**
 * Whoever a universal leaves out: its leftovers, those a later exception names, and, where there is one of either, each new
 * noun of the question. Whoever asks about *a police officer* takes one to be there and says nothing of who it is, so after
 * *everyone but Azozon walks* it may be Azozon.
 */
function leftOut(tr: Translator, reading: Reading, list: Term, leftovers: readonly string[]): string[] {
  const named = leftOutOf(tr, reading.id, list, leftovers);
  const asked = tr.options.asked === undefined ? undefined : tr.byId.get(tr.options.asked);
  if (!named.length || !asked) return named;
  return [...named, ...asked.frames.flatMap((f) => (f.key === "slot:newMember" && f.hosted ? [`nm(${JSON.stringify(asked.id)},${placeOf(asked.claim, f.hosted)})`] : []))];
}

/** The premises of a second set: its kind's `isa(Y, K)`, with no kind anyone (`any(Y)`), and its exceptions. */
function setLiterals(tr: Translator, reading: Reading, ctx: Ctx, set: SetVariable): Literal[] {
  const except = leftOut(tr, reading, set.list, set.leftovers).map((m) => ({ atom: `Y!=${m}` }));
  if (!set.kind) return [{ atom: "any(Y)" }, ...except];
  const isa = `isa(Y,${set.kind})`;
  const premise = ctx.wrap?.kind === "say" ? isa : tr.w(ctx, isa);
  return [{ atom: `holds(${premise})`, premise }, ...except];
}

/**
 * What puts `X` in a universal's set: the kind's `isa(X, K)` (a plain kind, with no `set`, too), the event a role
 * compound names with the member in its part's role, `C[X]`, or the member in a hook's relation to the landmark, `B[X]`.
 */
function setPremise(tr: Translator, set: UniversalSet | undefined, k: string, list: Term, ctx: Ctx): string {
  if (!set) return `isa(X,${k})`;
  switch (set.row) {
    case 8:
    case 88:
      return `isa(X,${k})`;
    case 89:
      return domainClaim(tr, set, list, ctx);
    case 92:
      return boundClaim(tr, set, list, ctx);
    default:
      return assertNever(set);
  }
}

/**
 * A universal's set inside the whole term `every(..)`: its kind, `all` with no kind, or a role compound's `set(P, C)`,
 * its part and its event without the member. Row 92 takes no wrap ({@link rangeRow}), so it has no whole term.
 */
function setTerm(tr: Translator, set: UniversalSet | undefined, k: string, ctx: Ctx): string {
  if (!set) return k;
  switch (set.row) {
    case 8:
      return k;
    case 88:
      return "all";
    case 89:
      return `set(${memberText("form.roleLetter", set.part)},${domainClaim(tr, set, undefined, ctx)})`;
    case 92:
      throw new Error("translate-body: row 92 takes no say word, so its set has no whole term");
    default:
      return assertNever(set);
  }
}

/**
 * Row 92's `B[X]`: the verbless claim *X is HOOK LANDMARK* written as the translator writes it stated plainly
 * (`zalazun el bluzahal.`), the list (`X` in `ctx`) on `/z/` and the hook a place detail hosting the landmark; a
 * point-back landmark is written through its anaphor link.
 */
function boundClaim(tr: Translator, bound: UniversalSetOf<92>, list: Term, ctx: Ctx): string {
  // The detail's word is the join, spelled as the free hook of its relation, the one word a place detail writes.
  const at = (relation: string): Detail => ({ kind: "place", construction: "hookJob:extraNoun", key: "hookJob:extraNoun", anchor: bound.anchor, words: [writtenAs(bound.join, relation)], values: {}, hosted: bound.landmark });
  const write = (d: Detail): string => tr.detail(d, { ...ctx, asserted: false });
  const detail = at(bound.relation);
  if (isPlaceHook(detail)) tr.places.add(write(detail));
  // Whoever is at the house is one of those near it (looser.ts).
  const exact = exactHook(bound.relation);
  if (exact !== undefined) {
    const twin = write(at(exact));
    tr.looser.set(write(detail), twin);
    if (isPlaceHook(detail)) tr.places.add(twin);
  }
  return tr.claim({ roles: { subject: list }, predicate: [], details: [detail] }, { ...ctx, asserted: false });
}

/** Row 89's parties written as they are on a plain claim: the speaker, the listener and `we`, beside a name or a literal. */
const PERSONS: ReadonlySet<Term["kind"]> = new Set(["speaker", "listener", "we"]);

/**
 * Row 89's `C[X]`: the claim *PARTY VERB X* written as the translator writes it stated plainly, the verb the compound's
 * stem, the party (if any) on `/z/` and the list (`X` in `ctx`) on the compound's part; with no list, the claim without
 * the member, the event the set's whole term names.
 */
function domainClaim(tr: Translator, domain: UniversalSetOf<89>, list: Term | undefined, ctx: Ctx): string {
  return tr.claim(eventClaim(domain, list), { ...ctx, asserted: false });
}

/** The claim that `who` has their part in a role compound's event; with no `who`, the event alone. */
function eventClaim(event: NonNullable<ReturnType<typeof roleEvent>>, who: Term | undefined, details: Detail[] = []): Claim {
  const verb: Term = { kind: "thing", head: { ...event.word, pos: ROLE.verb }, root: event.root, named: false, details: [] };
  const roles: Claim["roles"] = { ...(event.party ? { subject: event.party } : {}), ...(who ? { [event.part]: who } : {}) };
  return { verb, roles, predicate: [], details };
}

/**
 * Row 89's label rule where the label itself is claimed (`zalazun gwuzowurol.`): it "says only that they do it"
 * (roles.md#saying-someone-does-it), so its act holds where the label does, `holds(C) :- holds(L)`. `said` is the claim's
 * text and `one` the claim the act is matched as, its subject a member's own term where `ctx` puts the member in the list's place.
 */
export function labelAct(tr: Translator, reading: Reading, claim: Claim, said: string, ctx: Ctx, one: Claim = claim): void {
  const event = labelEvent(claim);
  const who = claim.roles.subject;
  if (!event || !who || !one.roles.subject || ctx.wrap || reading.id === tr.options.asked) return;
  const act = tr.claim(eventClaim(event, who, claim.details), { ...ctx, asserted: false });
  tr.fromRow({ ...ctx, choice: false, gate: undefined }, 89, { when: "label", values: { "C[X]": act, "L[X]": said } });
  poolClaim(tr, reading, act, eventClaim(event, one.roles.subject, one.details), 1);
}

/**
 * The label a plain `/ɡ/` adjective says on its own, with the adjective as its own detail as a verbless claim has it
 * (`zazozon gadamul.`); undefined for one that is graded, hosted or in a list, that is not yet or no longer so (row 72:
 * `welom`, `wuvum`), or that the thing only can or can't be (row 61: `guzemexul`).
 */
export function plainLabel(d: Detail): Extract<Term, { kind: "thing" }> | undefined {
  if (d.key !== "slot:adj" || d.hosted || d.details?.length || d.values["role"] || d.words.length !== 1 || lapsed(detailPhase(d)) || detailAbility(d)) return undefined;
  const label = thing(d.words[0]!);
  return label.kind === "thing" ? { ...label, details: [d] } : undefined;
}

/** The event of a verbless claim whose one label is a role compound of reach `u` (`zalazun gwuzowurol.`); undefined for any other claim. */
function labelEvent(claim: Claim): ReturnType<typeof roleEvent> {
  const [label] = claim.predicate;
  if (claim.verb || claim.predicate.length !== 1 || label?.kind !== "thing") return undefined;
  const event = label.details.length === 1 && !label.frames?.length ? roleEvent(label.details[0]!) : undefined;
  // With a party the word says who knows them, sees them (`gwedanam blazozon`), which the set's own rule reads.
  return event?.party ? undefined : event;
}

/** A label the program has to find: the claim that says it, the term it is said with, and the reading and `on(Id)` that need it. A slot meets the act itself ({@link actOfLabel}). */
export type SoughtLabel = { by: "question" | "slot" | "denial" | "set"; id: string; reading: ReadingId; claim: Claim; label: Extract<Term, { kind: "thing" }> };

/** The act that is enough for a label's claim (row 89), which a claim of it meets the label's slot by; undefined for any other claim. */
export function actOfLabel(claim: Claim): Claim | undefined {
  const event = labelEvent(claim);
  return event && claim.roles.subject && eventClaim(event, claim.roles.subject, claim.details);
}

/**
 * Whether a claim of the log is `act`, said with more or not. What a pile does together (`vagebelx`) makes no single
 * box one that does it (collectives.md#adjectives-g).
 */
export const saysAct = (act: Claim, said: Claim, options: MatchOptions): boolean => (collective(act) || !collective(said)) && !!match(act, said, { ...options, groups: true });

/**
 * The labels of the asked reading, of whoever a blank stands for too (`yel zar gwuzowurol.`), of each slot (a condition, an
 * outcome, an item), and of each denial, which clashes with the noun's own adjective (`zodozel gadamul vowurol. zodozer
 * gadamul gul.`).
 */
function soughtLabels(tr: Translator): SoughtLabel[] {
  const out: SoughtLabel[] = [];
  const add = (by: "question" | "slot" | "denial", id: string, { reading, claim }: TermSource, labels: readonly (Term | undefined)[]): void => {
    for (const label of labels) if (label?.kind === "thing" && label.head.pos === ROLE.adjective && label.details.length === 1 && !label.frames?.length) out.push({ by, id, reading, claim, label });
  };
  for (const s of tr.asked.values()) {
    const blanks = CLAIM_ROLES.flatMap((r) => (s.claim.roles[r]?.kind === "blank" ? termDetails(s.claim.roles[r]!).map((d) => plainLabel(ofOne(d))) : []));
    add("question", str(tr.options.asked!), s, [...(s.claim.verb ? [] : s.claim.predicate), ...blanks]);
  }
  for (const [slot, s] of tr.slots) if (!s.claim.verb) add("slot", splitAtom(slot).args[0]!, s, s.claim.predicate);
  for (const text of tr.denied) {
    const s = text.startsWith("isa(") ? tr.terms.get(text) : undefined;
    if (s && !s.claim.verb && !tr.isAsked(s.reading)) add("denial", str(s.reading), s, s.claim.predicate);
  }
  return out;
}

/**
 * What says a label the program has to find, as rules of the reading that needs it: a new noun's own adjective, which is
 * its `detail` (*a tired dog walks*, then *is the dog tired?*), and row 89's act for the word of a role compound, since
 * "one act is enough for it" (role-parts.md#reach). A denied act says nothing, as another may do, so a closed list of who
 * does it leaves open who else has the label. A set named by the compound reads the act itself, whoever else it names.
 */
export function findLabels(tr: Translator): void {
  const at = siteTable(tr);
  const terms = [...tr.terms];
  const done = new Set<string>();
  for (const { id, reading, claim, label, by: place } of [...tr.setLabels, ...soughtLabels(tr)]) {
    const ctx: Ctx = { reading: tr.byId.get(reading)!, id, subst: new Map(), asserted: false, out: tr.lines };
    const textOf = (one: Claim, who: Term, text: string): string => tr.claim(one, { ...ctx, subst: new Map([[who, { text }]]) });
    const write = (one: Claim, head: string, from: Literal[], by: TermSource): void => {
      const key = [id, head, ...from.map((l) => l.atom)].join(" ");
      if (done.has(key)) return;
      done.add(key);
      if (place === "question") tr.witness(ctx, head, "holds", from);
      else tr.rule(ctx, head, from);
      poolClaim(tr, tr.byId.get(by.reading)!, head, one, 1);
    };
    const labelled = (who: Term, details: Detail[] = []): Claim => ({ roles: { subject: who }, predicate: [label], details });
    const kind = thingKind(tr, label);
    // A denial about one thing clashes with what was said of that one alone.
    const only = place === "denial" && claim.roles.subject ? tr.consts.get(throughAntecedent(claim.roles.subject)) : undefined;
    for (const [text, noun] of place === "set" ? [] : tr.individuals) {
      if (only !== undefined && only !== text) continue;
      if (noun.kind !== "thing" || noun.named || tr.consts.get(noun) !== text || text.startsWith(`nm(${id},`)) continue;
      const own = noun.details.find((d) => {
        const plain = plainLabel(d);
        return plain && thingKind(tr, plain) === kind;
      });
      const by = own && tr.terms.get(`isa(${text},${thingKind(tr, noun)})`);
      if (!by) continue;
      const said = `detail(${text},${tr.detail(own, ctx)})`;
      write(labelled(noun), textOf(labelled(noun), noun, text), [{ atom: said, premise: said }], by);
    }
    const event = place === "slot" || place === "denial" ? undefined : roleEvent(label.details[0]!);
    if (!event) continue;
    const act = eventClaim(event, undefined, claim.details);
    const letter = memberText("form.roleLetter", event.part);
    for (const [text, by] of terms) {
      const who = by.claim.roles[event.part];
      const arg = who && saysAct(act, by.claim, at(reading, by.reading)) && splitAtom(text).args.find((a) => a.startsWith(`${letter}(`));
      if (!arg) continue;
      const one = place === "set" ? eventClaim(event, who) : labelled(who, claim.details);
      const said = textOf(one, who, splitAtom(arg).args[0]!);
      if (said === text) continue;
      const rules = filledRules(89, place === "set" ? { when: "act", values: { "C[X]": said, "A[X]": text } } : { when: "sought", values: { "L[X]": said, "A[X]": text } });
      for (const r of rules) write(one, r.head, r.body, by);
    }
  }
}

/**
 * Row 89's `L[X]`: the claim that says the set's own label of X (`zalazun gwedanam blazozon.`, with `X` for the name),
 * written as the translator writes it stated plainly. A role compound on `/ɡ/` "says only that they do it"
 * (roles.md#saying-someone-does-it), so whoever has the label is in the event the set is named by, `C[X]`.
 */
function domainLabel(tr: Translator, domain: UniversalSetOf<89>, list: Term, ctx: Ctx): string {
  const { role: _role, ...values } = domain.label.values;
  const label = { kind: "thing" as const, head: domain.word, root: domain.root, named: false, values, details: [{ ...domain.label, values }] };
  tr.setLabels.push({ by: "set", id: ctx.id, reading: ctx.reading.id, claim: { roles: {}, predicate: [label], details: [] }, label });
  return tr.claim({ roles: { subject: list }, predicate: [label], details: [] }, { ...ctx, asserted: false });
}

/**
 * Whether a closed `zual` over a set of its own has its row (8, 88, 89 or 92): its list in a `/z/`, `/d/` or `/b/` role
 * of a claim with a verb, each leftover one the log names (a name, through a resume pronoun too, or a literal), and the
 * claim plain or under a say word. A hinge has its row over *everything* with no leftovers only (rows 88 and 22). MAY, a
 * restrictor, a zone, *because* and any other wrap have no row on it yet. Row 89's party is a name, a literal or a
 * person, and row 92 takes no say word either.
 */
function rangeRow(claim: Claim, frames: Frames, ctx: Ctx, list: Term, set: UniversalSet): boolean {
  if (!claim.verb || claim.verb === list || !CLAIM_ROLES.some((r) => claim.roles[r] === list)) return false;
  if (frames.hinge && (set.row !== 88 || set.leftovers.length)) return false;
  if (frames.restrictor || frames.may || frames.mayHost || frames.likely || frames.because || frames.although || frames.cause || frames.result || frames.zone) return false;
  if (ctx.wrap && ctx.wrap.kind !== "say") return false;
  if (set.row === 89 && set.party && !named(set.party) && !PERSONS.has(set.party.kind)) return false;
  if (set.row === 92 && ctx.wrap) return false;
  return set.leftovers.every(named);
}

/** A leftover the log names: a name or a span's literal (not one of a name, `-ln` or `^@`), and not the kind itself. */
function named(m: Term): boolean {
  const x = throughAntecedent(m);
  return !isNameInstance(x) && (x.kind === "literal" || (x.kind === "thing" && x.named && x.values?.["reading"] !== "kind"));
}

/** Whole-list denial (row 4): the items cannot all hold. */
export function wholeDenial(tr: Translator, reading: Reading, claim: Claim, frames: Frames, ctx: Ctx, denial: ListTerm, inner: Join): true | Why {
  // R4a-2: inside a holder's view, the items are the holder's views. A say word reaches the whole denied list as one
  // act, so under it the head and each item are written inside the say word, as in a plain view
  // (permission-consent.md#say-reach).
  if (frames.hinge || frames.because || frames.zone || frames.restrictor || (ctx.wrap && !plainView(ctx.wrap) && ctx.wrap.kind !== "say")) return { construction: "join.not", key: "joinSeries:not", reason: "noRow" };
  if (inner.series === SERIES.orExactlyOne && (inner.ending === ENDING.concrete || inner.ending === ENDING.abstract)) return notOne(tr, reading, claim, denial, ctx, inner.ending === ENDING.abstract);
  // *Not neither*, one of them at least; and a list of one, *not just X*.
  if (inner.series === SERIES.not && (inner.ending === ENDING.concrete || inner.ending === ENDING.abstract)) return notNeither(tr, reading, claim, denial, ctx);
  if (inner.series === SERIES.and && inner.ending === ENDING.concrete && denial.members.length === 1) return notOnly(tr, reading, claim, denial, ctx);
  if (inner.series !== SERIES.and || inner.ending === ENDING.resume) return noJoinRow("joinSeries:not");
  const key = listKey(ctx, denial);
  denial.members.forEach((m, i) => {
    const item = tr.substituted(claim, denial, m, { ...ctx, asserted: false });
    tr.slots.set(`i(${key},${i + 1})`, { reading: reading.id, claim: item.claim, text: item.text });
  });
  tr.fromRow(ctx, 4, { values: { Id: key }, items: denial.members.length, wrap: (t) => tr.w(ctx, t) });
  return true;
}

/**
 * Row 14's zone, outside MAY's choice. A say-word zone only on a plain claim or beside MAY (R4b-9); on a universal
 * only a closed `zual` (R4b-12, R4b-13).
 */
export function bodyZone(tr: Translator, reading: Reading, frames: Frames, ctx: Ctx, open: boolean): Zone | Why | undefined {
  const zone = frames.zone ? zoneOf(tr, reading, frames.zone, { ...ctx, choice: false }) : undefined;
  if (!zone || "reason" in zone) return zone;
  if ((zone.say && (frames.universal || frames.restrictor || frames.hinge)) || (frames.universal && (frames.universal.key !== "joinSeries:everythingBut" || open))) return zoneNoRow(frames);
  return zone;
}

/**
 * A restrictor over the head (`hual`, `hal`, `huam`, `ham`; restrictors.md); true, or why it has no row. A denial "reaches only
 * the items in its list" (joins.md#negation-u), so a restrictor on the clause is about the denied claim: *always doesn't
 * walk* (`zahelan hual vowurol vul.`) is *never walks*, and *never doesn't walk* is *always walks*.
 */
export function restrictorBody(tr: Translator, reading: Reading, frames: Frames, restrictor: Frame, heads: Head[], ctx: Ctx, shape: Pick<HeadShape, "zone" | "denial" | "mayOver">): true | Why {
  const { zone, denial, mayOver } = shape;
  const v = restrictor.values;
  const bound = timeBound(restrictor);
  const after = exceptedOccasion(reading.claim, restrictor);
  const listed = !!restrictor.occasions?.length || !!after.length;
  const all = v["series"] === SERIES.everythingBut && v["ending"] === ENDING.concrete;
  // *Never except at night* leaves the night open, which no marker says (hooks.md#except-ul).
  const no = v["series"] === SERIES.and && v["ending"] === ENDING.concrete && !after.length;
  // *Never neither walks nor runs* says of no one act that it always is so, nor *never just Azozon doesn't walk* of any one person.
  const turned = !!denial && denies(denial, "joinSeries:not") && (all || (no && heads.length === 1 && !heads[0]!.each && !CLAIM_ROLES.some((role) => closes(reading.claim.roles[role])))) && !listed && !zone && mayOver !== "outcome" && !reading.frames.some((f) => f.key === "slot:newMember");
  const [always, never] = turned ? [no, all] : [all, no];
  const usually = v["series"] === SERIES.everythingBut && v["ending"] === ENDING.abstract;
  // *Never, as far as I know*, with no stretch or kind of time of its own (restrictors.md#listed-occasions-open).
  const openNever = v["series"] === SERIES.and && v["ending"] === ENDING.abstract && !restrictor.hosted;
  const openEnded = usually || openNever;
  const bad = { construction: restrictor.construction, key: restrictor.key, reason: "noRow" };
  const periods = periodsOf(restrictor);
  if (periods) {
    if (denial || zone || frames.may || heads.length !== 1 || !(always || never || usually) || (listed && !always) || after.length || reading.claim.details.some((d) => phraseHookOf(d) === "except")) return bad;
    if (restrictorMargin(restrictor)) return bad;
    tr.use(restrictor);
    if (restrictor.hosted!.kind === "list") tr.write(restrictor.hosted!);
    return periodRows(tr, reading, ctx, heads[0]!, periods, always ? "always" : never ? "never" : "usually", restrictor.occasions ?? []);
  }
  const margin = restrictorMargin(restrictor);
  if (margin) {
    if (denial || heads.length !== 1) return bad;
    const { text, claim } = heads[0]!;
    const graded = restrictorMarginRow(tr, restrictor, margin, text, ctx);
    if (graded !== true && graded !== "beside") return graded;
    // The claim is not held, only related to the claims *always* and *never* are about.
    if (graded === true) {
      tr.use(restrictor);
      poolClaim(tr, reading, text, claim, always ? -1 : 1);
      return true;
    }
  }
  // *Nobody* (`zul`) has no item whose denial the word could cover.
  if ((denial && (!turned || !heads.length)) || !(always || never || openEnded) || (listed && (openEnded || bound)) || (restrictor.hosted && !bound)) return bad;
  // R4b-22: MAY over bare `hual` / `hal` gates row 15 (the gate is already on ctx); `huam` and `ham` have no row there.
  if (frames.may && openEnded) return bad;
  if (frames.may && mayOver === "outcome") {
    // R4b-23 (D13, restrictors.md#always-hual): `hual` over MAY is `may(T)` with the marker `always(may(T))`; it
    // clashes with *never*, not with one *not*. D18: it also writes row 15's choice on T.
    if (!always || listed || bound) return bad;
    tr.use(restrictor);
    const t = heads[0]!.text;
    tr.fromRow(ctx, 15, { when: "alwaysMay", values: { T: t } });
    poolClaim(tr, reading, t, heads[0]!.claim, 1);
    return true;
  }
  // R4b-14: a zone only with bare `hual` / `hal`.
  if (zone && (openEnded || listed || bound)) return zoneNoRow(frames);
  tr.use(restrictor);
  // A restrictor whose hook points back (`hurxal`) hosts its landmark pronoun (hooked-joins.md#hooked-joins-time).
  if (restrictor.hosted?.kind === "pronoun") tr.resume(restrictor.hosted, ctx);
  // Each item of a denied list is denied, so each is never so.
  if (heads.length > 1 && turned) for (const h of heads.slice(1)) restrictorBody(tr, reading, frames, restrictor, [h], ctx, shape);
  const h = heads[0]!;
  // What the reading resumes ("there") is on its own claim only, so a copy with other details takes it along.
  const details = [...h.claim.details, ...resumedDetails(tr, h.claim, reading)];
  if (bound && !usually) return boundMark(tr, reading, ctx, h, always, { bound: [bound], claim: { ...h.claim, details: [...details, bound] } });
  if (bound) {
    const claim = { ...h.claim, details: [...details, bound] };
    const text = tr.claim(claim, ctx);
    open(tr, ctx, text, [], "alwaysOpen");
    poolClaim(tr, reading, text, claim, 1);
    return true;
  }
  // R4a-1: inside a holder's view each term is wrapped, the marker too (`always(view(H, T))`).
  if (usually) {
    open(tr, ctx, h.text, [], "alwaysOpen");
  } else if (openNever) {
    tr.fromRow(ctx, 15, { when: "neverOpen", values: { T: h.text }, wrap: (t) => tr.w(ctx, t) });
  } else {
    const occasions = [...(restrictor.occasions ?? []), ...after.slice(1)];
    // A clock time or a date bounds *always* and *never* as a stretch does: *always at 23:00* says nothing of noon.
    const timed = zone || listed ? [] : h.claim.details.filter(clockTime);
    if (timed.length) {
      const claim = { ...h.claim, details: h.claim.details.filter((d) => !timed.includes(d)) };
      return boundMark(tr, reading, ctx, { ...h, text: tr.claim(claim, ctx), claim }, always, { bound: timed, claim: { ...h.claim, details } });
    }
    restrictorMark(tr, reading, ctx, h, always, occasions, [...occasions, ...after]);
  }
  // R4b-14 (restrictors.md#always-hual): `hual` marks its act against the zone, the marker too; `hal` has no event to mark.
  if (zone && always) {
    tr.rule(ctx, `against(${h.text},${zone.term})`, []);
    tr.rule(ctx, `against(${h.text},${zone.term})`, [], "always");
  }
  poolClaim(tr, reading, h.text, h.claim, (never && !listed) || openNever ? -1 : 1);
  return true;
}

/** Whether a frame is a bare `hual`, *always*, that a denial reaches: with no occasion, stretch or margin word of its own. */
export const bareAlways = (f: Frame): boolean => f.key === "lexReading:restrictor" && f.values["series"] === SERIES.everythingBut && f.values["ending"] === ENDING.concrete && !f.occasions?.length && !f.hosted && !f.details?.length;

/**
 * Row 111: *not always* (`zahelan vowurol vul hual.`), of each denied item T. It rules out *always* of T, and leaves open
 * whether T holds at any one time. True, or why it has no row: beside any other frame, and at a clock time or a date,
 * which bounds the *always* under the denial.
 */
export function deniedAlways(tr: Translator, reading: Reading, frames: Frames, word: Detail, restrictor: Frame, heads: readonly Head[], ctx: Ctx): true | Why {
  if (!heads.length || !only(frames, ["holder", "channel"]) || (ctx.wrap && !plainView(ctx.wrap)) || ctx.deny || heads.some((h) => h.claim.details.some(clockTime))) return { construction: restrictor.construction, key: restrictor.key, reason: "noRow" };
  tr.use(word, restrictor);
  tr.write(word, restrictor);
  for (const { text: T, claim } of heads) {
    const wrap = (t: string): string => tr.w(ctx, t);
    tr.fromRow(ctx, 111, { when: "notAlways", values: { T }, wrap });
    // The marker holds the wrapped term (`always(view(H, T))`), and `fits` relates only bare ones.
    tr.fromRow(ctx, 111, { when: "notAlwaysClash", values: { T: wrap(T) }, units: { "holds(neg(always(T)))": `holds(${wrap(`neg(always(${T}))`)})` } });
    if (!ctx.wrap) tr.fromRow(ctx, 111, { when: "notAlwaysFits", values: { T } });
    tr.notAlways.set(wrap(T), { T, wrap });
    poolClaim(tr, reading, T, claim, -1);
  }
  return true;
}

/** Row 111's section: what else says that a claim the program denies an *always* of is not always so. */
export function notAlwaysSection(tr: Translator): string[] {
  return [...tr.notAlways.values()].flatMap(({ T, wrap }) => filledRules(111, { when: "entailed", values: { T }, wrap }).flatMap((r) => {
    const body = r.body.map((l) => l.atom).join(", ");
    return [`holds(${r.head}) :- ${body}.`, `fired(often,${r.head}) :- ${body}.`, ...r.body.flatMap((l) => (l.premise ? [`used(often,${r.head},${l.premise}) :- ${body}.`] : []))];
  }));
}

export const NOT_ALWAYS_TITLE = "Not always (row 111): what else says so.";

/**
 * The occasion an exception after `hual` names (`zazozon vowurol hual ul hanurul.`, *always except at night*;
 * hooks.md#except-ul): the hook and the `/h/` word after it, which say what `hanurul hual` does.
 */
function exceptedOccasion(claim: Claim, restrictor: Frame): Detail[] {
  const i = claim.details.findIndex((d) => phraseHookOf(d) === "except" && !d.hosted && d.words[0]?.at === (restrictor.words[0]?.at ?? NaN) + 1);
  const next = i < 0 ? undefined : claim.details[i + 1];
  return next?.kind === "adverb" ? [claim.details[i]!, next] : [];
}

/**
 * `hual` / `hal`'s row 15 rule and its marker, inside a holder's view wrapped too. With occasions listed the marker
 * holds the claim without them, `except(T, O)`: *always* but at O, *never* but at O. There is always another time, so
 * *only when it rains* clashes with *always* and with *never*, and *always except when it rains* with *never*. An *always*
 * said of the listed occasion itself (*always when it rains*) is no *always*, and does not clash. The clashes are written
 * outside a view only, since `fits` relates bare terms.
 */
function restrictorMark(tr: Translator, reading: Reading, ctx: Ctx, h: Head, always: boolean, occasions: readonly Detail[], listed: readonly Detail[]): void {
  const wrap = (t: string): string => tr.w(ctx, t);
  if (!listed.length) {
    tr.fromRow(ctx, 15, { when: always ? "always" : "never", values: { T: h.text }, wrap });
    return tr.fromRow(ctx, 15, { when: always ? "alwaysMark" : "neverMark", values: { T: h.text }, wrap });
  }
  const claim = { ...h.claim, details: [...h.claim.details.filter((d) => !listed.includes(d)), ...resumedDetails(tr, h.claim, reading)] };
  const T = tr.claim(claim, ctx);
  // The list names the times and no order of theirs, so the same times in another order are the same term.
  const O = `w(${occasions.map((d) => tr.detail(d, ctx)).sort().join(",")})`;
  tr.write(...listed);
  tr.fromRow(ctx, 15, { when: always ? "alwaysListed" : "neverListed", values: { T, O }, wrap });
  if (ctx.wrap) return;
  tr.fromRow(ctx, 15, { when: always ? "alwaysListedClash" : "neverListedClash", values: { T, O } });
  if (!always) {
    const then = occasions.map((d) => {
      const at = { ...claim, details: [...claim.details, d] };
      const text = tr.claim(at, ctx);
      poolClaim(tr, reading, text, at, -1);
      return text;
    });
    tr.fromRow(ctx, 15, { when: "neverListedAlways", values: { T, O, B: then[0]! }, lead: then.slice(1).flatMap((b) => [{ atom: `P!=${b}` }, { atom: `not fits(${b},P)` }]) });
  }
  poolClaim(tr, reading, T, claim, -1);
}

/**
 * The stretch a hooked restrictor's landmark bounds (`haxual blozulul`, `huxal blarl …`, and `hurxal` for the landmark in
 * play; hooked-joins.md#hooked-joins-time), as the detail the same hook writes free on the clause (`al blozulul`).
 * Undefined with no landmark, or no hook to say how the landmark bounds it (`hual blozulul`).
 */
function timeBound(restrictor: Frame): Detail | undefined {
  const { hosted, anchor } = restrictor;
  if (!hosted) return undefined;
  const join = restrictor.words[0]!;
  const hook = join.family.kind === "joinMarker" ? join.family.hook : undefined;
  if (!hook) return undefined;
  const { column, ending } = hookParts(hook);
  const free = hookMemberOfParts("extraNoun", { column, ending: ending === ENDING.resume ? ENDING.concrete : ending });
  invariant(free, () => `translate-body: the hook of ${join.raw} is no extra-noun hook`);
  return { kind: "place", construction: "hookJob:extraNoun", key: "hookJob:extraNoun", anchor, words: [writtenAs(join, memberText("parser.HOOK_EXTRA_NOUN", free))], values: {}, hosted };
}

/** A clock time or a date on `/h/` (`h_9`, *at 9:00*; digit-strings.md#time). */
function clockTime(d: Detail): boolean {
  const number = d.kind === "adverb" ? detailNumber(d) : undefined;
  const value = number && wordValue(number);
  return value?.kind === "code" || value?.kind === "date";
}

/**
 * Row 38: *always* or *never* within a stretch of time, or at a clock time or a date. The marker holds the claim and the stretch, `within(T, O)`, and
 * brings the claim in that stretch, `B`: *always during the storm* says it happened then, *never since the storm* that it
 * did not. It says nothing of any other time, and clashes with a plain *always* that says otherwise.
 */
function boundMark(tr: Translator, reading: Reading, ctx: Ctx, h: Head, always: boolean, within: { bound: readonly Detail[]; claim: Claim }): true {
  const wrap = (t: string): string => tr.w(ctx, t);
  const { bound, claim } = within;
  const values = { T: wrap(h.text), B: tr.claim(claim, ctx), O: `w(${bound.map((d) => tr.detail(d, ctx)).join(",")})` };
  tr.fromRow(ctx, 38, { when: always ? "alwaysBound" : "neverBound", values });
  tr.fromRow(ctx, 38, { when: always ? "alwaysBoundClaim" : "neverBoundClaim", values, wrap });
  if (!always && !ctx.wrap) {
    tr.fromRow(ctx, 38, { when: "neverBoundClash", values });
    poolClaim(tr, reading, h.text, h.claim, -1);
  }
  if (always) boundedAlways(tr, reading, ctx, values.B, h);
  poolClaim(tr, reading, values.B, claim, always ? 1 : -1);
  return true;
}

/**
 * R2-1 row 9, R2-11: the act is still your claim, marked against its zone; a say-word zone claims its say word.
 * R4b-9: beside MAY the mark needs the act, and so it does beside your intention or an attitude about something still
 * open, which claim no act; R4b-12: on a universal, each member's.
 */
export function headAgainst(tr: Translator, reading: Reading, ctx: Ctx, h: Head, zone: Zone, body: Literal[]): void {
  const plain = { ...ctx, choice: false };
  tr.rule(plain, `against(${lit(h)},${zone.term})`, ctx.choice || ctx.wrap?.kind === "intention" || ctx.wrap?.kind === "attitude" ? [{ atom: `holds(${lit(h)})`, premise: lit(h) }] : body);
  if (zone.say) tr.rule(plain, wrapText(zone.say, lit(h)), []);
  if (zone.say?.answer === VOWEL.close) poolClaim(tr, reading, h.text, h.claim, -1);
}

/**
 * Membership (row 10): the claim keeps its list term, and each member (or each paired place) holds; R2-5, inside a
 * view too. R4a-11: under a plain say word the content stays one wrapped term, and the say word, whatever its
 * answer, reaches each member. Beside a verb, a place list's members hold from the claim's own term, as row 76's claims
 * do, so MAY needs no gate over them and a question about the whole list has the whole as its goal. Beside a closed
 * `zual` (`set`) a list's members hold for each member of the set, on a plain claim or under a say word (joins.md#everything-ua).
 */
export function memberRules(tr: Translator, reading: Reading, claim: Claim, frames: Frames, ctx: Ctx, ranked: Ranked | undefined, denial: ListTerm | undefined, set?: BesideSet): void {
  if (frames.universal) {
    const shaped = !!denial || !!ranked || !!frames.may || !!ctx.choice || !!ctx.gate || !!ctx.deny || (!!ctx.wrap && ctx.wrap.kind !== "say") || bareClaims(claim).length > 0;
    if (set && !shaped) tr.members(reading, claim, ctx, claimMemberLists(claim, reading, new Set([set.list, ...(set.too ? [set.too.list] : [])])), set);
    return;
  }
  // Row 76 inside a holder's view: the derived claims are the holder's too (holder.md#what-the-holder-covers).
  const view = ctx.wrap?.kind === "view" && !ctx.wrap.say && !ctx.wrap.scene ? ctx.wrap : undefined;
  const more = view && !denial && !ranked && !ctx.deny ? memberClaimsOf(claim) : undefined;
  if (more) memberClaimRows(tr, reading, more, tr.claim(claim, ctx), ctx);
  // R4c-2 (D17), R4c decision 2: a rank or tie with a verb gives each member's act, as row 11 does.
  const lists = ranked?.acts ? new Map<Term, object | undefined>([[ranked.acts, undefined]]) : undefined;
  // R4d-9: after a verb join, row 11 on each verb's claim; R4d-10's paired verbs wrote their member rules already.
  if (ranked?.verbs) {
    if (!ranked.paired) for (const h of ranked.heads) {
      tr.members(reading, h.claim, ctx);
      closedLists(tr, reading, h.claim, ctx, h === ranked.heads[0] ? claim.verb : undefined);
    }
  } else if (!denial && !ranked?.one && (!sayOf(ctx.wrap) || ctx.wrap?.kind === "say")) {
    tr.members(reading, claim, verbPlaceList(claim) ? { ...ctx, choice: false, gate: `holds(${tr.w(ctx, ctx.own ?? tr.claim(claim, ctx))})` } : ctx, lists);
    if (!ranked) closedLists(tr, reading, claim, ctx);
  }
}

/**
 * Row 10: an open generalization gives only *could be*; with everyday defaults switched on it holds until denied. A
 * denied head (`zuam gebayol vowurol vul.`, *police generally don't walk*) holds until its claim does.
 * `body` stands for the row's `isa` premise (empty for open `huam`, row 15's key `huam`).
 */
export function open(tr: Translator, ctx: Ctx, head: string, body: Literal[], when?: "alwaysOpen"): void {
  const how: RuleFill = { values: { "T[X]": head }, lead: body, leadFor: ["holds(isa(X, K))"], wrap: (t) => tr.w(ctx, cancelled(t)) };
  tr.fromRow(ctx, when ? 15 : 10, { ...how, when });
}

/** A SHARED detail as one member's own: without the `distribute` role that puts it on the list. */
export function ofOne(d: Detail): Detail {
  const { role: _role, ...values } = d.values;
  return { ...d, values };
}
