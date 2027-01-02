/** Translator conditions (docs/meta/solver.md): hinges, *because*, noun conditions, *or* lists and the fits pool, as functions taking the translator. */
import { claimMemberLists, oneOf, throughAntecedent, type ListTerm } from "./steps.js";
import { although } from "./translate-although.js";
import { only } from "./translate-holder.js";
import type { Claim, Frame, Reading, Term } from "./types.js";
import { claimHolds, walkOwnText } from "./list-walk.js";
import { listKey, wrapText, type Conditional, type Ctx, type Frames, type HingeSet, type Literal, type MayOver, type Translation, type Why } from "./translate-types.js";
import { CLAIM_ROLES } from "./claim-roles.js";
import { readingFrames } from "./translate-frames.js";
import { CONDITIONAL, accountReading, becauseDenied, claimTerms, denied, deniedClaim, held, heldBack, hingeDenied, isOrList, linkHedge, name, orRow, plainView, str, termFrames, type NounHinge } from "./translate-helpers.js";
import { pooled } from "./translate-links.js";
import { noteKind, rootName, thingKind } from "./translate-numeric.js";
import { conditionRule, pairFrame, sayOutcomeRules } from "./translate-pairs.js";
import { wrapOf } from "./translate-say.js";
import { type Translator } from "./translate.js";
import { readingParts } from "./translate-steps.js";
import { recastRows, recastUnderwayOf } from "./translate-recast.js";
import { fillRule, rowRules, type RowRule, type RuleFill } from "./translate-rows.js";
import { conditionItems, conditionText, deniedItems, itemRules, itemSlot, itemTexts, joinedClauses, conditionWith, listTerms, useItems, type ConditionItems } from "./translate-condition-items.js";
import { open } from "./translate-body.js";
import { closedDenial, closedLists } from "./translate-closed.js";
import { condSlot } from "./translate-hinge-members.js";
import { marginRows } from "./translate-margin.js";
import { inOwnView, ownViewCtx, unsure, viewed } from "./translate-marks.js";
import { deniedMemberRows, memberRows } from "./translate-members.js";
import { ENDING, SERIES } from "../grammar/jobs.generated.js";
import type { SolverRule } from "../grammar/solver-types.js";
import { frontText, HOSTED } from "../forms/leaf-front.js";

/**
 * A hinge's condition: its hosted clause, the sentence a backward stand-in (`blarth`, stand-in-vowels.md#stand-in-back)
 * resumes, or the next sentence (`grounds`). A noun condition (`gahum blugalal`) has none, so it has no row here yet.
 * A verbless one over a list of names (*A and B are sleepy*) has the list's adjective as its predicate, as a statement does.
 */
export function condition(tr: Translator, reading: Reading, frame: Frame): Reading | undefined {
  const hosted = frame.hosted && throughAntecedent(frame.hosted);
  const back = hosted?.kind === "pronoun" ? reading.links.find((l) => l.kind === "standInBack" && l.words.includes(hosted.word))?.to : undefined;
  const cond = hosted?.kind === "clause" ? hosted.reading : back ? tr.byId.get(back) : frame.content?.[0];
  if (cond) {
    for (const l of reading.links) if ((l.kind === "standIn" || l.kind === "standInBack" || l.kind === "grounds") && (l.to === cond.id || l.frame === frame)) tr.use(l);
    // A holder or a channel of this reading that carries on to the next sentence covers it here already.
    for (const l of cond.links) if (l.kind === "carriedFrame" && l.frame && reading.frames.includes(l.frame)) tr.use(l);
    if (!tr.visited.includes(cond)) tr.visited.push(cond);
  }
  const predicate = cond && tr.sharedPredicate(cond.claim);
  return predicate ? { ...cond, claim: predicate } : cond;
}

/** What a hinge's denied condition denies: its denied list, and the condition as it is said. */
export type Denial = { list: ListTerm; said: Reading };

/** A hinge's condition without its plain denial (*Azozon doesn't walk*), which a rule or a claim of it says as `neg(..)`. */
export function splitDenial(said: Reading | undefined): { cond: Reading | undefined; denial: Denial | undefined } {
  const no = said && deniedClaim(said.claim);
  return no ? { cond: { ...said, claim: no.claim }, denial: { list: no.list, said } } : { cond: said, denial: undefined };
}

/** Whether a hinge's sentence is one that must not hold: after `blurl`, *unless* and *so that … not* (stand-in-vowels.md#stand-in). */
export const heldOff = (frame: Frame): boolean => frame.hosted?.kind === "clause" && frame.hosted.content === SERIES.not;

/**
 * An outcome of a hinge or of *because*, one of the reading's heads: its text, its claim and its sign. `each`: what a denied
 * claim with a same-role word denies of each of the two (*neither walks*, same-role-words.md#same-role-words).
 */
export type Outcome = { text: string; claim: Claim; sign: 1 | -1; each?: readonly Outcome[] };

/** What `because` reads before it writes a rule: its condition, one of a noun, a name, an *or* list or a clause, and what covers it. */
type BecauseParts = {
  gloss: "because" | "because.fault" | "because.share";
  /** *Not because*: the link is denied. */
  denied: boolean;
  noun: ReturnType<typeof nounCondition>;
  named: Term | undefined;
  /** The condition's *or* list. */
  orCond: ListTerm | undefined;
  /** The outcome's *or* list. */
  orOut: ListTerm | undefined;
  /** The condition clause, without the `denial` it is said with. */
  cond: Reading | undefined;
  denial: Denial | undefined;
  /** What a condition that denies something of several denies (*because Azozon and Alazun don't walk*). */
  several: ConditionItems | undefined;
  /** The condition clause's own frames, a first mention's left out. */
  condFrames: Frame[];
  /** Said under `hual`. */
  always: boolean;
  /** Said under `huam`. */
  often: boolean;
  /** On a universal, the condition's words that name the set's member, each with its set. */
  bound: ReadonlyMap<Term, HingeSet>;
};

/** A *because*'s condition as its term, and its claim's own text where a frame or a denial covers it. */
type BecauseSaid = { text: string; inner?: string };

/** Whether a condition's own claim has a row; joined clauses have one where they name no member of a set, claimed as a list's items are. */
const rowedCondition = (tr: Translator, cond: Reading, ctx: Ctx, claimed = true): boolean => (cond.claim.clauses ? !ctx.every && !!joinedClauses(tr, cond, claimed) : !tr.unrowed(cond));

/** The parts of a *because*, or undefined when they have no row together. */
function becauseParts(tr: Translator, reading: Reading, frames: Frames, heads: Outcome[], body: Literal[], ctx: Ctx, mayOver: MayOver | undefined): BecauseParts | undefined {
  const frame = frames.because!;
  const gloss = frame.values["gloss"];
  if (gloss !== "because" && gloss !== "because.fault" && gloss !== "because.share") return undefined;
  const denied = !!becauseDenied(reading);
  const noun = nounCondition(tr, frame);
  // Row 21 as row 59 takes a name: the named event is the cause C, and no rule claims that a name is there.
  const named = noun ? undefined : namedObstacle(frame);
  // The hinge's hosted list keeps no parts of its own.
  const hosted = frame.hosted;
  const orCond = !noun && hosted?.kind === "list" && hosted.parts.length <= 1 && isOrList({ ...hosted, parts: [hosted.parts[0] ?? { members: hosted.members }] as ListTerm["parts"] }) ? hosted : undefined;
  const { cond, denial } = splitDenial(noun || named || orCond ? undefined : condition(tr, reading, frame));
  const condFrames = cond?.frames.filter((f) => f.key !== "slot:newMember") ?? [];
  const several = cond && !condFrames.length ? deniedItems(tr, cond, { ...ctx, reading: cond, asserted: false }) : undefined;
  if (heads.length !== 1 || (!noun && !named && !orCond && (!cond || !rowedCondition(tr, cond, ctx) || (!several && claimTerms(cond.claim).some((t) => termFrames(t).length || isOrList(t)))))) return undefined;
  const orOut = claimTerms(heads[0]!.claim, false).find(isOrList);
  // A named cause with an *or* outcome or a possible outcome would claim the name; it has no row.
  if (named && (orOut || mayOver === "outcome")) return undefined;
  const restrictor = frames.restrictor?.values;
  const always = restrictor?.["series"] === SERIES.everythingBut && restrictor["ending"] === ENDING.concrete;
  const often = restrictor?.["series"] === SERIES.everythingBut && restrictor["ending"] === ENDING.abstract;
  if (frames.restrictor && (!(always || often) || frames.restrictor.occasions?.length || frames.restrictor.hosted || denied)) return undefined;
  if ((orCond || orOut) && (!orRow((orCond ?? orOut)!) || denied || frames.hinge || frames.restrictor || mayOver || ctx.wrap || body.length)) return undefined;
  if (mayOver && (denied || frames.hinge || body.length)) return undefined;
  // A hedge on the link is read by itself: a second gate, a denial or a list beside it has no row.
  if (linkHedge(frame) && (denied || mayOver || frames.hinge || frames.restrictor || orCond || orOut)) return undefined;
  const bound = memberWords(ctx.every ?? [], cond, undefined);
  // A list beside the member's word would need a rule per item and member.
  if (!bound || (bound.size && claimTerms(cond!.claim).some((t) => t.kind === "list"))) return undefined;
  return { gloss, denied, noun, named, orCond, orOut, cond, denial, several, condFrames, always, often, bound };
}

