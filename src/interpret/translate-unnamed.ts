// Who a join with nobody named stands for: *someone* and *someone else*, the one a join on `-r` leaves unnamed
// (joins.md#unspecified-member-r-phrase); *nobody*, a closed *and* with no items (joins.md#standalone-phrase); and
// *not just X*, a denied list of one (set-joins.md#and-or-and-denying-a-whole-list).
import { ENDING, SERIES } from "../grammar/jobs.generated.js";
import { CLAIM_ROLES, type ClaimRole } from "./claim-roles.js";
import { thing } from "./read-context.js";
import { match } from "./match.js";
import { type EventPart, type ListTerm, collective, eventPart, memberList, unnamedMember } from "./steps.js";
import { isNamed, roleLists, ways } from "./translate-closed.js";
import { pool as poolClaim } from "./translate-conditions.js";
import { bareFrames, claimTerms, placeOf, replaceTerm, str } from "./translate-helpers.js";
import { sites } from "./translate-hinge-members.js";
import { softWeOf } from "./translate-soft-we.js";
import { noJoinRow } from "./translate-steps.js";
import type { Ctx, Frames, Literal, Why } from "./translate-types.js";
import type { Translator } from "./translate.js";
import type { Claim, Reading, Term } from "./types.js";

/** Someone a statement leaves unnamed: its term, the claim that names them by it, and the terms of whoever they are not. */
export type Unnamed = { ctx: Ctx; reading: Reading; claim: Claim; list: ListTerm; text: string; others: readonly string[] };

/** The claim's lists of its verb and its roles, with their closed `a` list of no items (`zal` *nobody*, `val` does *nothing*). */
const nobodyIn = (claim: Claim): ListTerm | undefined =>
  [claim.verb, ...CLAIM_ROLES.map((r) => claim.roles[r])].find((t): t is ListTerm => t?.kind === "list" && t.values["series"] === SERIES.and && t.values["ending"] === ENDING.concrete && !t.members.length && t.parts.length === 1 && !t.bound && !t.sharedDetails?.length);

/**
 * A claim of *nobody* or *nothing*: the claim of each person the log speaks of, denied, `holds(neg(T[X])) :- any(X),
 * on(Id).`, and of a verb each act of it, denied of the whole list where they do nothing together (`valx`). True when
 * written, why it has no row beside a frame or another list no rule reads, or undefined for a claim with no such list.
 */
export function nobody(tr: Translator, reading: Reading, claim: Claim, frames: Frames, ctx: Ctx): true | Why | undefined {
  const list = nobodyIn(claim);
  if (!list) return undefined;
  const others = claimTerms(claim, false).filter((t): t is ListTerm => t.kind === "list" && t !== list);
  if (!bareFrames(frames, ctx) || ctx.choice || ctx.gate || !others.every(memberList) || (!claim.verb && !claim.predicate.length) || others.some((t) => t === claim.verb || claim.predicate.includes(t))) return noJoinRow("joinSeries:and");
  tr.write(list, ...others);
  // What a list does not do together, it does not do as one: each of its members may do it with someone else.
  const apiece = collective(claim) ? [] : roleLists(tr, claim, ctx).filter((l) => l.list !== list);
  for (const { subst } of ways(apiece)) {
    const rest = subst.reduce((c, [l, { term }]) => replaceTerm(c, l, term), claim);
    const at: Ctx = { ...ctx, subst: new Map([...ctx.subst, ...subst]) };
    if (list === claim.verb) {
      // The denials are written at the end, so a term with no row (a soft *we*) has to stop the reading here.
      tr.claim(rest, { ...at, asserted: false });
      tr.closedVerbs.push({ ctx: at, reading, claim: rest, verbs: [], like: thing(list.join!) });
      continue;
    }
    tr.rule(ctx, `neg(${tr.claim(claim, { ...at, subst: new Map(at.subst).set(list, { text: "X" }), asserted: false })})`, [{ atom: "any(X)" }]);
    tr.templates.push({ ctx: at, list, claim, matched: rest, sign: -1 });
  }
  return true;
}

