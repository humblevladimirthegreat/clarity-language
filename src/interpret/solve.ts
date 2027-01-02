/**
 * Solver (docs/meta/solver.md): what follows from a log, what could be, and what clashes, from the program
 * {@link translate} writes. Clingo is called through `solve-clingo.ts`; every call is asynchronous, so the loop (`run`)
 * and a host's verdict never call it.
 *
 * - `follows` (`solve-questions.ts`): cautious consequences. *yes* when a claim the question fits holds in every world,
 *   *no* when a denial of it does, *unknown* (*I can't say.*) otherwise.
 * - `couldBe` (`solve-questions.ts`): brave consequences. *yes* when the claim holds in some world, *no* when its denial
 *   holds in every world, *unknown* otherwise.
 * - {@link clashes}: the smallest clashes. One world: each `clash` atom in it, with the readings behind it, shrunk by
 *   one removal pass. Several worlds: re-solved with the switch atoms free (QuickXplain).
 * - {@link everyClash}: every smallest clash among some of the log's readings, by the same re-solve.
 * - {@link giveUp}: a smallest set to give up, by one optimization run. {@link whyNot}: the smallest clash a claim joins.
 * - {@link stands}: what stands, each reading in, out or undecided over the attacks clashes give (ASPARTIX encodings).
 * - {@link fill}: what fills a fill question's blanks, from the solved atoms (R4c-9 to R4c-11, D10).
 *
 * Fitting stays the matcher's: the question is matched in TypeScript, by {@link match}, against the claims the answer
 * set's `holds` atoms stand for ({@link Translation.terms}). A question's fit to a stated range is {@link inRange}'s.
 * *Why* is a plain walk over `fired` and `used`; it ends in reading ids, ready for `whyReply`.
 *
 * The question goes into the program as one more reading with its claim switched off: its ground term joins the fits
 * and the closed world's candidates, and a first-mention noun in it (*a cat*) stays as a witness, an arbitrary member of
 * its kind, so a closed universal reaches it as the matcher's `infer` step does.
 */
import { assertNever } from "../assert.js";
import type { Log } from "./log.js";
import { match, throughAntecedent, type Binding, type MatchOptions, type TermSite } from "./match.js";
import { boundMember, isPerson, pickedMember, unnamedMember, type PersonTerm, type StepLexicon } from "./steps.js";
import { type AskedTurn, type LeftOut, readingOf, type Translation } from "./translate-types.js";
import type { Claim, Reading, Term } from "./types.js";
import type { LexWord } from "../parse/types.js";
import { unquote, Model, call, negOf, tooLarge, inWorlds, consequences, oneWorld } from "./solve-clingo.js";
import { splitAtom } from "./atom-text.js";
import { marked, sideSources, sourcesOf } from "./solve-marks.js";
import { namesElse } from "./translate-closed.js";
import { apartHeld, questionMay, framesBesideAsk, normalQuestion, prepare, type Prepared } from "./solve-questions.js";
import { askedAlone } from "./translate-conditions.js";
import { replaceTerm } from "./translate-helpers.js";
import { ENDING, SERIES, VOWEL } from "../grammar/jobs.generated.js";
import { memberText } from "../forms/set-jobs.js";
import { CLAIM_ROLES, claimRoleOfCode, claimRoleOfCodeIn } from "./claim-roles.js";
import { frontText, HOSTED } from "../forms/leaf-front.js";
import { allReadings } from "./read.js";

/** How the solver builds and runs a program: which switches are on, and the size it refuses past. */
export type SolveOptions = {
  /** The parser's lexicon tables: compound heads for `widen`, in the program and in the question's match. */
  lexicon?: StepLexicon;
  /** A compound fits on its head (R1-4); an answer that used it names it. */
  widen?: boolean;
  /** Everyday defaults for open universals (row 9): a member holds until an exception is shown. */
  defaults?: boolean;
  /** The unsaid is false: every term the log or the question mentions that does not hold is denied. */
  closedWorld?: boolean;
  /** The program size the solver refuses past; `MAX_PROGRAM_BYTES` (`solve-clingo.ts`) by default. */
  maxBytes?: number;
  /**
   * Who asks, as the log names speakers: the question's *I* is that speaker's (`TranslateOptions.asker`), so *did I
   * walk?* asks about the asker's own turns. An `AskedTurn` asks the question as that turn's, its *you* and *we* too.
   * Unset: the question's *I* is no turn's speaker.
   */
  asker?: string | AskedTurn;
};

/**
 * A switch an answer went through, as `Match.switches` names the matcher's. `couldBe`: a MAY question (R4b-28, D6)
 * was run as {@link couldBe} by another job.
 */
export type SolveSwitch = "widen" | "defaults" | "closedWorld" | "couldBe";

/**
 * `yes` / `no` / `unknown` as `Verdict` has them; `both` when the question's claim and its denial both follow (the log
 * clashes on it); `beyond` when the question has a frame with no row; `refused` when the program is too large or Clingo
 * failed, with `english` saying so.
 */
export type SolveVerdict = "yes" | "no" | "unknown" | "both" | "beyond" | "refused";

export type Answer = {
  verdict: SolveVerdict;
  /** Reading ids behind the answer, in log order: `whyReply(because)`. */
  because: string[];
  switches: SolveSwitch[];
  /** Readings the program left out (a frame with no row): the answer is from the rest. */
  left: LeftOut[];
  english?: string;
};

export type Clash = {
  /** The `clash` atom's argument. */
  atom: string;
  /** A clash's readings after one removal pass, in log order. */
  readings: string[];
  switches: SolveSwitch[];
  english: string;
};

export type ClashResult = { clashes: Clash[]; left: LeftOut[]; refused?: string | undefined };

/** `more`: the search stopped at its limit, so there may be clashes it does not give. */
export type EveryClashResult = ClashResult & { more?: true };

// ── Explaining ──────────────────────────────────────────────────────────────

export type Context = { translation: Translation; options: SolveOptions; question?: string | undefined; open: Set<string> };