/**
 * The condition of a *because* as its term, and its claim's own text (`inner`) when the condition's frame wraps it or
 * its denial covers it, or undefined when it has no row. R4b-4 (D2): a condition with its own MAY, holder or say word is that clause's own term,
 * `may(T)` (with row 15's choice on T), `view(H, T)` or `say(.., T)`.
 */
function becauseCondition(tr: Translator, frames: Frames, parts: BecauseParts, body: Literal[], ctx: Ctx, mayOver: MayOver | undefined): BecauseSaid | undefined {
  const { noun, named, orCond, condFrames, denied, bound } = parts;
  const cond = parts.cond!;
  const subst = bound.size ? new Map([...ctx.subst, ...[...bound].map(([t, set]) => [t, { text: set.variable }] as const)]) : ctx.subst;
  const asSaid = (t: string): string => (parts.denial ? `neg(${t})` : t);
  // What *possibly* or `hunom` covers is the cause as that word says it, `view(possible, T)`.
  const signed = (t: string): string => (parts.cond ? inOwnView(tr, cond.claim, asSaid(t), { ...ctx, reading: cond }) : asSaid(t));
  if (!condFrames.length) {
    const own = noun?.text ?? (named ? tr.term(named, frontText(HOSTED), ctx) : orCond ? "" : conditionText(tr, cond, { ...ctx, reading: cond, asserted: false, subst }, parts.several));
    return { text: signed(own), inner: own };
  }
  if (denied || mayOver || frames.restrictor || frames.hinge || ctx.wrap || body.length || cond.stanceLists?.length) return undefined;
  const cf = readingFrames(cond);
  const own = [cf.may, cf.holder, cf.say].filter(Boolean).length;
  if (own !== 1 || cf.other || cf.hinge || cf.because || cf.universal || cf.restrictor || cf.zone || cf.likely || cf.mayHost || cf.standalone.length) return undefined;
  // MAY in the condition: the `in: "condition"` row of *because* over MAY.
  if (cf.may && conditionRule(frames, frames.because!, cf, cf.may) !== "rules") return undefined;
  const inner = tr.claim(cond.claim, { ...ctx, reading: cond, asserted: false });
  let text: string;
  if (cf.may) {
    text = `may(${signed(inner)})`;
    tr.rule({ ...ctx, choice: true }, signed(inner), []);
  } else {
    const wrap = wrapOf(tr, cond, cf, { ...ctx, reading: cond });
    if (!wrap || "reason" in wrap) return undefined;
    text = wrapText(wrap, signed(inner));
  }
  tr.use(...condFrames);
  return { text, inner };
}

/**
 * What a hinge's second clause says beside its own term `text`, where it is claimed as a statement is: the claims of its
 * same-role words (row 76), what *almost* and *barely* leave of it (row 94), what its closed lists shut out
 * (joins.md#join-endings), and each member's claim of a list (row 98). What it claims of the members, in order. With a
 * `denial`, `neg(text)` is what is claimed, and all it brings is the denial of what a same-role word says of each of its
 * two, and so for each joined clause that is denied and for each of `several` that one denial is of. A clause, or an item
 * of one, that *possibly* or `hunom` covers is claimed in the view of that word ({@link inOwnView}), and so is all that
 * follows from it.
 */
export function secondClause(tr: Translator, second: Reading, text: string, outer: Ctx, denial?: Denial, several?: ConditionItems): string[] {
  const ctx = ownViewCtx(tr, second.claim, outer);
  if (!ctx) return [];
  const own: Ctx = { ...ctx, reading: second, asserted: false };
  if (denial) {
    deniedMemberRows(tr, denial.said, { text, claim: second.claim, sign: -1 }, [denial.list], own);
    return [];
  }
  if (several) {
    if (!tr.denials.has(text)) tr.denials.set(text, { reading: second.id, claim: second.claim });
    closedDenial(tr, second, second.claim, several.denials![0]!, several.whole!, own);
  } else {
    memberRows(tr, second, text, second.claim, ctx);
    marginRows(tr, second, text, second.claim, own);
    closedLists(tr, second, second.claim, own, second.claim.verb);
  }
  const items = several ?? conditionItems(tr, second, true);
  if (items) useItems(tr, second, items);
  const texts = items ? itemTexts(tr, items, own) : [];
  return (items?.claims ?? []).map((c, k) => {
    const member = texts[k]!;
    const from = items!.sites?.[k] ?? second;
    const no = items!.denials?.[k];
    const claimed = inOwnView(tr, c, no ? `neg(${member})` : member, { ...outer, reading: from });
    tr.rule(outer, tr.w(outer, claimed), []);
    pool(tr, from, member, c, no ? -1 : 1);
    const at = ownViewCtx(tr, c, { ...outer, reading: from });
    if (at && no) deniedMemberRows(tr, from, { text: member, claim: c, sign: -1 }, [no], { ...at, asserted: false });
    else if (at) {
      memberRows(tr, from, member, c, { ...at, reading: outer.reading });
      marginRows(tr, from, member, c, { ...at, asserted: false });
    }
    return claimed;
  });
}

/** {@link secondClause} for a *because*'s condition with no frame of its own. */
function claimedCondition(tr: Translator, { cond, condFrames, denial, several }: BecauseParts, said: BecauseSaid, ctx: Ctx): string[] {
  return cond && !condFrames.length ? secondClause(tr, cond, said.inner ?? said.text, ctx, denial, several) : [];
}

/**
 * An outcome of *because* or *although* as it is claimed, in the view of its own word (*possibly*) where it has one. Inside
 * a holder's view the word stays in the term, and the reading's mark says it.
 */
export function outcomeTerm(tr: Translator, h: Pick<Outcome, "text" | "claim" | "sign">, ctx: Ctx): string {
  const text = h.sign < 0 ? `neg(${h.text})` : h.text;
  return ctx.wrap ? text : inOwnView(tr, h.claim, text, ctx);
}

/** The marker `-l` or `-r` adds to a *because*'s link: `fault(C, O)`, `share(C, O)`, or none. */
function causeMarker(gloss: BecauseParts["gloss"], c: string, o: string): string | undefined {
  return gloss === "because.fault" ? `fault(${c},${o})` : gloss === "because.share" ? `share(${c},${o})` : undefined;
}

/** On a universal, a *because*'s condition that names the set's member, for the questions about each one, and the words that name it. */
function memberCondition(tr: Translator, cond: Reading, bound: BecauseParts["bound"], sign: 1 | -1, ctx: Ctx): void {
  const [set] = bound.values();
  const claim = conditionWith(cond.claim, undefined, (word) => bound.get(word)?.list);
  tr.templates.push({ ctx: { ...ctx, reading: cond }, list: set!.list, kind: set!.kind, claim, sign });
  useMemberWords(tr, cond, bound);
}

/** Marks the links of a condition's words that name a set's member. */
function useMemberWords(tr: Translator, cond: Reading | undefined, bound: BecauseParts["bound"]): void {
  for (const l of cond?.links ?? []) if (l.kind === "anaphor" && [...bound.keys()].some((t) => t.kind === "pronoun" && l.words.includes(t.word))) tr.used.add(l);
}

/** Each item of an *or* list that is a *because*'s condition, matched as *there is K*; undefined for one that is no plain noun. */
function orConditionItems(tr: Translator, reading: Reading, list: ListTerm, ctx: Ctx): ({ text: string; slot: string } | undefined)[] {
  return list.members.map((m, i) => {
    if (m.kind !== "thing" || m.named || m.details.length) return undefined;
    const text = thingKind(tr, m);
    const slot = `i(${ctx.id},${i + 1})`;
    const mClaim: Claim = { roles: { subject: m }, predicate: [], details: [] };
    noteKind(tr, m);
    tr.slots.set(slot, { reading: reading.id, claim: mClaim });
    pool(tr, reading, text, mClaim, 1);
    return { text, slot };
  });
}