/**
 * Someone the claim leaves unnamed: `ls(Id, P)` in their place, a person of the log ({@link Translator.individuals}), who
 * is none of the ones their list names ({@link shutOut}). A claim that denies something of them, or a leftover beside a
 * frame, has no row; *someone* beside a frame keeps its claim and is reported dropped.
 */
export function unnamed(tr: Translator, reading: Reading, claim: Claim, frames: Frames, ctx: Ctx, denied: boolean): true | Why {
  const lists = claimTerms(claim, false).filter(unnamedMember);
  const bare = bareFrames(frames, ctx) && !ctx.choice && !ctx.gate;
  const barred = lists.find((l) => denied || ctx.deny || (!bare && l.values["series"] === SERIES.not));
  if (barred) return noJoinRow(`joinSeries:${barred.values["series"]}`);
  if (!bare) return true;
  for (const list of lists) {
    const place = placeOf(claim, list);
    const text = tr.term(list, place, ctx);
    const others = list.members.map((m, i) => (claim.verb === list ? tr.claim({ verb: m, roles: {}, predicate: [], details: [] }, ctx) : tr.term(m, `${place}${i + 1}`, { ...ctx, asserted: false })));
    for (const m of others) tr.facts.add(`other(${text},${m}).`);
    if (list !== claim.verb) tr.individuals.set(text, list);
    tr.unnamed.push({ ctx, reading, claim, list, text, others });
    tr.write(list);
  }
  return true;
}

/** Whoever filled a part an event leaves unsaid (`zwuzur`, row 96): the event's reading, the part and the pointer's term. */
export type Filler = { event: Reading; part: ClaimRole; term: Term };

/** Records whoever a pointer says filled the part of its event: a person of the log ({@link Translator.individuals}), who may be anyone it names. */
export function noteFiller(tr: Translator, text: string, term: Term, { share, event, part }: EventPart): void {
  const role = CLAIM_ROLES.find((r) => r === part);
  if (share || !role || event.claim.roles[role]) return;
  tr.fillers.set(text, { event, part: role, term });
  tr.individuals.set(text, term);
}

/**
 * Row 96: whoever filled a part did what the event says, or had it done to them, so its claim holds with them in the
 * part too. After *it happened to Azozon* and `zwuzur`, *nobody did it* is false. Only for an event claimed as it stands.
 */
export function fillers(tr: Translator): void {
  for (const [text, { event, part, term }] of tr.fillers) {
    const source = tr.plainTerms.get(event.id);
    if (!source || !event.claim.verb) continue;
    const claim: Claim = { ...event.claim, roles: { ...event.claim.roles, [part]: term } };
    const ctx: Ctx = { reading: event, id: str(event.id), subst: new Map([[term, { text }]]), asserted: false, out: [] };
    // The event is claimed as it stands, so a soft *we* in it is written as there (row 95).
    softWeOf(tr, event, claim, { standalone: [] }, ctx);
    const filled = tr.claim(claim, ctx);
    tr.fromRow(ctx, 96, { values: { M: filled, T: source } });
    poolClaim(tr, event, filled, claim, 1);
    tr.lines.push(...ctx.out);
  }
}

/** Whether two pointers point at one part of one event. */
const samePart = (a: EventPart | undefined, b: EventPart | undefined): boolean => !!a && !!b && !a.share && !b.share && a.event.id === b.event.id && a.part === b.part && a.reach === b.reach;

/**
 * Whoever filled a part of an event that a closed list of one gives to nobody else is that one: after *just Azozon
 * walked* and *he was walked*, whoever did it is Azozon (joins.md#join-endings), so every claim of them is his too.
 */
