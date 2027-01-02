// The solver's questions (docs/meta/solver.md): matching a question against the claims the solved atoms stand for,
// and the `follows` and `couldBe` jobs.
import type { Log } from "./log.js";
import { type TermSite, match } from "./match.js";
import { normalize, renamed, type Renamed } from "./normalize.js";
import { solverForm } from "./solver-form.js";
import { allReadings, readTogether } from "./read.js";
import { Model, negOf, tooLarge, inWorlds, consequences, call } from "./solve-clingo.js";
import { splitAtom } from "./atom-text.js";
import { markerHolder } from "./marker-holders.js";
import { marked, sideSources, sourcesOf, statedBy } from "./solve-marks.js";
import { viewed } from "./translate-marks.js";
import { sameSaid } from "./translate-answers.js";
import { type SolveOptions, type SolveSwitch, type Context, type Answer, openReadings, type SolveVerdict, explain, clashPremises } from "./solve.js";
import { askedOfSuch, isSuch, keepOne, ownNoun, ownNounsIn } from "./solve-own-nouns.js";
import { unnamedMember } from "./steps.js";
import { claimTerms, detailRange, elsewhere, notionalHolder, existenceClaim, replaceTerm, deniableTerms } from "./translate-helpers.js";
import { inRange } from "./value.js";
import { howOften } from "./value.js";
import { type Translation, type LeftOut, type TermSource, claimIds, leftWhole, readingOf, unwrapText, type Wrap, sayOf } from "./translate-types.js";
import { ofOneAlone } from "./translate-members.js";
import { PAIR_MARKS } from "./translate-phrase-hooks.js";
import { translate } from "./translate.js";
import type { Reading, Claim, Term, Detail } from "./types.js";
import { detailNumber, wordValue } from "./value.js";
import { CLAIM_ROLES } from "./claim-roles.js";
import { ENDING, SERIES, VOWEL } from "../grammar/jobs.generated.js";
import { type MemberRule, anyOneOf, bodyOf, itemCount, itemRules, itemShapes, keyReading, listKeys, memberRule, memberTerms, programLines, within } from "./list-rules.js";

// ── Questions ───────────────────────────────────────────────────────────────

/**
 * The question in its normal form (normalize.ts), as the log's readings and the program read it, so a question in one
 * spelling of a claim fits the other's (`zazozon wodaxal gozuyel?` after `zazozon gozuyexal.`). A normal reading is
 * itself; a claim is read as one reading's.
 */
export function normalQuestion<Q extends Reading | Claim>(question: Q): Q {
  if ("claim" in question) return normalize([question], solverForm)[0] as Q;
  const holder: Reading = { id: "?", source: undefined as never, frames: [], order: [], unordered: [], claim: question, links: [], unread: [] };
  return normalize([holder], solverForm)[0]!.claim as Q;
}

/** What starts every id of a question and of what is nested in it: no text of a log has such a name. */
const ASKED = "?";

/**
 * The question under ids that no reading of the log has, so the program never takes one for the other: `?` before its
 * own id, and before the id of whatever is nested in it. A link to a sentence of the log keeps its target. One to a
 * sentence of the question's own text that the log does not hold (`zual vowurol. ul zuwen vowurol vul.`, its second
 * sentence asked alone) is the question's too, so it finds nothing, whatever the log has under that id.
 */
function askedAs(question: Reading, log: readonly Reading[]): Renamed {
  const text = question.id.slice(0, question.id.lastIndexOf(":") + 1);
  let logged: Map<string, Reading> | undefined;
  const inLog = (id: string): boolean => {
    const target = (logged ??= new Map(allReadings([...log]).map((r) => [r.id, r]))).get(id);
    return !!target && readTogether(target, question);
  };
  const own = (id: string): boolean => id === question.id || id.startsWith(`${question.id}/`);
  return renamed(question, (id) => (own(id) || (id.startsWith(text) && !inLog(id)) ? `${ASKED}${id}` : id));
}

/** A bare claim as a question's reading, `?`. What is nested in it has the id of the reading it was taken from, which `?` stands for. */
function askedClaim(claim: Claim): Renamed {
  const reading: Reading = { id: ASKED, source: undefined as never, frames: [], order: [], unordered: [], claim, links: [], unread: [] };
  const nested = allReadings([reading])[1]?.id;
  const from = nested?.slice(0, nested.lastIndexOf("/") + 1);
  return renamed(reading, (id) => (from && id.startsWith(from) ? `${ASKED}/${id.slice(from.length)}` : id));
}

export const framesBesideAsk = (reading: Reading): Reading["frames"] => reading.frames.filter((f) => f.family !== "force" && !questionMay(reading, f));

/**
 * R4b-28 (D6, knowing.md#may): a question's own MAY (`yel zazozon vabuvul thomal dalazun.`) asks whether it could be so.
 * The question runs without it, as {@link couldBe}, whichever job is called. A holder's MAY stays the holder's (R3-6), one
 * right before a hinge hedges only the link (`values.reach`, contrary-to.md#contrary-to-holder), and one under *always* is
 * what is possible at each time (restrictors.md#always-hual), so all three are asked as the `may(T)` they write
 * ({@link possibleHits}).
 */
export function questionMay(reading: Reading, f: Reading["frames"][number]): boolean {
  return f.key === "overlay:may:stance" && !f.holderHost && !f.values["reach"] && !reading.frames.some((g) => g.key === "xFamily:holder") && !reading.order.some((o) => o.under === f && isBareAlways(o.over));
}

/** `hual` alone, with no occasion, time or landmark of its own. */
const isBareAlways = (f: Reading["frames"][number]): boolean => f.key === "lexReading:restrictor" && f.values["series"] === SERIES.everythingBut && f.values["ending"] === ENDING.concrete && !f.hosted && !f.occasions?.length;

const mayQuestion = (question: Reading | Claim): question is Reading =>
  "claim" in question && question.frames.some((f) => f.family === "force") && question.frames.some((f) => questionMay(question, f));

/** A thing term's range detail (R1-7), if it carries one. */
function rangeDetail(term: Term | undefined): Detail | undefined {
  return term?.kind === "thing" ? term.details.find((d) => detailRange(d)) : undefined;
}

/**
 * Whether a stated claim answers the question: {@link match}, with a range on a question noun decided by
 * {@link inRange} against the target noun's count (row 12) and left out of the match; two ranges are matched as said. A speaker or listener term fits
 * only its own turn's, from the translation's sites (a question has no turn). `sayStands` (solve-say.ts) fits a say
 * word's act to the act it asks about the same way. `groups` is {@link MatchOptions.groups}.
 */
export function fitsQuestion(question: Claim, target: Claim, options: SolveOptions, sites: { querySite: TermSite; targetSite: TermSite; groups?: boolean }): SolveSwitch[] | undefined {
  let q = question;
  let t = target;
  for (const r of CLAIM_ROLES) {
    const qt = q.roles[r];
    const range = rangeDetail(qt);
    if (!range || qt?.kind !== "thing") continue;
    const tt = t.roles[r];
    if (tt?.kind !== "thing") return undefined;
    // A range stated is no one count: match() compares the two ranges as they are said.
    if (rangeDetail(tt)) continue;
    const count = tt.details.find((d) => detailNumber(d) && !detailRange(d));
    const value = count && wordValue(detailNumber(count)!);
    if (!value || inRange(value, detailRange(range)!.range) !== true) return undefined;
    // The count is in the range, whatever the noun's `-x` asks.
    const { plural: _plural, ...values } = qt.values ?? {};
    q = { ...q, roles: { ...q.roles, [r]: { ...qt, values, details: qt.details.filter((d) => d !== range) } } };
    t = { ...t, roles: { ...t.roles, [r]: { ...tt, details: tt.details.filter((d) => d !== count) } } };
  }
  const binding = match(q, t, { switches: { widen: !!options.widen }, lexicon: options.lexicon, ...sites });
  return binding?.switches.filter((s): s is "widen" => s === "widen");
}