/**
 * R4b-7: an *or* list in the condition or the outcome of a *because*: row 20 on the list, the link per item where it
 * holds. False when an item has no row.
 */
function becauseItems(tr: Translator, reading: Reading, parts: BecauseParts, list: ListTerm, h: Outcome, out: string, said: BecauseSaid, ctx: Ctx): boolean {
  const { orCond, noun, cond, gloss } = parts;
  const condText = said.text;
  const items = orCond ? orConditionItems(tr, reading, orCond, ctx) : listItems(tr, reading, h.claim, list, ctx);
  if (items.some((it) => !it)) return false;
  const its = items as { text: string; slot: string }[];
  orBounds(tr, list, its, ctx);
  tr.write(list);
  if (orCond) {
    pool(tr, reading, h.text, h.claim, h.sign);
    tr.rule(ctx, out, []);
  } else {
    if (!parts.several) pool(tr, cond ?? reading, said.inner ?? condText, noun?.claim ?? cond!.claim, parts.denial ? -1 : 1);
    tr.rule(ctx, condText, []);
    claimedCondition(tr, parts, said, ctx);
    closedLists(tr, reading, h.claim, ctx, h.claim.verb === list ? list : undefined);
  }
  for (const it of its) {
    const [c, o] = orCond ? [it.text, out] : [condText, it.text];
    const lit: Literal[] = [{ atom: `holds(${it.text})`, premise: it.text }];
    tr.rule(ctx, `cause(${c},${o})`, lit);
    const m = causeMarker(gloss, c, o);
    if (m) tr.rule(ctx, m, lit);
  }
  return true;
}

/** R4b-6 (D11): the hinge over MAY, a world cause of a possible outcome: the outcome is a choice, `may(O)`, and the link `cause(C, may(O))`. */
function becausePossible(tr: Translator, parts: BecauseParts, said: BecauseSaid, out: string, ctx: Ctx): void {
  const may = `may(${out})`;
  const condText = said.text;
  tr.rule(ctx, condText, []);
  claimedCondition(tr, parts, said, ctx);
  tr.rule({ ...ctx, choice: true }, out, []);
  tr.rule(ctx, may, []);
  tr.rule(ctx, `cause(${condText},${may})`, []);
  const m = causeMarker(parts.gloss, condText, may);
  if (m) tr.rule(ctx, m, []);
}

/**
 * A word that takes something back right before *because* or *although* (`linkHedge`: `waburom thahum`, *sort of
 * because*) holds back only the link, as MAY there does (longer-chains.md#complex-chaining): `links`, the link and what its
 * ending adds, are claimed as `hedged(Name, L)`, and the context returned, which the caller writes them in, puts them behind
 * the gate `maybe(Id)`. With no such word it is `ctx` itself.
 */
export function holdLink(tr: Translator, frame: Frame, links: readonly string[], body: Literal[], ctx: Ctx): Ctx {
  const held = linkHedge(frame);
  if (!held) return ctx;
  for (const l of links) tr.rule(ctx, tr.w(ctx, `hedged(${held.name},${l})`), body);
  tr.rule(ctx, `maybe(${ctx.id})`, [], "gate");
  tr.write(held.hedge);
  return { ...ctx, gate: `maybe(${ctx.id})` };
}

/**
 * R2-1 rows 5 to 8, R2-10 (because-and-iff.md#choosing-a-hinge, fault.md#fault, verb-and-stance-joins.md#stance-joins):
 * *because* claims its outcome, its condition, and the link `cause(C, O)`; `-l` adds `fault(C, O)` and `-r`
 * `share(C, O)`. *Not because* (`thul` on the hinge) claims the outcome and denies the link, leaving the condition
 * unstated. *Only because* (`thebem` over `thahum`) adds row 6 on the same condition. On a closed universal the
 * outcome and the link take row 8's body, as a hinge's rules do, and so does a condition that names the set's member
 * (universals-domains.md#not-every: "a resume of the kind means the same member, one at a time"). A closed list in either
 * clause shuts others out as in a statement (`closedLists`).
 *
 * R4b-2: inside a holder's view each term is wrapped. R4b-4 (D2): a condition with its own frame is its own term
 * (`becauseCondition`). R4b-5 (D3): MAY right before the hinge gates only the link and its marker, and claims
 * `may(cause(C, O))`; MAY earlier in the clause covers the whole, so one gate takes the outcome, the condition and the
 * link, and each is claimed as `may(..)`. R4b-6 (D11): the hinge over MAY is `becausePossible`. R4b-7 (D12): under
 * `hual` every atom also takes the marker `always(..)`; under `huam` one gate covers all three (held with
 * `switch(defaults)`); an *or* list in the condition or the outcome is row 20's choice per item (`becauseItems`). On an
 * open universal (`isOpen`) the outcome only could be, as it only could be without the reason (row 10), and the link holds
 * of each member whose outcome does.
 */
export function because(tr: Translator, reading: Reading, frames: Frames, heads: Outcome[], body: Literal[], ctx: Ctx, mayOver?: MayOver, isOpen = false): true | Why {
  const frame = frames.because!;
  const bad = heldBack(reading) ?? { construction: frame.construction, key: frame.key, reason: "noRow" };
  const parts = becauseParts(tr, reading, frames, heads, body, ctx, mayOver);
  // *Only because* adds a hinge, and an open *every* under one has no row (`Translator.body`), nor has one whose condition
  // names the set's member.
  if (!parts || (isOpen && (frames.hinge || parts.bound.size))) return bad;
  const { gloss, denied, noun, named, cond, denial, several, bound } = parts;
  const said = becauseCondition(tr, frames, parts, body, ctx, mayOver);
  if (!said || (!bound.size && /\bX\b/.test(said.text))) return bad;
  const condText = said.text;
  const h = heads[0]!;
  const out = outcomeTerm(tr, h, ctx);
  const w = (t: string): string => tr.w(ctx, t);
  tr.use(frame, frames.restrictor);
  if (denied) tr.useDenied(reading, becauseDenied(reading)!);
  if (denial) tr.write(denial.list);
  const list = parts.orCond ?? parts.orOut;
  if (list && unsure(h.claim)) return bad;
  if (list) return becauseItems(tr, reading, parts, list, h, out, said, ctx) || bad;

  if (bound.size) memberCondition(tr, cond!, bound, denial ? -1 : 1, ctx);
  else if (!named && !several) pool(tr, cond ?? reading, said.inner ?? condText, noun?.claim ?? cond!.claim, denial ? -1 : 1);
  if (!body.length) pool(tr, reading, viewed(h.text)?.inner ?? h.text, h.claim, h.sign);
  if (mayOver === "outcome") {
    becausePossible(tr, parts, said, out, ctx);
    return true;
  }
  if (parts.often) {
    // R4b-7 (D12): under `huam` the outcome, the condition and the link are one choice together.
    tr.rule(ctx, `maybe(${ctx.id})`, [], "gate");
    tr.rule(ctx, `maybe(${ctx.id})`, [{ atom: "switch(defaults)" }], "some");
    ctx.gate = `maybe(${ctx.id})`;
  }
  const link = `cause(${condText},${out})`;
  if (mayOver === "whole") {
    // fault.md#fault: MAY earlier than the hinge covers the outcome, the condition and the link, one choice together.
    for (const t of named ? [out, link] : [out, condText, link]) tr.rule(ctx, `may(${t})`, []);
    tr.rule(ctx, `maybe(${ctx.id})`, [], "gate");
    ctx.gate = `maybe(${ctx.id})`;
  }
  const atoms: string[] = [out];
  if (isOpen) open(tr, ctx, out, body);
  else tr.rule(ctx, w(out), body);
  // What says something of the outcome of a member of an open set needs that outcome.
  const met: Literal[] = isOpen ? [...body, { atom: `holds(${w(out)})`, premise: w(out) }] : body;
  if (!denied && !named) {
    // On a universal, a condition that names no member holds whether or not the set has one.
    tr.rule(ctx, w(condText), bound.size ? body : []);
    if (cond && parts.condFrames.length && !denial) memberRows(tr, cond, said.inner ?? condText, cond.claim, ctx);
    atoms.push(condText, ...claimedCondition(tr, parts, said, ctx));
  }
  if (mayOver === "link") {
    // R4b-5 (D3): MAY right before the hinge hedges only the link; the outcome and the condition stay claimed.
    tr.rule(ctx, `may(${link})`, []);
    tr.rule(ctx, `maybe(${ctx.id})`, [], "gate");
    ctx.gate = `maybe(${ctx.id})`;
  }
  const m = causeMarker(gloss, condText, out);
  const linked = holdLink(tr, frame, m ? [link, m] : [link], met, ctx);
  tr.rule(linked, w(denied ? `neg(${link})` : link), met);
  if (!denied) atoms.push(link);
  if (m) tr.rule(linked, w(m), met);
  // R4b-7 (D12): under `hual` each atom also takes the marker `always(..)`.
  if (parts.always) for (const a of atoms) tr.rule(ctx, a, met, "always");
  return frames.hinge ? hinge(tr, reading, frames.hinge, heads, body, ctx, undefined, true) : true;
}

