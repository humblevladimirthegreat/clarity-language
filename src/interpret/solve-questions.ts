// The solver's questions (docs/meta/solver.md): matching a question against the claims the solved atoms stand for,
// and the `follows` and `couldBe` jobs.
import type { Log } from "./log.js";
import { type TermSite, match } from "./match.js";
import { isThenNot } from "./read-clauses.js";
import { Model, negOf, unquote, splitAtom, tooLarge, worlds, consequences } from "./solve-clingo.js";
import { type SolveOptions, type SolveSwitch, type Context, type Answer, openReadings, type SolveVerdict, explain } from "./solve.js";
import { type ListTerm, asMember } from "./steps.js";
import { contraryToStance } from "./standing.js";
import { CLIMATES, PHASE_KEYS, detailRange, inRange, ZONE_INTENTIONS, CONDITIONAL, notionalHolder, existenceClaim, joinOf, replaceTerm } from "./translate-helpers.js";
import { type Translation, type LeftOut, unwrapText, type Wrap, sayOf } from "./translate-types.js";
import { translate } from "./translate.js";
import type { Reading, Claim, Term, Detail } from "./types.js";
import { detailNumber, wordValue } from "./value.js";

// ── Questions ───────────────────────────────────────────────────────────────

export const framesBesideAsk = (reading: Reading): Reading["frames"] => reading.frames.filter((f) => f.family !== "force" && !questionMay(reading, f));

/**
 * The reader copies a question's act word onto each member of its clause list (`yel zazozon vehohel xan zazozor
 * vowurol.`); the copies are stripped as the outer reading's is, so the question asks the members and the `xan` steps as
 * the bare sequence does (row 50).
 */
function askedClaim(claim: Claim): Claim {
  const list = claim.clauses;
  if (list?.kind !== "list" || !list.members.some((m) => m.kind === "clause" && m.reading.frames.some((f) => f.family === "force"))) return claim;
  const members = list.members.map((m) => (m.kind === "clause" ? { ...m, reading: { ...m.reading, frames: m.reading.frames.filter((f) => f.family !== "force") } } : m));
  return { ...claim, clauses: { ...list, members } };
}

/**
 * R4b-28 (D6, knowing.md#may): a question's own MAY (`yel zazozon vabuvul thomal dalazun.`) asks whether it could be so.
 * The question runs without it, as {@link couldBe}, whichever job is called. A holder's MAY stays the holder's (R3-6).
 */
export function questionMay(reading: Reading, f: Reading["frames"][number]): boolean {
  return f.key === "overlay:may:th" && !f.holderHost && !reading.frames.some((g) => g.key === "xFamily:holder");
}

const mayQuestion = (question: Reading | Claim): question is Reading =>
  "claim" in question && question.frames.some((f) => f.family === "force") && question.frames.some((f) => questionMay(question, f));

/** A thing term's range detail (R1-7), if it carries one. */
function rangeDetail(term: Term | undefined): Detail | undefined {
  return term?.kind === "thing" ? term.details.find((d) => detailRange(d)) : undefined;
}

/**
 * Whether a stated claim answers the question: {@link match}, with a range on a question noun decided by
 * {@link inRange} against the target noun's count (row 12) and left out of the match. A speaker or listener term fits
 * only its own turn's, from the translation's sites (a question has no turn). `sayStands` (solve-say.ts) fits a say
 * word's act to the act it asks about the same way.
 */
