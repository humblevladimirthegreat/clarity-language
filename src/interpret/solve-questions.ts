// The solver's questions (docs/meta/solver.md): matching a question against the claims the solved atoms stand for,
// and the `follows` and `couldBe` jobs.
import type { Log } from "./log.js";
import { type TermSite, match } from "./match.js";
import { Model, negOf, unquote, splitAtom, tooLarge, worlds, consequences, call } from "./solve-clingo.js";
import { type SolveOptions, type SolveSwitch, type Context, type Answer, openReadings, type SolveVerdict, explain, clashPremises } from "./solve.js";
import { detailRange, inRange, notionalHolder, existenceClaim, replaceTerm, deniableTerms } from "./translate-helpers.js";
import { type Translation, type LeftOut, type TermSource, unwrapText, type Wrap, sayOf } from "./translate-types.js";
import { translate } from "./translate.js";
import type { Reading, Claim, Term, Detail } from "./types.js";
import { detailNumber, wordValue } from "./value.js";

// ── Questions ───────────────────────────────────────────────────────────────

export const framesBesideAsk = (reading: Reading): Reading["frames"] => reading.frames.filter((f) => f.family !== "force" && !questionMay(reading, f));

/** `t` with the question's act word stripped from each clause in it, a list on the left's clauses included. */
function askedTerm(t: Term): Term {
  if (t.kind === "clause") return t.reading.frames.some((f) => f.family === "force") ? { ...t, reading: { ...t.reading, frames: t.reading.frames.filter((f) => f.family !== "force") } } : t;
  if (t.kind !== "list") return t;
  const members = t.members.map(askedTerm);
  return members.some((m, k) => m !== t.members[k]) ? { ...t, members } : t;
}

/**
 * The reader copies a question's act word onto each member of its clause list (`yel zazozon vehohel xan zazozor
 * vowurol.`), and onto each clause of a list on the left that is one member (`yel zazozon vehohel xun zalazun vowurol
 * xel zahelan veruvol.`); the copies are stripped as the outer reading's is, so the question asks the members and the
 * `xan` steps as the bare list does (rows 50 and 62).
 */