/** The one frame a claim is the outcome of, a hinge, *because* or *although*, with no wrap, denial or choice over it. */
export function outcomeOf(frames: Frames, ctx: Ctx): "hinge" | "because" | "although" | undefined {
  if (ctx.wrap || ctx.deny || ctx.choice || ctx.gate) return undefined;
  return (["hinge", "because", "although"] as const).find((k) => frames[k] && only(frames, [k]));
}

/**
 * Row 98: an open *and* list in what a hinge, *because* or *although* says (`zazozon zalazun zam vehohel thohem blarl …`,
 * `zazozon vehohel vowurol vam …`): the sentence says of each member what it would say of that one alone, so each has the
 * hinge's rules, with slots of its own, and so does each denied head of such a list (`… zam vowurol vul`). True once they
 * are written, or why the hinge has no row; undefined for any other outcome, one with another frame or a wrap over it among
 * them, and beside *because* or *although*, which claim it, one with a new noun.
 */
export function listedOutcomes(tr: Translator, reading: Reading, claim: Claim, frames: Frames, heads: readonly Outcome[], ranked: { verbs?: true; paired?: true } | undefined, ctx: Ctx): true | Why | undefined {
  const kind = outcomeOf(frames, ctx);
  if (!kind || (kind !== "hinge" && claimTerms(claim).some((t) => tr.newMembers.has(t)))) return undefined;
  const verbs = ranked?.verbs && !ranked.paired && claim.verb?.kind === "list" && claim.verb.values["ending"] === ENDING.abstract && !claimMemberLists(claim, reading).size;
  const items = ranked || claim.clauses ? undefined : conditionItems(tr, { ...reading, claim });
  if (!verbs && !items) return undefined;
  const each: Outcome[] = verbs || heads.every((h) => h.sign < 0) ? [...heads] : items!.claims.map((c) => ({ text: tr.claim(c, ctx), claim: c, sign: 1 }));
  if (each.length < 2 || (verbs && each.some((h) => h.sign < 0))) return undefined;
  for (const [k, h] of each.entries()) {
    const own: Ctx = { ...ctx, part: k + 1 };
    const done = kind === "hinge" ? hinge(tr, reading, frames.hinge!, [h], [], own) : kind === "because" ? because(tr, reading, frames, [h], [], own) : although(tr, reading, frames, [{ ...h }], [], own);
    if (done !== true) return done;
  }
  if (items) useItems(tr, reading, items);
  return true;
}

/** A hinge's condition: a `bl-` noun (R4b-1) or a clause. */
type HingeCondition = {
  noun: ReturnType<typeof nounCondition>;
  cond: Reading | undefined;
  /** R3-5: MAY inside the condition, which makes the condition a chance (causation.md#if). */
  mayCond: Frame | undefined;
  /** *Unless*: the condition is the one that must not hold. So is what a denied condition denies (*if Alazun doesn't walk*). */
  unless: boolean;
  /** The denial of a denied condition, whose claim `cond` has without it. */
  denial: Denial | undefined;
};

/** A hinge's condition, or undefined when it, or the outcome beside it, has no row. */
function hingeCondition(tr: Translator, reading: Reading, frame: Frame, heads: Outcome[], ctx: Ctx): HingeCondition | undefined {
  const noun = nounCondition(tr, frame);
  const { cond, denial } = splitDenial(noun ? undefined : condition(tr, reading, frame));
  // R4e finding 1: a first mention in the condition is written as its kind (R1-3), so its frame is no bar.
  const condFrames = cond?.frames.filter((f) => f.key !== "slot:newMember") ?? [];
  // R3-5: MAY inside the condition: the hinge rows' `in: "condition"` pairs.
  const mayCond = condFrames.length === 1 && conditionRule(readingFrames(reading), frame, readingFrames(cond!), condFrames[0]!) === "rules" ? condFrames[0] : undefined;
  // *Unless*: the hinge's forward stand-in on `u` (`blurl`, `blurm`), or a denied condition; after both, it must hold.
  // MAY inside such a condition has no row.
  const unless = heldOff(frame) !== !!denial;
  if ((unless || denial) && mayCond) return undefined;
  if (heads.length !== 1 || (!noun && (!cond || (condFrames.length && !mayCond) || !rowedCondition(tr, cond, ctx, false) || claimTerms(cond.claim).some((t) => termFrames(t).length || isOrList(t))))) return undefined;
  // What only may be so (*possibly*, `hunom`) as an outcome has no row: its denial would turn the condition.
  if (claimTerms(heads[0]!.claim, false).some(isOrList) || unsure(heads[0]!.claim)) return undefined;
  return { noun, cond, mayCond, unless, denial };
}

/** What `hinge` reads before it writes a rule. */
type HingeParts = HingeCondition & {
  /** The conditional its gloss names, whose row its rules are. */
  termName: Conditional["name"];
  /** R4e-6: MAY first (`thomam … thohem blarl`), which makes the conditional a choice. */
  mayGate: boolean;
  /** R4e-6: the hinge first (`blarth` over MAY), which makes the outcome possible. */
  mayOutcome: boolean;
  /** R4a-9: a hinge over a say word (`thohem blarth` first): the outcome is the say term, the condition your own claim. */
  sayOut: boolean;
  /** The say pair's own rules (hinge.ts), in place of rows 5 to 7: no conditional term, the say term on the outcome's slot. */
  sayRules: ReturnType<typeof sayOutcomeRules>;
  condClaim: Claim;
  condSite: Reading;
  condText: string;
  /** The sets the hinge runs over, one or two. */
  every: Ctx["every"];
  /** The condition's words that name a set's member, each with its set. */
  bound: ReadonlyMap<Term, HingeSet>;
  /** Row 98: the condition's open *and* list, each item with its text. */
  items: (ConditionItems & { texts: readonly string[] }) | undefined;
  /** Over sets, each of its lists as a term of the member's own. */
  listTerms: ReadonlyMap<Term, { text: string }>;
  /** R4e-3: a denied conditional (`thohem thul blarl`). */
  denied: boolean;
};

/** What goes with a zone over a hinge: its term, and whether the zone covers the hinge. */
type HingeZone = { term: string; first: boolean };

/** The parts of a hinge, or undefined when they have no row together. */
function hingeParts(tr: Translator, reading: Reading, frame: Frame, heads: Outcome[], universal: boolean, ctx: Ctx, mayOver: MayOver | undefined, because: boolean, zone: HingeZone | undefined): HingeParts | undefined {
  const read = hingeCondition(tr, reading, frame, heads, { ...ctx, ...(universal ? {} : { every: undefined }) } as Ctx);
  if (!read) return undefined;
  const { noun, cond, mayCond } = read;
  const gloss = frame.values["gloss"] ?? "";
  const termName = CONDITIONAL[gloss];
  if (!termName) return undefined;
  const mayGate = mayOver === "gate";
  const mayOutcome = mayOver === "outcome";
  const sayOut = ctx.wrap?.kind === "say";
  if (sayOut && (mayCond || mayOutcome || mayGate || because)) return undefined;
  const frames = readingFrames(reading);
  const sayRules = sayOut && frames.say ? sayOutcomeRules(pairFrame(frames, frame), pairFrame(frames, frames.say)) : undefined;
  if (sayOut && !sayRules) return undefined;
  const every = universal ? ctx.every : undefined;
  if (universal && !every) return undefined;
  // MAY over the list (*if A and B may walk*) is said of both together, so no item has a claim of its own.
  const listed = cond && !mayCond ? conditionItems(tr, cond) : undefined;
  const bound = memberWords(every ?? [], cond, listed);
  if (!bound) return undefined;
  const condSubst = new Map(ctx.subst);
  bound.forEach((set, t) => condSubst.set(t, { text: set.variable }));
  const condCtx: Ctx = { ...ctx, reading: cond ?? reading, asserted: false, subst: condSubst };
  const ownLists = new Map(listed && every ? listTerms(tr, cond!, listed, condCtx, every) : []);
  ownLists.forEach((text, list) => condSubst.set(list, text));
  const condText = noun?.text ?? conditionText(tr, cond!, condCtx);
  const items = listed && { ...listed, texts: itemTexts(tr, listed, condCtx) };
  const denied = hingeDenied(reading) === frame;
  // *Neither of the two* as an outcome is read by {@link neitherRules} alone.
  if (heads[0]!.each && (sayOut || every || (termName !== "if" && (mayCond || mayOutcome)))) return undefined;
  // A denied conditional on a universal (R4e open decision 2), with MAY, in a wrap or beside *because* has no row.
  // R4e-5: a holder's denied conditional is the holder's view, `view(H, neg(if(..)))`.
  if (denied && (universal || mayCond || mayOutcome || mayGate || (ctx.wrap && !plainView(ctx.wrap)) || because)) return undefined;
  // R4b-15 (D14): a hinge over a zone marks the outcome its *if* rule gives; *only if* gives no outcome to mark. R4e
  // decision 3: a zone over a hinge marks the conditional, which needs its term.
  if (zone && (denied || universal || mayCond || mayOutcome || mayGate || sayOut || (!zone.first && gloss === "only-if"))) return undefined;
  return { ...read, termName, mayGate, mayOutcome, sayOut, sayRules, condClaim: noun?.claim ?? cond!.claim, condSite: cond ?? reading, condText, every, bound, items, listTerms: ownLists, denied };
}