export function fitsQuestion(question: Claim, target: Claim, options: SolveOptions, sites: { querySite: TermSite; targetSite: TermSite }): SolveSwitch[] | undefined {
  let q = question;
  let t = target;
  for (const r of ["z", "d", "b"] as const) {
    const qt = q.roles[r];
    const range = rangeDetail(qt);
    if (!range || qt?.kind !== "thing") continue;
    const tt = t.roles[r];
    if (tt?.kind !== "thing") return undefined;
    const count = tt.details.find((d) => detailNumber(d) && !detailRange(d));
    const value = count && wordValue(detailNumber(count)!);
    if (!value || inRange(value, detailRange(range)!.range) !== true) return undefined;
    q = { ...q, roles: { ...q.roles, [r]: { ...qt, details: qt.details.filter((d) => d !== range) } } };
    t = { ...t, roles: { ...t.roles, [r]: { ...tt, details: tt.details.filter((d) => d !== count) } } };
  }
  const binding = match(q, t, { switches: { widen: !!options.widen }, lexicon: options.lexicon, ...sites });
  return binding?.switches.filter((s): s is "widen" => s === "widen");
}

export type Prepared =
  | { ok: true; translation: Translation; program: string; qid?: string | undefined; claim?: Claim | undefined; negated?: boolean | undefined; self?: Set<string> | undefined; ctx: Context }
  | { ok: false; answer: Answer };

/**
 * The log's program, with the question as one more reading whose claim is switched off: only the facts a
 * first-mention noun in it brings (its kind, count and details) stay on, as a witness. With `keepClaim` the claim stays
 * on, as {@link whyNot} needs.
 */
export function prepare(log: Pick<Log, "readings">, question: Reading | Claim | undefined, options: SolveOptions, keepClaim = false, blanks?: ReadonlySet<object>): Prepared {
  const switches = { widen: !!options.widen, defaults: !!options.defaults, closed: !!options.closedWorld };
  let qReading: Reading | undefined;
  let isQuestion = false;
  if (question && "claim" in question) {
    const frames = framesBesideAsk(question);
    // A holder or a say word on the question is the translator's (R2-1): the question is asked inside its wrap.
    // R3-6: so is the holder's own MAY, a term inside the view.
    const holder = frames.some((f) => f.key === "xFamily:holder");
    // Decision 4 (notional.md#notional-as-if-framing): so is NOTIONAL, asked inside the view its `supposition` link names.
    // Rows 56 and 57: so is an intention, asked inside its wrap (the translator leaves a question's own with a force word).
    // Row 61: so is an ability on `/h/`. Rows 67 and 68: so is RESIDUE or FORMER.
    // Row 72: so is a phase word, asked inside its stage's term.
    // Row 71 (mirative.md#mirative): MIRATIVE stays the asker's, in the notes, so the question asks only about the claim.
    // Row 63 (contrary-to.md#contrary-to-stance): so do `uom` and its stance, a channel or an intention of the asker's.
    const wrapping = (f: Reading["frames"][number]): boolean =>
      f.key === "xFamily:holder" || f.key === "wordFamily:say" || f.key === "overlay:notional:th" || !!f.holderHost || (holder && f.key === "overlay:may:th") || !!ZONE_INTENTIONS[f.key] || f.key === "overlay:ability:h" || !!CLIMATES[f.key] || PHASE_KEYS.has(f.key) || f.key === "overlay:mirative:th" || (f.key === "hookJob:zone" && contraryToStance(f));
    // R4e-4: a condition hinge on a question asks whether the conditional holds; the translator gives its term.
    const conditional = (f: Reading["frames"][number]): boolean => (f.key === "overlay:clause_hinge:th" || f.key === "overlay:clause_hinge:g") && !!CONDITIONAL[f.values["gloss"] ?? ""];
    const beyond = frames.find((f) => f.key !== "slot:newMember" && !wrapping(f) && !conditional(f));
    if (beyond || question.unread.length) {
      const construction = beyond?.construction ?? question.unread[0]!.construction;
      return { ok: false, answer: { verdict: "beyond", because: [], switches: [], left: [{ reading: question.id, construction, key: beyond?.key, reason: "noRow" }] } };
    }
    qReading = { ...question, id: `?${question.id}`, frames, claim: askedClaim(question.claim) };
    isQuestion = question.frames.some((f) => f.family === "force" && f.values["ask"] !== undefined);
  } else if (question) {
    qReading = { id: "?", source: undefined as never, frames: [], order: [], unordered: [], claim: question, links: [], unread: [] };
  }
  const readings = qReading ? [...log.readings.filter((r) => r !== question), qReading] : log.readings;
  const translation = translate({ readings, entries: (log as Partial<Log>).entries }, { lexicon: options.lexicon, switches, blanks, question: isQuestion ? qReading!.id : undefined });
  const left = translation.left.filter((l) => l.reading !== qReading?.id);
  if (qReading && translation.left.length !== left.length) {
    return { ok: false, answer: { verdict: "beyond", because: [], switches: [], left: translation.left } };
  }
  // A NOTIONAL question with no supposition in the log keeps its own holder, which nothing holds: unknown.
  const wrap = qReading && translation.wraps.get(qReading.id);
  if (wrap?.kind === "view" && wrap.holder === notionalHolder(JSON.stringify(qReading!.id))) {
    return { ok: false, answer: { verdict: "unknown", because: [], switches: [], left: [] } };
  }
  let program = translation.program;
  if (qReading && !keepClaim) {
    const qid = JSON.stringify(qReading.id);
    // Keep the witness facts; drop the question's own claim, even where it is a fact about the witness
    // (`yel zodozel gamahum.`: the dog's kind stays, *is caring* goes).
    const witness = translation.witnesses.get(qReading.id) ?? new Set<string>();
    program = program
      .split("\n")
      .filter((line) => !line.includes(`on(${qid})`) || line === `on(${qid}).` || witness.has(line))
      .join("\n");
  }
  const ctx: Context = { translation: { ...translation, left }, options, question: qReading?.id, open: openReadings(program) };
  const asked = qReading && positive(existenceClaim(qReading) ?? qReading.claim);
  // F4a (predication.md#existence): an existence question's claim is its own witness, `isa(nm(Id, z), K)`, which stays
  // on so a *no K* fence can deny it; it never answers itself.
  const self = qReading && lone(asked!.claim) ? new Set([...translation.terms].filter(([, s]) => s.reading === qReading!.id).map(([t]) => t)) : undefined;
  return { ok: true, translation: { ...translation, left }, program, qid: qReading?.id, claim: asked?.claim ?? qReading?.claim, negated: asked?.negated, self, ctx };
}