export function onlyFiller(tr: Translator): void {
  for (const t of [...tr.templates]) {
    const { list, leftovers } = t;
    if (!t.named || t.sign > 0 || t.ctx.wrap || list.kind !== "list" || leftovers?.length !== 1) continue;
    for (const [text, { event, part, term }] of tr.fillers) {
      const did: Claim = { ...event.claim, roles: { ...event.claim.roles, [part]: term } };
      const source = tr.plainTerms.get(event.id);
      if (!source || !match(replaceTerm(t.matched ?? t.claim, list, term), did, sites(tr, t.ctx.reading.id, event.id))) continue;
      const out: string[] = [];
      for (const [said, { reading, claim }] of [...tr.terms]) {
        const theirs = claimTerms(claim).filter((c) => samePart(eventPart(c), eventPart(term)));
        if (!theirs.length) continue;
        const one = said.split(text).join(leftovers[0]!);
        for (const [from, to] of [[said, one], ...(tr.denied.has(said) ? [[`neg(${said})`, `neg(${one})`]] : [])] as const) tr.rule({ ...t.ctx, out }, to!, [source, from!].map((p) => ({ atom: `holds(${p})`, premise: p })));
        poolClaim(tr, tr.byId.get(reading) ?? event, one, theirs.reduce((c, them) => replaceTerm(c, them, list.members[0]!), claim), tr.denied.has(said) ? -1 : 1);
      }
      tr.lines.push(...out);
    }
  }
}

/** Whoever a claim leaves unnamed, shut out by a closed list that names nobody but the ones they are not: *just Azozon* and *someone other than Azozon* clash. */
export function shutOut(tr: Translator): void {
  for (const t of tr.templates) {
    if (!t.named || t.sign > 0) continue;
    for (const who of tr.unnamed) {
      if (who.list === who.claim.verb || !t.leftovers?.every((m) => who.others.includes(m))) continue;
      const out: string[] = [];
      const text = tr.claim(t.claim, { ...t.ctx, subst: new Map(t.ctx.subst).set(t.list, { text: who.text }), asserted: false });
      tr.rule({ ...t.ctx, out }, tr.w(t.ctx, `neg(${text})`), []);
      poolClaim(tr, t.ctx.reading, text, replaceTerm(t.matched ?? t.claim, t.list, who.list), -1);
      tr.lines.push(...out);
    }
  }
}

/**
 * *Not just X* (`zazozon zal zul vowurol.`): the closed list of one is what is denied, so X may do it or not, and what
 * cannot be is X and nobody else. The term is `neg(only(T))`, and `other(Id)` says that someone else is not denied the
 * claim. An X no name tells apart from the rest keeps the term alone.
 */
export function notOnly(tr: Translator, reading: Reading, claim: Claim, denial: ListTerm, ctx: Ctx): true {
  const { text, claim: one } = tr.substituted(claim, denial, denial.members[0]!, { ...ctx, asserted: false });
  const w = (t: string): string => tr.w(ctx, t);
  const said: Literal = { atom: `holds(${w(`neg(only(${text}))`)})`, premise: w(`neg(only(${text}))`) };
  poolClaim(tr, reading, text, one, 1);
  tr.rule(ctx, w(`neg(only(${text}))`), []);
  const clash = (): void => tr.rule(ctx, w(`notonly(${ctx.id})`), [said, { atom: `holds(${w(text)})`, premise: w(text) }, { atom: `not other(${ctx.id})` }], "clash");
  if (denial === claim.verb) {
    clash();
    tr.closedVerbs.push({ ctx, reading, claim: one, verbs: denial.members, unless: said });
    return true;
  }
  const member = tr.term(denial.members[0]!, `${placeOf(claim, denial)}1`, { ...ctx, asserted: false });
  if (!isNamed(tr, member)) return true;
  clash();
  const other = tr.claim(claim, { ...ctx, subst: new Map(ctx.subst).set(denial, { text: "X" }), asserted: false });
  tr.rule(ctx, `other(${ctx.id})`, [said, { atom: "named(X)" }, { atom: `X!=${member}` }, { atom: `not holds(${w(`neg(${other})`)})` }], "some");
  return true;
}