/** How a hinge's rules write its slots: the slots' names, each slot's truth and falsity as premises, and the outcome's two heads. */
type HingeSlots = {
  c: string;
  o: string;
  /** R2-5: a term inside the reading's wrap: inside a view, the holder's own rule runs on the holder's views. */
  w: (t: string) => string;
  /** R4a-9: the condition's term: under a say word it is unwrapped. */
  wc: (t: string) => string;
  out: string;
  notOut: string;
  outTrue: (n: string) => Literal[];
  condTrue: (n: string) => Literal[];
  condFalse: (n: string) => Literal[];
};

/** The id a hinge's slots are written over: the reading's, and beside it the outcome's place in a list each of whose members has a hinge of its own. */
const slotId = (ctx: Ctx): string => (ctx.part === undefined ? ctx.id : `${ctx.id},${ctx.part}`);

function hingeSlots(tr: Translator, ctx: Ctx, h: Outcome, { sayOut, unless, every }: HingeParts): HingeSlots {
  // R4b-16: on a universal the rules run over the member's slots, `c(Id, X)` / `o(Id, X)`, built per stated member; over
  // two sets, `c(Id, X, Y)` / `o(Id, X, Y)`, built per pair (`everyHingeMembers`).
  const id = [slotId(ctx), ...(every ?? []).map((s) => s.variable)].join(",");
  const c = `c(${id})`;
  const o = `o(${id})`;
  const w = (t: string): string => tr.w(ctx, t);
  const wc = (t: string): string => (sayOut ? t : w(t));
  // R4a-9: under a say word the outcome's denial is the say term's (a ban's `neg(say(..))`).
  const wneg = (slot: string, n: string): string => (slot === o && sayOut ? `neg(${w(n)})` : slot === o ? w(`neg(${n})`) : wc(`neg(${n})`));
  const truth = (slot: string, n: string): Literal[] => [{ atom: `fits(${slot},${n})` }, { atom: `holds(${slot === o ? w(n) : wc(n)})`, premise: slot === o ? w(n) : wc(n) }];
  const falsity = (slot: string, n: string): Literal[] => [{ atom: `fits(${n},${slot})` }, { atom: `holds(${wneg(slot, n)})`, premise: wneg(slot, n) }];
  return {
    c,
    o,
    w,
    wc,
    out: w(h.sign < 0 ? `neg(${h.text})` : h.text),
    notOut: sayOut && h.sign > 0 ? `neg(${w(h.text)})` : w(h.sign < 0 ? h.text : `neg(${h.text})`),
    outTrue: (n) => (h.sign < 0 ? falsity(o, n) : truth(o, n)),
    condTrue: (n) => (unless ? falsity(c, n) : truth(c, n)),
    condFalse: (n) => (unless ? truth(c, n) : falsity(c, n)),
  };
}

/**
 * R4e-1: the conditional as a claim term over the reading's own slots (`term`). R4e-6: MAY on the condition is
 * `if(may(c(Id)), o(Id))`, MAY under the hinge `if(c(Id), may(o(Id)))`; MAY over the hinge keeps the plain term.
 * R4e decision 2 (c): on a universal, the template term over `c(Id)` / `o(Id)`, claimed once, gives a member term over
 * `c(Id, X)` / `o(Id, X)` for each member (`member`), or with `Y` for each pair; the rules take the member term.
 */
function hingeConditional(reading: Reading, ctx: Ctx, h: Outcome, { termName, mayCond, mayOutcome, unless, denied }: HingeParts, { c, o }: HingeSlots): { term: string; member: string; conditional: Omit<Conditional, "id"> } {
  const shape = (cs: string, os: string): string => {
    const oSlot = h.sign < 0 ? `neg(${os})` : os;
    const cSlot = unless ? `neg(${cs})` : cs;
    return `${termName}(${mayCond ? `may(${cSlot})` : cSlot},${mayOutcome ? `may(${oSlot})` : oSlot})`;
  };
  const may: Conditional["may"] = mayCond ? "cond" : mayOutcome ? "out" : undefined;
  return {
    term: shape(`c(${slotId(ctx)})`, `o(${slotId(ctx)})`),
    member: shape(c, o),
    conditional: { reading: reading.id, name: termName, negOut: h.sign < 0, denied, ...(unless ? { negCond: true as const } : {}), ...(may ? { may } : {}) },
  };
}

/** The claim of a hinge's conditional: the rules of its row with no premise (`claims`), and row 22's on a universal. */
function claimConditional(tr: Translator, ctx: Ctx, { mayGate, every }: HingeParts, w: (t: string) => string, claims: SolverRule[], term: string, member: string, body: Literal[]): void {
  if (mayGate) {
    // R4e-6: row 15 on the term, `{ holds(T) }` and `holds(may(T))`.
    tr.rule({ ...ctx, choice: true }, w(term), []);
    tr.rule(ctx, w(`may(${term})`), []);
  } else for (const r of claims) write(tr, ctx, fillRule(r, { values: { Id: ctx.id }, units: { [rowConditional(r.head)]: term }, wrap: w }));
  if (!every) return;
  // Row 22: each member's conditional from the template's, or each pair's; the universal's body stands for the sets' premises.
  for (const r of rowRules(22, every.length > 1 ? "pair" : "member")) {
    const f = fillRule(r, { values: { Id: ctx.id, T: term, "T[X]": member, "T[X,Y]": member }, leadFor: ["holds(isa(X, K))", "holds(isa(Y, K2))"], wrap: w });
    write(tr, ctx, { ...f, body: [...f.body, ...body] });
  }
}

/**
 * R3-5: the rules of a hinge whose condition is a chance: the body reads `may(P)`; a stated condition gives it too. No
 * backward rule for *if*. R4b-25 (D5): *only if* and *iff* add row 6 on `may(P)`, and its back rule gives the condition
 * as MAY on a claim (row 15).
 */
function mayConditionRules(tr: Translator, ctx: Ctx, { termName, condText, every }: HingeParts, { c, w, out, notOut, outTrue }: HingeSlots, gate: Literal[], body: Literal[]): void {
  tr.rule(ctx, w("may(P)"), [...body, { atom: `fits(${c},P)` }, { atom: `holds(${w("P")})`, premise: w("P") }]);
  if (termName !== "onlyif") tr.rule(ctx, out, [...gate, ...body, { atom: `fits(${c},P)` }, { atom: `holds(${w("may(P)")})`, premise: w("may(P)") }]);
  if (termName === "if") return;
  tr.rule(ctx, notOut, [...gate, ...body, { atom: `fits(P,${c})` }, { atom: `holds(${w("neg(may(P))")})`, premise: w("neg(may(P))") }]);
  if (every) return;
  tr.rule({ ...ctx, choice: true }, w(condText), [...gate, ...outTrue("P")]);
  tr.rule(ctx, w(`may(${condText})`), [...gate, ...outTrue("P")]);
}

/**
 * R3-1 row 6: a hinge over MAY makes the outcome only possible: a choice, and no backward rule. R4b-26 (D5, R4b
 * decision 1): the *only if* half stays plain, without the condition the outcome is not even possible. D19: with
 * the condition held, every hinge over MAY gives the choice on the outcome (MAY gives a choice wherever it is held).
 */
function mayOutcomeRules(tr: Translator, ctx: Ctx, { termName }: HingeParts, { out, notOut, condTrue, condFalse }: HingeSlots, gate: Literal[], body: Literal[]): void {
  tr.rule({ ...ctx, choice: true }, out, [...gate, ...body, ...condTrue("P")]);
  if (termName !== "if") tr.rule(ctx, notOut, [...gate, ...body, ...condFalse("P")]);
}