/** An existence claim: one new noun as `z`, nothing else (`existenceClaim`, R4e-7's noun outcome). */
function lone(claim: Claim): boolean {
  const z = claim.roles.z;
  return !claim.verb && !claim.predicate.length && !claim.details.length && !claim.roles.d && !claim.roles.b && z?.kind === "thing" && !z.named;
}

const refused = (why: string, left: LeftOut[]): Answer => ({ verdict: "refused", because: [], switches: [], left, english: why });

/** The `holds` atoms the question fits (yes) and the denials that rule it out (no), with any match switches. */
/**
 * A question *not P?* (one item denied on one term, joins.md#negation-u) as P with its answer flipped: *yes* when P's
 * denial holds, *no* when P does (R3-1 row 2 asks *Alazun didn't leave?*).
 */
function positive(claim: Claim): { claim: Claim; negated: boolean } {
  const swap = (from: Term, to: Term) => (t: Term | undefined): Term | undefined => (t === from ? to : t);
  for (const t of [claim.verb, claim.roles.z, claim.roles.d, claim.roles.b, ...claim.predicate]) {
    if (t?.kind !== "list" || !t.frames?.some((f) => f.key === "joinSeries:u") || t.members.length !== 1 || t.parts.length !== 1) continue;
    const s = swap(t, t.members[0]!);
    const roles: Claim["roles"] = {};
    for (const r of ["z", "d", "b"] as const) {
      const x = s(claim.roles[r]);
      if (x) roles[r] = x;
    }
    return { claim: { ...claim, verb: s(claim.verb), roles, predicate: claim.predicate.map((x) => s(x)!) }, negated: true };
  }
  return { claim, negated: false };
}