/**
 * A yes/no question's goal (solver-jobs.md): what its reading would add to the program as a statement, from the lines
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
      /** The readings that say how many of something there are (`vuzuvem`), for a question that asks it ({@link asksHowMany}). */
      howMany?: ReadonlySet<string> | undefined;
      /** The rules and facts of the log and the question together, the question's own lines on. */
      lines: readonly string[];
      ctx: Context;
      /** A part of the normal question as the program's reading of it holds it ({@link askedAs}). */
      partOf: Renamed["partOf"];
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
  let as: Renamed | undefined;
  let isQuestion = false;
  const normal = question && normalQuestion(question);
  if (normal && "claim" in normal) {
    if (normal.unread.length) {
      return { ok: false, answer: { verdict: "beyond", because: [], switches: [], left: [{ reading: `${ASKED}${normal.id}`, construction: normal.unread[0]!.construction, key: undefined, reason: "noRow" }] } };
    }
    as = askedAs({ ...normal, frames: framesBesideAsk(normal) }, log.readings);
    isQuestion = normal.frames.some((f) => f.family === "force" && f.values["ask"] !== undefined);
  } else if (normal) {
    as = askedClaim(normal);
  }
  const qReading = as?.reading;
  const partOf: Renamed["partOf"] = (part) => as?.partOf(part) ?? part;
  const readings = qReading ? [...log.readings.filter((r) => r !== question && r !== normal), qReading] : log.readings;
  const translation = translate({ readings, entries: (log as Partial<Log>).entries }, { lexicon: options.lexicon, switches, blanks: blanks && new Set([...blanks].map(partOf)), question: isQuestion ? qReading!.id : undefined, asked: qReading?.id, asker: options.asker });
  const left = translation.left.filter((l) => l.reading !== qReading?.id || !leftWhole(l));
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
  return { ok: true, translation: { ...translation, left }, program, qid: qReading?.id, claim: asked?.claim ?? qReading?.claim, negated: asked?.negated, goal, self, howMany: asked && self?.size && asksHowMany(asked.claim) ? new Set(allReadings(readings).filter(existenceClaim).map((r) => r.id)) : undefined, lines: programLines(translation.program), ctx, partOf };
}

/**
 * Whether an existence question gives a plain number (*are there two police?*): it asks how many there are in all
 * (numbers.md#counts: "Keep `vuzuvem` when the English is about how many there are"), which *two police walk* does not
 * say, since there the number is what the sentence says about the set.
 */
const asksHowMany = (claim: Claim): boolean => {
  const z = claim.roles.subject;
  return z?.kind === "thing" && z.details.some((d) => !detailRange(d) && !!detailNumber(d) && wordValue(detailNumber(d)!)?.kind === "scalar");
};

const refused = (why: string, left: LeftOut[]): Answer => ({ verdict: "refused", because: [], switches: [], left, english: why });

/**
 * A question *not P?* (one item denied on one term, joins.md#negation-u) as P, `negated`: the claim the fill job
 * matches its blanks in (R3-1 row 2 asks *Alazun didn't leave?*). A yes/no answer reads the goal's `neg(T)` instead.
 */
export function positive(claim: Claim): { claim: Claim; negated: boolean } {
  // Row 75: a verbless place claim's landmark too (*Azozon isn't at the house?*).
  for (const t of deniableTerms(claim)) {
    if (t.kind !== "list" || !t.frames?.some((f) => f.key === "joinSeries:not") || t.members.length !== 1 || t.parts.length !== 1 || (unnamedMember(t) && t !== elsewhere(claim))) continue;
    return { claim: replaceTerm(claim, t, t.members[0]!), negated: true };
  }
  return { claim, negated: false };
}

type Ready = Extract<Prepared, { ok: true }>;

/**
 * What answers one part of the goal: `yes`, the held atoms that say it; `by`, the readings that state it as a rule of
 * their own; `no`, the held atoms that rule it out; and the match switches the fits went through. `through` has the facts
 * by which a held atom says it, where it takes some ({@link askedOfSuch}), and `who`, who each has in place of the
 * question's own nouns, where the parts share one ({@link keepOne}).
 */
type Hits = { yes: string[]; by: string[]; no: string[]; switches: SolveSwitch[]; through?: ReadonlyMap<string, readonly string[]> | undefined; who?: Map<string, [noun: string, who: string][]> | undefined };

/** The goal's answer in one model: `held` when every part of the goal has a hit; `parts`, each part's own hits. */
export type GoalHits = Hits & { held: boolean; parts: readonly Hits[] };

const isHeld = (h: Hits): boolean => h.yes.length > 0 || h.by.length > 0;

const flipped = (h: Hits): Hits => ({ yes: h.no, by: [], no: h.yes, switches: h.switches });

/**
 * The goal against a model (solver-jobs.md): each atom, each rule and each list asked on its own. *Yes* needs a hit for
 * every part; one part ruled out is *no*. `could` asks only what could be so ({@link marked}).
 */
export function hits(model: Model, p: Ready, could = false): GoalHits {
  const goal = p.goal ?? { atoms: [], rules: [] };
  // A wrapped question (a holder's view, a say word) is matched inside atoms with the same wrap; a plain one, outside any.
  const wrap = p.qid ? p.translation.wraps.get(p.qid) : undefined;
  const at = { goal, brought: brought(goal), wrap, lines: new Set(p.program.split("\n")), kinds: new Set(ofKinds(p)) };
  const members = goal.rules.flatMap((r) => memberRule(r) ?? []);
  const wholes = new Set(members.map((m) => m.whole));
  const denied = new Set(goal.rules.flatMap((r) => NOT_ALL.exec(r)?.[1] ?? []));
  const lists = listKeys(p.translation.slots.keys()).filter((key) => keyReading(key) === p.qid && !denied.has(key));
  const ofList = new Set(members.map((m) => m.rule));
  if (lists.length) for (const r of [...goal.rules.filter((r) => r.startsWith("{")), ...lists.flatMap((key) => itemRules(goal.rules, key))]) ofList.add(r);
  // Of several lists that share their items (*a dog and a cat walk and sit*) each new noun is one thing in all of them.
  const shares = members.length > 1 && members.some((m) => memberTerms(m, p.lines).some((term) => ownNounsIn(term, p.qid).length));
  const asked: { asked?: string; hits: Hits }[] = [
    ...goal.atoms.filter((a) => !wholes.has(a) && !saidByBoth(model, p, a, wrap)).flatMap((a) => deniedOfEach(p, goal, a, wrap)).map((a) => ({ asked: a, hits: atomHits(model, p, a, wrap) })),
    ...members.flatMap((m) => andListHits(model, p, m, at, shares)),
    ...[...lists.map((key) => orListHits(model, p, key, wrap)), ...goal.rules.filter((r) => !ofList.has(r)).flatMap((r) => ruleHits(model, p, r, at))].map((h) => ({ hits: h })),
    // Whose a return's thing is (`xodozer om blazozon`) is a fact the program states, no atom of the goal.
    ...[...p.translation.apart.values()].filter(({ atom }) => atom.startsWith("detail(")).map(({ atom }) => ({ hits: atomHits(model, p, atom, wrap) })),
  ].map((part) => ({ ...part, hits: marked(model, p.translation, p.qid, part.hits, could) }));
  // A part that some reading states as a rule is held of whoever it is about.
  const atoms = asked.flatMap(({ asked: text, hits: h }) => (text && !h.by.length ? [{ asked: text, hits: h }] : []));
  // So is a resumed noun with a new adjective: *does the tired dog sleep?* asks for one dog that is both.
  for (const noun of new Set([...atoms.flatMap((a) => ownNounsIn(a.asked, p.qid)), ...[...p.translation.apart.values()].flatMap((a) => a.noun ?? [])])) {
    const shared = atoms.filter((a) => a.asked.includes(noun));
    if (shared.length > 1) keepOne(p.translation, shared, noun);
  }
  const parts = asked.map((part) => part.hits);
  const held = parts.length > 0 && parts.every(isHeld);
  const all = (pick: (h: Hits) => string[]): string[] => [...new Set(parts.flatMap(pick))];
  return { held, yes: held ? all((h) => h.yes) : [], by: held ? all((h) => h.by) : [], no: all((h) => h.no), switches: [...new Set(parts.flatMap((h) => h.switches))], through: allThrough(parts), parts };
}