/**
 * A hinge's rule whose outcome denies something of each of two (`zazozon abam zalazun vowurol vul`, *neither walks*;
 * same-role-words.md#same-role-words), by the slot of each one's own claim: the outcome holds when each is denied, it fails
 * when one is held, and from its failing one follows when every other is denied.
 */
function neitherRules(r: SolverRule, f: RowRule, each: readonly Outcome[], o: string, w: (t: string) => string): RowRule[] {
  const slots = each.map((_, k) => ({ slot: itemSlot(o, k) }));
  const others = (k: number): Literal[] => slots.flatMap((_, j) => (j === k ? [] : denied(slots, j, w)));
  if (r.head === "holds(neg(Out))") return each.map((m, k) => ({ ...f, head: w(m.text), body: [...f.body, ...others(k)] }));
  const at = f.body.findIndex((l) => l.atom === `fits(P,${o})` || l.atom === `fits(${o},P)`);
  if (at < 0) return [f];
  const rest = f.body.toSpliced(at, 2);
  return f.body[at]!.atom === `fits(P,${o})` ? [{ ...f, body: [...rest, ...others(-1)] }] : slots.map((_, k) => ({ ...f, body: [...rest, ...held(slots, k, w)] }));
}

/**
 * A hinge's plain rules (`rules`, its row's or its say pair's): the row's conditional term is the gate (the member's on a
 * universal, its slots `c(Id, X)`, `o(Id, X)`), the caller's body after it; a denied outcome swaps the outcome's truth
 * pair and signs `Out`, and *unless* swaps the condition's and signs `Cond`. A hinge over a zone marks the outcome
 * against it. A rule that gives the condition of row 98 gives each item too, and one that denies it an item whose
 * others are held. *Neither of the two* as the outcome is {@link neitherRules}.
 *
 * Each held term is wrapped by its slot: the outcome's by `w` (under a say word its denial outside the say term), the
 * condition's by `wc`; a head by the slot it names, the claimed outcome by `w`.
 */
function plainHingeRules(tr: Translator, ctx: Ctx, h: Outcome, { sayOut, unless, condText, items }: HingeParts, { c, o, w, wc }: HingeSlots, rules: SolverRule[], member: string, lead: Literal[], zone: HingeZone | undefined): void {
  const wrapSlot = (t: string, slot?: string): string => {
    if (slot !== o) return wc(t);
    const n = sayOut ? /^neg\((.*)\)$/.exec(t) : null;
    return n ? `neg(${w(n[1]!)})` : w(t);
  };
  for (const r of rules) {
    const outcome = /\bOut\b/.test(r.head);
    const head = r.head === "holds(Out)" ? w : (t: string) => wrapSlot(t, outcome ? o : c);
    const how: RuleFill = {
      values: { Id: ctx.id, Out: h.text, Cond: condText },
      units: { ...(sayOut ? {} : { [rowConditional(r.body.join(", "))]: member }), "c(Id)": c, "o(Id)": o },
      lead,
      leadFor: [`holds(${member})`],
      ...(outcome ? { sign: h.sign } : unless ? { sign: -1 } : {}),
      ...(h.sign < 0 || unless ? { deny: [...(h.sign < 0 ? [o] : []), ...(unless ? [c] : [])] } : {}),
      wrap: (t, slot) => (slot === undefined ? head(t) : wrapSlot(t, slot)),
    };
    const f = fillRule(r, how);
    for (const one of h.each ? neitherRules(r, f, h.each, o, w) : [f]) write(tr, ctx, one);
    if (items && /\bCond\b/.test(r.head)) {
      const denies = /\bneg\(Cond\)/.test(r.head) !== unless;
      const slots = items.texts.map((_, k) => ({ slot: itemSlot(c, k) }));
      items.texts.forEach((text, k) => {
        const one = fillRule(r, { ...how, values: { ...how.values, Cond: text } });
        write(tr, ctx, denies ? { ...one, body: [...one.body, ...slots.flatMap((_, i) => (i === k ? [] : held(slots, i, wc)))] } : one);
      });
    }
    if (zone && !zone.first && r.head === "holds(Out)") tr.rule(ctx, `against(${f.head},${zone.term})`, f.body);
  }
}

/**
 * Rows 5–7 and R1-5: a condition hinge; neither its condition nor its outcome is claimed. R4e-1: the reading claims
 * the conditional, `if(c(Id), o(Id))`, `onlyif(..)` or `iff(..)` (`neg(o(Id))` for a denied outcome), and each rule
 * takes it in its body. R4e-3: a denied conditional (`thohem thul blarl`) claims `neg(T)` and runs no rule. A hinge on
 * a universal keeps its rules with no term. R4e-6: MAY over the hinge makes the term a choice; MAY on the condition or
 * under the hinge wraps that slot of the term in `may(..)`. R4b-1: a `bl-` noun condition reads as its kind. *Unless* (`thohem blurl`, stand-in-vowels.md#stand-in): the sentence after `blurl` is the
 * condition that must not hold, so the term is `if(neg(c(Id)), o(Id))`, and each rule takes the condition's truth pair
 * swapped and its `Cond` head with the other sign, as a denied outcome's are.
 */
export function hinge(tr: Translator, reading: Reading, frame: Frame, heads: Outcome[], body: Literal[], ctx: Ctx, mayOver?: MayOver, because = false, zone?: HingeZone): true | Why {
  const parts = hingeParts(tr, reading, frame, heads, body.length > 0, ctx, mayOver, because, zone);
  if (!parts) return { construction: frame.construction, key: frame.key, reason: "noRow" };
  const { cond, mayCond, termName, mayOutcome, sayOut, sayRules, condClaim, condSite, condText, every, bound, items } = parts;
  const h = heads[0]!;
  const slots = hingeSlots(tr, ctx, h, parts);
  const { c, o, w, wc } = slots;
  if (!every) tr.slots.set(c, { reading: condSite.id, claim: condClaim, text: condText });
  pool(tr, condSite, condText, condClaim, 1);
  if (items) {
    useItems(tr, condSite, items);
    if (!every) {
      items.claims.forEach((claim, k) => {
        const from = items.sites?.[k] ?? condSite;
        tr.slots.set(itemSlot(c, k), { reading: from.id, claim, text: items.texts[k]! });
        pool(tr, from, items.texts[k]!, claim, 1);
      });
    }
  }
  if (!every) {
    tr.slots.set(o, { reading: reading.id, claim: h.claim, text: h.text });
    pool(tr, reading, h.text, h.claim, 1);
    h.each?.forEach((m, k) => {
      tr.slots.set(itemSlot(o, k), { reading: reading.id, claim: m.claim });
      pool(tr, reading, m.text, m.claim, 1);
    });
  }
  const { term, member, conditional } = hingeConditional(reading, ctx, h, parts, slots);
  if (!sayOut && !every) tr.conditionals.set(term, { ...conditional, id: slotId(ctx) });
  if (every) tr.everyHinges.push({ reading, condSite, ctx, cond: condClaim, bound, items, listTerms: parts.listTerms, out: h.claim, sets: every, member, template: term, conditional });
  if (parts.denied) {
    // R4e-3 (say-reasons.md#arguments: "only that the link fails"): the link denied, nothing else claimed.
    // Row 18's rule, its conditional term the computed one (its name, MAY and the outcome's sign).
    for (const r of rowRules(18)) write(tr, ctx, fillRule(r, { values: { Id: ctx.id }, units: { [rowConditional(r.head)]: term }, wrap: w }));
    tr.useDenied(reading, frame);
    return true;
  }
  const gate: Literal[] = sayOut ? [] : [{ atom: `holds(${w(member)})`, premise: w(member) }];
  // Rows 5 to 7, by the conditional's name: the claim (the rule with no premise) and the hinge's rules. Over a say
  // word, the pair's rules, which claim no term.
  const rules = sayRules ?? rowRules(HINGE_ROWS[termName]!);
  const claims = rules.filter((r) => r.body.every((l) => l === "on(Id)"));
  if (!sayOut) claimConditional(tr, ctx, parts, w, claims, term, member, body);
  if (items) itemRules(tr, ctx, condText, items.texts.map((_, k) => ({ slot: itemSlot(c, k) })), wc, [...gate, ...body]);
  if (zone?.first) tr.rule(ctx, `against(${term},${zone.term})`, []);
  if (mayCond) mayConditionRules(tr, ctx, parts, slots, gate, body);
  else if (mayOutcome) mayOutcomeRules(tr, ctx, parts, slots, gate, body);
  else plainHingeRules(tr, ctx, h, parts, slots, rules.filter((r) => !claims.includes(r)), member, [...gate, ...body], zone);
  const fence = zone === undefined ? definition(tr, ctx, h, parts, body) : undefined;
  if (fence) {
    // The same rules over whoever the log names, whom everyHingeMembers lists once the whole log is written.
    const named: Literal[] = [{ atom: `member(${condSlot(ctx.id)},X,G)` }];
    tr.everyHinges.at(-1)!.defines = fence;
    claimConditional(tr, ctx, parts, w, [], term, member, named);
    plainHingeRules(tr, ctx, h, parts, slots, rules.filter((r) => !claims.includes(r)), member, [...gate, ...named], zone);
  }
  tr.use(frame, mayCond);
  if (parts.denial) tr.write(parts.denial.list);
  useMemberWords(tr, cond, bound);
  return true;
}