type Hits = { yes: string[]; no: string[]; switches: SolveSwitch[] };

export function hits(model: Model, p: Extract<Prepared, { ok: true }>): Hits {
  // A wrapped question (a holder's view, a say word) is matched inside atoms with the same wrap; a plain one, outside any.
  const wrap = p.qid ? p.translation.wraps.get(p.qid) : undefined;
  // R4e-4: a question over a hinge asks for its conditional, matched through the R4e-2 fits between conditionals.
  const asked = p.qid ? [...p.translation.conditionals].find(([, c]) => c.reading === p.qid) : undefined;
  if (asked) {
    const [tq, cq] = asked;
    const fits = p.translation.conditionalFits;
    const yes: string[] = [];
    const no: string[] = [];
    for (const held of model.holds) {
      const atom = wrap ? unwrapText(wrap, held) : held;
      if (atom === undefined) continue;
      const inner = negOf(atom);
      if (inner === undefined ? fits.get(tq)?.has(atom) : fits.get(inner)?.has(tq)) (inner === undefined ? yes : no).push(held);
    }
    return cq.denied ? { yes: no, no: yes, switches: [] } : { yes, no, switches: [] };
  }
  const flip = (h: Hits): Hits => (p.negated ? { yes: h.no, no: h.yes, switches: h.switches } : h);
  // Row 50 (clause-sequence.md#clause-sequence): a sequence question asks each member and each `xan` step's order.
  const sequence = sequenceOf(p.claim!);
  if (sequence) return sequenceHits(model, p, wrap, sequence);
  // Row 4 and row 21 (set-joins.md#and-or-and-denying-a-whole-list): a question that denies a list asks about each item.
  const listed = deniedList(p.claim!);
  if (listed) return flip(listHits(model, p, wrap, listed));
  const { yes, no, switches } = claimHits(model, p, p.claim!, wrap);
  // Row 9 (predication.md#existence): a *no K* fence clashes with the existence question's witness, so it answers *no*.
  if (p.self && !wrap) {
    for (const c of model.clash) {
      const id = /^none\(("(?:[^"\\]|\\.)*")\)$/.exec(c)?.[1];
      if (id && (model.used.get(`${unquote(id)}|${c}`) ?? []).some((premise) => p.self!.has(premise))) no.push(c);
    }
  }
  return flip({ yes, no, switches });
}

/** The `holds` atoms one claim of the question fits (yes) and the denials that rule it out (no), with any match switches. */
function claimHits(model: Model, p: Extract<Prepared, { ok: true }>, claim: Claim, asWrap: Wrap | undefined): Hits {
  const yes: string[] = [];
  const no: string[] = [];
  const switches = new Set<SolveSwitch>();
  for (const held of model.holds) {
    const wrap = questionWrap(asWrap, p.qid, held);
    // A wrapped denial, `neg(say(..))` (a ban's denied permission), rules out the question inside the same wrap; R4a-13,
    // inside a holder's view too, `view(H, neg(say(..)))`.
    const outer = wrap?.kind === "view" && wrap.say ? unwrapText({ ...wrap, say: undefined }, held) : held;
    const denial = wrap && outer !== undefined ? negOf(outer) : undefined;
    const inside = denial === undefined ? undefined : unwrapText(sayOf(wrap) ?? wrap!, denial);
    const atom = wrap ? (unwrapText(wrap, held) ?? (inside === undefined ? undefined : `neg(${inside})`)) : held;
    if (atom === undefined || p.self?.has(atom)) continue;
    const inner = negOf(atom);
    const source = p.translation.terms.get(inner ?? atom);
    // fallback: only an atom some reading states has a claim to fit; the rules' own atoms (`if`, `cause`, `may`, `against`,
    // a witness's `isa`) have none, and a question is never asked of them here.
    if (!source) continue;
    // A denial rules the question out when the question says at least the denied claim.
    const asked = p.translation.site(p.qid ?? "?");
    const stated = p.translation.site(source.reading);
    const fit = inner
      ? fitsQuestion(source.claim, claim, p.ctx.options, { querySite: stated, targetSite: asked })
      : fitsQuestion(claim, source.claim, p.ctx.options, { querySite: asked, targetSite: stated });
    if (!fit) continue;
    (inner ? no : yes).push(held);
    fit.forEach((s) => switches.add(s));
  }
  return { yes, no, switches: [...switches] };
}