/** What says each adjective a fill question asks on its own ({@link Translation.apart}); undefined where one is not held. */
export function apartHeld(model: Model, p: Ready): string[] | undefined {
  const wrap = p.qid ? p.translation.wraps.get(p.qid) : undefined;
  const each = [...p.translation.apart.values()].map(({ atom }) => atomHits(model, p, atom, wrap));
  return each.every(isHeld) ? each.flatMap((h) => [...h.yes, ...h.by]) : undefined;
}

/** The facts behind the held atoms of several parts. */
const allThrough = (parts: readonly Hits[]): Hits["through"] => new Map(parts.flatMap((h) => [...(h.through ?? [])]));

/** What a *yes* rests on: its held atoms, and the facts by which they say it. */
const groundsOf = (h: Hits): string[] => [...h.yes, ...h.yes.flatMap((atom) => h.through?.get(atom) ?? [])];

/**
 * What a denied atom of the goal denies of each of the two that a same-role word gives one part (row 76), which its rules
 * bring: *neither walks* asks about each (same-role-words.md#same-role-words), since one who doesn't walk makes *the two
 * walk* false too. Any other atom is itself.
 */
function deniedOfEach(p: Ready, goal: Goal, atom: string, wrap: Wrap | undefined): string[] {
  const term = negOf((wrap && unwrapText(wrap, atom)) ?? atom);
  const source = term && (p.translation.asked.get(term) ?? p.translation.terms.get(term));
  if (!source || ofOneAlone(source.claim)) return [atom];
  const each = goal.rules.flatMap((r) => (r.startsWith("holds(") && bodyOf(r)[0] === `holds(${atom})` ? [r.slice("holds(".length, r.indexOf(" :- ") - 1)] : []));
  return each.length ? each : [atom];
}

/**
 * An *and* list of the goal (row 11), whose terms only the question's own id keys: held as stated, by a claim that says
 * the list and a reading with the same member rule, else when each member's claim is. Two lists that say nothing of who
 * goes with whom have no member rule, so members never answer them (list-structure.md#respectively). Lists that
 * *respectively* pairs have no claim over the whole list, and the rule alone names no member, so each pair is asked. A member that is
 * denied rules the list out by its clash ({@link ruledOut}), so a member adds no *no* of its own. With `shares` only the
 * members count, each with its text.
 */
function andListHits(model: Model, p: Ready, list: MemberRule, at: RuleSite, shares: boolean): { asked?: string; hits: Hits }[] {
  const own = at.goal.atoms.includes(list.whole) ? [atomHits(model, p, list.whole, at.wrap)] : [];
  const stated = [...own, ...ruleHits(model, p, list.rule, at)];
  const members = memberTerms(list, p.lines);
  if ((own.length && stated.every(isHeld) && !shares) || !members.length) return stated.map((h) => ({ hits: h }));
  const no = own.flatMap((h) => h.no);
  return members.map((m) => ({ asked: m, hits: { ...atomHits(model, p, m, at.wrap), no } }));
}

/**
 * An *or* list of the goal (row 8), all its rules together: held by one reading, or one group that holds, whose own list
 * has the same items under at least the same rules (*exactly one* says *at least one*), and an *and/or* list by any one
 * item that is held (set-joins.md#and-or-and-denying-a-whole-list). It is ruled out by its clash ({@link ruledOut}).
 */
function orListHits(model: Model, p: Ready, key: string, wrap: Wrap | undefined): Hits {
  const rules = itemRules(p.lines, key);
  const switches = new Set<SolveSwitch>();
  const says = (held: string, gates: readonly string[]): boolean => {
    const theirs = itemRules(p.lines, held);
    const same = sameItems(p, [key, rules], [held, theirs]);
    if (!same) return false;
    const open = itemShapes(theirs, held).map((s) => {
      const [head, body] = s.split(" :- ") as [string, string];
      return `${head} :- ${body.split(", ").filter((a) => !gates.includes(a)).join(", ")}`;
    });
    if (!within(itemShapes(rules, key, same.order), open)) return false;
    same.switches.forEach((s) => switches.add(s));
    return true;
  };
  const by = new Set<string>();
  const one = [...p.translation.slots].filter(([slot]) => slot.startsWith(`i(${key},`)).map(([, s]) => claimHits(model, p, s, wrap));
  const settled = settledList(itemShapes(rules, key), one);
  for (const held of listKeys(p.translation.slots.keys())) {
    const id = keyReading(held);
    if (id === p.qid || !model.atoms.has(`on(${JSON.stringify(id)})`)) continue;
    // A reading under MAY says its list behind its gate, `maybe(Id)`.
    const gate = `maybe(${JSON.stringify(id)})`;
    if (says(held, model.atoms.has(gate) ? ["maybe(*)", "maybe(*id)"] : [])) by.add(id);
  }
  // A group says its list behind its own term; it is no part of a holder's view or a say word.
  const groups = wrap ? [] : [...model.holds].filter((t) => isGroup(t) && says(t, ["holds(*)"]));
  const any = (anyOneOf(rules, key) ?? []).map(({ k, sign }) => {
    const slot = p.translation.slots.get(`i(${key},${k})`);
    const h = slot ? claimHits(model, p, slot, wrap) : atomHits(model, p, `grp(${key},${k})`, undefined);
    return sign < 0 ? flipped(h) : h;
  });
  for (const h of any) if (isHeld(h)) h.switches.forEach((s) => switches.add(s));
  return { yes: [...groups, ...any.flatMap((h) => h.yes), ...settled], by: [...by, ...any.flatMap((h) => h.by)], no: [], switches: [...switches] };
}

/** Row 62's group term, `grp(Key, K)`; a holder's *and company* is `grp(H)`. */
/**
 * What holds a *pick one* list, or its denial, item by item: one item held and every other denied for *exactly one*, all
 * but one denied for *at most one*; two held, or none, for *not exactly one*, and two for *not at most one*
 * (set-joins.md#and-or-and-denying-a-whole-list). Empty when the items settle nothing, or for an *and/or* list.
 */
function settledList(shapes: readonly string[], items: readonly Hits[]): string[] {
  const held = items.filter(isHeld).flatMap((h) => h.yes);
  const denials = items.filter((h) => !isHeld(h) && h.no.length).flatMap((h) => h.no);
  const denied = items.filter((h) => !isHeld(h) && h.no.length).length;
  const count = items.filter(isHeld).length;
  const not = shapes.filter((s) => s.startsWith("clash(notone(*))"));
  if (not.length) {
    if (count > 1) return held;
    // *Not at most one* clashes with no item held too, so none held does not hold it.
    return denied === items.length && not.every((s) => /fits\(i\(\*,\d+\),P\d+\)/.test(s)) ? denials : [];
  }
  if (!shapes.some((s) => s.startsWith("holds :- ") && /fits\(i\(\*,\d+\),P\d+\)/.test(s)) || denied < items.length - 1) return [];
  return count === 1 && denied === items.length - 1 ? [...held, ...denials] : shapes.some((s) => s.startsWith("clash(noneof(*))")) ? [] : denials;
}

const isGroup = (term: string): boolean => term.startsWith("grp(") && splitAtom(term).args.length === 2;

type ItemList = readonly [key: string, rules: readonly string[]];

/** The items of two lists paired off, each with one that says the same, in any order: the first list's number to the second's. */
function sameItems(p: Ready, [a, of]: ItemList, [b, to]: ItemList): { order: (k: number) => number; switches: SolveSwitch[] } | undefined {
  const count = itemCount(of, a);
  if (!count || count !== itemCount(to, b)) return undefined;
  const order = new Map<number, number>();
  const switches: SolveSwitch[] = [];
  const item = (key: string, k: number): TermSource | string => p.translation.slots.get(`i(${key},${k})`) ?? `grp(${key},${k})`;
  const places = Array.from({ length: count }, (_, i) => i + 1);
  for (const j of places) {
    const x = item(a, j);
    const taken = new Set(order.values());
    // The item in the same place first, so that a list with one claim twice keeps its order.
    for (const k of [j, ...places.filter((n) => n !== j)]) {
      if (taken.has(k)) continue;
      const y = item(b, k);
      const same = typeof x === "string" ? (typeof y === "string" ? sameGroup(p, x, y) : undefined) : typeof y === "string" ? undefined : sameClaim(p, x, y);
      if (!same) continue;
      order.set(j, k);
      switches.push(...same);
      break;
    }
    if (!order.has(j)) return undefined;
  }
  return { order: (k) => order.get(k) ?? k, switches };
}