/**
 * A definition (usually-vs-must.md#how-things-work: "whatever has the property is that kind, and every member of the
 * kind has it"): *a person is a K if and only if they do P* gives the general claim *every K does P* too, row 8's rule,
 * so K's members need not be stated as persons. Only for a K the lexicon files under the word on the fence (*police*
 * under *person*): of a quality anything may have, such as *sleepy*, the hinge says no more than the persons'. Whatever
 * has the property is a K, so the hinge runs over whoever the log names too, stated a person or not. The kind the
 * lexicon files the fence's word under, or undefined when the hinge is no such definition.
 */
function definition(tr: Translator, ctx: Ctx, h: Outcome, { termName, condClaim, condText, every, bound, items, unless, denied, mayCond, mayGate, mayOutcome }: HingeParts, body: Literal[]): string | undefined {
  const set = every?.length === 1 ? every[0]! : undefined;
  if (termName !== "iff" || !set || items || unless || denied || mayCond || mayGate || mayOutcome || ctx.wrap || h.sign < 0) return undefined;
  const word = set.word?.family;
  if (word?.kind !== "content" || set.kind !== name(word.roots[0]!) || body.length !== 1 || body[0]!.atom !== `holds(isa(X,${set.kind}))`) return undefined;
  const kind = h.claim.verb || h.claim.predicate.length !== 1 ? undefined : h.claim.predicate[0];
  if (kind?.kind !== "thing" || h.text !== `isa(X,${name(kind.root)})`) return undefined;
  const published = tr.options.lexicon?.published;
  const fence = published?.get(word.roots[0]!)?.concrete;
  if (!fence || published!.get(kind.root)?.kind !== fence) return undefined;
  tr.fromRow(ctx, 8, { values: { "T[X]": condText }, lead: [{ atom: `holds(${h.text})`, premise: h.text }], leadFor: ["holds(isa(X, K))"] });
  tr.templates.push({ ctx, list: set.list, claim: conditionWith(condClaim, undefined, (word) => (bound.has(word) ? set.list : undefined)), sign: 1 });
  return fence;
}

/** The translation row of each conditional's hinge rules: *if*, *only if*, *iff*. */
const HINGE_ROWS: Readonly<Record<string, number>> = { if: 5, onlyif: 6, iff: 7 };

/** The conditional term a hinge row's template writes over the reading's own slots: `if(c(Id), o(Id))` and the like. */
function rowConditional(text: string): string {
  const m = /\b\w+\(c\(Id\), ?o\(Id\)\)/.exec(text);
  if (!m) throw new Error(`hinge: no conditional term in the row's ${text}`);
  return m[0];
}

/** A row's filled rule, written as `Translator.rule` takes it. */
function write(tr: Translator, ctx: Ctx, r: RowRule): void {
  tr.rule(ctx, r.head, r.body, r.kind);
}

/**
 * The sets whose member a word of the condition may name (R4b-16, usually-vs-must.md#how-things-work): the one a tag names
 * (`zual gogozel zwal … zwar`, universals-domains.md#bound-tags), or each of the kind a **-r** word resumes, whichever
 * earlier word of the kind the parser gave it (universals-domains.md#not-every).
 */
function setsOf(sets: readonly HingeSet[], term: Term): readonly HingeSet[] {
  if (term.kind !== "pronoun") return [];
  const t = throughAntecedent(term);
  const tagged = sets.filter((s) => s.list === t);
  if (tagged.length || t.kind !== "thing") return tagged;
  const kind = t.named || term.bind?.kind !== "content" ? undefined : rootName(t.head, t.root);
  return sets.filter((s) => t.head === s.word || (kind !== undefined && kind === s.kind));
}

/**
 * The words of a hinge's condition that name a member of a set it runs over, each with its set, or undefined when one has
 * no row: a resume of the kind two sets share, which "could not tell them apart" (universals-domains.md#bound-tags), and
 * a word below the condition's own roles where no member can take its place, such as a member of a list row 98 does not
 * read.
 */
function memberWords(sets: readonly HingeSet[], cond: Reading | undefined, items: ConditionItems | undefined): ReadonlyMap<Term, HingeSet> | undefined {
  const bound = new Map<Term, HingeSet>();
  if (!cond || !sets.length) return bound;
  const placed = new Set([...claimTerms(cond.claim, false), ...(items?.lists ?? []).flatMap(({ list }) => list.members)]);
  let rowed = true;
  walkOwnText(claimHolds(cond), (part) => {
    const of = part.kind === "term" ? setsOf(sets, part.term) : [];
    if (part.kind !== "term" || !of.length) return;
    if (of.length > 1 || !placed.has(part.term)) rowed = false;
    else bound.set(part.term, of[0]!);
  });
  return rowed ? bound : undefined;
}

/** R4b-1: a `bl-` common noun as a hinge's condition (`thahum blerulal`) reads as its kind K, matched as *there is K*. */
export function nounCondition(tr: Translator, frame: Frame): { text: string; claim: Claim } | undefined {
  const t = frame.hosted;
  if (t?.kind !== "thing" || t.named || t.details.length) return undefined;
  noteKind(tr, t);
  return { text: thingKind(tr, t), claim: { roles: { subject: t }, predicate: [], details: [] } };
}

/**
 * R4e-7 (causation.md#if: "a noun outcome says *there is X if there is Y*"): a `/ɡ/` hinge on a common noun. The
 * outcome is the existence claim `isa(nm(Id, z), K)`, the condition `isa(nm(Id, bl), K2)`, each matched as *there is
 * K*. *If* claims the conditional and its forward rule; *only if* its back rule; *iff* both (no denied existence term,
 * so no rule from a denial). *Because* (row 10) claims both sides and `cause(C, O)`, `-l` / `-r` adding row 12's marker.
 */
export function nounHinge(tr: Translator, reading: Reading, g: NounHinge): void {
  const gloss = g.detail.values["gloss"] ?? "";
  const termName = CONDITIONAL[gloss];
  if (!termName && !["because", "because.fault", "because.share"].includes(gloss)) return tr.leave(reading, { construction: g.frame.construction, key: g.frame.key, reason: "noRow" });
  const id = str(reading.id);
  const out: string[] = [];
  const ctx: Ctx = { reading, id, subst: new Map(), asserted: false, out };
  const k = thingKind(tr, g.outcome);
  const k2 = thingKind(tr, g.cond);
  noteKind(tr, g.outcome);
  noteKind(tr, g.cond);
  const o = `isa(nm(${id},z),${k})`;
  const c = `isa(nm(${id},bl),${k2})`;
  const oClaim: Claim = { roles: { subject: g.outcome }, predicate: [], details: [] };
  const cClaim: Claim = { roles: { subject: g.cond }, predicate: [], details: [] };
  pool(tr, reading, o, oClaim, 1);
  pool(tr, reading, c, cClaim, 1);
  // R4b-3: the stacked `gebem` adds row 6 on the same condition (row 13), as *only if* does here.
  const conditional = termName ?? (g.stack ? "onlyif" : undefined);
  if (!termName) {
    tr.rule(ctx, o, []);
    tr.rule(ctx, c, []);
    tr.rule(ctx, `cause(${c},${o})`, []);
    if (gloss === "because.fault") tr.rule(ctx, `fault(${c},${o})`, []);
    if (gloss === "because.share") tr.rule(ctx, `share(${c},${o})`, []);
  }
  if (conditional) {
    const termName = conditional;
    const cs = `c(${id})`;
    const os = `o(${id})`;
    tr.slots.set(cs, { reading: reading.id, claim: cClaim, text: c });
    tr.slots.set(os, { reading: reading.id, claim: oClaim, text: o });
    const term = `${termName}(${cs},${os})`;
    tr.conditionals.set(term, { reading: reading.id, name: termName, id, negOut: false, denied: false, there: true });
    tr.rule(ctx, term, []);
    const gate: Literal = { atom: `holds(${term})`, premise: term };
    if (termName !== "onlyif") tr.rule(ctx, o, [gate, { atom: `fits(${cs},P)` }, { atom: "holds(P)", premise: "P" }]);
    if (termName !== "if") tr.rule(ctx, c, [gate, { atom: `fits(${os},P)` }, { atom: "holds(P)", premise: "P" }]);
  }
  tr.use(...reading.frames);
  tr.write(g.frame, g.detail, ...(g.stack ? [g.stack.frame, g.stack.detail] : []));
  const parts = readingParts(reading);
  if (!accountReading(tr, reading, parts)) return;
  tr.readings.push(reading.id);
  tr.lines.push(`% ${reading.id}`, `on(${id}).`, ...out);
}
/**
 * R3-1 row 8 and R3-3: an *or* list (joins.md#choice-e, set-joins.md#and-or-and-denying-a-whole-list). Each item
 * is a choice; `el`, `ael` and `aem` need at least one (`clash(noneof(Id))`, and the last item when the rest are
 * denied: "even `-m` still needs at least one of the listed items"); `el` and `em` allow at most one (one held denies
 * the rest). *One of these* (`zazozon zalazun zar`) needs at least one, as `aem` does. Joined on `fits(i(Id, K), P)`. Inside a holder's plain view (Holders row 4) every term is wrapped,
 * `view(H, T)` and `clash(view(H, noneof(Id)))`; `some(Id)` stays bare, since it is keyed by the reading.
 */