/**
 * A question's say word whose `Who` is the question's own first mention (`nm(Qid, Part)`, *does a dog agree?*) takes the
 * held atom's `Who`: a `z` / `d` / `b` say word's `Who` is its act's role filler, which `fitsQuestion` matches by kind
 * and details, as a plain question's first mention is.
 */
function questionWrap(wrap: Wrap | undefined, qid: string | undefined, held: string): Wrap | undefined {
  if (wrap?.kind !== "say" || !qid || !wrap.who.startsWith(`nm(${JSON.stringify(qid)},`)) return wrap;
  const atom = negOf(held) ?? held;
  if (!atom.startsWith("say(")) return wrap;
  const who = splitAtom(atom).args[0];
  return who === undefined ? wrap : { ...wrap, who };
}

/** A sequence question's clause list (row 50): `xan` or `xun` between two or more clauses, each a reading of its own. */
function sequenceOf(claim: Claim): { members: Reading[]; ordered: boolean } | undefined {
  const list = claim.clauses;
  if (list?.kind !== "list" || list.values["series"] !== "a" || list.values["ending"] !== "n") return undefined;
  const members = list.members.map((m) => (m.kind === "clause" ? m.reading : undefined));
  if (members.length < 2 || members.some((m) => !m)) return undefined;
  return { members: members as Reading[], ordered: !isThenNot(list.join) };
}

/**
 * Row 50 (clause-sequence.md#clause-sequence): a sequence question asks each member's claim (a `xun` member's denial,
 * as {@link positive} flips it) and, for each `xan` step, a held `then(E1, E2)` whose two claims the step's members fit.
 * *Yes* when every part has a hit, *no* when any member is ruled out; the order alone never answers *no*.
 */
function sequenceHits(model: Model, p: Extract<Prepared, { ok: true }>, wrap: Wrap | undefined, sequence: { members: Reading[]; ordered: boolean }): Hits {
  const asked = sequence.members.map((m) => positive(m.claim));
  const per = asked.map(({ claim, negated }) => {
    const h = claimHits(model, p, claim, wrap);
    return negated ? { yes: h.no, no: h.yes, switches: h.switches } : h;
  });
  const steps: Hits[] = [];
  if (sequence.ordered) {
    const site = p.translation.site(p.qid ?? "?");
    const fit = (q: Claim, t: string): SolveSwitch[] | undefined => {
      const source = p.translation.terms.get(t);
      return source && fitsQuestion(q, source.claim, p.ctx.options, { querySite: site, targetSite: p.translation.site(source.reading) });
    };
    for (let i = 1; i < asked.length; i++) {
      const step: Hits = { yes: [], no: [], switches: [] };
      for (const held of model.holds) {
        const atom = wrap ? unwrapText(wrap, held) : held;
        if (!atom?.startsWith("then(")) continue;
        const [e1, e2] = splitAtom(atom).args;
        const a = e1 === undefined ? undefined : fit(asked[i - 1]!.claim, e1);
        const b = e2 === undefined ? undefined : fit(asked[i]!.claim, e2);
        if (!a || !b) continue;
        step.yes.push(held);
        step.switches.push(...a, ...b);
      }
      steps.push(step);
    }
  }
  const all = [...per, ...steps];
  const switches = [...new Set(all.flatMap((h) => h.switches))];
  return { yes: all.every((h) => h.yes.length) ? all.flatMap((h) => h.yes) : [], no: per.flatMap((h) => h.no), switches };
}