/** Whether two groups say the same: the same items under the same rules, which tell *both* from *one of them*. */
function sameGroup(p: Ready, a: string, b: string): SolveSwitch[] | undefined {
  const [of, to] = [itemRules(p.lines, a), itemRules(p.lines, b)];
  const same = sameItems(p, [a, of], [b, to]);
  if (!same) return undefined;
  const [x, y] = [itemShapes(of, a, same.order), itemShapes(to, b)];
  return x.length === y.length && within(x, y) ? same.switches : undefined;
}

/**
 * One atom of the goal. Inside the question's wrap it is asked there, and beside it (RESIDUE's event, a stage's claim)
 * as a plain atom. `neg(T)` asks T with its answer flipped: *yes* when T's denial holds, *no* when T does. T is asked by
 * the claim it stands for; a conditional by the fits between conditionals (R4e-4); a `then` step by its two members
 * (row 50); any other term by its shape.
 */
function atomHits(model: Model, p: Ready, atom: string, wrap: Wrap | undefined): Hits {
  if (atom.startsWith("detail(")) return { yes: model.atoms.has(atom) ? [atom] : [], by: [], no: [], switches: [] };
  // A clause of the question that its own word holds in a view (*possibly*) is asked there.
  const held = negOf(atom) ?? atom;
  const own = wrap ? undefined : viewed(held);
  if (own) return held === atom ? atomHits(model, p, atom, own.wrap) : flipped(atomHits(model, p, held, own.wrap));
  const inside = wrap ? unwrapText(wrap, atom) : undefined;
  const asWrap = inside === undefined ? undefined : wrap;
  const body = inside ?? atom;
  const inner = negOf(body);
  const term = inner ?? body;
  const sign = (h: Hits): Hits => (inner === undefined ? h : flipped(h));
  if (p.translation.conditionals.has(term)) return sign(conditionalHits(model, p, term, asWrap));
  // The question's own claim for the term, where a statement wrote the same text first.
  const source = p.translation.asked.get(term) ?? p.translation.terms.get(term);
  if (source) return sign(claimHits(model, p, source, asWrap, term));
  if (isPair(term)) return sign(pairHits(model, p, term, asWrap));
  const possible = mayOf(term);
  if (possible !== undefined) return sign(possibleHits(model, p, term, possible, wrap));
  return sign(shapeHits(model, p, term, asWrap));
}

/**
 * What a MAY of the goal says is possible (knowing.md#may), `may(T)`: held as a MAY says it, or by T itself, since what
 * is so could be so; ruled out by what rules T out. T is asked in the question's wrap, which is inside the MAY on a
 * holder's word (`thomamalazun`, a guess at their view). Under *always* (`always(may(T))`) only *never* rules it out, by its
 * clash ({@link ruledOut}): what may be so at any time need not be so now (restrictors.md#always-hual).
 */