/** Reading ids with an open rule (row 9): an answer through one under `switch(defaults)` used the defaults. */
export function openReadings(program: string): Set<string> {
  const out = new Set<string>();
  for (const m of program.matchAll(/switch\(defaults\), on\(("(?:[^"\\]|\\.)*")\)/g)) out.add(unquote(m[1]!));
  return out;
}

/**
 * `fired` ids of generic rules that are not readings: a requirement's permission (R2-8), an act against a ban (R2-9), a
 * ban's denied permission (permission-consent.md#permission), a place below the top's denied top (D22), the act an
 * ability is of (row 61), what *always* and *never* say of a stage (row 72), what says *not always* (row 111), who an act puts at a place, and who is near for being at it (row 92).
 */
const GENERIC_IDS = new Set(["requires", "against", "bans", "place", "able", "stage", "often", "placed", "looser"]);

/** Walk from conclusions back through `fired` and `used` to the readings that produced them. */
export function explain(model: Model, start: readonly string[], ctx: Context): { because: string[]; switches: SolveSwitch[] } {
  const ids = new Set<string>();
  const switches = new Set<SolveSwitch>();
  const seen = new Set<string>();
  const queue = [...start];
  while (queue.length) {
    const c = queue.pop()!;
    if (seen.has(c)) continue;
    seen.add(c);
    const by = model.fired.get(c) ?? [];
    if (!by.length) {
      const inner = negOf(c);
      if (ctx.options.closedWorld && inner && model.candidate.has(inner) && !model.holds.has(inner)) switches.add("closedWorld");
    }
    for (const id of by) {
      if (id === "widen") switches.add("widen");
      else if (GENERIC_IDS.has(id)) {
        // A generic rule (R2-8, R2-9): no reading of its own; its premises name them.
      } else if (id !== ctx.question) {
        ids.add(readingOf(id));
        if (ctx.options.defaults && ctx.open.has(id)) switches.add("defaults");
      }
      queue.push(...(model.used.get(`${id}|${c}`) ?? []));
    }
  }
  const order = ctx.translation.readings;
  const because = [...ids].sort((a, b) => order.indexOf(a) - order.indexOf(b));
  return { because, switches: (["widen", "defaults", "closedWorld"] as const).filter((s) => switches.has(s)) };
}

/** The held grant or demand a ban's say word (its arguments) meets, each term wrapped by `w`. */
function sayMet(model: Model, args: readonly string[], w: (t: string) => string): string | undefined {
  const acts = [args[5]!, ...(model.fits.get(args[5]!) ?? [])];
  return [VOWEL.open, VOWEL.back].flatMap((a) => acts.map((t) => w(`say(${[...args.slice(0, 3), a, args[4], t, ...args.slice(6)].join(",")})`))).find((t) => model.holds.has(t));
}

/** The conclusions a `clash` atom rests on. */
export function clashPremises(model: Model, atom: string): string[] {
  const { name, args } = splitAtom(atom);
  // R2-2: inside one holder's view, the view and its denial (or a view the denied term fits).
  if (name === "view" && args.length === 2) {
    const [h, p] = args as [string, string];
    // R4a-13: a ban and the grant or demand it meets, inside one holder's view.
    const said = splitAtom(p);
    if (said.name === "say" && said.args[3] === VOWEL.close) {
      const other = sayMet(model, said.args, (t) => `view(${h},${t})`);
      return other ? [atom, other] : [atom];
    }
    const denial = `view(${h},neg(${p}))`;
    if (model.holds.has(atom) && model.holds.has(denial)) return [atom, denial];
    const met = (model.fits.get(p) ?? []).map((t) => `view(${h},${t})`).find((t) => model.holds.has(t));
    return met ? [denial, met] : [atom];
  }
  // R2-7: a ban and the grant or demand it meets, with the same party, part, reach and ending.
  if (name === "say" && args[3] === VOWEL.close) {
    const other = sayMet(model, args, (t) => t);
    return other ? [atom, other] : [atom];
  }
  // R4c decision 1, R4c-2 (D17): a rank one way and the other, or a closed tie and the rank it meets.
  if (name === "more" && args.length === 3) return [atom, `more(${args[0]},${args[2]},${args[1]})`];
  if (name === "tie" && args.length === 4) return [atom, `more(${args[0]},${args[1]},${args[2]})`];
  // Row 61: *can never* against *can*, *can't for now* or *can't yet*, and *can't yet* against *can*, on one act.
  if (name === "able" && args.length === 2 && (args[0] === VOWEL.close || args[0] === VOWEL.front)) {
    const other =
      (args[0] === VOWEL.close ? [VOWEL.open, VOWEL.back, VOWEL.front] : [VOWEL.open]).map((v) => `able(${v},${args[1]})`).find((t) => model.holds.has(t)) ??
      // The act itself, or its quality, when a denied *can* keeps it from giving *can*.
      [args[1]!, ...[...model.holds].filter((q) => model.atoms.has(`asact(${q},${args[1]})`))].find((t) => model.holds.has(t));
    return other ? [atom, other] : [atom];
  }
  // D22: two places for one member on one scale.
  if (name === "place" && args.length === 3) {
    const other = [...model.holds].find((h) => {
      const p = splitAtom(h);
      return p.name === "place" && p.args[0] === args[0] && p.args[1] === args[1] && p.args[2] !== args[2];
    });
    return other ? [atom, other] : [atom];
  }
  const denial = `neg(${atom})`;
  if (model.holds.has(atom) && model.holds.has(denial)) return [atom, denial];
  // Row 34: a statement and a *no* to it, whose speaker says what holds instead.
  if (model.holds.has(atom) && model.holds.has(`corrected(${atom})`)) return [atom, `corrected(${atom})`];
  const met = model.holds.has(denial) ? (model.fits.get(atom) ?? []).find((p) => model.holds.has(p)) : undefined;
  // Otherwise a clash a reading derives itself: `notall(Id)` (row 4) or `none(Id)` (R1-2).
  return met ? [denial, met] : [atom];
}

// ── Filling ─────────────────────────────────────────────────────────────────

/** Where a blank sits in the question: the place {@link match} names (`z`, `d`, `b`, nested with `/`). */
export type BlankSite = string;

/**
 * One answer to a fill question: a term per blank, in question order, and the readings behind it, in log order. `person`:
 * the term as said, when one blank is filled by *I*, *you* or *we*, so a reply can say who that is.
 */
export type Filler = { at: BlankSite[]; term: string[]; because: string[]; person?: Term };

/**
 * `filled` lists the fillers; `unknown` when none is found, `nobody` under `closedWorld`. A `…er` question (existence,
 * R4c-11) answers `yes` (with `because`, no fillers), else `unknown`, `no` under `closedWorld`. `beyond` and `refused`
 * as {@link Answer} has them.
 */
export type FillVerdict = "filled" | "unknown" | "nobody" | "yes" | "no" | "beyond" | "refused";

export type FillAnswer = {
  verdict: FillVerdict;
  fillers: Filler[];
  /** Reading ids behind the answer, in log order: every filler's, or the existence's. */
  because: string[];
  switches: SolveSwitch[];
  left: LeftOut[];
  english?: string | undefined;
};

/** `possible`: brave, a filler that holds in some world; cautious (in every world) by default. */
export type FillOptions = SolveOptions & { possible?: boolean };

/**
 * A blank the fill job reads (R4c-10): an open blank `zar`, `zarx` for every member, `…er` for existence (R4c-11), or a
 * listed blank, `zazozon zalazun zar` (only the listed items fill it). Each sits in a role.
 */
type FillBlank = { at: BlankSite; term: Term; listed?: Term[]; existence: boolean };

/**
 * The question's blanks, or the part no fill row reads: a blank in another place or series (`zur`, `zor`, a blank inside
 * `derl` / `darl`: R4c decision 7). R4c-12: `gar` on a verbless claim asks what kind, from `isa` only; `ger`, whether it
 * is like anything, is existence over the same `isa` atoms (R4c-11).
 */
function fillBlanks(claim: Claim): FillBlank[] | { key: string } {
  const out: FillBlank[] = [];
  for (const [i, t] of claim.predicate.entries()) {
    if (t.kind !== "blank") continue;
    const family = t.word.family;
    const series = family?.kind === "joinMarker" ? family.series : undefined;
    if (claim.verb || (series !== SERIES.and && series !== SERIES.orExactlyOne)) return { key: `blank:${t.word.raw}` };
    out.push({ at: `predicate.${i}`, term: t, existence: series === SERIES.orExactlyOne });
  }
  for (const r of CLAIM_ROLES) {
    const t = claim.roles[r];
    if (t?.kind === "blank") {
      const family = t.word.family;
      const series = family?.kind === "joinMarker" ? family.series : undefined;
      if (series !== SERIES.and && series !== SERIES.orExactlyOne) return { key: `blank:${t.word.raw}` };
      out.push({ at: memberText("form.roleLetter", r), term: t, existence: series === SERIES.orExactlyOne });
    } else if (t?.kind === "list" && t.values["ending"] === ENDING.resume) {
      if (t.values["series"] !== SERIES.and || t.members.length < 2 || t.members.some((m) => m.kind === "blank")) return { key: `blank:${t.join?.raw ?? "list"}` };
      out.push({ at: memberText("form.roleLetter", r), term: t, listed: t.members, existence: false });
    }
  }
  const existence = out.filter((b) => b.existence).length;
  if (!out.length || (existence && existence !== out.length)) return { key: "blank" };
  return out;
}

/** A filler's spelled term: a thing by its word, through a pronoun's antecedent. */
function fillerText(term: Term): string {
  const t = throughAntecedent(term);
  switch (t.kind) {
    case "thing":
      return t.head.raw;
    case "number":
    case "quote":
    case "blank":
      return t.word.raw;
    case "literal":
      return t.payload;
    case "list":
      return t.members.map(fillerText).join(" ");
    case "speaker":
    case "listener":
    case "we":
    case "pronoun":
      return t.word.raw;
    case "clause":
      return claimText(t.reading.claim);
    default:
      return assertNever(t, "filler term");
  }
}

const roleClaim = (t: Term): Claim => ({ roles: { subject: t }, predicate: [], details: [] });

/** Whether a term is a name, which the log needs no claim about to know there is one. */
const isNamedThing = (t: Term): boolean => {
  const said = throughAntecedent(t);
  return said.kind === "thing" && !!said.named;
};

/** Where a term's word sits in its sentence. */
function termAt(term: Term): number {
  const t = throughAntecedent(term);
  if (t.kind === "thing") return t.head.at ?? 0;
  if (t.kind === "list") return Math.min(...t.members.map(termAt));
  return "word" in t ? (t.word.at ?? 0) : 0;
}

/**
 * A clause filler (*why*, R4c-13) spelled: its claim's terms in sentence order, a list with the join that closes it, so
 * that *Azozon doesn't walk* keeps its `vul`; joined clauses with the join between them.
 */
function claimText(claim: Claim): string {
  const { clauses } = claim;
  // A join is printed as the blank it is by itself, by the one function that prints a filler's words.
  const joined = (join: LexWord | undefined): string[] => (join ? [fillerText({ kind: "blank", word: join })] : []);
  if (clauses?.kind === "list") return clauses.members.flatMap((m, i) => [...(i ? joined(clauses.join) : []), fillerText(m)]).join(" ");
  return [claim.verb, ...Object.values(claim.roles), ...claim.predicate]
    .filter((t): t is Term => t !== undefined)
    .sort((a, b) => termAt(a) - termAt(b))
    .map((t) => (t.kind === "list" ? t.parts.flatMap((p) => [...p.members.map(fillerText), ...joined(p.join)]).join(" ") : fillerText(t)))
    .join(" ");
}

/**
 * R4c-13 (D10, fill-ask-jobs.md#why): `thahum blar`, *why?*, a *because* hinge hosting the blank `blar`. Other condition
 * words with `blar` (*what for?*, *under what condition?*) wait for their rows.
 */
const whyFrame = (question: Reading): Reading["frames"][number] | undefined =>
  question.frames.find((f) => f.key === "overlay:clause_hinge:stance" && /^because(\.|$)/.test(f.values["gloss"] ?? "") && f.hosted?.kind === "blank" && f.hosted.word.family?.kind === "joinMarker" && f.hosted.word.family.series === SERIES.and);

/**
 * The fill job (R4c-9 to R4c-11, D10; questions.md#fill-ask, #fill-all, fill-ask-roles.md#fill-ask-arity): what fills
 * each blank of a fill question. The log is solved (cautious: atoms in every clash-free world; `possible`: in some), and
 * each `holds` atom is matched against the question by {@link match}, each blank binding the term in its place, so the
 * fillers a universal, a hinge or a list gives come from the solved atoms. Several fillers are all listed (D10), as
 * tuples in the blanks' order for fill-all. A filler source is one more loop over the model here.
 */
export async function fill(log: Pick<Log, "readings">, written: Reading, options: FillOptions = {}): Promise<FillAnswer> {
  // The blanks are the normal question's terms, which the program and the match read (normalQuestion).
  const question = normalQuestion(written);
  const out = (verdict: FillVerdict, rest: Partial<FillAnswer> = {}): FillAnswer => ({ verdict, fillers: [], because: [], switches: [], left: [], ...rest });
  const force = question.frames.find((f) => f.family === "force" && f.values["ask"] === "fillAsk");
  if (!force) return out("beyond", { left: [{ reading: question.id, construction: "fillAsk", reason: "notFillAsk" }], english: "That is not a fill question." });
  // A question's own MAY asks what could fill it (R4b-28): the job runs brave.
  const may = question.frames.some((f) => questionMay(question, f));
  const possible = !!options.possible || may;
  // R4c-13: a *why* frame is the fill job's; the question is asked without it, and its blank binds a cause's condition.
  const whyF = whyFrame(question);
  const asking = whyF ? { ...question, frames: question.frames.filter((f) => f !== whyF) } : question;
  const frame = framesBesideAsk(asking).find((f) => f.key !== "slot:newMember");
  if (frame) return out("beyond", { left: [{ reading: question.id, construction: frame.construction, key: frame.key, reason: "noRow" }] });
  const found0 = fillBlanks(question.claim);
  // A why question fills only its condition: a blank in the claim too is beyond.
  const found1 = whyF ? (Array.isArray(found0) ? { key: "blank" } : []) : found0;
  if (!Array.isArray(found1)) return out("beyond", { left: [{ reading: question.id, construction: "fillAsk", key: found1.key, reason: "noRow" }] });
  const p = prepare({ ...log, readings: log.readings.filter((r) => r !== question && r !== written) }, asking, options, false, new Set(found1.map((b) => b.term)));
  if (!p.ok) return out(p.answer.verdict === "refused" ? "refused" : "beyond", { left: p.answer.left, english: p.answer.english });
  const blanks = found1.map((b) => ({ ...b, term: p.partOf(b.term) }));
  const left = p.translation.left;
  const big = tooLarge(p.program, options);
  if (big) return out("refused", { left, english: big });
  const run = await inWorlds(p.program, possible ? "brave" : "cautious");
  if (!run.ok) return out("refused", { left, english: run.why });
  // In a closed world whoever a claim could be so of in no world is denied it, named in a claim about it or not.
  const other = options.closedWorld && p.negated ? await inWorlds(p.program, possible ? "cautious" : "brave") : undefined;
  if (other && !other.ok) return out("refused", { left, english: other.why });
  const model = new Model(run.atoms);
  // The question with each listed blank as one open blank; its bindings are kept only among the listed items.
  let asked: Claim = askedAlone(p.translation, { ...p.claim!, roles: { ...p.claim!.roles } });
  const open = new Map<FillBlank, Term>();
  for (const b of blanks) {
    if (!b.listed) continue;
    const list = b.term as Extract<Term, { kind: "list" }>;
    const blank: Term = { kind: "blank", word: list.join! };
    asked = putTerm(asked, b.at, list, blank);
    open.set(b, blank);
  }
  const querySite = p.translation.site(p.qid!);
  const found: FoundFillers = new Map();
  const switches = new Set<SolveSwitch>();
  const into: Filling = { options, querySite, readings: new Map(allReadings(log.readings).map((r) => [r.id, r])), blanks: blanks.map((b) => ({ ...b, blank: open.get(b) ?? b.term })), found, switches };
  if (whyF) whyFillers(model, p, asked, into);
  else claimFillers(model, p, asked, into, !!p.negated);
  if (other?.ok) unsaidFillers(model, new Model(other.atoms), p, asked, into);
  // *No dog walks* says of no dog that there is one, which is all `…er` asks (*is there anyone who doesn't walk?*).
  if (p.negated && blanks[0]?.existence) {
    const known = new Set([...p.translation.individuals.values()].map(throughAntecedent));
    for (const [key, { terms }] of found) if (terms.some((t) => throughAntecedent(t).kind === "thing" && !isNamedThing(t) && !known.has(throughAntecedent(t)))) found.delete(key);
  }
  // *Who sees the big dog?* names no one until the dog is said to be big.
  const beside = apartHeld(model, p);
  if (!beside) found.clear();
  const order = p.translation.readings;
  const rank = (ids: string[]): number => Math.min(...ids.map((id) => order.indexOf(id)), Infinity);
  // A list bound whole, whose members each fill the blank too (an *and* list's claim beside its members'), gives way to them.
  const spelled = new Set([...found.values()].map((f) => f.filler.term.join("\u0000")));
  // Someone nobody names (`zar`, `zor`) is there, which is all `…er` asks, and is no answer to *who?*.
  const existence = !!blanks[0]?.existence;
  const thereIsOne = (t: Term): boolean => unnamedMember(t) || boundMember(t) || pickedMember(t);
  const listed = (terms: Term[]): boolean =>
    terms.some((t, i) => t.kind === "list" && !(existence && thereIsOne(t)) && t.members.every((m) => spelled.has(terms.map((x, j) => (j === i ? fillerText(m) : fillerText(x))).join("\u0000"))));
  const at = (terms: Term[]): number => {
    if (!terms[0]) return 0;
    const t = throughAntecedent(terms[0]);
    return t.kind === "thing" ? (t.head.at ?? 0) : 0;
  };
  const fillers: (Filler & { pos: number })[] = [];
  for (const { filler, start, terms } of found.values()) {
    if (listed(terms)) continue;
    const why = explain(model, [...start, ...(beside ?? [])], p.ctx);
    why.switches.forEach((s) => switches.add(s));
    fillers.push({ ...filler, because: why.because, pos: at(terms) });
  }
  // Log order of the readings behind each filler, then the filler's place in its sentence.
  fillers.sort((a, b) => rank(a.because) - rank(b.because) || a.pos - b.pos || a.term.join(" ").localeCompare(b.term.join(" ")));
  const because = [...new Set(fillers.flatMap((f) => f.because))].sort((a, b) => order.indexOf(a) - order.indexOf(b));
  const closed = !!options.closedWorld;
  if (closed && !fillers.length) switches.add("closedWorld");
  if (may) switches.add("couldBe");
  const used = (["widen", "defaults", "closedWorld", "couldBe"] as const).filter((s) => switches.has(s));
  if (existence) return out(fillers.length ? "yes" : closed ? "no" : "unknown", { because, switches: used, left });
  return out(fillers.length ? "filled" : closed ? "nobody" : "unknown", { fillers: fillers.map(({ pos: _, ...f }) => f), because, switches: used, left });
}

/** The fill job's state: the log's readings by id, its blanks, each as the `blank` the match reads (a listed one's too), and the fillers and switches found. */
type Filling = { options: FillOptions; querySite: TermSite; readings: ReadonlyMap<string, Reading>; blanks: readonly (FillBlank & { blank: Term })[]; found: FoundFillers; switches: Set<SolveSwitch> };

/** The claim with a term at a blank's place, and in whatever points back at it (*which of the two sees themself?*). */
function putTerm(claim: Claim, at: BlankSite, blank: Term, term: Term): Claim {
  const out = replaceTerm(claim, blank, term);
  const role = claimRoleOfCodeIn(at);
  for (const r of CLAIM_ROLES) {
    const t = out.roles[r];
    if (r === role) out.roles[r] = term;
    else if (t?.kind === "pronoun" && throughAntecedent(t) === blank) out.roles[r] = { ...t, antecedent: term };
  }
  return out;
}

/** What fills the blanks from each held claim, or with `denied` from each held denial, into `found`. */
function claimFillers(model: Model, p: Extract<Prepared, { ok: true }>, asked: Claim, into: Filling, denied: boolean): void {
  const { options, querySite, blanks, switches } = into;
  for (const held of model.holds) {
    const inner = negOf(held);
    if ((inner !== undefined) !== denied || namesElse(held) || !marked(model, p.translation, p.qid, { yes: [held], by: [], no: [] }).yes.length) continue;
    // What only a closed world denies is asked of everyone the log names (unsaidFillers).
    if (denied && options.closedWorld && !model.fired.get(held)?.length) continue;
    for (const source of sourcesOf(model, p.translation, held, inner ?? held)) {
      if (source.reading === p.qid) continue;
      const targetSite = p.translation.site(source.reading);
      const sites = { switches: { widen: !!options.widen }, lexicon: options.lexicon, querySite, targetSite, joins: true };
      const binding = denied ? deniedFill(asked, source.claim, blanks, sites) : match(asked, source.claim, { ...sites, groups: true });
      if (!binding) continue;
      const says = (binding.unsaid ?? []).map((u) => sayerOf(model, p, u, { options, querySite, targetSite }));
      if (!says.every((held) => held !== undefined)) continue;
      const terms = blanks.map((b) => binding.blanks.find((x) => x.blank === b.blank && x.at === b.at)?.term);
      if (!terms.every((t) => t !== undefined) || !blanks.every((b, i) => amongListed(b, terms[i]!, { lexicon: options.lexicon, querySite, targetSite }))) continue;
      addFiller(into, terms, [held, ...says], (person) => targetSite.person?.(person) ?? targetSite[person.kind] ?? "");
      binding.switches.forEach((s) => s === "widen" && switches.add("widen"));
    }
  }
}

/** Whether a term may fill a blank: any term an open one, and only its listed items a listed one. */
const amongListed = (b: FillBlank, term: Term, sites: MatchOptions): boolean => !b.listed || b.listed.some((item) => !!match(roleClaim(item), roleClaim(term), sites));

/** One more filler, or one more ground of one already found. One word names two people when two speakers say it, and each is an answer of its own (`who`). */
function addFiller({ blanks, found }: Filling, terms: Term[], start: string[], who: (person: PersonTerm) => string): void {
  const term = terms.map(fillerText);
  const said = terms.length === 1 ? throughAntecedent(terms[0]!) : undefined;
  const person = said && isPerson(said) ? said : undefined;
  const key = [...term, ...(person ? [who(person)] : [])].join("\u0000");
  const entry = found.get(key) ?? { filler: { at: blanks.map((b) => b.at), term, because: [], ...(person ? { person } : {}) }, start: [], terms };
  entry.start.push(...start);
  found.set(key, entry);
}

/**
 * Who fills a denied question in a closed world (*who doesn't walk?*): everyone the log speaks of whom no claim of
 * `other` says it of, the model of what could be so (with `possible`, of what is so in every world).
 */
function unsaidFillers(model: Model, other: Model, p: Extract<Prepared, { ok: true }>, asked: Claim, into: Filling): void {
  const { options, querySite, blanks, found, switches } = into;
  const site = p.translation.site(p.qid!);
  const so: Filling = { ...into, found: new Map(), switches: new Set() };
  claimFillers(other, p, asked, so, false);
  const everyone = [...p.translation.individuals].filter(([text]) => !/^(kind|ls|filled)\(/.test(text));
  for (const row of blanks.reduce<[string, Term][][]>((rows, _) => rows.flatMap((r) => everyone.map((one) => [...r, one])), [[]])) {
    const terms = row.map(([, t]) => t);
    const at = { lexicon: options.lexicon, querySite: site, targetSite: site };
    const same = (a: Term, b: Term): boolean => throughAntecedent(a) === throughAntecedent(b) || (fillerText(a) === fillerText(b) && !isPerson(throughAntecedent(a)) && !!match(roleClaim(a), roleClaim(b), at));
    if ([...so.found, ...found].some(([key, f]) => f.terms.every((t, i) => same(terms[i]!, t)) || (row.length === 1 && key.endsWith(`\u0000${row[0]![0]}`)))) continue;
    const fits = blanks.map((b, i) => (amongListed(b, terms[i]!, at) ? match(roleClaim(b.blank), roleClaim(terms[i]!), { ...at, joins: true }) : undefined));
    const says = fits.flatMap((f) => (f?.unsaid ?? []).map((u) => sayerOf(model, p, u, { options, querySite, targetSite: site })));
    if (!fits.every((f) => f !== undefined) || !says.every((held) => held !== undefined)) continue;
    addFiller(into, terms, says, () => row[0]![0]);
    switches.add("closedWorld");
  }
}

/**
 * What fills the blanks of a denied question (*who doesn't walk?*, joins.md#negation-u) from a denied claim: whoever it
 * has in each blank's place, where the question with them there says at least the claim, as a denial rules out. So *who
 * doesn't walk hastily?* takes Azozon from *Azozon doesn't walk*, and never the other way round.
 */
function deniedFill(asked: Claim, denied: Claim, blanks: readonly { at: BlankSite; blank: Term }[], sites: MatchOptions & { querySite: TermSite; targetSite: TermSite }): Binding | undefined {
  const { querySite, targetSite } = sites;
  const filled = blanks.flatMap(({ at, blank }) => {
    const term = denied.roles[claimRoleOfCode(at)];
    return term && term.kind !== "blank" ? [{ at, blank, term }] : [];
  });
  if (filled.length < blanks.length) return undefined;
  const whose = (t: Term): string | undefined => (filled.some((b) => b.term === t) && isPerson(t) ? (targetSite.person?.(t) ?? targetSite[t.kind]) : querySite.person?.(t));
  const claim = filled.reduce((c, b) => putTerm(c, b.at, b.blank, b.term), asked);
  const binding = match(denied, claim, { ...sites, joins: false, querySite: targetSite, targetSite: { ...querySite, person: whose } });
  // What the blank says of its filler (*which distributor doesn't walk?*) is said of them, and is no part of the denial.
  const said = filled.map((b) => match(roleClaim(b.blank), roleClaim(b.term), sites));
  return binding && said.every((s) => s !== undefined) ? { ...binding, blanks: filled, unsaid: said.flatMap((s) => s.unsaid ?? []) } : undefined;
}

/**
 * The held atom that says of a filler a detail its own claim leaves unsaid: *which distributor walks?* (`yel zar gwuzarul
 * vowurol.`) takes Alazun from *Alazun walks* only when another claim holds that calls Alazun a distributor. The matcher
 * compares one claim, and joining two is the solver's (interpreter.md#matching). Undefined when no such atom holds.
 */
function sayerOf(model: Model, p: Extract<ReturnType<typeof prepare>, { ok: true }>, unsaid: NonNullable<Binding["unsaid"]>[number], at: { options: FillOptions; querySite: TermSite; targetSite: TermSite }): string | undefined {
  const { lexicon } = at.options;
  const asked: Term = { ...unsaid.blank, details: [unsaid.detail] } as Term;
  return [...model.holds].find((held) => {
    const source = negOf(held) === undefined ? p.translation.terms.get(held) : undefined;
    if (!source || source.reading === p.qid) return false;
    const site = p.translation.site(source.reading);
    const bound = match(roleClaim(asked), source.claim, { lexicon, querySite: at.querySite, targetSite: site })?.blanks[0]?.term;
    return !!bound && !!match(roleClaim(unsaid.term), roleClaim(bound), { lexicon, querySite: at.targetSite, targetSite: site });
  });
}

/** A fill job's found fillers, by their spelled terms: the filler, the atoms it starts from, and its bound terms. */
type FoundFillers = Map<string, { filler: Filler; start: string[]; terms: Term[] }>;

/**
 * R4c-13: *why* binds C from each held `cause(C, Out)` whose Out fits the question's claim, into `found`; a met *if*
 * gives none. A denied C is spelled as its sentence denies it (*because Azozon doesn't walk*).
 */
function whyFillers(model: Model, p: Extract<Prepared, { ok: true }>, asked: Claim, into: Filling): void {
  const { options, querySite, readings, found, switches } = into;
  for (const held of model.holds) {
    const { name: link, args } = splitAtom(held);
    if (link !== "cause" || args.length !== 2) continue;
    const [inner, denied] = args.map((a) => negOf(a!));
    if (!!denied !== !!p.negated) continue;
    const [outcome] = sideSources(model, p.translation, held, denied ?? args[1]!);
    const condition = sideSources(model, p.translation, held, inner ?? args[0]!)[0] ?? p.translation.denials.get(args[0]!);
    if (!outcome || !condition || outcome.reading === p.qid) continue;
    const sites = { switches: { widen: !!options.widen }, lexicon: options.lexicon };
    const targetSite = p.translation.site(outcome.reading);
    // *Why doesn't Ahelan sit hastily?* is asked of *Ahelan doesn't sit*, as a denial rules out what says at least its claim.
    const binding = denied ? match(outcome.claim, asked, { ...sites, querySite: targetSite, targetSite: querySite }) : match(asked, outcome.claim, { ...sites, querySite, targetSite });
    if (!binding) continue;
    const said = inner === undefined ? condition.claim : readings.get(condition.reading)?.claim;
    const term = [claimText(said ?? condition.claim)];
    const entry = found.get(term[0]!) ?? { filler: { at: [frontText(HOSTED)], term, because: [] }, start: [], terms: [] };
    entry.start.push(held);
    found.set(term[0]!, entry);
    binding.switches.forEach((s) => s === "widen" && switches.add("widen"));
  }
}

/** The program with only the given readings switched on. */
function only(program: string, keep: ReadonlySet<string>): string {
  return program
    .split("\n")
    .filter((line) => {
      const m = /^on\(("(?:[^"\\]|\\.)*")\)\.$/.exec(line);
      return !m || keep.has(unquote(m[1]!));
    })
    .join("\n");
}

// ── Clashes ─────────────────────────────────────────────────────────────────

/** The reading ids the program switches on (`on("…").` facts), in program order. */
function switchIds(program: string): string[] {
  return [...program.matchAll(/^on\(("(?:[^"\\]|\\.)*")\)\.$/gm)].map((m) => unquote(m[1]!));
}

/**
 * A re-solve over the readings' switch atoms (Sketch, naming a clash: clashes under choices). A set of readings is
 * consistent when some world of it has no `clash` atom; every call is one plain program, so it runs on Clingo 5 and 6.
 */
class Resolver {
  runs = 0;
  failed?: string;
  /** Whether {@link allClashes} stopped at its limit with nodes left to walk. */
  stopped = false;
  private readonly memo = new Map<string, boolean>();

  constructor(
    readonly program: string,
    readonly order: readonly string[],
  ) {}

  private key(set: ReadonlySet<string>): string {
    return this.order.filter((id) => set.has(id)).join(" ");
  }

  /** Whether some world of the given readings has no clash. A failed run counts as consistent and is kept in `failed`. */
  async consistent(set: ReadonlySet<string>): Promise<boolean> {
    const key = this.key(set);
    const known = this.memo.get(key);
    if (known !== undefined) return known;
    this.runs++;
    const r = await call(`${only(this.program, set)}\n:- clash(P).`, 1, []);
    const ok = r.ok ? !r.unsat : true;
    if (!r.ok) this.failed ??= r.why;
    this.memo.set(key, ok);
    return ok;
  }

  /**
   * QuickXplain (Junker): a smallest clash among `candidates` given the `background` readings, which stay on and are
   * not returned. Undefined when background and candidates together are consistent; empty when the background alone
   * clashes.
   */
  async quickXplain(background: readonly string[], candidates: readonly string[]): Promise<string[] | undefined> {
    if (await this.consistent(new Set([...background, ...candidates]))) return undefined;
    if (!candidates.length) return [];
    const qx = async (b: readonly string[], d: readonly string[], c: readonly string[]): Promise<string[]> => {
      if (d.length && !(await this.consistent(new Set(b)))) return [];
      if (c.length === 1) return [...c];
      const half = Math.ceil(c.length / 2);
      const [c1, c2] = [c.slice(0, half), c.slice(half)];
      const d2 = await qx([...b, ...c1], c1, c2);
      const d1 = await qx([...b, ...d2], d2, c1);
      return [...d1, ...d2];
    };
    const found = await qx(background, [], candidates);
    return this.order.filter((id) => found.includes(id));
  }

  /**
   * Every smallest clash, by Reiter's hitting-set tree over {@link quickXplain}: each clash found is broken by giving up
   * one of its readings at a time, until what is left is consistent. Stops after `limit` nodes.
   */
  async allClashes(limit = 256): Promise<string[][]> {
    const found: string[][] = [];
    const fixes: Set<string>[] = [];
    const seen = new Set<string>();
    const queue: Set<string>[] = [new Set()];
    for (let nodes = 0; queue.length && nodes < limit; nodes++) {
      const removed = queue.shift()!;
      const key = this.key(removed);
      if (seen.has(key)) continue;
      seen.add(key);
      if (fixes.some((f) => [...f].every((id) => removed.has(id)))) continue;
      let clash = found.find((c) => c.every((id) => !removed.has(id)));
      if (!clash) {
        clash = await this.quickXplain([], this.order.filter((id) => !removed.has(id)));
        if (clash === undefined) {
          fixes.push(removed);
          continue;
        }
        found.push(clash);
      }
      for (const id of clash) queue.push(new Set([...removed, id]));
    }
    this.stopped = queue.length > 0;
    return found;
  }
}

/** A clash's switches and atom, from one run of its readings alone: a clash atom true in every world, else in some. */
async function describe(readings: readonly string[], p: Extract<Prepared, { ok: true }>): Promise<{ atom: string; switches: SolveSwitch[] }> {
  const program = only(p.program, new Set([...readings, ...(p.qid ? [p.qid] : [])]));
  for (const mode of ["cautious", "brave"] as const) {
    const run = await consequences(program, mode);
    if (!run.ok) continue;
    const model = new Model(run.atoms);
    const atom = model.clash[0];
    if (atom !== undefined) return { atom, switches: explain(model, clashPremises(model, atom), p.ctx).switches };
  }
  return { atom: "", switches: [] };
}

/** *These cannot all hold*; a clash inside one holder's view names the holder (R2-2: *In Azozon's view …*). */
function clashEnglish(atom: string, readings: readonly string[], translation: Translation): string {
  const { name, args } = splitAtom(atom);
  const holder = name === "view" ? translation.holders.get(args[0]!) : undefined;
  return `${holder ? `In ${holder} view these` : "These"} cannot all hold: ${readings.join(", ")}.`;
}

function sortClashes(out: Clash[], order: readonly string[]): Clash[] {
  const rank = (c: Clash): number[] => c.readings.map((r) => order.indexOf(r));
  return out.sort((a, b) => {
    const [x, y] = [rank(a), rank(b)];
    for (let i = 0; i < Math.min(x.length, y.length); i++) if (x[i] !== y[i]) return x[i]! - y[i]!;
    return x.length - y.length;
  });
}

/** One world, whose atoms are `atoms`: each `clash` atom true in it, with the readings the `fired` walk names, shrunk by one removal pass. */
async function clashesOneWorld(p: Extract<Prepared, { ok: true }>, atoms: readonly string[]): Promise<ClashResult> {
  const model = new Model(atoms);
  const out: Clash[] = [];
  const sets = new Set<string>();
  for (const atom of model.clash) {
    const why = explain(model, clashPremises(model, atom), p.ctx);
    let keep = new Set(why.because);
    const still = async (set: Set<string>): Promise<boolean> => {
      const r = await consequences(only(p.program, set), "cautious");
      return r.ok && new Model(r.atoms).clash.includes(atom);
    };
    if (await still(keep)) {
      for (const id of why.because) {
        const trial = new Set([...keep].filter((r) => r !== id));
        if (await still(trial)) keep = trial;
      }
    }
    const readings = why.because.filter((r) => keep.has(r));
    const key = readings.join(" ");
    if (sets.has(key)) continue;
    sets.add(key);
    out.push({ atom, readings, switches: why.switches, english: clashEnglish(atom, readings, p.translation) });
  }
  return { clashes: sortClashes(out, p.translation.readings), left: p.translation.left };
}

/** The smallest clashes among the readings `ids`, by re-solving with the switch atoms free (QuickXplain under a hitting-set tree). */
async function clashesUnderChoices(p: Extract<Prepared, { ok: true }>, ids: readonly string[]): Promise<EveryClashResult> {
  const resolver = new Resolver(p.program, ids);
  const sets = await resolver.allClashes();
  if (resolver.failed) return { clashes: [], left: p.translation.left, refused: resolver.failed };
  const out: Clash[] = [];
  for (const readings of sets) {
    const { atom, switches } = await describe(readings, p);
    out.push({ atom, readings, switches, english: clashEnglish(atom, readings, p.translation) });
  }
  return { clashes: sortClashes(out, p.translation.readings), left: p.translation.left, ...(resolver.stopped ? { more: true } : {}) };
}

/**
 * What clashes. When the program has one world: each `clash` atom true in it, with the readings the `fired` walk
 * names, shrunk by one removal pass (a reading whose loss leaves the same clash is dropped), so a fact derived two ways
 * does not keep a reading the clash does not need. When it has several (an open rule's choice, a closed-world loop), a
 * set of readings clashes when none of its worlds is free of `clash` atoms, and each smallest such set is found by
 * re-solving with the switch atoms free (S1-1). Clashes with the same readings are given once.
 */
export async function clashes(log: Pick<Log, "readings">, options: SolveOptions = {}): Promise<ClashResult> {
  const p = prepare(log, undefined, options);
  if (!p.ok) return { clashes: [], left: p.answer.left, refused: p.answer.english };
  const big = tooLarge(p.program, options);
  if (big) return { clashes: [], left: p.translation.left, refused: big };
  const world = await oneWorld(p.program);
  if (world === "several") return clashesUnderChoices(p, switchIds(p.program));
  return world.ok ? clashesOneWorld(p, world.atoms) : { clashes: [], left: p.translation.left, refused: world.why };
}

/**
 * Every smallest clash among the readings `among`, with the rest of the log switched off. {@link clashes} gives one set
 * for a `clash` atom of a one-world log, so two sets that rest on the same atom (a claim made twice, then denied) show as
 * one; here each is found. The whole log is read, so a pronoun of `among` keeps its noun in a reading left out.
 */
export async function everyClash(log: Pick<Log, "readings">, among: ReadonlySet<string>, options: SolveOptions = {}): Promise<EveryClashResult> {
  const p = prepare(log, undefined, options);
  if (!p.ok) return { clashes: [], left: p.answer.left, refused: p.answer.english };
  const big = tooLarge(p.program, options);
  if (big) return { clashes: [], left: p.translation.left, refused: big };
  return clashesUnderChoices(p, switchIds(p.program).filter((id) => among.has(id)));
}

export type GiveUpResult = {
  /** A smallest set of readings whose removal leaves a world with no clash, in log order; empty when nothing clashes. */
  giveUp: string[];
  english?: string | undefined;
  left: LeftOut[];
  refused?: string | undefined;
};

/**
 * A smallest set to give up (Sketch, naming a clash): one optimization run with every reading's switch atom free,
 * forbidding a `clash` atom and keeping as many readings as it can. The readings left out take one from every clash.
 */
export async function giveUp(log: Pick<Log, "readings">, options: SolveOptions = {}): Promise<GiveUpResult> {
  const p = prepare(log, undefined, options);
  if (!p.ok) return { giveUp: [], left: p.answer.left, refused: p.answer.english };
  const ids = switchIds(p.program);
  const free = only(p.program, new Set());
  const program = [free, `{ ${ids.map((id) => `on(${JSON.stringify(id)})`).join("; ")} }.`, ":- clash(P).", ...ids.map((id) => `:~ not on(${JSON.stringify(id)}). [1@0,${JSON.stringify(id)}]`)].join("\n");
  const big = tooLarge(program, options);
  if (big) return { giveUp: [], left: p.translation.left, refused: big };
  const r = await call(program, 0, ["--opt-mode=opt", "--quiet=1"]);
  if (!r.ok) return { giveUp: [], left: p.translation.left, refused: r.why };
  if (r.unsat) return { giveUp: [], left: p.translation.left, refused: "The solver found no world, even with every reading given up." };
  const kept = new Set((r.witnesses.at(-1) ?? []).filter((a) => a.startsWith("on(")).map((a) => unquote(splitAtom(a).args[0]!)));
  const out = ids.filter((id) => !kept.has(id));
  return { giveUp: out, english: out.length ? `Giving up ${out.join(", ")} resolves every clash.` : undefined, left: p.translation.left };
}

export type WhyNotResult = {
  /** The smallest clash the claim joins: the log's readings in it (the claim itself left out), or none when it fits. */
  clash?: Clash;
  left: LeftOut[];
  /** `beyond` when the claim has a frame with no row, as {@link follows} has it. */
  verdict?: "beyond";
  refused?: string | undefined;
};

/**
 * *Why not?* (Sketch, naming a clash): the claim joins the log as one more reading, switched on, and the reply is the
 * smallest clash it joins, found by QuickXplain with the claim as background: one reason, which is what a reply needs.
 * When the log clashes on its own, the hitting-set tree finds every clash and the smallest one with the claim is given.
 */
export async function whyNot(log: Pick<Log, "readings">, claim: Reading | Claim, options: SolveOptions = {}): Promise<WhyNotResult> {
  const p = prepare(log, claim, options, true);
  if (!p.ok) return p.answer.verdict === "beyond" ? { left: p.answer.left, verdict: "beyond" } : { left: p.answer.left, refused: p.answer.english };
  const big = tooLarge(p.program, options);
  if (big) return { left: p.translation.left, refused: big };
  const ids = switchIds(p.program);
  const resolver = new Resolver(p.program, ids);
  const rest = ids.filter((id) => id !== p.qid);
  let found: string[] | undefined;
  if (await resolver.consistent(new Set(rest))) found = await resolver.quickXplain([p.qid!], rest);
  else {
    // The log clashes already: a clash without the claim is not one it joins, so walk them all and keep the claim's.
    const joined = (await resolver.allClashes()).filter((c) => c.includes(p.qid!)).sort((a, b) => a.length - b.length);
    found = joined[0]?.filter((id) => id !== p.qid);
  }
  if (resolver.failed) return { left: p.translation.left, refused: resolver.failed };
  if (found === undefined) return { left: p.translation.left };
  const { atom, switches } = await describe(found, p);
  const english = found.length ? `That cannot hold with ${found.join(", ")}.` : "That cannot hold on its own.";
  return { clash: { atom, readings: found, switches, english }, left: p.translation.left };
}

// ── What stands ─────────────────────────────────────────────────────────────

/** R2-13: grounded by default; credulous and skeptical acceptance over stable or preferred extensions. */
export type Semantics = "grounded" | "stable" | "preferred";

export type StandsOptions = SolveOptions & { semantics?: Semantics | undefined };

/** `in`: accepted (grounded, or skeptically); `out`: attacked by a reading that is in; `undec`: neither. */
export type Label = "in" | "out" | "undec";

export type Standing = {
  reading: string;
  label: Label;
  /** In some extension (brave): under grounded, the same as `in`. */
  credulous: boolean;
};

/** What stands in a log: each reading's label, the attacks between readings, and the extensions (solver.md#what-stands). */
export type StandsResult = {
  /** The semantics the labels were computed under. */
  semantics: Semantics;
  /** Each translated reading, in log order. */
  stands: Standing[];
  /** `[attacker, attacked]`, in log order. */
  attacks: [string, string][];
  /** The extensions, each in log order: one under grounded; at most {@link MAX_EXTENSIONS} under stable or preferred. */
  extensions: string[][];
  /** The labels in one line: the readings standing, out, and undecided. */
  english?: string;
  /** Readings the program left out (a frame with no row): the result is from the rest. */
  left: LeftOut[];
  /** Why the solver gave no result (a program too large, a Clingo failure); the lists are then empty. */
  refused?: string | undefined;
};

/** The extensions `stands` lists under stable or preferred; acceptance comes from brave and cautious runs, not this list. */
export const MAX_EXTENSIONS = 64;

/**
 * R2-12: the attack relation, added to the log's program. Arguments are the log's readings; the readings whose `fired`
 * gives a clash's two sides rebut each other, both ways. A conclusion of a generic rule (a requirement's permission, a
 * ban's denial, an act against a ban, a compound's head) is the readings' behind its premises.
 */
const ATTACKS = [
  "% What stands (docs/meta/solver.md, what stands): who fired a conclusion, and rebut on each clash's two sides.",
  "gen_rule(requires). gen_rule(against). gen_rule(bans). gen_rule(place). gen_rule(widen).",
  "src(A, C) :- fired(A, C), on(A).",
  "src(A, C) :- fired(G, C), gen_rule(G), used(G, C, P), src(A, P).",
  "rebut(A, B) :- src(A, P), src(B, neg(P)), not apart(P, P).",
  "rebut(A, B) :- src(A, P), src(B, neg(Q)), fits(Q, P), not apart(Q, P).",
  "rebut(A, B) :- src(A, view(H, P)), src(B, view(H, neg(P))).",
  "rebut(A, B) :- src(A, view(H, P)), src(B, view(H, neg(Q))), fits(Q, P).",
  "rebut(A, B) :- src(A, notall(K)), used(A, notall(K), P), src(B, P).",
  "rebut(A, B) :- src(A, none(A)), used(A, none(A), P), src(B, P).",
  "% D13 (R4b-23): always possible against never, plain and in the fits form.",
  "rebut(A, B) :- src(A, always(may(P))), src(B, never(P)).",
  "rebut(A, B) :- src(A, always(may(P))), src(B, never(Q)), fits(Q, P).",
  "% Row 72: never against what used to be so, or has stopped.",
  "rebut(A, B) :- used(stage, never(P), Q), src(A, Q), src(B, never(P)).",
  "% R4a-2, R4a-3: the same inside a holder's view.",
  "rebut(A, B) :- src(A, view(H, notall(K))), used(A, view(H, notall(K)), P), src(B, P).",
  "rebut(A, B) :- src(A, view(H, none(A))), used(A, view(H, none(A)), P), src(B, P).",
  "att(A, B) :- rebut(A, B).",
  "att(B, A) :- rebut(A, B).",
].join("\n");

/** ASPARTIX's order over the arguments (Egly, Gaggl, Woltran 2010), for encodings with no conditional literals. */
const ORDER = [
  "lt(X, Y) :- arg(X), arg(Y), X < Y.",
  "nsucc(X, Z) :- lt(X, Y), lt(Y, Z).",
  "succ(X, Y) :- lt(X, Y), not nsucc(X, Y).",
  "ninf(X) :- lt(Y, X).",
  "nsup(X) :- lt(X, Y).",
  "inf(X) :- not ninf(X), arg(X).",
  "sup(X) :- not nsup(X), arg(X).",
];

/** The ASPARTIX encodings: grounded (`ground.dl`), stable (`stable.dl`), preferred by saturation (`prefex.dl`). */
const ENCODINGS: Record<Semantics, string[]> = {
  grounded: [
    ...ORDER,
    "defended_upto(X, Y) :- inf(Y), arg(X), not att(Y, X).",
    "defended_upto(X, Y) :- inf(Y), in(Z), att(Z, Y), att(Y, X).",
    "defended_upto(X, Y) :- succ(Z, Y), defended_upto(X, Z), not att(Y, X).",
    "defended_upto(X, Y) :- succ(Z, Y), defended_upto(X, Z), in(V), att(V, Y), att(Y, X).",
    "defended(X) :- sup(Y), defended_upto(X, Y).",
    "in(X) :- defended(X).",
  ],
  stable: [
    "in(X) :- not out(X), arg(X).",
    "out(X) :- not in(X), arg(X).",
    ":- in(X), in(Y), att(X, Y).",
    "defeated(X) :- in(Y), att(Y, X).",
    ":- out(X), not defeated(X).",
  ],
  preferred: [
    "in(X) :- not out(X), arg(X).",
    "out(X) :- not in(X), arg(X).",
    ":- in(X), in(Y), att(X, Y).",
    "defeated(X) :- in(Y), att(Y, X).",
    "not_defended(X) :- att(Y, X), not defeated(Y).",
    ":- in(X), not_defended(X).",
    ...ORDER,
    "inN(X) :- in(X).",
    "inN(X) | outN(X) :- out(X).",
    "eq_upto(Y) :- inf(Y), in(Y), inN(Y).",
    "eq_upto(Y) :- inf(Y), out(Y), outN(Y).",
    "eq_upto(Y) :- succ(Z, Y), in(Y), inN(Y), eq_upto(Z).",
    "eq_upto(Y) :- succ(Z, Y), out(Y), outN(Y), eq_upto(Z).",
    "eq :- sup(Y), eq_upto(Y).",
    "undefeated_upto(X, Y) :- inf(Y), outN(X), outN(Y).",
    "undefeated_upto(X, Y) :- inf(Y), outN(X), not att(Y, X).",
    "undefeated_upto(X, Y) :- succ(Z, Y), undefeated_upto(X, Z), outN(Y).",
    "undefeated_upto(X, Y) :- succ(Z, Y), undefeated_upto(X, Z), not att(Y, X).",
    "undefeated(X) :- sup(Y), undefeated_upto(X, Y).",
    "spoil :- eq.",
    "spoil :- inN(X), inN(Y), att(X, Y).",
    "spoil :- inN(X), outN(Y), att(Y, X), undefeated(Y).",
    "inN(X) :- spoil, arg(X).",
    "outN(X) :- spoil, arg(X).",
    ":- not spoil.",
  ],
};

/** The `in(..)` arguments of a witness. */
const ins = (atoms: readonly string[]): Set<string> => new Set(atoms.filter((a) => a.startsWith("in(")).map((a) => unquote(splitAtom(a).args[0]!)));

/**
 * What stands (R2-12, R2-13): each reading labelled `in`, `out` or `undec`. The attacks come from one run of the log's
 * program with {@link ATTACKS} (brave, so under choices an attack in any world counts); the `att` facts then feed an
 * ASPARTIX encoding in a second run. Grounded by default; under `stable` or `preferred`, `in` is skeptical (cautious) and
 * `credulous` brave. With every attack mutual, grounded is exactly the unattacked readings.
 */
export async function stands(log: Pick<Log, "readings">, options: StandsOptions = {}): Promise<StandsResult> {
  const semantics = options.semantics ?? "grounded";
  const empty = (left: LeftOut[], refused?: string): StandsResult => ({ semantics, stands: [], attacks: [], extensions: [], left, refused });
  const p = prepare(log, undefined, options);
  if (!p.ok) return empty(p.answer.left, p.answer.english);
  const first = `${p.program}\n${ATTACKS}\n`;
  const big = tooLarge(first, options);
  if (big) return empty(p.translation.left, big);
  const ids = switchIds(p.program);
  const order = (id: string): number => ids.indexOf(id);
  const run = await consequences(first, "brave");
  if (!run.ok) return empty(p.translation.left, run.why);
  // An answer before a body attacks as the reading that gives it, so a pair can come twice.
  const pairs = new Map(run.atoms.filter((a) => a.startsWith("att(")).map((a) => splitAtom(a).args.map((id) => readingOf(unquote(id))) as [string, string]).map((pair) => [pair.join(" "), pair]));
  const attacks = [...pairs.values()]
    .filter(([a, b]) => order(a) >= 0 && order(b) >= 0)
    .sort((x, y) => order(x[0]) - order(y[0]) || order(x[1]) - order(y[1]));
  if (!ids.length) return { semantics, stands: [], attacks, extensions: [], left: p.translation.left };
  const second = [...ids.map((id) => `arg(${JSON.stringify(id)}).`), ...attacks.map(([a, b]) => `att(${JSON.stringify(a)},${JSON.stringify(b)}).`), ...ENCODINGS[semantics]].join("\n");
  const sorted = (set: ReadonlySet<string>): string[] => ids.filter((id) => set.has(id));
  let skeptical: Set<string>;
  let credulous: Set<string>;
  let extensions: string[][];
  if (semantics === "grounded") {
    const g = await call(second, 1, []);
    if (!g.ok) return empty(p.translation.left, g.why);
    skeptical = credulous = ins(g.witnesses.at(-1) ?? []);
    extensions = [sorted(skeptical)];
  } else {
    const all = await call(second, MAX_EXTENSIONS, []);
    if (!all.ok) return empty(p.translation.left, all.why);
    extensions = all.witnesses.map((w) => sorted(ins(w)));
    if (all.unsat) [skeptical, credulous] = [new Set(), new Set()];
    else {
      const [brave, cautious] = [await call(second, 0, ["--enum-mode=brave", "--quiet=1"]), await call(second, 0, ["--enum-mode=cautious", "--quiet=1"])];
      if (!brave.ok) return empty(p.translation.left, brave.why);
      if (!cautious.ok) return empty(p.translation.left, cautious.why);
      credulous = ins(brave.witnesses.at(-1) ?? []);
      skeptical = ins(cautious.witnesses.at(-1) ?? []);
    }
  }
  const out = new Set(attacks.filter(([a]) => skeptical.has(a)).map(([, b]) => b));
  const result = ids.map((reading): Standing => ({ reading, label: skeptical.has(reading) ? "in" : out.has(reading) ? "out" : "undec", credulous: credulous.has(reading) }));
  const named = (label: Label): string[] => result.filter((s) => s.label === label).map((s) => s.reading);
  const parts = [["Standing", named("in")], ["Out", named("out")], ["Undecided", named("undec")]] as const;
  const english = parts.filter(([, list]) => list.length).map(([title, list]) => `${title}: ${list.join(", ")}.`).join(" ");
  return { semantics, stands: result, attacks, extensions, english, left: p.translation.left };
}