/**
 * Row 4 and row 21 (set-joins.md#and-or-and-denying-a-whole-list): the question's one `u` list over two or more
 * items, as its items, each the claim with the list replaced by it. `each`: every item is denied (*neither*: a plain
 * `u` list, or `vael vul` / `vaem vul` by R4b-24); otherwise the items cannot all hold (*not both*, `val vul`). Row 21's
 * `vel vul` and `vem vul`, and two `u` lists (R4c-4), are not read here.
 */
function deniedList(claim: Claim): { each: boolean; items: Claim[] } | undefined {
  const lists = [claim.verb, claim.roles.z, claim.roles.d, claim.roles.b, ...claim.predicate].filter((t): t is ListTerm => t?.kind === "list" && !!t.frames?.some((f) => f.key === "joinSeries:u") && t.members.length > 1);
  if (lists.length !== 1) return undefined;
  const list = lists[0]!;
  const inner = list.parts.length > 1 && list.parts.at(-1)!.members.length === 0 ? joinOf(list.parts[0]!.join) : undefined;
  const each = !inner || (inner.series === "ae" && (inner.ending === "l" || inner.ending === "m"));
  if (!each && (inner!.series === "e" || inner!.series === "ae")) return undefined;
  return { each, items: list.members.map((m) => replaceTerm(claim, list, asMember(m, list))) };
}

/**
 * A list-denying question ({@link deniedList}) from its items' hits. *Neither*: *yes* when every item's denial holds, *no*
 * when any item holds. *Not both*: *yes* when any item's denial holds or a stated whole-list denial covers the question
 * ({@link covering}), *no* when every item holds.
 */
function listHits(model: Model, p: Extract<Prepared, { ok: true }>, wrap: Wrap | undefined, listed: { each: boolean; items: Claim[] }): Hits {
  const per = listed.items.map((c) => claimHits(model, p, c, wrap));
  const held = per.map((h) => h.yes);
  const denied = per.map((h) => h.no);
  const switches = [...new Set(per.flatMap((h) => h.switches))];
  if (listed.each) return { yes: denied.every((d) => d.length) ? denied.flat() : [], no: held.flat(), switches };
  return { yes: [...denied.flat(), ...(wrap ? [] : covering(model, p, listed.items))], no: held.every((h) => h.length) ? held.flat() : [], switches };
}

/**
 * Row 4: the stated whole-list denials that cover a *not both* question, as `notall(Id)`: each of the reading's items is
 * said at least by one of the question's, so the question's items cannot all hold either. The rule's gates (`on(Id)`,
 * MAY's `maybe(Id)`) must be in the model.
 */