function askedClaim(claim: Claim): Claim {
  const list = claim.clauses;
  if (list?.kind !== "list") return claim;
  const clauses = askedTerm(list);
  return clauses === list ? claim : { ...claim, clauses: clauses as typeof list };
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

/**
 * A yes/no question's goal (solver.md#jobs): what its reading would add to the program as a statement, from the lines
 * the translator writes for it. An **atom** is a fact, `holds(T) :- on(Qid).`; a **rule** is any other head line (a rule
 * with a body, a `clash` rule, a choice). The `fired` and `used` twins are no part of it.
 */
export type Goal = { atoms: string[]; rules: string[] };

export type Prepared =
  | {
      ok: true;
      translation: Translation;
      /** The log's program with the question's own lines off, but for its witness. */
      program: string;
      qid?: string | undefined;
      /** The question's claim as the fill job and `sayStands` read it: one denied item as its claim, `negated`. */
      claim?: Claim | undefined;
      negated?: boolean | undefined;
      goal?: Goal | undefined;
      /** The goal atoms that are the question's own witness too (an existence question): on, and never their own answer. */
      self?: Set<string> | undefined;
      ctx: Context;
    }
  | { ok: false; answer: Answer };

/**
 * The log's program, with the question as one more reading whose claim is switched off: only the facts a
 * first-mention noun in it brings (its kind, count and details) stay on, as a witness, and the lines that are off are
 * its {@link Goal}. A frame on the question is the translator's, as on a statement: one with no row leaves the question
 * `beyond`, through the `left` entry the statement gets. With `keepClaim` the claim stays on, as {@link whyNot} needs.
 */
export function prepare(log: Pick<Log, "readings">, question: Reading | Claim | undefined, options: SolveOptions, keepClaim = false, blanks?: ReadonlySet<object>): Prepared {
  const switches = { widen: !!options.widen, defaults: !!options.defaults, closed: !!options.closedWorld };
  let qReading: Reading | undefined;
  let isQuestion = false;
  if (question && "claim" in question) {
    if (question.unread.length) {
      return { ok: false, answer: { verdict: "beyond", because: [], switches: [], left: [{ reading: question.id, construction: question.unread[0]!.construction, key: undefined, reason: "noRow" }] } };
    }
    qReading = { ...question, id: `?${question.id}`, frames: framesBesideAsk(question), claim: askedClaim(question.claim) };
    isQuestion = question.frames.some((f) => f.family === "force" && f.values["ask"] !== undefined);
  } else if (question) {
    qReading = { id: "?", source: undefined as never, frames: [], order: [], unordered: [], claim: question, links: [], unread: [] };
  }
  const readings = qReading ? [...log.readings.filter((r) => r !== question), qReading] : log.readings;
  const translation = translate({ readings, entries: (log as Partial<Log>).entries }, { lexicon: options.lexicon, switches, blanks, question: isQuestion ? qReading!.id : undefined, asked: qReading?.id });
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
  let goal: Goal | undefined;
  let self: Set<string> | undefined;
  if (qReading) {
    const on = `on(${JSON.stringify(qReading.id)})`;
    const fact = ` :- ${on}.`;
    // Keep the witness facts; drop the question's own claim, even where it is a fact about the witness
    // (`yel zodozel gamahum.`: the dog's kind stays, *is caring* goes).
    const witness = new Map(translation.witnesses.get(qReading.id));
    const seen = new Set<string>();
    const kept: string[] = [];
    goal = { atoms: [], rules: [] };
    self = new Set();
    for (const line of translation.program.split("\n")) {
      const spare = witness.get(line) ?? 0;
      if (!line.includes(on) || line === `${on}.` || spare) {
        if (spare) witness.set(line, spare - 1);
        if (spare) seen.add(line);
        kept.push(line);
        continue;
      }
      if (keepClaim) kept.push(line);
      if (line.startsWith("fired(") || line.startsWith("used(")) continue;
      const atom = line.startsWith("holds(") && line.endsWith(`)${fact}`) ? line.slice("holds(".length, -`)${fact}`.length) : undefined;
      if (atom === undefined) goal.rules.push(line);
      else if (!goal.atoms.includes(atom)) goal.atoms.push(atom);
      // F4a (predication.md#existence): an existence question's claim is its own witness, `isa(nm(Id, z), K)`, which stays
      // on so a *no K* fence can deny it; it never answers itself.
      if (atom !== undefined && seen.has(line)) self.add(atom);
    }
    program = kept.join("\n");
  }
  const ctx: Context = { translation: { ...translation, left }, options, question: qReading?.id, open: openReadings(program) };
  const asked = qReading && positive(existenceClaim(qReading) ?? qReading.claim);
  return { ok: true, translation: { ...translation, left }, program, qid: qReading?.id, claim: asked?.claim ?? qReading?.claim, negated: asked?.negated, goal, self, ctx };
}

const refused = (why: string, left: LeftOut[]): Answer => ({ verdict: "refused", because: [], switches: [], left, english: why });

/**
 * A question *not P?* (one item denied on one term, joins.md#negation-u) as P, `negated`: the claim the fill job
 * matches its blanks in (R3-1 row 2 asks *Alazun didn't leave?*). A yes/no answer reads the goal's `neg(T)` instead.
 */
function positive(claim: Claim): { claim: Claim; negated: boolean } {
  // Row 75: a verbless place claim's landmark too (*Azozon isn't at the house?*).
  for (const t of deniableTerms(claim)) {
    if (t.kind !== "list" || !t.frames?.some((f) => f.key === "joinSeries:u") || t.members.length !== 1 || t.parts.length !== 1) continue;
    return { claim: replaceTerm(claim, t, t.members[0]!), negated: true };
  }
  return { claim, negated: false };
}

type Ready = Extract<Prepared, { ok: true }>;

/**
 * What answers one part of the goal: `yes`, the held atoms that say it; `by`, the readings that state it as a rule of
 * their own; `no`, the held atoms that rule it out; and the match switches the fits went through.
 */
type Hits = { yes: string[]; by: string[]; no: string[]; switches: SolveSwitch[] };

/** The goal's answer in one model: `held` when every part of the goal has a hit. */
export type GoalHits = Hits & { held: boolean };

const flipped = (h: Hits): Hits => ({ yes: h.no, by: [], no: h.yes, switches: h.switches });

/**
 * The goal against a model (solver.md#jobs): each atom and each rule asked on its own. *Yes* needs a hit for every
 * part; one part ruled out is *no*.
 */
export function hits(model: Model, p: Ready): GoalHits {
  const goal = p.goal ?? { atoms: [], rules: [] };
  // A wrapped question (a holder's view, a say word) is matched inside atoms with the same wrap; a plain one, outside any.
  const wrap = p.qid ? p.translation.wraps.get(p.qid) : undefined;
  const lines = new Set(p.program.split("\n"));
  const parts = [...goal.atoms.map((a) => atomHits(model, p, a, wrap)), ...goal.rules.flatMap((r) => ruleHits(model, p, r, { goal, wrap, lines }))];
  const held = parts.length > 0 && parts.every((h) => h.yes.length || h.by.length);
  const all = (pick: (h: Hits) => string[]): string[] => [...new Set(parts.flatMap(pick))];
  return { held, yes: held ? all((h) => h.yes) : [], by: held ? all((h) => h.by) : [], no: all((h) => h.no), switches: [...new Set(parts.flatMap((h) => h.switches))] };
}

/**
 * One atom of the goal. Inside the question's wrap it is asked there, and beside it (RESIDUE's event, a stage's claim)
 * as a plain atom. `neg(T)` asks T with its answer flipped: *yes* when T's denial holds, *no* when T does. T is asked by
 * the claim it stands for; a conditional by the fits between conditionals (R4e-4); a `then` step by its two members
 * (row 50); any other term by its shape.
 */
function atomHits(model: Model, p: Ready, atom: string, wrap: Wrap | undefined): Hits {
  const inside = wrap ? unwrapText(wrap, atom) : undefined;
  const asWrap = inside === undefined ? undefined : wrap;
  const body = inside ?? atom;
  const inner = negOf(body);
  const term = inner ?? body;
  const sign = (h: Hits): Hits => (inner === undefined ? h : flipped(h));
  if (p.translation.conditionals.has(term)) return sign(conditionalHits(model, p, term, asWrap));
  // The question's own claim for the term, where a statement wrote the same text first.
  const source = p.translation.asked.get(term) ?? p.translation.terms.get(term);
  if (source) return sign(claimHits(model, p, source, asWrap));
  if (term.startsWith("then(")) return sign(stepHits(model, p, term, asWrap));
  return sign(shapeHits(model, p, term, asWrap));
}

/** R4e-4: a conditional of the goal, matched through the R4e-2 fits between conditionals. */
function conditionalHits(model: Model, p: Ready, asked: string, wrap: Wrap | undefined): Hits {
  const fits = p.translation.conditionalFits;
  const yes: string[] = [];
  const no: string[] = [];
  for (const held of model.holds) {
    const atom = wrap ? unwrapText(wrap, held) : held;
    if (atom === undefined) continue;
    const inner = negOf(atom);
    if (inner === undefined ? fits.get(asked)?.has(atom) : fits.get(inner)?.has(asked)) (inner === undefined ? yes : no).push(held);
  }
  return { yes, by: [], no, switches: [] };
}

/** The `holds` atoms one claim of the goal fits (yes) and the denials that rule it out (no), with any match switches. */
function claimHits(model: Model, p: Ready, asked: TermSource, asWrap: Wrap | undefined): Hits {
  const yes: string[] = [];
  const no: string[] = [];
  const switches = new Set<SolveSwitch>();
  const askedSite = p.translation.site(asked.reading);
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
    // a witness's `isa`) have none, and a claim is never asked of them.
    if (!source) continue;
    // A denial rules the question out when the question says at least the denied claim.
    const stated = p.translation.site(source.reading);
    const fit = inner
      ? fitsQuestion(source.claim, asked.claim, p.ctx.options, { querySite: stated, targetSite: askedSite })
      : fitsQuestion(asked.claim, source.claim, p.ctx.options, { querySite: askedSite, targetSite: stated });
    if (!fit) continue;
    (inner ? no : yes).push(held);
    fit.forEach((s) => switches.add(s));
  }
  return { yes, by: [], no, switches: [...switches] };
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

/**
 * Row 50 (clause-sequence.md#clause-sequence): a `then(E1, E2)` of the goal is held by a `then` whose two claims the
 * step's members fit. The members are atoms of the goal themselves; the order alone never answers *no*.
 */
function stepHits(model: Model, p: Ready, asked: string, wrap: Wrap | undefined): Hits {
  const [q1, q2] = splitAtom(asked).args;
  const fit = (q: string | undefined, t: string | undefined): SolveSwitch[] | undefined => {
    const from = q === undefined ? undefined : p.translation.terms.get(q);
    const to = t === undefined ? undefined : p.translation.terms.get(t);
    return from && to && fitsQuestion(from.claim, to.claim, p.ctx.options, { querySite: p.translation.site(from.reading), targetSite: p.translation.site(to.reading) });
  };
  const step: Hits = { yes: [], by: [], no: [], switches: [] };
  for (const held of model.holds) {
    const atom = wrap ? unwrapText(wrap, held) : held;
    if (!atom?.startsWith("then(")) continue;
    const [e1, e2] = splitAtom(atom).args;
    const a = fit(q1, e1);
    const b = fit(q2, e2);
    if (!a || !b) continue;
    step.yes.push(held);
    step.switches.push(...a, ...b);
  }
  return step;
}

/**
 * A term of the goal that stands for no claim of its own (a term a row writes around a claim, a rank, a mark): held by
 * an atom of the same shape, each argument the same text or a claim that says the same, both ways; ruled out by that
 * atom's denial.
 */
function shapeHits(model: Model, p: Ready, asked: string, wrap: Wrap | undefined): Hits {
  const out: Hits = { yes: [], by: [], no: [], switches: [] };
  for (const held of model.holds) {
    const atom = wrap ? unwrapText(wrap, held) : held;
    if (atom === undefined) continue;
    const inner = negOf(atom);
    const same = sameTerm(p, asked, inner ?? atom);
    if (!same) continue;
    (inner === undefined ? out.yes : out.no).push(held);
    out.switches.push(...same);
  }
  return out;
}

/** Whether two terms say the same: one text, two claims that fit each other, or one shape over arguments that do. */
function sameTerm(p: Ready, a: string, b: string): SolveSwitch[] | undefined {
  if (a === b) return [];
  const x = p.translation.terms.get(a);
  const y = p.translation.terms.get(b);
  if (x && y) {
    const sites = { querySite: p.translation.site(x.reading), targetSite: p.translation.site(y.reading) };
    const there = fitsQuestion(x.claim, y.claim, p.ctx.options, sites);
    const back = there && fitsQuestion(y.claim, x.claim, p.ctx.options, { querySite: sites.targetSite, targetSite: sites.querySite });
    return there && back ? [...there, ...back] : undefined;
  }
  if (x || y) return undefined;
  const s = splitAtom(a);
  const t = splitAtom(b);
  if (!s.args.length || s.name !== t.name || s.args.length !== t.args.length) return undefined;
  const out: SolveSwitch[] = [];
  for (const [i, arg] of s.args.entries()) {
    const same = sameTerm(p, arg, t.args[i]!);
    if (!same) return undefined;
    out.push(...same);
  }
  return out;
}

const NOT_ALL = /^clash\(notall\(("(?:[^"\\]|\\.)*")\)\) :- (.*)\.$/;

/** A rule's body atoms, without the reading's own switch. */
const bodyOf = (rule: string): string[] => {
  const at = rule.indexOf(" :- ");
  return at < 0 ? [] : splitAtom(`b(${rule.slice(at + 4, -1)})`).args.map((a) => a.trim());
};

/**
 * One rule of the goal, as its parts.
 * - Row 4 (set-joins.md#and-or-and-denying-a-whole-list): a whole-list denial, `clash(notall(Qid)) :- …`, asks about
 *   each item ({@link notAllHits}).
 * - A rule that reads an atom of the goal (a hinge's rules over its conditional) is what that atom brings: no part of
 *   its own.
 * - Row 57's channel, `via(Qid, Channel)`, is data on the reading: the question asks inside the holder's view, whatever
 *   the channel.
 * - Any other rule is held by a reading that is on and states the same rule, the same line but for the reading's id. A
 *   reading under MAY (knowing.md#may) states its rule behind its gate, `maybe(Id)`: it holds the rule in the worlds
 *   where the gate does, so a question with its own MAY, which runs without it, is answered by `couldBe`.
 */
function ruleHits(model: Model, p: Ready, rule: string, at: { goal: Goal; wrap: Wrap | undefined; lines: ReadonlySet<string> }): Hits[] {
  if (NOT_ALL.test(rule)) return [notAllHits(model, p, at.wrap)];
  if (rule.startsWith(`via(${JSON.stringify(p.qid)},`)) return [];
  if (bodyOf(rule).some((b) => b.startsWith("holds(") && at.goal.atoms.includes(b.slice("holds(".length, -1)))) return [];
  const qid = JSON.stringify(p.qid);
  const states = (id: string): boolean => {
    const name = JSON.stringify(id);
    const line = rule.replaceAll(qid, name);
    const end = `on(${name}).`;
    return at.lines.has(line) || (model.atoms.has(`maybe(${name})`) && line.endsWith(end) && at.lines.has(`${line.slice(0, -end.length)}maybe(${name}), ${end}`));
  };
  const by = p.translation.readings.filter((id) => id !== p.qid && model.atoms.has(`on(${JSON.stringify(id)})`) && states(id));
  return [{ yes: [], by, no: [], switches: [] }];
}

/**
 * Row 4 and row 21: a *not both* goal from its items' hits, each item the claim of its slot `i(Qid, K)`. *Yes* when
 * any item's denial holds or a stated whole-list denial covers the question ({@link covering}), *no* when every item
 * holds.
 */
function notAllHits(model: Model, p: Ready, wrap: Wrap | undefined): Hits {
  const items = [...p.translation.slots].filter(([slot]) => slot.startsWith(`i(${JSON.stringify(p.qid)},`)).map(([, s]) => s);
  const per = items.map((s) => claimHits(model, p, s, wrap));
  const held = per.map((h) => h.yes);
  return { yes: per.flatMap((h) => h.no), by: wrap ? [] : covering(model, p, items), no: held.every((h) => h.length) ? held.flat() : [], switches: [...new Set(per.flatMap((h) => h.switches))] };
}

/**
 * Row 4: the readings whose whole-list denial covers a *not both* question: each of the reading's items is said at
 * least by one of the question's, so the question's items cannot all hold either. The rule's gates (`on(Id)`, MAY's
 * `maybe(Id)`) must be in the model.
 */
function covering(model: Model, p: Ready, items: readonly TermSource[]): string[] {
  const out: string[] = [];
  const asked = p.translation.site(p.qid ?? "?");
  for (const line of p.program.split("\n")) {
    const rule = NOT_ALL.exec(line);
    if (!rule) continue;
    const id = unquote(rule[1]!);
    const gates = splitAtom(`b(${rule[2]})`).args.map((a) => a.trim()).filter((a) => !/^(fits|holds)\(/.test(a));
    if (id === p.qid || !gates.every((g) => model.atoms.has(g))) continue;
    const slots = [...p.translation.slots].filter(([slot]) => slot.startsWith(`i(${rule[1]},`)).map(([, s]) => s);
    const stated = p.translation.site(id);
    const said = (s: (typeof slots)[number]): boolean => items.some((c) => !!fitsQuestion(s.claim, c.claim, p.ctx.options, { querySite: stated, targetSite: asked }));
    if (slots.length && slots.every(said)) out.push(id);
  }
  return out;
}

const NONE: GoalHits = { held: false, yes: [], by: [], no: [], switches: [] };

/**
 * *No* by a clash with the goal (solver.md#jobs): the question as a statement, every line of it on, cannot hold with the
 * log. `free` says the log with the question's witness has a clash-free world: then the goal is ruled out when the log
 * with the question on has none (R3-4). When the witness alone leaves no such world, a clash of every world that rests
 * on the question rules it out; a wrapped question's witness is outside its wrap, so that one is never asked.
 * - Row 9 (predication.md#existence): a *no K* fence clashes with an existence question's witness.
 * - Row 4 (set-joins.md#and-or-and-denying-a-whole-list): a whole-list denial clashes with the list it denies.
 * The answer's model and the premises of each clash the question is behind, or why Clingo gave none.
 */
async function ruledOut(p: Ready, free: boolean): Promise<Grounds | { why: string } | undefined> {
  const on = p.translation.program;
  if (!p.qid) return undefined;
  if (free) {
    const r = await call(`${on}\n:- clash(P).`, 1, []);
    if (!r.ok) return { why: r.why };
    if (!r.unsat) return undefined;
  } else if (p.translation.wraps.get(p.qid)) return undefined;
  // The clashes the question is behind: true in every world, else (each world with its own) in some.
  for (const mode of free ? (["cautious", "brave"] as const) : (["cautious"] as const)) {
    const run = await consequences(on, mode);
    if (!run.ok) return { why: run.why };
    const model = new Model(run.atoms);
    const start = model.clash.flatMap((c) => {
      const premises = clashPremises(model, c);
      return explain(model, premises, { ...p.ctx, question: undefined }).because.includes(p.qid!) ? premises : [];
    });
    if (start.length) return { model, start };
  }
  return undefined;
}

type Grounds = { model: Model; start: readonly string[] };

/** The answer, with the readings behind each of its grounds: conclusions of a model, walked back by {@link explain}. */
function answer(verdict: SolveVerdict, h: GoalHits, p: Ready, ...grounds: Grounds[]): Answer {
  const whys = grounds.map((g) => explain(g.model, g.start, p.ctx));
  const switches = (["widen", "defaults", "closedWorld"] as const).filter((s) => whys.some((w) => w.switches.includes(s)) || h.switches.includes(s));
  // A reading that states a rule of the goal itself is behind a *yes* too.
  const ids = new Set([...whys.flatMap((w) => w.because), ...(verdict === "no" ? [] : h.by)]);
  const order = p.translation.readings;
  return { verdict, because: [...ids].sort((x, y) => order.indexOf(x) - order.indexOf(y)), switches, left: p.translation.left };
}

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

/**
 * Does the question follow from the log? *yes* when every part of its goal holds in every world (cautious
 * consequences; the clash-free worlds when there are any, R3-4), *no* when a part is ruled out there or the goal
 * clashes with the log ({@link ruledOut}), *unknown* otherwise.
 */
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
  if (h.held && h.no.length) return answer("both", h, p, { model, start: [...h.yes, ...h.no] });
  if (h.no.length) return answer("no", h, p, { model, start: h.no });
  // A goal every clash-free world holds clashes with none of them; where every world clashes, it may hold and clash.
  const free = program !== p.program;
  if (h.held && free) return answer("yes", h, p, { model, start: h.yes });
  const out = await ruledOut(p, free);
  if (out && "why" in out) return refused(out.why, p.translation.left);
  if (h.held) return out ? answer("both", h, p, { model, start: h.yes }, out) : answer("yes", h, p, { model, start: h.yes });
  if (out) return answer("no", NONE, p, out);
  return { verdict: "unknown", because: [], switches: [], left: p.translation.left };
}

/**
 * Could the question be so? *yes* when its goal holds in some world (brave consequences; the clash-free worlds when
 * there are any, R3-4), *no* when a part of it is ruled out in every world or the goal clashes with the log
 * ({@link ruledOut}), *unknown* otherwise.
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
  if (b.held) {
    // In some world: only what is in every world is *no*, so a brave denial alone does not settle it.
    return answer("yes", b, p, { model: some, start: b.yes });
  }
  const cautious = await consequences(program, "cautious");
  if (!cautious.ok) return refused(cautious.why, p.translation.left);
  const every = new Model(cautious.atoms);
  const c = hits(every, p);
  if (c.no.length) return answer("no", c, p, { model: every, start: c.no });
  const out = await ruledOut(p, program !== p.program);
  if (out && "why" in out) return refused(out.why, p.translation.left);
  if (out) return answer("no", NONE, p, out);
  return { verdict: "unknown", because: [], switches: [], left: p.translation.left };
}