export function orList(tr: Translator, reading: Reading, claim: Claim, list: ListTerm, ctx: Ctx): true | Why {
  const { series } = list.values;
  if (!orRow(list)) return { construction: `join.${series}`, key: `joinSeries:${series}`, reason: "noRow" };
  orBounds(tr, list, listItems(tr, reading, claim, list, ctx), ctx, listKey(ctx, list));
  closedLists(tr, reading, claim, ctx, claim.verb === list ? list : undefined);
  // Row 83: *Alazun or Ahelan is the one who walks* says it of each item where that item holds.
  return recastUnderwayOf(claim) ? recastRows(tr, reading, claim, tr.claim(claim, { ...ctx, asserted: false }), ctx, claim.roles.subject === list && !ctx.wrap && !ctx.deny) : true;
}

/**
 * R3-1 row 8: each item a choice, with the list's bounds (a list {@link orRow} accepts), inside the reading's wrap.
 * `key` names the list in `some(..)` and `noneof(..)`: the reading's id, or its own beside a clause list's other lists (row 62).
 * An item with `sign` below 0 is a denied clause (row 62): its choice is its denial, and it is held when denied. `under`
 * is what the list is said under, a group's own term (row 62): the choices and the bounds hold only with it.
 */
export function orBounds(tr: Translator, list: ListTerm, items: { text: string; slot: string; sign?: number }[], ctx: Ctx, key: string = ctx.id, under: Literal[] = []): void {
  const { series, ending } = list.values;
  const w = (t: string): string => tr.w(ctx, t);
  const atLeast = ending === ENDING.concrete || series === SERIES.andOr || oneOf(list);
  const atMost = series === SERIES.orExactlyOne;
  const said = (it: { text: string; sign?: number }): string => w((it.sign ?? 1) < 0 ? `neg(${it.text})` : it.text);
  const unsaid = (it: { text: string; sign?: number }): string => w((it.sign ?? 1) < 0 ? it.text : `neg(${it.text})`);
  for (const it of items) tr.rule({ ...ctx, choice: true }, said(it), under);
  if (atLeast) {
    items.forEach((_, k) => tr.rule(ctx, `some(${key})`, held(items, k, w), "some"));
    tr.rule(ctx, w(`noneof(${key})`), [...under, { atom: `not some(${key})` }], "clash");
    if (items.length > 1) items.forEach((it, k) => tr.rule(ctx, said(it), [...under, ...items.flatMap((_, j) => (j === k ? [] : denied(items, j, w)))]));
  }
  if (atMost) items.forEach((_, k) => items.forEach((jt, j) => j !== k && tr.rule(ctx, unsaid(jt), [...under, ...held(items, k, w)])));
}

/**
 * R3-1 row 7: *not exactly one* (`vel vul`): one item held with every other denied clashes, `clash(notone(Id))`; with
 * two items each holds or is denied with the other. *Not at most one* (`vem vul`) adds the clash with no item held.
 */
export function notOne(tr: Translator, reading: Reading, claim: Claim, list: ListTerm, ctx: Ctx, none: boolean): true {
  const items = listItems(tr, reading, claim, list, ctx);
  const key = listKey(ctx, list);
  // R4a-2: inside a holder's view, row 21 runs on the holder's views.
  const w = (t: string): string => tr.w(ctx, t);
  const rest = (k: number): Literal[] => items.flatMap((_, j) => (j === k ? [] : denied(items, j, w)));
  items.forEach((_, k) => tr.rule(ctx, w(`notone(${key})`), [...held(items, k, w), ...rest(k)], "clash"));
  if (none) tr.rule(ctx, w(`notone(${key})`), items.flatMap((_, j) => denied(items, j, w)), "clash");
  if (items.length === 2) {
    for (const [k, j] of [[0, 1], [1, 0]] as const) {
      tr.rule(ctx, w(items[j]!.text), held(items, k, w));
      tr.rule(ctx, w(`neg(${items[j]!.text})`), denied(items, k, w));
    }
  }
  return true;
}

/** *Not neither* (`dul dul`, a `u` list denied as a whole): one of the items at least, as `aem` says (set-joins.md#and-or-and-denying-a-whole-list). */
export function notNeither(tr: Translator, reading: Reading, claim: Claim, list: ListTerm, ctx: Ctx): true {
  orBounds(tr, { ...list, values: { ...list.values, series: SERIES.andOr, ending: ENDING.abstract } }, listItems(tr, reading, claim, list, ctx), ctx, listKey(ctx, list));
  return true;
}

/** Each item of a list as the claim with that item, its slot `i(Id, K)`, and its term in the pool. */
export function listItems(tr: Translator, reading: Reading, claim: Claim, list: ListTerm, ctx: Ctx): { text: string; slot: string }[] {
  const key = listKey(ctx, list);
  return list.members.map((m, i) => {
    const item = tr.substituted(claim, list, m, { ...ctx, asserted: false });
    const slot = `i(${key},${i + 1})`;
    tr.slots.set(slot, { reading: reading.id, claim: item.claim });
    pool(tr, reading, item.text, item.claim, 1);
    memberRows(tr, reading, item.text, item.claim, { ...ctx, asserted: false });
    return { text: item.text, slot };
  });
}

/** A question's claim without the adjectives it asks on their own ({@link Translation.apart}). */
export function askedAlone({ apart }: Pick<Translation, "apart">, claim: Claim): Claim {
  const roles = { ...claim.roles };
  for (const role of CLAIM_ROLES) {
    const t = roles[role];
    if (t?.kind === "thing" && t.details.some((d) => apart.has(d))) roles[role] = { ...t, details: t.details.filter((d) => !apart.has(d)) };
  }
  return { ...claim, roles };
}

export function pool(tr: Translator, reading: Reading, text: string, claim: Claim, sign: number): void {
  if (/\b[XY]\d*\b/.test(text.replace(/"(?:[^"\\]|\\.)*"/g, ""))) return;
  if (tr.top !== undefined && tr.top === tr.options.asked && !tr.asked.has(text)) tr.asked.set(text, { reading: reading.id, claim: askedAlone(tr, pooled(tr, claim, reading)) });
  const first = tr.terms.get(text);
  if (!first) tr.terms.set(text, { reading: reading.id, claim: pooled(tr, claim, reading) });
  else if (![first, ...(first.also ?? [])].some((source) => source.reading === reading.id)) (first.also ??= []).push({ reading: reading.id, claim: pooled(tr, claim, reading) });
  if (sign < 0) tr.denied.add(text);
}

/**
 * A `bl-` name as a `/th/` hinge's condition: the obstacle of *although* (`thezem blalazun`, row 59) or the cause of
 * *because* (`thahum blalazun`, row 21), a named event or place (because-and-iff.md#choosing-a-hinge). One of a name
 * (`-ln`), a kind named as one and a described name have no row.
 */
export function namedObstacle(frame: Frame): Term | undefined {
  const t = frame.hosted;
  if (t?.kind !== "thing" || !t.named || t.details.length || t.values?.["ending"] === ENDING.nameInstance || t.values?.["reading"] === "kind") return undefined;
  return t;
}