function covering(model: Model, p: Extract<Prepared, { ok: true }>, items: readonly Claim[]): string[] {
  const out: string[] = [];
  const asked = p.translation.site(p.qid ?? "?");
  for (const line of p.program.split("\n")) {
    const rule = /^clash\(notall\(("(?:[^"\\]|\\.)*")\)\) :- (.*)\.$/.exec(line);
    if (!rule) continue;
    const id = unquote(rule[1]!);
    const gates = splitAtom(`b(${rule[2]})`).args.map((a) => a.trim()).filter((a) => !/^(fits|holds)\(/.test(a));
    if (id === p.qid || !gates.every((g) => model.atoms.has(g))) continue;
    const slots = [...p.translation.slots].filter(([slot]) => slot.startsWith(`i(${rule[1]},`)).map(([, s]) => s);
    const stated = p.translation.site(id);
    const said = (s: (typeof slots)[number]): boolean => items.some((c) => !!fitsQuestion(s.claim, c, p.ctx.options, { querySite: stated, targetSite: asked }));
    if (slots.length && slots.every(said)) out.push(`notall(${rule[1]})`);
  }
  return out;
}

function answer(verdict: SolveVerdict, model: Model, start: string[], p: Extract<Prepared, { ok: true }>, extra: SolveSwitch[]): Answer {
  const why = explain(model, start, p.ctx);
  const switches = (["widen", "defaults", "closedWorld"] as const).filter((s) => why.switches.includes(s) || extra.includes(s));
  return { verdict, because: why.because, switches, left: p.translation.left };
}

/**
 * Does the question follow from the log? *yes* when a claim it fits holds in every world (cautious consequences; the
 * clash-free worlds when there are any, R3-4), *no* when a denial that rules it out does, *unknown* otherwise.
 */
/**
 * A fill question (`ask:fillAsk`, questions.md#fill-ask) asks for a term, not yes or no: {@link follows} and
 * {@link couldBe} answer it `beyond`, with reason `fillAsk`, whatever the rows make of its blank.
 */
function fillQuestion(question: Reading | Claim): Answer | undefined {
  if (!("claim" in question)) return undefined;
  const force = question.frames.find((f) => f.family === "force" && f.values["ask"] === "fillAsk");
  if (!force) return undefined;
  return { verdict: "beyond", because: [], switches: [], left: [{ reading: question.id, construction: force.construction, key: force.key, reason: "fillAsk" }] };
}

export async function follows(log: Pick<Log, "readings">, question: Reading | Claim, options: SolveOptions = {}): Promise<Answer> {
  const fill = fillQuestion(question);
  if (fill) return fill;
  if (mayQuestion(question)) {
    const a = await couldBe(log, question, options);
    return a.verdict === "beyond" || a.verdict === "refused" ? a : { ...a, switches: [...a.switches, "couldBe"] };
  }
  const p = prepare(log, question, options);
  if (!p.ok) return p.answer;
  const big = tooLarge(p.program, options);
  if (big) return refused(big, p.translation.left);
  const program = await worlds(p.program);
  if (typeof program !== "string") return refused(program.why, p.translation.left);
  const run = await consequences(program, "cautious");
  if (!run.ok) return refused(run.why, p.translation.left);
  const model = new Model(run.atoms);
  const h = hits(model, p);
  if (h.yes.length && h.no.length) return answer("both", model, [...h.yes, ...h.no], p, h.switches);
  if (h.yes.length) return answer("yes", model, h.yes, p, h.switches);
  if (h.no.length) return answer("no", model, h.no, p, h.switches);
  return { verdict: "unknown", because: [], switches: [], left: p.translation.left };
}

/**
 * Could the question be so? *yes* when a claim it fits holds in some world (brave consequences; the clash-free worlds
 * when there are any, R3-4), *no* when a denial that rules it out holds in every world, *unknown* otherwise.
 */
export async function couldBe(log: Pick<Log, "readings">, question: Reading | Claim, options: SolveOptions = {}): Promise<Answer> {
  const fill = fillQuestion(question);
  if (fill) return fill;
  const p = prepare(log, question, options);
  if (!p.ok) return p.answer;
  const big = tooLarge(p.program, options);
  if (big) return refused(big, p.translation.left);
  const program = await worlds(p.program);
  if (typeof program !== "string") return refused(program.why, p.translation.left);
  const brave = await consequences(program, "brave");
  if (!brave.ok) return refused(brave.why, p.translation.left);
  const some = new Model(brave.atoms);
  const b = hits(some, p);
  if (b.yes.length) {
    // In some world: only what is in every world is *no*, so a brave denial alone does not settle it.
    return answer("yes", some, b.yes, p, b.switches);
  }
  const cautious = await consequences(program, "cautious");
  if (!cautious.ok) return refused(cautious.why, p.translation.left);
  const every = new Model(cautious.atoms);
  const c = hits(every, p);
  if (c.no.length) return answer("no", every, c.no, p, c.switches);
  return { verdict: "unknown", because: [], switches: [], left: p.translation.left };
}