function possibleHits(model: Model, p: Ready, term: string, inner: string, wrap: Wrap | undefined): Hits {
  const [said, so] = [shapeHits(model, p, term, undefined), atomHits(model, p, inner, wrap)];
  const anyTime = p.goal?.rules.some((r) => r.startsWith(`always(${term}) :- `));
  return { yes: [...said.yes, ...so.yes], by: so.by, no: [...said.no, ...(anyTime ? [] : so.no)], switches: [...said.switches, ...so.switches], through: so.through };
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

/**
 * The `holds` atoms one claim of the goal fits (yes) and the denials that rule it out (no), with any match switches.
 * `term` is the goal's own text for the claim, which says where the question's own nouns stand in it.
 */
function claimHits(model: Model, p: Ready, asked: TermSource, asWrap: Wrap | undefined, term?: string): Hits {
  const yes: string[] = [];
  const no: string[] = [];
  const switches = new Set<SolveSwitch>();
  const through = new Map<string, readonly string[]>();
  const askedSite = p.translation.site(asked.reading);
  // F4a (predication.md#existence): *is there a K?* is not answered by what is held of its own witness, whom *everyone walks*
  // takes in too: a K someone else brought in answers it.
  const witness = ownNoun(p.qid);
  // A term no statement wrote (a universal's, of a member the question names) stands for the question's own claim: with a
  // part of it dropped (docs/meta/solver.md#dropped-parts), the term holding says less than the question asks.
  const lacks = p.translation.left.some((l) => l.reading === p.qid && l.reason === "dropped");
  for (const held of model.holds) {
    const wrap = questionWrap(asWrap, p.qid, held);
    // A wrapped denial, `neg(say(..))` (a ban's denied permission), rules out the question inside the same wrap; R4a-13,
    // inside a holder's view too, `view(H, neg(say(..)))`.
    const outer = wrap?.kind === "view" && wrap.say ? unwrapText({ ...wrap, say: undefined }, held) : held;
    const denial = wrap && outer !== undefined ? negOf(outer) : undefined;
    const inside = denial === undefined ? undefined : unwrapText(sayOf(wrap) ?? wrap!, denial);
    const atom = wrap ? (unwrapText(wrap, held) ?? (inside === undefined ? undefined : `neg(${inside})`)) : held;
    if (atom === undefined || (p.self?.size && atom.includes(witness))) continue;
    const inner = negOf(atom);
    // fallback: only an atom some reading states has a claim to fit; the rules' own atoms (`if`, `cause`, `may`, `against`,
    // a witness's `isa`) have none, and a claim is never asked of them.
    const sources = sourcesOf(model, p.translation, held, inner ?? atom);
    // A universal's own claim of such a member comes after the question's, and takes its details from it.
    if (lacks && !inner && sources[0]?.reading === p.qid) continue;
    // *Once a day* says nothing of the moment a plain denial is about, so only *never* rules it out (number-roles.md#number-as-adverb-by-marker).
    const momentary = !!inner && howOften(asked.claim) && !model.atoms.has(`never(${held.replace(`neg(${inner})`, () => inner)})`);
    const fits = sources.flatMap((source) => {
      if (momentary && !howOften(source.claim)) return [];
      if (!inner && p.howMany && !p.howMany.has(source.reading)) return [];
      // A denial rules the question out when the question says at least the denied claim.
      const stated = p.translation.site(source.reading);
      const fit = inner
        ? fitsQuestion(source.claim, asked.claim, p.ctx.options, { querySite: stated, targetSite: askedSite })
        : fitsQuestion(asked.claim, source.claim, p.ctx.options, { querySite: askedSite, targetSite: stated, groups: true });
      return fit ? [fit] : [];
    });
    const such = fits.length || inner || wrap || !term ? undefined : suchHit(model, p, { term, source: asked }, held, sources);
    const fit = fits[0] ?? such?.fit;
    if (!fit) continue;
    (inner ? no : yes).push(held);
    if (such) through.set(held, such.facts);
    fit.forEach((s) => switches.add(s));
  }
  // Row 34: a *no* whose speaker says what holds instead answers the claim as it was asked, and there the narrower claim
  // is no *yes*; it says nothing of any other question.
  const answered = asWrap ? [] : [...p.translation.corrected].filter(([atom, c]) => model.holds.has(atom) && sameSaid({ claim: asked.claim, site: askedSite }, { claim: c.claim, site: p.translation.site(c.reading) }, p.ctx.options.lexicon));
  const instead = new Set(answered.map(([, c]) => c.by));
  const held = instead.size ? yes.filter((atom) => [...statedBy(model, p.translation, atom)].some((id) => !instead.has(id))) : yes;
  return { yes: held, by: [], no: [...no, ...answered.map(([atom]) => atom)], switches: [...switches], through };
}

/**
 * A held atom about someone who is what the question's own new noun is by another sentence: after *Alazun is a police
 * officer. Alazun walks.*, *does a police officer walk?* is *yes*, and so is *is there a police officer?* after the first
 * alone. How many there are (`howMany`) no such sentence says.
 */
function suchHit(model: Model, p: Ready, asked: { term: string; source: TermSource }, held: string, sources: readonly TermSource[]): { fit: SolveSwitch[]; facts: string[] } | undefined {
  const { term, source } = asked;
  if (!p.qid || p.howMany) return undefined;
  if (p.self?.has(term) && !source.claim.predicate.length) {
    const [noun] = ownNounsIn(term, p.qid);
    const who = splitAtom(held).args[0];
    const facts = noun && who && held === term.replace(noun, () => who) ? isSuch(model, p.translation, p.qid, noun, who) : undefined;
    return facts && { fit: [], facts };
  }
  const such = askedOfSuch(model, p.translation, p.qid, { text: term, claim: source.claim }, held);
  if (!such) return undefined;
  const querySite = p.translation.site(source.reading);
  for (const stated of sources) {
    const fit = fitsQuestion(such.claim, stated.claim, p.ctx.options, { querySite, targetSite: p.translation.site(stated.reading), groups: true });
    if (fit) return { fit, facts: such.facts };
  }
  return undefined;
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

/** Whether a term of the goal names two of its claims: a `then` step (row 50), or a mark of a hook's pair (row 99). */
const isPair = (term: string): boolean => {
  const { name } = splitAtom(term);
  return name === "then" || PAIR_MARKS.has(name);
};

/** The held terms of these names whose two claims an asked pair's two fit, each with the switches of its fits. */
function heldPairs(model: Model, p: Ready, asked: string, wrap: Wrap | undefined, names: ReadonlySet<string>): { held: string; switches: SolveSwitch[] }[] {
  const [q1, q2] = splitAtom(asked).args;
  const fit = (held: string, q: string | undefined, t: string | undefined): SolveSwitch[] | undefined => {
    if (q === undefined || t === undefined) return undefined;
    const [asks, says] = [viewed(q), viewed(t)];
    if (asks?.wrap.holder !== says?.wrap.holder) return undefined;
    const from = p.translation.asked.get(asks?.inner ?? q) ?? p.translation.terms.get(asks?.inner ?? q);
    return from && firstFit(p, from, sideSources(model, p.translation, held, says?.inner ?? t));
  };
  return [...model.holds].flatMap((held) => {
    const atom = wrap ? unwrapText(wrap, held) : held;
    if (atom === undefined) return [];
    const { name, args: [e1, e2] } = splitAtom(atom);
    if (!names.has(name)) return [];
    const a = fit(held, q1, e1);
    const b = fit(held, q2, e2);
    return a && b ? [{ held, switches: [...a, ...b] }] : [];
  });
}

/**
 * Row 50 (clause-sequence.md#clause-sequence): a `then(E1, E2)` of the goal is held by a `then` whose two claims the
 * step's members fit, and row 99's mark of a hook's two phrases by the same mark. The members are atoms of the goal
 * themselves; the order or the hook alone never answers *no*.
 */
function pairHits(model: Model, p: Ready, asked: string, wrap: Wrap | undefined): Hits {
  const pairs = heldPairs(model, p, asked, wrap, new Set([splitAtom(asked).name]));
  return { yes: pairs.map((pair) => pair.held), by: [], no: [], switches: pairs.flatMap((pair) => pair.switches) };
}

/**
 * Whether an atom of the goal is row 99's `instead(Ta, T)` and the log has no hook between those two. *B instead of A*
 * says that B does it and A does not (hooks.md#instead-el), which the goal asks beside the mark, so any two sentences
 * that say so answer it. A hook of the log between the two says itself how they go together: open `em` that B may not be
 * all that takes A's place, and a later hook of a chain that B goes with A another way.
 */
function saidByBoth(model: Model, p: Ready, atom: string, wrap: Wrap | undefined): boolean {
  const term = (wrap && unwrapText(wrap, atom)) ?? atom;
  return splitAtom(term).name === "instead" && !heldPairs(model, p, term, wrap, PAIR_MARKS).length;
}

/**
 * A term of the goal that stands for no claim of its own (a term a row writes around a claim, a rank, a mark): held by
 * an atom of the same shape, each argument the same text or a claim that says the same, both ways, as the sentence with
 * the atom says it ({@link Sides}); ruled out by that atom's denial.
 */
function shapeHits(model: Model, p: Ready, asked: string, wrap: Wrap | undefined): Hits {
  const out: Hits = { yes: [], by: [], no: [], switches: [] };
  for (const held of model.holds) {
    const atom = wrap ? unwrapText(wrap, held) : held;
    if (atom === undefined) continue;
    const inner = negOf(atom);
    const same = sameTerm(p, asked, asAsked(asked, inner ?? atom), inner === undefined ? sidesOf(model, p, held) : undefined);
    if (!same) continue;
    (inner === undefined ? out.yes : out.no).push(held);
    out.switches.push(...same);
  }
  return out;
}

/** The endings of a prescription that say the same *should*: invited and unasked. A tryout (`-r`) is less than either. */
const SHOULD_ENDINGS: readonly string[] = [ENDING.concrete, ENDING.abstract];

/**
 * A prescription said, on the ending of the one asked (row 77): the ending says why the advice is welcome, which is the
 * speaker's own remark and nothing the question asks (ought-for-a-sake.md#prescription-the-ought-this-act-for-this-sake),
 * so a *should* on `-l` answers one on `-m`. Any other atom is itself.
 */
function asAsked(asked: string, said: string): string {
  if (!asked.startsWith("sake(") || !said.startsWith("sake(")) return said;
  const [q, s] = [splitAtom(asked).args, splitAtom(said).args];
  const same = [q, s].every((args) => args.length === 5 && args[3] === VOWEL.front && SHOULD_ENDINGS.includes(args[4]!));
  return same ? `sake(${[...s.slice(0, 4), q[4]].join(",")})` : said;
}

/**
 * What the sentences that state a held atom say of the claims inside it ({@link sideSources}). `event`: the atom is the
 * link of a result hinge (row 79), which is of the two events themselves, so what else the sentence says of one of them
 * is no part of the link: "the first event led to the second, and the degree word, when you add it, says only that it
 * did so by being *so much*" (more-hinges.md#result-hinge). So a walk said to be hasty is a walk that led to the run.
 */
type Sides = { of: (term: string) => readonly TermSource[]; readonly event: boolean };

const sidesOf = (model: Model, p: Ready, held: string): Sides => ({
  of: (term) => sideSources(model, p.translation, held, term),
  get event() {
    return p.translation.results.size > 0 && [...statedBy(model, p.translation, held)].some((id) => p.translation.results.has(id));
  },
});

/** The switches of the first of some claims that says at least what is asked, or undefined where none does. */
function firstFit(p: Ready, asked: TermSource, said: readonly TermSource[]): SolveSwitch[] | undefined {
  for (const one of said) {
    const fit = fitsQuestion(asked.claim, one.claim, p.ctx.options, { querySite: p.translation.site(asked.reading), targetSite: p.translation.site(one.reading), groups: true });
    if (fit) return fit;
  }
  return undefined;
}

/** Whether two claims say the same: each fits the other. */
function sameClaim(p: Ready, x: TermSource, y: TermSource): SolveSwitch[] | undefined {
  const sites = { querySite: p.translation.site(x.reading), targetSite: p.translation.site(y.reading), groups: true };
  const there = fitsQuestion(x.claim, y.claim, p.ctx.options, sites);
  const back = there && fitsQuestion(y.claim, x.claim, p.ctx.options, { querySite: sites.targetSite, targetSite: sites.querySite, groups: true });
  return there && back ? [...there, ...back] : undefined;
}

/**
 * Whether two terms say the same: one text, two claims that fit each other, two groups that do, or one shape over
 * arguments that do, `both`'s in any order. With `sides`, a claim inside the held term `b` is the one its own sentence says: one text may leave
 * out a degree word the question has.
 */
function sameTerm(p: Ready, a: string, b: string, sides?: Sides): SolveSwitch[] | undefined {
  if (a === b && !sides) return [];
  const own = p.translation.asked.get(a);
  const said = own && sides?.of(b);
  if (said?.length && (a === b || sides!.event)) return firstFit(p, own!, said);
  if (a === b && p.translation.terms.has(a)) return [];
  const x = p.translation.terms.get(a);
  const y = p.translation.terms.get(b);
  if (x && y) return sameClaim(p, x, y);
  if (x || y) return undefined;
  if (isGroup(a) && isGroup(b)) return sameGroup(p, a, b);
  const s = splitAtom(a);
  const t = splitAtom(b);
  if (a === b && !s.args.length) return [];
  if (!s.args.length || s.name !== t.name || s.args.length !== t.args.length) return undefined;
  const out: SolveSwitch[] = [];
  const left = [...t.args];
  for (const arg of s.args) {
    let same: SolveSwitch[] | undefined;
    const at = (s.name === "both" ? left : left.slice(0, 1)).findIndex((other) => (same = sameTerm(p, arg, other, sides)));
    if (!same) return undefined;
    left.splice(at, 1);
    out.push(...same);
  }
  return out;
}

/** The log's rules that hold a noun covering a set (`frontNoun`), each with the noun's kind in its place. */
function ofKinds(p: Ready): string[] {
  const nouns = [...p.translation.oneOf];
  if (!nouns.length) return [];
  return p.program.split("\n").flatMap((line) => {
    const kinds = nouns.reduce((l, [text, kind]) => l.replaceAll(text, () => kind), line);
    return kinds === line ? [] : [kinds];
  });
}

const NOT_ALL = /^clash\(notall\(("(?:[^"\\]|\\.)*")\)\) :- (.*)\.$/;

/** The facts a channel writes on the asked reading (rows 57 and 93), which no question asks for, and its marks (row 100), which `marked` asks. */
const READING_DATA = ["via", "source", "at", "mark"];

/** T of a term `may(T)`. */
const mayOf = (term: string): string | undefined => (term.startsWith("may(") ? splitAtom(term).args[0] : undefined);

/** T of a term `hedged(Name, T)`, the link a word such as `waburom` holds back (`holdLink`, translate-conditions.ts). */
const hedgedLink = (term: string): string | undefined => (term.startsWith("hedged(") ? splitAtom(term).args[1] : undefined);

/** What a rule of the goal is asked beside: the goal, the question's wrap, and the log's program lines. */
type RuleSite = { goal: Goal; /** The rules an atom of the goal brings ({@link brought}). */ brought: ReadonlySet<string>; wrap: Wrap | undefined; lines: ReadonlySet<string>; /** The lines with a noun that covers a set, as they say it of its kind. */ kinds: ReadonlySet<string> };

/**
 * The rules of the goal that only say what one of its atoms brings: each reads the atom, or a term such a rule concludes
 * (a hinge's rules read its conditional; a universal hinge's, each member's conditional, which its template brings).
 */
function brought(goal: Goal): Set<string> {
  const out = new Set<string>();
  // A restrictor's marker (`always(..)`, row 15) is no atom, and brings the clashes that read it.
  // What a MAY of the goal leaves open is asked as its `may(T)`: the choice of T, or T behind the gate `maybe(Qid)`, asks
  // nothing more. So is a link a hedge holds back, asked as its `hedged(Name, T)`.
  const possible = new Set(goal.atoms.flatMap((a) => mayOf(a) ?? hedgedLink(a) ?? []));
  const open = goal.rules.filter((r) => {
    const t = /^(?:\{ holds\((.*)\) \}|holds\((.*)\)) :- (.*)$/.exec(r);
    return !!t && possible.has(t[1] ?? t[2]!) && (t[1] !== undefined || t[3]!.startsWith("maybe("));
  });
  const gated = (r: string): boolean => bodyOf(r).some((b) => b.startsWith("maybe("));
  if (open.length) for (const r of goal.rules) if (open.includes(r) || (/^(?:\{ )?maybe\(/.test(r) && goal.rules.every((g) => !gated(g) || open.includes(g)))) out.add(r);
  const markers = goal.rules.flatMap((r) => (/^(?:always|never)\(/.test(r) && bodyOf(r).length === 1 ? [r.slice(0, r.indexOf(" :- "))] : []));
  const terms = new Set([...goal.atoms.map((a) => `holds(${a})`), ...markers]);
  // The clash of a marker with what it can't be true with, `clash(always(may(T))) :- never(T)`.
  for (const r of goal.rules) if (markers.some((m) => r.startsWith(`clash(${m}) :- `))) out.add(r);
  for (let size = -1; size !== out.size; ) {
    size = out.size;
    for (const rule of goal.rules) {
      if (out.has(rule) || !bodyOf(rule).some((b) => terms.has(b))) continue;
      out.add(rule);
      terms.add(rule.slice(0, rule.indexOf(" :- ")));
    }
  }
  return out;
}

/** The marker rule that says at least what a marker over a part of the times does, as the marker's row states it ({@link markerHolder}). */
function narrowed(rule: string): string | undefined {
  const end = rule.indexOf(" :- ");
  const holder = end < 0 ? undefined : markerHolder(rule.slice(0, end));
  return holder && `${holder}${rule.slice(end)}`;
}

/** Whether a rule of the goal only says who is in the set another one speaks of: row 89's label rule, which claims nothing of them. */
function namesSet(rule: string, goal: Goal): boolean {
  const head = rule.slice(0, rule.indexOf(" :- "));
  return /^holds\(isa\(X,/.test(bodyOf(rule)[0] ?? "") && goal.rules.some((r) => bodyOf(r)[0] === head);
}

/**
 * A rule about the group of a told sentence, as the reading `id` states it of each sequence it tells by a number of its
 * own (row 104, `toldEach`): the question asks for one sequence, and its group has no number.
 */
function ofSequences(p: Ready, id: string, line: string): string[] {
  const start = `grp(${JSON.stringify(id)},`;
  if (!line.includes(start)) return [];
  const groups = new Set([...p.translation.slots.keys()].flatMap((slot) => (slot.startsWith(`i(${start}`) ? [slot.slice("i(".length, slot.lastIndexOf(","))] : [])));
  return [...groups].flatMap((group) => {
    const plain = group.replace(/\/\d+"\)$/, () => '")');
    return plain !== group && line.includes(plain) ? [line.replaceAll(plain, () => group)] : [];
  });
}

/**
 * One rule of the goal, as its parts; a list's rules are the list's ({@link andListHits}, {@link orListHits}).
 * - Row 4 (set-joins.md#and-or-and-denying-a-whole-list): a whole-list denial, `clash(notall(Qid)) :- …`, asks about
 *   each item ({@link notAllHits}).
 * - A rule that an atom of the goal brings (a hinge's rules over its conditional, {@link brought}) is no part of its own.
 * - Row 57's channel, `via(Qid, Channel)`, is data on the reading: the question asks inside the holder's view, whatever
 *   the channel. So are row 93's `source(Qid, S)` and `at(Qid, When)`, a channel's source and the event's date.
 * - Any other rule is held by a reading that is on and states the same rule, the same line but for the reading's id. A
 *   reading under MAY (knowing.md#may) states its rule behind its gate, `maybe(Id)`: it holds the rule in the worlds
 *   where the gate does, so a question with its own MAY, which runs without it, is answered by `couldBe`.
 */
function ruleHits(model: Model, p: Ready, rule: string, at: RuleSite): Hits[] {
  const denies = NOT_ALL.exec(rule);
  if (denies) return [notAllHits(model, p, denies[1]!, at.wrap)];
  if (READING_DATA.some((f) => rule.startsWith(`${f}(${JSON.stringify(p.qid)},`))) return [];
  if (at.brought.has(rule) || namesSet(rule, at.goal)) return [];
  const qid = JSON.stringify(p.qid);
  // *Everyone walks* says that every person does: the same rule over everyone (row 88) holds one over a narrower set, a
  // kind (row 8), whoever is in an event (row 89) or whoever is somewhere (row 92).
  const [set] = bodyOf(rule);
  const everyone = set && /^holds\(.*\bX\b/.test(set) ? rule.replace(` :- ${set},`, () => " :- any(X),") : rule;
  // *Always* says *always except when it rains* too (restrictors.md#always-hual), and *always* and *never* say the same
  // of any stretch of time (hooked-joins.md#hooked-joins-time) and of each time of a kind (restrictors.md#time-after-restrictor).
  const wider: string[] = [];
  for (let part = narrowed(rule); part; part = narrowed(part)) wider.push(part);
  const said = [rule, ...(everyone === rule ? [] : [everyone]), ...wider];
  const states = (id: string): boolean => said.some((r) => {
    const line = r.replaceAll(qid, JSON.stringify(id));
    return [line, ...ofSequences(p, id, line)].some((l) => statesRule(id, l));
  });
  const statesRule = (id: string, line: string): boolean => {
    const name = JSON.stringify(id);
    const end = `on(${name}).`;
    // *One cat that every dog sees* says that every dog sees a cat (word-reach.md#earlier-covers-later), never the other way
    // round; *a cat that no dog sees*, or that none may see, leaves the other cats open.
    const less = !line.slice(0, line.indexOf(" :- ")).includes("neg(") && sayOf(p.translation.wraps.get(id))?.answer !== VOWEL.close && at.kinds.has(line);
    return at.lines.has(line) || less || (model.atoms.has(`maybe(${name})`) && line.endsWith(end) && at.lines.has(`${line.slice(0, -end.length)}maybe(${name}), ${end}`));
  };
  const by = p.translation.readings.flatMap(claimIds).filter((id) => id !== p.qid && model.atoms.has(`on(${JSON.stringify(id)})`) && states(id));
  return [by.length ? { yes: [], by, no: [], switches: [] } : everyoneHits(model, p, rule, at.wrap)];
}

/**
 * A rule of the goal over everyone (row 88) or everyone else (a closed list, translate-closed.ts): held when its claim
 * is held of each one the program knows, `else` among them, who stands for whoever the log does not name. A new noun that
 * covers everyone (`frontNoun`: *is there a dog that sees everyone?*) is one thing for all of them ({@link keepOne}).
 */
function everyoneHits(model: Model, p: Ready, rule: string, wrap: Wrap | undefined): Hits {
  const none: Hits = { yes: [], by: [], no: [], switches: [] };
  const [head, body] = rule.split(" :- ") as [string, string];
  const over = /^(any|named)\(X\)/.exec(body)?.[1];
  const rest = splitAtom(`b(${body.slice(0, -1)})`).args.slice(1).map((a) => a.trim()).filter((a) => !a.startsWith("on("));
  if (!over || !head.startsWith("holds(") || !rest.every((a) => a.startsWith("X!="))) return none;
  const except = new Set(rest.map((a) => a.slice("X!=".length)));
  const of = (x: string): string => head.slice("holds(".length, -1).replace(/\bX\b/g, () => x);
  const each = [...model.atoms].flatMap((a) => (a.startsWith(`${over}(`) ? [a.slice(over.length + 1, -1)] : [])).filter((x) => !except.has(x)).map((x) => atomHits(model, p, of(x), wrap));
  const fronted = [...p.translation.oneOf.keys()].filter((noun) => head.includes(noun));
  for (const noun of fronted) keepOne(p.translation, each.map((h) => ({ asked: of("X"), hits: h })), noun);
  return each.length && each.every(isHeld) ? { yes: each.flatMap((h) => h.yes), by: each.flatMap((h) => h.by), no: [], switches: each.flatMap((h) => h.switches), through: allThrough(each) } : none;
}

/**
 * Row 4 and row 21: a *not both* goal from its items' hits, each item the claim of its slot `i(Key, K)`. *Yes* when
 * any item's denial holds or a stated whole-list denial covers the question ({@link covering}), *no* when every item
 * holds.
 */
function notAllHits(model: Model, p: Ready, key: string, wrap: Wrap | undefined): Hits {
  const items = [...p.translation.slots].filter(([slot]) => slot.startsWith(`i(${key},`)).map(([, s]) => s);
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
    const id = keyReading(rule[1]!);
    const gates = splitAtom(`b(${rule[2]})`).args.map((a) => a.trim()).filter((a) => !/^(fits|holds)\(/.test(a));
    if (id === p.qid || !gates.every((g) => model.atoms.has(g))) continue;
    const slots = [...p.translation.slots].filter(([slot]) => slot.startsWith(`i(${rule[1]},`)).map(([, s]) => s);
    const stated = p.translation.site(id);
    const said = (s: (typeof slots)[number]): boolean => items.some((c) => !!fitsQuestion(s.claim, c.claim, p.ctx.options, { querySite: stated, targetSite: asked }));
    if (slots.length && slots.every(said)) out.push(id);
  }
  return out;
}

const NONE: GoalHits = { held: false, yes: [], by: [], no: [], switches: [], parts: [] };

/**
 * *No* by a clash with the goal (solver-jobs.md): the question as a statement, every line of it on, cannot hold with the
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

/**
 * Whether a held goal is held, in some part of it, only of the thing the question itself brings in: after *everyone walks*,
 * the police officer of *does a police officer walk?*, whom whoever asks takes to be there. Where the talk leaves no such
 * thing, that is no *yes* (universals-domains.md#universals-domains-generics).
 */
const ofOwnNoun = (h: GoalHits, p: Ready): boolean => h.parts.some((part) => part.yes.length > 0 && !part.by.length && part.yes.every((atom) => atom.includes(ownNoun(p.qid))));

/**
 * An existence question's *yes* (*is there rain?*) as the talk alone gives it. The question's own noun is in the program,
 * for a *no K* to deny, and there it meets a condition on such a thing (`zerulal gohel blugalal.`, *there is rain if and
 * only if there is cloud*), which would answer the question from itself.
 */
async function unprompted(h: GoalHits, p: Ready, mode: "cautious" | "brave"): Promise<GoalHits | { why: string }> {
  if (!h.held || !p.self?.size) return h;
  const own = `on(${JSON.stringify(p.qid)})`;
  const run = await inWorlds(p.program.split("\n").filter((line) => !line.includes(own)).join("\n"), mode);
  if (!run.ok) return { why: run.why };
  return hits(new Model(run.atoms), p, mode === "brave").held ? h : { ...h, held: false, yes: [], by: [] };
}

type Grounds = { model: Model; start: readonly string[] };

/** The answer, with the readings behind each of its grounds: conclusions of a model, walked back by {@link explain}. */
function answer(verdict: SolveVerdict, h: GoalHits, p: Ready, ...grounds: Grounds[]): Answer {
  const whys = grounds.map((g) => explain(g.model, g.start, p.ctx));
  const switches = (["widen", "defaults", "closedWorld"] as const).filter((s) => whys.some((w) => w.switches.includes(s)) || h.switches.includes(s));
  // A reading that states a rule of the goal itself is behind a *yes* too.
  const ids = new Set([...whys.flatMap((w) => w.because), ...(verdict === "no" ? [] : h.by.map(readingOf))]);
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
 * What a *not both* or a *not just X* question denies, as the lines that would say it (set-joins.md#and-or-and-denying-a-whole-list):
 * every item, or X's claim with everyone else's denied, as the `other(Qid)` rules name them (`notOnly`). Undefined for any other goal.
 */
function deniedLines(p: Ready, goal: Goal): string[] | undefined {
  const qid = JSON.stringify(p.qid);
  const line = (term: string, body: string): string[] => [`holds(${term}) :- ${body}`, `fired(${qid},${term}) :- ${body}`];
  const on = `on(${qid}).`;
  if (!goal.atoms.length && goal.rules.length === 1 && NOT_ALL.test(goal.rules[0]!)) {
    const items = [...p.translation.slots].filter(([slot]) => slot.startsWith(`i(${qid},`)).map(([, s]) => s.text);
    return items.every((t): t is string => t !== undefined) ? items.flatMap((t) => line(t, on)) : undefined;
  }
  const only = goal.atoms.length === 1 ? /^neg\(only\((.*)\)\)$/.exec(goal.atoms[0]!)?.[1] : undefined;
  const others = goal.rules.flatMap((r) => {
    const m = /^other\([^ ]*\) :- holds\(neg\(only\(.*?\)\)\), (.*?)not holds\((.*)\), (on\(.*\)\.)$/.exec(r);
    return m ? line(m[2]!, `${m[1]}${m[3]}`) : [];
  });
  return only !== undefined && others.length ? [...line(only, on), ...others] : undefined;
}

/**
 * *Yes* to a *not both* or a *not just X* question when what it denies clashes with the log ({@link deniedLines}), though
 * no one item is denied in every world: after *one of the two*, *not both* follows, and after *both*, *not just X*.
 */
async function bothRuledOut(p: Ready, free: boolean): Promise<Grounds | { why: string } | undefined> {
  const goal = p.goal;
  if (!p.qid || !goal || p.translation.wraps.get(p.qid)) return undefined;
  const said = deniedLines(p, goal);
  if (!said) return undefined;
  return ruledOut({ ...p, translation: { ...p.translation, program: [p.program, ...said].join("\n") } }, free);
}

/**
 * Does the question follow from the log? *yes* when every part of its goal holds in every world (cautious
 * consequences; the clash-free worlds when there are any, R3-4), *no* when a part is ruled out there or the goal
 * clashes with the log ({@link ruledOut}), *unknown* otherwise. `prepared` is what {@link prepare} gives for the same
 * arguments, from a caller that keeps it.
 */
export async function follows(log: Pick<Log, "readings">, question: Reading | Claim, options: SolveOptions = {}, prepared?: Prepared): Promise<Answer> {
  const fill = fillQuestion(question);
  if (fill) return fill;
  if (mayQuestion(question)) {
    const a = await couldBe(log, question, options, prepared);
    return a.verdict === "beyond" || a.verdict === "refused" ? a : { ...a, switches: [...a.switches, "couldBe"] };
  }
  const p = prepared ?? prepare(log, question, options);
  if (!p.ok) return p.answer;
  const big = tooLarge(p.program, options);
  if (big) return refused(big, p.translation.left);
  const run = await inWorlds(p.program, "cautious");
  if (!run.ok) return refused(run.why, p.translation.left);
  const { program } = run;
  const model = new Model(run.atoms);
  const h = await unprompted(hits(model, p), p, "cautious");
  if ("why" in h) return refused(h.why, p.translation.left);
  const own = ofOwnNoun(h, p);
  if (h.held && h.no.length && !own) return answer("both", h, p, { model, start: [...groundsOf(h), ...h.no] });
  if (h.no.length) return answer("no", h, p, { model, start: h.no });
  // A goal every clash-free world holds clashes with none of them; where every world clashes, it may hold and clash.
  const free = program !== p.program;
  if (h.held && free) return answer("yes", h, p, { model, start: groundsOf(h) });
  const out = await ruledOut(p, free);
  if (out && "why" in out) return refused(out.why, p.translation.left);
  if (h.held && !out) return answer("yes", h, p, { model, start: groundsOf(h) });
  if (h.held && out && !own) return answer("both", h, p, { model, start: groundsOf(h) }, out);
  if (out) return answer("no", NONE, p, out);
  const both = await bothRuledOut(p, free);
  if (both && "why" in both) return refused(both.why, p.translation.left);
  if (both) return answer("yes", NONE, p, both);
  if (!p.claim || !claimTerms(p.claim, false).some(unnamedMember)) return { verdict: "unknown", because: [], switches: [], left: p.translation.left };
  // *Someone* is a different one in each world after *one of the two* (joins.md#unspecified-member-r-phrase).
  const brave = await consequences(program, "brave");
  if (!brave.ok) return refused(brave.why, p.translation.left);
  const some = new Model(brave.atoms);
  const b = hits(some, p);
  const every = b.held && (await everyWorldHolds(program, some, b.parts));
  if (typeof every === "object") return refused(every.why, p.translation.left);
  return every ? answer("yes", b, p, { model: some, start: groundsOf(b) }) : { verdict: "unknown", because: [], switches: [], left: p.translation.left };
}

/**
 * Could the question be so? *yes* when its goal holds in some world (brave consequences; the clash-free worlds when
 * there are any, R3-4), *no* when a part of it is ruled out in every world or the goal clashes with the log
 * ({@link ruledOut}), *unknown* otherwise. `prepared` is as in {@link follows}.
 */
export async function couldBe(log: Pick<Log, "readings">, question: Reading | Claim, options: SolveOptions = {}, prepared?: Prepared): Promise<Answer> {
  const fill = fillQuestion(question);
  if (fill) return fill;
  const p = prepared ?? prepare(log, question, options);
  if (!p.ok) return p.answer;
  const big = tooLarge(p.program, options);
  if (big) return refused(big, p.translation.left);
  const brave = await inWorlds(p.program, "brave");
  if (!brave.ok) return refused(brave.why, p.translation.left);
  const { program } = brave;
  const some = new Model(brave.atoms);
  const b = await unprompted(hits(some, p, true), p, "brave");
  if ("why" in b) return refused(b.why, p.translation.left);
  const together = b.held && (await oneWorldHolds(program, some, b.parts));
  if (typeof together === "object") return refused(together.why, p.translation.left);
  const free = program !== p.program;
  // In some world: only what is in every world is *no*, so a brave denial alone does not settle it.
  const yes = together ? answer("yes", b, p, { model: some, start: groundsOf(b) }) : undefined;
  // What is held of the question's own noun alone waits on whether the talk leaves such a thing.
  if (yes && (free || !ofOwnNoun(b, p))) return yes;
  const cautious = await consequences(program, "cautious");
  if (!cautious.ok) return refused(cautious.why, p.translation.left);
  const every = new Model(cautious.atoms);
  const c = hits(every, p);
  if (c.no.length) return answer("no", c, p, { model: every, start: c.no });
  const out = await ruledOut(p, free);
  if (out && "why" in out) return refused(out.why, p.translation.left);
  if (out) return answer("no", NONE, p, out);
  return yes ?? { verdict: "unknown", because: [], switches: [], left: p.translation.left };
}

/**
 * Whether one world holds every part of the goal. A brave model is the union of the worlds, so each part may be held in
 * a world of its own: after *A or B*, *could it be both?* has a hit for A and one for B. A noun the parts share is one thing
 * in it, which the world picks (`who`), and an atom says a part only with the facts it takes (`through`).
 */
async function oneWorldHolds(program: string, some: Model, parts: readonly Hits[]): Promise<boolean | { why: string }> {
  if (parts.length < 2 && !parts[0]?.through?.size) return true;
  const picks = Map.groupBy(new Set(parts.flatMap(({ yes, who }) => yes.flatMap((t) => who?.get(t)?.map(pick) ?? []))), (atom) => splitAtom(atom).args[0]!);
  const r = await call([program, ...[...picks.values()].map((atoms) => `1 { ${atoms.join("; ")} } 1.`), ...partLines(some, parts), ...parts.map((_, i) => `:- not part(${i}).`)].join("\n"), 1, []);
  return r.ok ? !r.unsat : { why: r.why };
}

/** Whether every world holds every part of the goal, each world by a hit of its own: none leaves a part out. With a noun the parts share, no: each world would have to have one thing for all of them. */
async function everyWorldHolds(program: string, some: Model, parts: readonly Hits[]): Promise<boolean | { why: string }> {
  if (parts.some((h) => h.who?.size)) return false;
  const r = await call([program, ...partLines(some, parts), `:- ${parts.map((_, i) => `part(${i})`).join(", ")}.`].join("\n"), 1, []);
  return r.ok ? r.unsat : { why: r.why };
}

/** Who a hit has in place of one of the question's nouns, as the atom a world picks. */
const pick = ([noun, who]: readonly [noun: string, who: string]): string => `pick(${noun},${who})`;

/** The lines that say which hits hold each part of the goal, `part(I) :- hit.` */
const partLines = (some: Model, parts: readonly Hits[]): string[] =>
  parts.flatMap((h, i) => {
    const stated = h.by.map((id) => (some.atoms.has(`maybe(${JSON.stringify(id)})`) ? `maybe(${JSON.stringify(id)})` : `on(${JSON.stringify(id)})`));
    const facts = (t: string): string[] => (h.through?.get(t) ?? []).map((fact) => (/^(?:count|detail)\(/.test(fact) ? fact : `holds(${fact})`));
    return [...h.yes.map((t) => [`holds(${t})`, ...facts(t), ...(h.who?.get(t)?.map(pick) ?? [])].join(", ")), ...stated].map((atoms) => `part(${i}) :- ${atoms}.`);
  });
