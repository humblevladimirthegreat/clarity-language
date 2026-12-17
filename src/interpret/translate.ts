/**
 * Translator (docs/meta/solver.md): a log's readings to a Clingo program, from the group (a) and (b) rows only, each
 * settled by its decision class (docs/meta/solver.md#adding-a-row). Claims become terms, frames wrap them, every
 * reading is switched by `on(Id)`, and every rule carries its reading id and derives `fired(Id, C)`, with
 * `used(Id, C, Premise)` for each premise in its body.
 *
 * Fitting stays the matcher's: whether a claim fits a condition or a denial is decided by {@link match} here, before
 * solving, and written as `fits(Query, Target)` facts. Step conditions come from `steps.ts`, number order from
 * {@link compareValues}. A reading with a frame that has no row is left out whole and reported in
 * {@link Translation.left}, as `unread` is.
 *
 * Encoding (E1, with one change): a denial is `holds(neg(T))`, not `-holds(T)`. Clingo's classical negation adds
 * `:- holds(T), -holds(T)` to every program, so a clash would end the world instead of deriving `clash(T)`.
 *
 * The program keeps to the Clingo 5 / 6 common ground: no conditional literals in rule bodies, no `_` inside `not`, no
 * integer division.
 *
 * Adding a row: docs/meta/solver.md#adding-a-row lists every place a row touches.
 */
import type { LexWord } from "../parse/types.js";
import { turnPersons, youOf, type Log, type LogEntry, type TurnPersons } from "./log.js";
import { match, verbContent, type TermSite } from "./match.js";
import { allReadings } from "./read.js";
import { thing } from "./read-context.js";
import { asMember, claimMemberLists, collective, compoundHeads, memberList, throughAntecedent, universalInstance, type ListTerm } from "./steps.js";
import type { Claim, Detail, Frame, Link, Reading, ReadingId, Term } from "./types.js";
import { compareValues, detailNumber, wordStem, wordValue, type NumberValue } from "./value.js";

import { sayOf, wrapText, type Conditional, type Ctx, type EveryHinge, type Frames, type LeftOut, type Literal, type MayOver, type Note, type Part, type Subst, type Talk, type TermSource, type TranslateOptions, type Translation, type Why, type Wrap } from "./translate-types.js";
import { dropAsides } from "./translate-aside.js";
import { CONDITIONAL, HINGE_KEYS, bareFrames, becauseDenied, claimTerms, detailRange, CLIMATES, PHASE_KEYS, existenceClaim, fragment, hingeDenied, holderId, inRange, isEmptyClaim, isOrList, joinOf, mayDenied, name, nounHinge, over, ownChannel, placeOf, plainView, raws, replaceTerm, SAY_RANK, sayRules, sharedAdjectives, statementAct, str,termDetails, termFrames, valueTerm, type Range } from "./translate-helpers.js";
import { clauseList, duringOf, duringRules, excepted, linkedListener, resumedDetails, talkOf, talkRules, withdrawn } from "./translate-links.js";
import { alsoSays, groundsOf, reportedQuestion, sayData, sayNoLonger, wrapOf, zoneOf } from "./translate-say.js";
import { readingPair } from "./translate-pairs.js";
import { noteFrames, only, settleNoteSlots, takeNoteSlot } from "./translate-holder.js";
import { filledHeads, filledRules, viewClashes, viewWrap, type FillValues, type RuleFill } from "./translate-rows.js";
import { motiveOf, motiveRow, sakeOf, sakeRow } from "./translate-sake.js";
import { although, althoughAlone, expectationHolder } from "./translate-although.js";
import { ABILITY_TITLE, abilityOf, abilitySection, abilityTermFrame, detailAbility, noteAct, noteQuality, predicateAbility, qualityAsVerb, unnamedAct } from "./translate-ability.js";
import { climateOf, formerBarOf } from "./translate-climate.js";
import { detailPhase, lapsed, phaseOf, stageOf } from "./translate-phase.js";
import { detailKind, prefixHeads, thingKind } from "./translate-numeric.js";
import {
  because,
  hinge,
  notOne,
  nounHinge as sayNounHinge,
  orList,
  pool as poolClaim,
} from "./translate-conditions.js";

// ── The program ─────────────────────────────────────────────────────────────


/** R4a-13: say rows 6 to 8 inside a holder's view, written only when a reading holds a say word in a view. */
const VIEW_SAY = sayRules(viewWrap("V")).filter((l) => !l.startsWith("%"));

const VIEW_SAY_TITLE = "Say words inside a holder's view (R4a-13).";

const GENERIC = [
  "% Generic rules (docs/meta/solver.md).",
  "clash(P) :- holds(P), holds(neg(P)).",
  "clash(Q) :- holds(neg(Q)), holds(P), fits(Q, P).",
  "holds(isa(X, H)) :- holds(isa(X, C)), head(C, H), switch(widen).",
  "fired(widen, isa(X, H)) :- holds(isa(X, C)), head(C, H), switch(widen).",
  "used(widen, isa(X, H), isa(X, C)) :- holds(isa(X, C)), head(C, H), switch(widen).",
  "holds(neg(P)) :- candidate(P), not holds(P), switch(closed).",
  "% A holder's view (R2-1 row 1, R2-2): one holder's views clash; two holders' never do, nor a view and your claim.",
  ...viewClashes(),
  "% Rank and ties (R4c decision 1, R4c-2, D17): a rank one way and the other, or a closed tie and a rank, on one scale.",
  "clash(more(S, B, A)) :- holds(more(S, A, B)), holds(more(S, B, A)).",
  "clash(tie(S, A, B, l)) :- holds(tie(S, A, B, l)), holds(more(S, A, B)).",
  "% A place on a scale (D22): one place per member and scale, and a place below the top denies the top.",
  "clash(place(S, A, M)) :- holds(place(S, A, N)), holds(place(S, A, M)), N != M.",
  "holds(neg(most(S, A))) :- holds(place(S, A, N)), N != rk(1).",
  "fired(place, neg(most(S, A))) :- holds(place(S, A, N)), N != rk(1).",
  "used(place, neg(most(S, A)), place(S, A, N)) :- holds(place(S, A, N)), N != rk(1).",
  ...sayRules((t) => t),
  "% An act against a stated ban (R2-9): data, never a clash.",
  ...["", ", X"].flatMap((x) =>
    [["T", ""], ["Q", ", fits(Q, T)"]].flatMap(([q, fit]) => {
      const head = `against(T, say(W, P, R, u, E${x}))`;
      const body = `holds(T), holds(say(W, P, R, u, E, ${q}${x}))${fit}`;
      return [`holds(${head}) :- ${body}.`, `fired(against, ${head}) :- ${body}.`, `used(against, ${head}, T) :- ${body}.`, `used(against, ${head}, say(W, P, R, u, E, ${q}${x})) :- ${body}.`];
    }),
  ),
  ...SAY_RANK,
];

/**
 * A program's own lines: the text without what every program shares (the generic rules, and the holder's-view say
 * rules when a reading holds a say word in a view), for probing one case. A text that does not start with the
 * generic block comes back whole.
 */
export function ownProgram(program: string): string {
  const lines = program.split("\n");
  if (GENERIC.some((l, i) => lines[i] !== l)) return program;
  let rest = lines.slice(GENERIC.length);
  const title = `% ${VIEW_SAY_TITLE}`;
  const at = rest.indexOf(title);
  if (at > 0 && rest[at - 1] === "" && VIEW_SAY.every((l, i) => rest[at + 1 + i] === l)) rest = [...rest.slice(0, at - 1), ...rest.slice(at + 1 + VIEW_SAY.length)];
  return rest.join("\n");
}

/** One head of a reading's body: its term, the claim a question is matched against, its sign, and its own premises. */
type Head = { text: string; claim: Claim; sign: 1 | -1; unasked?: true; body?: Literal[] };
/** A head of a rank or tie list ({@link Translator.ranked}). */
type RankHead = { text: string; claim: Claim; unasked?: true };
/** The heads a rank or tie list, a verb join or members as one give the body, and what row 11 still writes for them. */
type Ranked = { heads: { text: string; claim: Claim; unasked?: true; body?: Literal[] }[]; acts?: ListTerm; one?: true; verbs?: true; paired?: true };
/** A join word's series and ending ({@link joinOf}). */
type Join = NonNullable<ReturnType<typeof joinOf>>;
/** A claim's denial lists: the first, a second (R4c-4), the join the first denies as a whole, and whether it does (row 4). */
type Denials = { denial: ListTerm | undefined; second: ListTerm | undefined; inner: Join | undefined; whole: boolean };
/** A universal's sign, whether it is open, and its list term (none without a universal). */
type Every = { sign: 1 | -1; open: boolean; list: Term | undefined };
/** Row 14's zone, as `zoneOf` reads it. */
type Zone = Exclude<ReturnType<typeof zoneOf>, Why>;
/** What the body writes each head's rule with ({@link Translator.headRules}). */
type HeadShape = { open: boolean; list: Term | undefined; denial: ListTerm | undefined; second: ListTerm | undefined; zone: Zone | undefined; mayOver: MayOver | undefined };
/** One reading as `reading` checked it, for the steps that write it (`claimReading`, `closeReading`). */
type Checked = { reading: Reading; frames: Frames; ctx: Ctx; out: string[]; mayOver: MayOver | undefined; wrapped: Wrap | undefined; own: ReturnType<typeof ownChannel>; acts: Frame[]; talk: Talk; carriedChannel: Link | undefined; carriedNotional: Link | undefined };


export class Translator {
  readonly lines: string[] = [];
  readonly readings: ReadingId[] = [];
  readonly terms = new Map<string, TermSource>();
  readonly slots = new Map<string, TermSource>();
  readonly left: LeftOut[] = [];
  readonly notes: Note[] = [];
  /** Terms the log gives a constant (first-mention nouns, lists), by object, so a pronoun resumes the same one. */
  readonly consts = new Map<Term, string>();
  /** Individuals a closed or open universal may stand for: named things and first-mention nouns. */
  readonly individuals = new Map<string, Term>();
  /** The reading and id each noun written as its kind with details was first written in ({@link described}). */
  readonly homes = new Map<Term, Pick<Ctx, "reading" | "id">>();
  /** O-2: the readings a withdrawing hook took back, whose `on(Id)` facts finish() drops. */
  readonly withdrawn = new Set<ReadingId>();
  readonly denied = new Set<string>();
  readonly templates: { ctx: Ctx; list: Term; claim: Claim; sign: 1 | -1 }[] = [];
  readonly facts = new Set<string>();
  readonly values = new Map<string, NumberValue>();
  readonly ranges = new Map<string, Range>();
  readonly kinds = new Map<string, Term>();
  newMembers = new Set<Term>();
  readonly wraps = new Map<ReadingId, Wrap>();
  readonly holders = new Map<string, string>();
  readonly witnesses = new Map<ReadingId, Set<string>>();
  /** Each top-level reading's turn and its place in the log's entries, when they are given. */
  readonly turnOf = new Map<ReadingId, { entry: LogEntry; turn: number }>();
  /** The log's readings by id, for a link that names one (a backward stand-in's sentence). */
  readonly byId = new Map<ReadingId, Reading>();
  /** D3: a short reply's person terms by the reading each was said in (`Reading.people`), written in that turn's people. */
  readonly people = new Map<Term, ReadingId>();
  /** The accounting guard: the parts the current reading's rows used, and the readings whose claims they wrote. */
  used = new Set<object>();
  visited: Reading[] = [];
  /** The kind word of the current reading's universal: a pronoun that resumes it is bound by the universal (no row yet). */
  bound = new Set<LexWord>();
  readonly accounting = new Map<ReadingId, { parts: Part[]; used: ReadonlySet<object> }>();
  readonly conditionals = new Map<string, Conditional>();
  readonly conditionalFits = new Map<string, Set<string>>();
  readonly everyHinges: EveryHinge[] = [];
  /** R4d decision O-1: each plain claim's term (row 1, no frame, no list), by reading, for *therefore*'s `cause`. */
  readonly plainTerms = new Map<ReadingId, string>();

  constructor(readonly options: TranslateOptions) {}

  /** A reading's turn persons (`turnPersons`): the constants when the turn is not known (a question). */
  persons(reading: Reading | ReadingId): TurnPersons {
    const at = this.turnOf.get((typeof reading === "string" ? reading : reading.id).split("/")[0]!);
    return turnPersons(at?.entry, at?.turn ?? 0, (t) => this.consts.get(t));
  }

  /** The speaker of a reading's turn as a term (`sp("a")`), or the constant `speaker` when the turn is not known. */
  speaker(reading: Reading | ReadingId): string {
    return this.persons(reading).speaker;
  }

  /** R4a-8 (D16): the one addressed in a reading's turn (`turnPersons`). */
  listener(reading: Reading | ReadingId): string {
    return this.persons(reading).listener;
  }

  /** R4a-7: `zayan` in a reading's turn (`turnPersons`). */
  we(reading: Reading | ReadingId): string {
    return this.persons(reading).we;
  }

  /** A reading's turn persons as the program writes them, so a speaker, listener or `zaya` term fits only its own turn's. */
  site(id: ReadingId): TermSite {
    const at = this.turnOf.get(id.split("/")[0]!);
    const reading = this.byId.get(id);
    if (!at || !reading) return this.persons(id);
    return { ...this.persons(id), person: youOf(reading, at.turn, (t) => this.consts.get(t)) };
  }

  // ── Terms ──

  /**
   * A pronoun written uses its anaphor link: through its antecedent, or as its own constant when the resolver found
   * none. Not when a universal binds the antecedent: the pronoun would be written as the kind (no row yet).
   */
  resume(term: Term, ctx: Ctx): void {
    if (term.kind !== "pronoun") return;
    const t = throughAntecedent(term);
    if (t.kind === "thing" && this.bound.has(t.head)) return;
    for (const l of ctx.reading.links) if (l.kind === "anaphor" && l.words.includes(term.word)) this.used.add(l);
  }

  term(term: Term, place: string, ctx: Ctx): string {
    const own = ctx.subst.get(term);
    if (own) return own.text;
    this.resume(term, ctx);
    const t = throughAntecedent(term);
    const sub = ctx.subst.get(t);
    if (sub) return sub.text;
    const known = this.consts.get(t);
    if (known) return known;
    switch (t.kind) {
      case "thing": {
        // One of a name (proper-names.md#name-instance--ln): a new mention like `-l`, a fresh referent the name applies to,
        // written as a first mention of the name's kind, never as the named one's constant.
        if (t.named && t.values?.["ending"] === "ln" && ctx.asserted === true) return this.firstMention(t, place, ctx);
        if (t.named) {
          // The kind itself (`zuan` + kind, universals-domains.md#kind-reference) is one individual, `kind(R)`, kept
          // apart from a name with the same root.
          const text = t.values?.["reading"] === "kind" ? `kind(${name(t.root)})` : name(t.root);
          this.individuals.set(text, t);
          this.namedAdjectives(t, text, ctx);
          return text;
        }
        if (ctx.asserted === true && this.newMembers.has(t)) return this.firstMention(t, place, ctx);
        this.kinds.set(name(t.root), t);
        return this.described(t, ctx);
      }
      case "list": {
        const text = `ls(${holderId(ctx)},${place})`;
        this.consts.set(t, text);
        return text;
      }
      case "number":
        return this.value(t.word);
      case "speaker":
        return this.speaker(this.people.get(t) ?? ctx.reading);
      case "we":
        return this.we(this.people.get(t) ?? ctx.reading);
      case "listener":
        return linkedListener(this, t, ctx) ?? this.listener(this.people.get(t) ?? ctx.reading);
      case "pronoun": {
        // The generic pronoun in a role is written as the name its word is (pronouns.md#generic-pronoun); as a holder it is
        // `generic` (translate-say.ts).
        if (t.sort === "generic") return this.term(thing(t.word), place, ctx);
        // A share is the participant's part in the event, "not the participant" (pronouns.md#share): a term of its own,
        // by the event's reading and the part, so two shares of one part are one term and nothing said of the part is
        // said of the person. With no event in the log it is the pronoun's own constant, below.
        if (t.share?.event && t.values?.["part"]) return `part(${str(t.share.event.id)},${t.values["part"]})`;
        // R4d-8 (stand-in-vowels.md#stand-in-back): a stand-in pointing back is the linked reading's claim, nested and not
        // claimed again, as the forward stand-in's dependent is written.
        const back = ctx.reading.links.find((l) => l.kind === "standInBack" && l.words.includes(t.word) && l.to);
        const content = back?.to ? this.byId.get(back.to) : undefined;
        if (back && content && content !== ctx.reading) {
          this.use(back);
          return `cl(${this.claim(content.claim, { ...ctx, reading: content, asserted: false })})`;
        }
        return `pro(${ctx.id},${str(t.word.raw)})`;
      }
      case "blank":
        return "blank";
      case "literal":
        return `lit(${str(t.payload)})`;
      case "clause":
        // A content clause is one term; the stand-in that names it is written with it.
        if (!this.visited.includes(t.reading)) this.visited.push(t.reading);
        for (const l of ctx.reading.links) if (l.kind === "standIn" && l.to === t.reading.id) this.use(l);
        reportedQuestion(this, t.reading, ctx);
        return `cl(${this.claim(t.reading.claim, { ...ctx, reading: t.reading, asserted: false })})`;
      case "quote":
        return `quote(${ctx.id},${str(t.word.raw)})`;
    }
  }

  value(word: LexWord): string {
    const text = valueTerm(word);
    const value = wordValue(word);
    if (value) this.values.set(text, value);
    return text;
  }

  /** R1-3: a fresh constant per reading and place, its kind and details as facts. */
  firstMention(t: Extract<Term, { kind: "thing" }>, place: string, ctx: Ctx): string {
    const text = `nm(${holderId(ctx)},${place})`;
    this.consts.set(t, text);
    this.individuals.set(text, t);
    this.kinds.set(name(t.root), t);
    const isa = `isa(${text},${thingKind(this, t)})`;
    this.witness(ctx, isa);
    // F4a (predication.md#existence): a first mention brings its thing in, so its `isa` answers *there is K*.
    if (!this.terms.has(isa)) this.terms.set(isa, { reading: ctx.reading.id, claim: { roles: { z: t }, predicate: [], details: [] } });
    for (const detail of t.details) {
      const number = detailNumber(detail);
      if (number) {
        const range = detailRange(detail);
        if (range) {
          this.ranges.set(range.text, range.range);
          range.ends.forEach((end) => this.value(end));
          this.witness(ctx, `count(${text},${range.text})`, "count");
        } else if (wordValue(number)) this.witness(ctx, `count(${text},${this.value(number)})`, "count");
        continue;
      }
      this.witness(ctx, `detail(${text},${this.detail(detail, ctx)})`, "detail");
    }
    return text;
  }

  /**
   * Row 1 (longer-chains.md): a plain `/ɡ/` adjective on a named thing in an asserted role is its property, written
   * as the verbless claim `isa(Name, Adj)` is, once per reading, and pooled as a first mention's kind is. In a held
   * clause it is the holder's, `view(H, isa(Name, Adj))` (holder.md#what-the-holder-covers), also under a say word in
   * the view. Under a say word alone it describes the person and is no part of what is said, so it writes nothing.
   */
  namedAdjectives(t: Extract<Term, { kind: "thing" }>, text: string, ctx: Ctx): void {
    const view = ctx.asserted === "held" && ctx.wrap?.kind === "view" ? ctx.wrap.holder : undefined;
    if (ctx.asserted !== true && !view) return;
    for (const d of t.details) {
      if (d.key !== "slot:adj" || d.hosted || d.details?.length || d.values["role"] || d.words.length !== 1) continue;
      // Row 72: an adjective that is not yet or no longer so (`welom`, `wuvum`) is no property of the name.
      if (lapsed(detailPhase(d))) continue;
      // The verbless claim's predicate carries its own adjective detail (`zazozon gadamul.`), so the pooled one does too.
      const adj = { ...thing(d.words[0]!), details: [d] };
      if (adj.kind !== "thing") continue;
      const isa = `isa(${text},${name(adj.root)})`;
      const head = view ? `view(${view},${isa})` : isa;
      const probe: string[] = [];
      this.rule({ ...ctx, out: probe }, head, []);
      if (ctx.out.includes(probe[0]!)) continue;
      this.witness(ctx, head);
      if (!this.terms.has(isa)) this.terms.set(isa, { reading: ctx.reading.id, claim: { roles: { z: t }, predicate: [adj], details: [] } });
    }
  }

  detail(detail: Detail, ctx: Ctx): string {
    const number = detailNumber(detail);
    const plain = number ? this.value(number) : (detailKind(this, detail) ?? str(raws(detail.words)));
    // Row 61: `oda` on `/w/` grades the adjective, `able(V, Adj)`.
    const able = detailAbility(detail);
    // Row 72: a phase word on `/w/` grades it the same way, `still(Adj)`.
    const stage = detailPhase(detail);
    const words = able ? wrapText({ kind: "ability", vowel: able.values["stanceVowel"]! }, plain) : stage ? wrapText({ kind: "phase", name: stage }, plain) : plain;
    const hosted = detail.hosted ? this.term(detail.hosted, `${detail.kind}`, { ...ctx, asserted: false }) : undefined;
    const nested = detail.details?.length ? `w(${detail.details.map((d) => this.detail(d, ctx)).join(",")})` : undefined;
    const rest = hosted || nested ? `,${hosted ?? "none"},${nested ?? "w"}` : "";
    return `dt(${str(detail.key)},${words}${rest})`;
  }

  /**
   * A noun written as its kind (not a first mention: under a hinge, a denial, a holder or a say word, in a content
   * clause, held by a hook or a relation, or no new member, as a measure noun) keeps its own details,
   * `kd(K, w(D, ..))`, so *a big book* and *a black book* are two terms and `match()` relates them by their claims:
   * a ban on *a book* meets a permission for *your book*, never the other way. A number with a range is
   * `dt(Key, rng(A, B, Hook))`, as row 14's count is (ranges.md#number-ranges). The details are written as in the
   * reading that first wrote the noun, so a pronoun that resumes it in a later turn gives the same term, with the
   * *you* of that turn; a member a universal puts in (`ctx.subst`) is still the caller's.
   */
  described(t: Extract<Term, { kind: "thing" }>, ctx: Ctx): string {
    const kind = thingKind(this, t);
    if (!t.details.length) return kind;
    let home = this.homes.get(t);
    if (!home) this.homes.set(t, (home = { reading: ctx.reading, id: ctx.id }));
    const own: Ctx = { ...ctx, ...home };
    const details = t.details.map((d) => {
      const range = detailNumber(d) ? detailRange(d) : undefined;
      if (!range) return this.detail(d, own);
      this.ranges.set(range.text, range.range);
      range.ends.forEach((end) => this.value(end));
      return `dt(${str(d.key)},${range.text})`;
    });
    return `kd(${kind},w(${details.join(",")}))`;
  }

  kind(term: Term, place: string, ctx: Ctx): string {
    const own = ctx.subst.get(term);
    if (own) return own.text;
    this.resume(term, ctx);
    const t = throughAntecedent(term);
    if (t.kind === "thing") {
      this.kinds.set(name(t.root), t);
      // A predicate whose word hosts a `bl-` landmark (predication.md#identity: `zalazun gorel blazozon.`) keeps it,
      // `kd(K, w(D, ..))` as a hook-held landmark's kind does, so *is Azozon* and *is Emezen* stay apart.
      // An adjective graded by `wewem` claims only the match (relations.md#likeness): `kd(K, w(Likeness))`,
      // so *about as big as a house* never answers *is big*.
      const likeness = t.details.flatMap((d) => (d.key === "slot:adj" ? (d.details ?? []).filter((l) => l.key === "slot:likeness") : []));
      const held = [...t.details.filter((d) => d.hosted), ...likeness];
      if (held.length) return `kd(${thingKind(this, t)},w(${held.map((d) => this.detail(d, ctx)).join(",")}))`;
      return thingKind(this, t);
    }
    return this.term(t, place, { ...ctx, asserted: false });
  }

  /** A claim as one term: `isa(Z, K)` for a classification, `<verb root>(z(..), d(..), b(..), g(..), w(..))` otherwise. */
  claim(claim: Claim, ctx: Ctx): string {
    // Row 64 (stand-in-roles.md#speech-act-verbs): the sentence after a speech-act verb is its object, written as a
    // stand-in's dependent is; with a `/d/` of its own the clause has no row (`unrowed`).
    const content = verbContent(claim);
    const role = (r: "z" | "d" | "b"): Term | undefined => claim.roles[r] ?? (r === "d" && content ? { kind: "clause", reading: content.content![0]! } : undefined);
    const roles = (["z", "d", "b"] as const).filter((r) => role(r)).map((r) => `${r}(${this.term(role(r)!, r, ctx)})`);
    const kinds = claim.predicate.map((p, i) => this.kind(p, claim.predicate.length > 1 ? `g${i + 1}` : "g", ctx));
    const all = [...claim.details, ...resumedDetails(this, claim, ctx.reading)];
    const details = all.length ? [`w(${all.map((d) => this.detail(d, ctx)).join(",")})`] : [];
    // Row 61: a verbless ability claim is about an activity it does not name, unless the ability is its predicate's own
    // (`zalazun gwuzaruyoxam.`): then *can* covers the classification, `able(V, isa(X, K))`.
    if (!claim.verb && ctx.wrap?.kind === "ability" && claim === ctx.reading.claim && !predicateAbility(claim)) return unnamedAct(ctx.id, [...roles, ...kinds.map((k) => `g(${k})`), ...details]);
    if (!claim.verb && kinds.length === 1 && roles.length === 1 && claim.roles.z && !details.length) {
      return `isa(${this.term(claim.roles.z, "z", ctx)},${kinds[0]})`;
    }
    // An existence claim on a new noun (`existenceClaim`) is its witness, `isa(nm(Id, z), K)`.
    const lone = claim.roles.z && throughAntecedent(claim.roles.z);
    if (!claim.verb && !kinds.length && roles.length === 1 && lone?.kind === "thing" && !lone.named && !details.length) {
      return `isa(${this.term(claim.roles.z!, "z", ctx)},${thingKind(this, lone)})`;
    }
    const args = [...roles, ...kinds.map((k) => `g(${k})`), ...details];
    let functor = "be";
    if (claim.verb) {
      const verb = ctx.subst.get(claim.verb)?.text ?? (throughAntecedent(claim.verb).kind === "thing" ? thingKind(this, throughAntecedent(claim.verb) as Extract<Term, { kind: "thing" }>) : undefined);
      // Row 60: a prefixed verb is `act(px(B, K), ..)`, its kind no functor.
      if (verb && /^[a-z][a-z0-9_]*$/.test(verb)) functor = verb;
      else args.unshift(verb ?? this.term(claim.verb, "v", { ...ctx, asserted: false }));
      if (functor === "be") functor = "act";
    }
    return args.length ? `${functor}(${args.join(",")})` : functor;
  }

  // ── Rules ──

  /**
   * One rule with its `fired` twin and a `used` line per premise. `head` is the `holds` argument (or the whole atom when
   * `pred` is not `holds`); `C`, the conclusion `fired` names, is the `holds` argument or the atom.
   */
  rule(ctx: Ctx, head: string, body: Literal[], kind: "holds" | "choice" | "clash" | "count" | "detail" | "via" | "always" | "never" | "likely" | "some" | "gate" = "holds", conclusion?: string): void {
    const on = `on(${ctx.id})`;
    const pred = kind === "holds" && ctx.choice ? "choice" : kind;
    if (ctx.gate && pred !== "gate") body = [...body, { atom: ctx.gate }];
    const atoms = [...body.map((l) => l.atom), on].join(", ");
    const marker = pred === "always" || pred === "never";
    const c = conclusion ?? (marker ? `${pred}(${head})` : head);
    const atom = pred === "holds" ? `holds(${head})` : pred === "choice" ? `{ holds(${head}) }` : pred === "gate" ? `{ ${head} }` : pred === "clash" || marker ? `${pred}(${head})` : head;
    ctx.out.push(`${atom} :- ${atoms}.`);
    const firedBody = pred === "choice" ? [`holds(${head})`, ...body.map((l) => l.atom), on].join(", ") : pred === "gate" ? [head, ...body.map((l) => l.atom), on].join(", ") : atoms;
    ctx.out.push(`fired(${ctx.id},${c}) :- ${firedBody}.`);
    for (const l of body) if (l.premise) ctx.out.push(`used(${ctx.id},${c},${l.premise}) :- ${firedBody}.`);
  }

  /** The rules translation row `row` states (for the key `how.when`), filled as `how` says and written by {@link rule}. */
  fromRow(ctx: Ctx, row: number, how: RuleFill & { when?: string | undefined } = {}): void {
    for (const r of filledRules(row, how)) this.rule(ctx, r.head, r.body, r.kind);
  }

  /**
   * A first-mention noun's fact as {@link rule} writes it, its lines kept as the reading's witness. Not under MAY's
   * choice: a question there keeps no witness.
   */
  witness(ctx: Ctx, head: string, kind: "holds" | "count" | "detail" = "holds"): void {
    const from = ctx.out.length;
    this.rule(ctx, head, [], kind);
    if (ctx.choice) return;
    const lines = this.witnesses.get(ctx.reading.id) ?? new Set<string>();
    ctx.out.slice(from).forEach((l) => lines.add(l));
    this.witnesses.set(ctx.reading.id, lines);
  }

  // ── Readings ──

  /** Why a reading has no row, or undefined when every frame on it has one. */
  unrowed(reading: Reading): { construction: string; key?: string | undefined; reason: string } | undefined {
    if (reading.unread.length) {
      const u = reading.unread[0]!;
      return { construction: u.construction, key: u.key, reason: u.reason };
    }
    if (reading.claim.clauses) return { construction: "clauseJoin", reason: "noRow" };
    if (reading.stanceLists?.length && !mayDenied(reading) && !becauseDenied(reading) && !hingeDenied(reading)) return { construction: reading.stanceLists[0]!.construction, key: reading.stanceLists[0]!.key, reason: "noRow" };
    const terms = claimTerms(reading.claim);
    for (const t of terms) {
      // R4c-3 (D7): `ue` with a verb denies each listed item, as `u` does.
      // Row 61: the ability vowel in the verb, and `oda` on `/w/` before an adjective. Row 69: FORMER as the bar.
      // Row 72: a phase word on `/w/` before an adjective of a role's noun; on a predicate's it would cover the claim.
    // Row 61 again: the ability on a verbless claim's one predicate word, built into it or `oda` on `/w/` before it.
    const able = predicateAbility(reading.claim);
      for (const f of termFrames(t)) if (!(t.kind === "list" && (f.key === "joinSeries:u" || (f.key === "joinSeries:ue" && reading.claim.verb))) && !abilityTermFrame(reading, t, f) && f !== formerBarOf(reading.claim)) return { construction: f.construction, key: f.key, reason: "noRow" };
      for (const d of termDetails(t)) if ((d.frames?.length && !detailAbility(d) && !(able && d.frames[0] === able) && !(t.kind === "thing" && !reading.claim.predicate.includes(t) && detailPhase(d))) || (d.content?.length && d !== verbContent(reading.claim))) return { construction: d.construction, key: d.key, reason: "noRow" };
    }
    for (const d of reading.claim.details) if (d.frames?.length || d.content?.length) return { construction: d.construction, key: d.key, reason: "noRow" };
    return undefined;
  }

  readingFrames(reading: Reading, skip?: ReadonlySet<Frame>, withNotes = false): Frames {
    const out: Frames = { standalone: [] };
    const holder = reading.frames.some((f) => f.key === "xFamily:holder");
    const say = reading.frames.some((f) => f.key === "wordFamily:say");
    const denied = mayDenied(reading);
    for (const f of reading.frames) {
      // Row 52: a written statement act word (`yal`, `yam`, `yar`) is skipped as a call is.
      if (f.key === "slot:newMember" || f.key === "edge:vocative" || statementAct(f) || skip?.has(f)) continue;
      // R3-1 row 3: MAY denied (`thomam thul`) is a plain claim; the frame goes to the notes.
      if (f === denied) continue;
      // Rows 53 to 55 and 71: a frame the row writes to the notes (translate-holder.ts).
      if (takeNoteSlot(out, f, holder)) continue;
      // R2-1 row 1: a holder on a channel; R3-1 row 4: a holder on MAY.
      if (f.key === "xFamily:holder" && !out.holder) out.holder = f;
      else if (holder && f.holderHost && f.key === "overlay:evidential:th" && !out.channel) out.channel = f;
      else if (holder && f.holderHost && f.key === "overlay:may:th" && !out.mayHost) out.mayHost = f;
      else if (f.key === "overlay:may:th" && !f.holderHost && !out.may) out.may = f;
      else if (f.key === "lexReading:number:th" && !out.likely) out.likely = f;
      else if (f.key === "wordFamily:say" && !out.say) out.say = f;
      // Rules 6 and 7 (permission-consent.md#say-reach): a further say word is a say on the same act.
      else if (f.key === "wordFamily:say") (out.says ??= []).push(f);
      // R2-1 rows 5 to 8: *because* and its fault and share endings; row 9: contrary to.
      else if (HINGE_KEYS.has(f.key) && /^because(\.|$)/.test(f.values["gloss"] ?? "") && !out.because) out.because = f;
      // Row 59: *although* (dependents.md#hinges).
      else if (HINGE_KEYS.has(f.key) && f.values["gloss"] === "although" && !out.although) out.although = f;
      else if (f.key === "hookJob:zone" && !out.zone) out.zone = f;
      // R4d decision O-6: NOTIONAL wraps the claim (notional.md#notional-as-if-framing).
      else if (f.key === "overlay:notional:th" && !out.notional) out.notional = f;
      // Row 61: `oda` on `/h/` (can-and-cant.md#ability-fallback).
      else if (f.key === "overlay:ability:h" && !out.ability) out.ability = f;
      // Rows 67 and 68: RESIDUE and FORMER on `/h/` (residue-and-former.md#residue, #former-climate).
      else if (CLIMATES[f.key] && !out.climate) out.climate = f;
      // Row 72: a phase word on `/h/` or `/th/` (already-still-yet.md#stage-of-change); beside a say word it stays
      // `other`, which row 6 reads (*no longer* over a say word).
      else if (PHASE_KEYS.has(f.key) && !say && !out.phase) out.phase = f;
      else
      if (HINGE_KEYS.has(f.key) && CONDITIONAL[f.values["gloss"] ?? ""] && !out.hinge) out.hinge = f;
      else if ((f.key === "joinSeries:ua" || f.key === "joinSeries:u:kind") && !out.universal) out.universal = f;
      else if (f.key === "lexReading:restrictor" && !out.restrictor) out.restrictor = f;
      // R1-9: a standalone `/th/` join leaves the claim untouched (verb-and-stance-joins.md#standalone-stance-joins).
      else if (/^joinSeries:[a-z]+:standalone$/.test(f.key)) out.standalone.push(f);
      // Row 58: a motive word on `/th/`, which only `reading()` reads (translate-sake.ts).
      else if (withNotes && f.key === "lexReading:sake" && f.values["pos"] === "th" && !out.motive) out.motive = f;
      else out.other ??= f;
    }
    settleNoteSlots(reading, out, withNotes);
    return out;
  }

  leave(reading: Reading, why: { construction: string; key?: string | undefined; reason: string; unused?: string[] }): void {
    this.left.push({ reading: reading.id, ...why });
  }

  /** Mark parts used; undefined ones are skipped. */
  use(...parts: (object | undefined)[]): void {
    for (const p of parts) if (p) this.used.add(p);
  }

  /** A frame and the stance list that denies it (`thul`): the list's own polarity frames are used with it. */
  useDenied(reading: Reading, frame: Frame): void {
    this.use(frame);
    for (const list of reading.stanceLists ?? []) if (list.members.includes(frame)) this.use(...(list.inner ?? []));
  }

  /** A SHARED link is used when every SHARED detail of the list its join closes is. */
  useSharedLinks(): void {
    for (const v of this.visited) {
      const lists = claimTerms(v.claim).filter((t): t is ListTerm => t.kind === "list");
      for (const l of v.links) {
        if (l.kind !== "shared" && l.kind !== "verbShared") continue;
        const own = lists.filter((t) => t.join && l.words.includes(t.join));
        if (own.length && own.every((t) => (t.sharedDetails ?? []).every((d) => this.used.has(d)))) this.use(l);
      }
    }
  }

  reading(reading: Reading): void {
    this.used = new Set();
    this.visited = [reading];
    this.bound = new Set();
    // R4c-9: a fill question's blanks are the fill job's, which matches them against the solved atoms.
    this.use(...(this.options.blanks ?? []));
    const g = nounHinge(reading);
    if (g) return sayNounHinge(this, reading, g);
    const sake = sakeOf(reading);
    if (sake) return sakeRow(this, reading, sake);
    if (clauseList(this, reading)) return;
    // R4c decision 5: a verbless list is a fragment, with no claim term.
    const frag = reading.unread.length ? undefined : fragment(reading);
    if (frag) return this.leave(reading, frag);
    const why = this.unrowed(reading);
    if (why) return this.leave(reading, why);
    // R4a-8: a call is read through `LogEntry.addressees`, so its frame is used; a reading with only a call claims nothing.
    const calls = reading.frames.filter((f) => f.key === "edge:vocative");
    this.use(...calls);
    // A call on the listener root (`yawanx`, collectives.md#vocatives-y) names no one, so the link that says who its
    // party is adds no term either: it is read with its call.
    this.use(...reading.links.filter((l) => calls.some((f) => f.party?.kind === "listener" && l.words.includes(f.party.word))));
    // Row 52: a written statement act word is used; it goes to the notes once the reading is written.
    const acts = reading.frames.filter(statementAct);
    this.use(...acts);
    // R4d: linkers, topic words, tags, kept discourse hooks and polar words add no term of their own.
    const talk = talkOf(this, reading);
    this.use(...talk.used);
    // R4d-1: a topic word alone writes nothing; R4d-2, R4d-3: a bare polar word claims only its verdict, if any.
    if (reading.frames.every((f) => f.key === "edge:vocative" || statementAct(f)) && isEmptyClaim(reading.claim)) return this.talkReading(reading, acts, talk);
    this.framedReading(reading, acts, talk);
  }

  /** A reading of talk alone (a topic word, a bare polar word, a call): its talk rules and notes, and no claim. */
  talkReading(reading: Reading, acts: Frame[], talk: Talk): void {
    const parts = readingParts(reading);
    const unused = parts.filter((p) => !this.used.has(p.of));
    if (unused.length) return this.leave(reading, { construction: unused[0]!.key, key: unused[0]!.key, reason: "unused", unused: unused.map((p) => p.text) });
    const out: string[] = [];
    talkRules(this, reading, talk, out);
    this.accounting.set(reading.id, { parts, used: this.used });
    acts.forEach((frame) => this.notes.push({ reading: reading.id, frame }));
    talk.used.forEach((l) => this.notes.push({ reading: reading.id, frame: { ...l, construction: l.key } }));
    this.readings.push(reading.id);
    this.lines.push(`% ${reading.id}`, `on(${str(reading.id)}).`, ...out);
  }

  /** A reading with a claim: its frames checked against the rows that combine them and its wrap set, then its claim written. */
  framedReading(reading: Reading, acts: Frame[], talk: Talk): void {
    // R4c-8 (D8): a channel on your own claim, with any stance number, is row 1; the frames go to the notes.
    const own = ownChannel(reading);
    const frames = this.readingFrames(reading, own?.frames, true);
    // Row 6: *no longer* over a say word (the phase rows' pair exception); any other unrowed frame has no row.
    if (frames.other) return frames.other.family === "phase" && frames.say ? sayNoLonger(this, reading, frames.other) : this.leave(reading, { construction: frames.other.construction, key: frames.other.key, reason: "noRow" });
    const carriedChannel = carriedChannelOf(reading);
    const dataOver = sayDataOver(reading, frames);
    // A further say word takes only the plain say wrap (alsoSays), never a say word's data rows.
    if (dataOver && frames.says) return this.leave(reading, { construction: frames.says[0]!.construction, key: frames.says[0]!.key, reason: "noRow" });
    if (dataOver) return sayData(this, reading, frames, dataOver);
    const clash = frameCombinationWhy(reading, frames);
    if (clash) return this.leave(reading, clash);
    this.useNewMembers(reading);
    const out: string[] = [];
    const ctx: Ctx = { reading, id: str(reading.id), subst: new Map(), asserted: (!frames.hinge || !!frames.because) && !frames.universal, out };
    const combination = { construction: "frameCombination", reason: "noRow" };
    const carriedNotional = frames.notional ? undefined : reading.links.find((l) => l.kind === "carriedFrame" && l.key === "carry:notional");
    if (mayCombinationClash(reading, frames, !!(frames.notional || carriedNotional), !!own)) return this.leave(reading, combination);
    const mayOver = mayOverOf(reading, frames);
    if (mayOver === false) return this.leave(reading, combination);
    const wrapped = this.heldWrap(reading, frames, ctx);
    if (wrapped && "reason" in wrapped) return this.leave(reading, wrapped);
    if (frames.mayHost || (frames.may && !frames.holder && ctx.wrap?.kind !== "view" && !mayOver)) ctx.choice = true;
    if (frames.likely) {
      const likely = this.likely(frames.likely, ctx);
      if (likely !== true) return this.leave(reading, likely);
    }
    this.claimReading({ reading, frames, ctx, out, mayOver, wrapped, own, acts, talk, carriedChannel, carriedNotional });
  }

  /** A reading's new-member frames are used, and what each brings in (a list's members too) joins `newMembers`. */
  useNewMembers(reading: Reading): void {
    for (const f of reading.frames) {
      if (f.key !== "slot:newMember") continue;
      this.use(f);
      if (f.hosted) this.newMembers.add(f.hosted);
      if (f.hosted?.kind === "list") f.hosted.members.forEach((m) => this.newMembers.add(m));
    }
  }

  /**
   * The reading's wrap (an ability, a holder's view, a say word), set on `ctx`; or why it has no row beside the
   * reading's other frames.
   */
  heldWrap(reading: Reading, frames: Frames, ctx: Ctx): Wrap | Why | undefined {
    const wrapped = climateOf(this, reading, frames) ?? phaseOf(this, reading, frames) ?? abilityOf(this, reading, frames) ?? wrapOf(this, reading, frames, ctx);
    if (wrapped && "reason" in wrapped) return wrapped;
    const also = alsoSays(this, reading, frames, ctx, wrapped);
    if (also && "reason" in also) return also;
    if (!wrapped) return wrapped;
    // Row 67: RESIDUE claims the event as row 1 does, with `residue(T)` beside it (`headRules`), so the claim keeps no wrap.
    if (wrapped.kind === "climate" && wrapped.name === "residue") return wrapped;
    // Row 72: *already* and *still* claim the event the same way, with the stage beside it; *not yet* denies it
    // (row 2's `neg(T)`), with `notyet(T)` beside the denial. Only *no longer* wraps the claim, as FORMER does.
    if (wrapped.kind === "phase" && wrapped.name !== "nolonger") {
      if (wrapped.name === "notyet") ctx.deny = true;
      return wrapped;
    }
    const combination = { construction: "frameCombination", reason: "noRow" };
    // R4b-2: *because* runs inside a holder's own view, never under a say word. Row 63: the `uom` pair stands beside
    // your own intention, and under no other wrap.
    if ((frames.zone && !(wrapped.kind === "intention" && !wrapped.holder)) || (frames.because && (wrapped.kind !== "view" || wrapped.say))) return combination;
    // R3-6: the holder covers its own MAY. R4b-27 (D6): so does a carried holder (holder.md#naming-a-holder), on a
    // plain claim only, as the holder's own MAY is.
    const carriedMay = !!frames.may && !frames.holder && wrapped.kind === "view" && !wrapped.say;
    if (carriedMay && (frames.hinge || frames.because || frames.universal || frames.restrictor || frames.say)) return combination;
    if (frames.may && !frames.holder && !carriedMay && !(frames.say && wrapped.kind === "say")) return combination;
    if (frames.may && wrapped.kind === "view") wrapped.may = true;
    ctx.wrap = wrapped;
    if (also) ctx.says = also;
    // Everything in a held clause is the holder's (holder.md#what-the-holder-covers): a new noun is its kind, and an
    // adjective on a named thing goes into the view. Under a say word alone neither is asserted.
    // Row 59: a holder right before `thezem` takes only the hinge's expectation, so the clause stays your claim.
    ctx.asserted = ctx.asserted === true && wrapped.kind === "view" ? (expectationHolder(frames) ? true : "held") : false;
    // R4a-1: a restrictor runs inside a holder's view; a say word keeps no restrictor. Row 68: bare `hual` runs inside FORMER.
    // R4a-9: a hinge over a say word; R4a-10, R4a-11: a universal with a plain say word, either order.
    const hingeOverSay = !!frames.hinge && wrapped.kind === "say" && !!frames.say && readingPair(reading, frames, frames.hinge, frames.say).rule === "rules" && !frames.universal;
    const sayUniversal = !!frames.universal && wrapped.kind === "say" && !frames.hinge;
    if ((frames.restrictor && wrapped.kind !== "view" && wrapped.kind !== "climate") || frames.likely || (frames.say && (frames.restrictor || (frames.hinge && !hingeOverSay) || (frames.universal && !sayUniversal)))) return combination;
    return wrapped;
  }

  /** A checked reading's claim: its grounds, motive and `while` content around its body, then its accounting and notes. */
  claimReading(r: Checked): void {
    const { reading, frames, ctx, own } = r;
    // R4c decision 6 (evidentiality.md#evidence-clause): the grounds after `blarl` are your claim too.
    const grounds = own?.channel.hosted && own.channel.hosted.kind !== "thing" ? groundsOf(this, reading, own.channel, ctx) : undefined;
    if (grounds && "reason" in grounds) return this.leave(reading, grounds);
    const motive = motiveOf(reading, frames, ctx, !!own);
    if (motive && "reason" in motive) return this.leave(reading, motive);
    // The `while` row (dependents.md#time-hinges): the claim without the hinge, the content's, and `while(E1, E2)`.
    const during = duringOf(this, reading, !grounds && !own && !r.wrapped && bareFrames(frames, ctx) && !ctx.choice);
    if (during && "reason" in during) return this.leave(reading, during);
    const details = reading.claim.details;
    if (during) reading.claim.details = details.filter((d) => d !== during.detail);
    let done: true | Why;
    try {
      done = this.body(reading, frames, ctx, r.mayOver);
      // Rules 6 and 7: each further say word wraps the same claim with its own say term, as a lone say word does.
      for (const say of ctx.says ?? []) if (done === true) done = this.body(reading, frames, { ...ctx, wrap: say }, r.mayOver);
      if (done === true && during) duringRules(this, during, this.claim(reading.claim, ctx), ctx);
    } finally {
      reading.claim.details = details;
    }
    if (done !== true) return this.leave(reading, done);
    if (motive) motiveRow(this, reading, motive, ctx);
    if (grounds) {
      this.rule(ctx, grounds.text, []);
      this.rule(ctx, `grounds(${grounds.text},${this.claim(reading.claim, ctx)})`, []);
      poolClaim(this, grounds.reading, grounds.text, grounds.reading.claim, 1);
    }
    this.closeReading(r, !grounds && !during);
  }

  /**
   * A written reading's accounting, wrap and notes, then its lines; `bare` when it has no grounds and no `while`
   * content.
   */
  closeReading(r: Checked, bare: boolean): void {
    const { reading, frames, ctx, own, wrapped, carriedNotional, talk } = r;
    if (own) this.use(...own.frames);
    this.use(r.carriedChannel);
    const denied = mayDenied(reading);
    this.use(frames.may, frames.mayHost, frames.likely, ...frames.standalone, ...noteFrames(frames));
    if (denied) this.useDenied(reading, denied);
    this.useSharedLinks();
    // R1-3: a first mention in a nested reading is written as its kind, as one under a hinge is.
    for (const v of this.visited) this.use(...v.frames.filter((f) => f.key === "slot:newMember"));
    const parts = this.visited.flatMap((v) => readingParts(v, v === reading));
    const unused = parts.filter((p) => !this.used.has(p.of));
    if (unused.length) {
      const first = unused[0]!;
      return this.leave(reading, { construction: first.key, key: first.key, reason: "unused", unused: unused.map((p) => p.text) });
    }
    this.accounting.set(reading.id, { parts, used: this.used });
    if (wrapped) this.wraps.set(reading.id, wrapped);
    // Row 61: the act an ability names joins the `abl(T)` domain.
    if (wrapped?.kind === "ability") {
      // A quality's ability and its verb form's are one (`asact(Q, A)`): `zazozon gozuyexal.` and `zazozon vozuyexal.`.
      const verbForm = qualityAsVerb(reading.claim);
      if (verbForm) noteQuality(this, this.claim(reading.claim, ctx), this.claim(verbForm, ctx));
      else noteAct(this, this.claim(reading.claim, ctx));
    }
    const may = frames.may ?? frames.mayHost;
    r.acts.forEach((frame) => this.notes.push({ reading: reading.id, frame }));
    if (may) this.notes.push({ reading: reading.id, frame: may });
    if (denied) this.notes.push({ reading: reading.id, frame: reading.stanceLists![0]!.inner?.[0] ?? denied });
    frames.standalone.forEach((frame) => this.notes.push({ reading: reading.id, frame }));
    noteFrames(frames).forEach((frame) => this.notes.push({ reading: reading.id, frame }));
    if (own) own.frames.forEach((frame) => this.notes.push({ reading: reading.id, frame }));
    if (frames.notional) this.notes.push({ reading: reading.id, frame: frames.notional });
    else if (carriedNotional && this.used.has(carriedNotional)) this.notes.push({ reading: reading.id, frame: { ...carriedNotional, construction: carriedNotional.key } });
    talk.used.forEach((l) => this.notes.push({ reading: reading.id, frame: { ...l, construction: l.key } }));
    // R4d decision O-1: a plain claim keeps its term for a later *therefore*.
    const plain = bareFrames(frames, ctx) && !ctx.choice && bare && !claimTerms(reading.claim).some((t) => t.kind === "list" || t.kind === "clause" || t.kind === "quote" || t.kind === "blank");
    if (plain) this.plainTerms.set(reading.id, this.claim(existenceClaim(reading) ?? reading.claim, ctx));
    talkRules(this, reading, talk, r.out);
    this.readings.push(reading.id);
    this.lines.push(`% ${reading.id}`, `on(${ctx.id}).`, ...r.out);
  }

  /** A term inside the reading's wrap. */
  w(ctx: Ctx, inner: string): string {
    return wrapText(ctx.wrap, inner);
  }

  /** The reading's rules into `ctx.out`; true, or why it is left out. */
  body(reading: Reading, frames: Frames, ctx: Ctx, givenMayOver?: MayOver): true | Why {
    const claim = existenceClaim(reading) ?? this.sharedPredicate(reading.claim) ?? reading.claim;
    const denied = this.deniedLists(claim, ctx, frames);
    if ("reason" in denied) return denied;
    const { denial, second, inner, whole } = denied;
    const gated = this.orGate(reading, claim, frames, ctx, denied, givenMayOver);
    if (gated === true || "reason" in gated) return gated;
    const { mayOver } = gated;

    // Universal: the list term becomes X, its kind the body (rows 8, 9, R1-2).
    const body: Literal[] = [];
    const every: Every | true | Why = frames.universal ? this.universalBody(reading, claim, frames, frames.universal, ctx, denied, body) : { sign: 1, open: false, list: undefined };
    if (every === true || "reason" in every) return every;
    const { sign, open, list } = every;

    // Whole-list denial (row 4): the items cannot all hold.
    if (whole && denial && inner) return this.wholeDenial(reading, claim, frames, ctx, denial, inner);

    // The heads: the claim, or each denied item (row 2); a rank or tie list claims its rank terms (R1-8, R4c-1, R4c-2).
    // R4c-5: a verb join's SHARED part goes into each verb's term; R4c-6, R4c-7: a likeness or a collective word on the members.
    const ranked: Ranked | undefined = denial ? undefined : (this.ranked(reading, claim, frames, ctx) ?? this.verbJoin(reading, claim, frames, ctx) ?? this.asOne(claim, frames, ctx));
    const heads: Head[] = second
      ? denial!.members.flatMap((a) => second.members.map((b) => ({ ...this.substitutedAll(claim, [[denial!, a], [second, b]], { ...ctx, asserted: false }), sign: -1 as const })))
      : denial
      ? denial.members.map((m) => ({ ...this.substituted(claim, denial, m, { ...ctx, asserted: false }), sign: -1 as const }))
      : (ranked?.heads ?? [{ text: this.claim(claim, ctx), claim }]).map((h) => ({ ...h, sign: ctx.deny ? -1 : sign }));
    if (frames.universal && denial) heads.forEach((h) => (h.sign = -1));

    if (frames.because) return because(this, reading, frames, claim, heads, body, ctx, mayOver);
    if (frames.although) return although(this, reading, frames, heads, body, ctx);
    const zone = this.bodyZone(reading, frames, ctx, open);
    if (zone && "reason" in zone) return zone;
    if (frames.hinge) {
      // R4b-15 (D14): the earlier covers the later; a zone first marks the conditional (R4e decision 3).
      const first = zone && (over(reading, frames.zone!, frames.hinge) ? true : over(reading, frames.hinge, frames.zone!) ? false : undefined);
      if (zone && first === undefined) return zoneNoRow(frames);
      return hinge(this, reading, frames.hinge, heads, body, ctx, mayOver, false, zone ? { term: zone.term, first: !!first } : undefined);
    }
    if (frames.restrictor) return this.restrictorBody(reading, frames, frames.restrictor, heads, ctx, { zone, denial, mayOver });
    this.headRules(reading, frames, ctx, heads, body, { open, list, denial, second, zone, mayOver });
    this.memberRules(reading, claim, frames, ctx, ranked, denial);
    return true;
  }

  /**
   * The claim's denial lists, the first as `denial` and a second as `second`, and whether `denial` denies its whole
   * list; or why they have no row.
   */
  deniedLists(claim: Claim, ctx: Ctx, frames: Frames): Denials | Why {
    // R4c-3 (D7): `ue` (*anything but*) denies each listed item, as `u` does; the outside item adds no rule.
    const denials = claimTerms(claim, false).filter((t): t is ListTerm => t.kind === "list" && (denies(t, "joinSeries:u") || denies(t, "joinSeries:ue")));
    // R4c-4 (D9): two `u` lists in one clause deny every pairing, on a plain claim only.
    const second = denials[1];
    const listedOnly = (t: ListTerm): boolean => denies(t, "joinSeries:u") && !(t.parts.length > 1 && t.parts.at(-1)!.members.length === 0);
    if (denials.length > 2 || (second && (!denials.every(listedOnly) || frames.universal || frames.because || frames.hinge || frames.restrictor || frames.zone || ctx.deny))) return { construction: "join.u", key: "joinSeries:u", reason: "noRow" };
    // An empty verb list, `vul` with no items (`zazozon godozel vul.`), denies nothing and claims nothing: left, as `…er`
    // with no items and a verb is, so it never counts as kept. `var` (*does something*) is no denial.
    const verbs = claim.verb?.kind === "list" ? claim.verb : undefined;
    if (verbs && denials.includes(verbs) && !verbs.members.length && verbs.values["ending"] !== "r") return { construction: "join.u", key: denies(verbs, "joinSeries:ue") ? "joinSeries:ue" : "joinSeries:u", reason: "noRow" };
    const denial = denials[0];
    for (const d of denials) this.use(...(d.frames ?? []).filter((f) => f.key === "joinSeries:ue"));
    // R3-1 row 7: the list a whole-list denial denies; `vael vul` denies each item, as a plain denial does.
    const inner = denial && denial.parts.length > 1 && denial.parts.at(-1)!.members.length === 0 ? joinOf(denial.parts[0]!.join) : undefined;
    // R4b-24: `vaem vul` as `vael vul` ("On `ae`, even `-m` still needs at least one of the listed items").
    const whole = !!inner && !(inner.series === "ae" && (inner.ending === "l" || inner.ending === "m"));
    return { denial, second, inner, whole };
  }

  /**
   * The claim's *or* lists and MAY's gate over them or over members: the `mayOver` the body goes on with, an *or*
   * list's own rules, or why they have no row.
   */
  orGate(reading: Reading, claim: Claim, frames: Frames, ctx: Ctx, denied: Denials, givenMayOver: MayOver | undefined): { mayOver: MayOver | undefined } | true | Why {
    const { denial, whole } = denied;
    let mayOver = givenMayOver;
    const ors = claimTerms(claim, false).filter(isOrList);
    // R4b-7 (D12): *because* with an *or* list in its outcome, alone. Holders row 4: an *or* list in a plain view, with
    // no seam MAY.
    const becauseOr = !!frames.because && !(frames.may || frames.restrictor || frames.hinge || becauseDenied(reading));
    if (ors.length > 1 || (ors.length && (denial || frames.universal || frames.restrictor || frames.hinge || (frames.because && !becauseOr) || frames.although || frames.zone || (ctx.wrap && !plainView(ctx.wrap)) || frames.mayHost || ctx.deny || frames.likely))) return noJoinRow(`joinSeries:${ors[0]!.values["series"]}`);
    if (ctx.deny && denial) return noJoinRow("joinSeries:u");
    // R3-1 row 5: MAY over an or list gates it, as over a hinge.
    if (ors.length && frames.may) [ctx.choice, mayOver] = [false, "gate"];
    // R4b-18, R4b-19: plain MAY over members or over a whole-list denial gates them, as over an *or* list. Any other
    // choice or gate over them has no row.
    const listed = whole || claimMemberLists(claim, reading).size > 0;
    const plainMay = !!frames.may && !ctx.wrap && !frames.mayHost && !frames.likely && !frames.universal && !frames.restrictor && !frames.zone && !frames.because;
    if (listed && ctx.choice && !mayOver && plainMay) [ctx.choice, mayOver] = [false, "gate"];
    else if (listed && (ctx.choice || mayOver)) return { construction: "frameCombination", reason: "noRow" };
    // R4e-6: MAY over a hinge is row 15 on the conditional term, with no `maybe(Id)` gate (the hinge's rules wait on the term).
    if (mayOver === "gate" && !frames.hinge) {
      this.rule(ctx, `maybe(${ctx.id})`, [], "gate");
      ctx.gate = `maybe(${ctx.id})`;
    }
    if (ors.length && !frames.because) return orList(this, reading, claim, ors[0]!, ctx);
    return { mayOver };
  }

  /**
   * A universal's body (rows 8, 9, R1-2): its list term becomes X, and its kind's `isa` premise and its exceptions go
   * into `body`; its sign, whether it is open, and its list, or true when row 9 wrote it whole, or why it has no row.
   */
  universalBody(reading: Reading, claim: Claim, frames: Frames, f: Frame, ctx: Ctx, denied: Denials, body: Literal[]): Every | true | Why {
    // A collective verb (`-x`) says something of the group, not of each member: no per-member rule.
    if (collective(claim)) return { construction: f.construction, key: f.key, reason: "noRow" };
    const list = f.hosted;
    const none = f.key === "joinSeries:u:kind";
    const closed = list && universalInstance(list, none ? "u" : "ua");
    // Open `zuam` + kind: the same kind, read through the closed condition (the step itself never runs on it).
    const instance = closed ?? (list?.kind === "list" && !none && list.values["ending"] === "m" ? universalInstance({ ...list, values: { ...list.values, ending: "l" } }) : undefined);
    if (!list || !instance || instance.kind !== "thing" || instance.details.length) return { construction: f.construction, key: f.key, reason: "noRow" };
    const open = !closed;
    // R4b-21: MAY with a closed universal only (row 8), never with *no K* and no verb.
    const lone = !claim.verb && !claim.predicate.length && Object.keys(claim.roles).length === 1;
    if (frames.may && (open || lone)) return { construction: "frameCombination", reason: "noRow" };
    const sign = none ? -1 : 1;
    if (denied.denial && (none || denied.whole)) return { construction: "join.u", key: "joinSeries:u", reason: "noRow" };
    const k = thingKind(this, instance);
    this.kinds.set(name(instance.root), instance);
    ctx.subst.set(list, { text: "X" });
    this.use(f, ...(f.inner ?? []), ...(list.kind === "list" ? (list.sharedDetails ?? []) : []));
    this.bound.add(instance.head);
    // R2-5: inside a view, the kind is the holder's too; a say word's kind is your own claim (R4a-10).
    const isa = ctx.wrap?.kind === "say" ? `isa(X,${k})` : this.w(ctx, `isa(X,${k})`);
    body.push({ atom: `holds(${isa})`, premise: isa });
    for (const m of excepted(this, reading.id, list)) body.push({ atom: `X!=${m}` });
    ctx.every = { list, kind: k };
    const say = ctx.wrap?.kind === "say" ? ctx.wrap : undefined;
    if (say && frames.say && over(reading, frames.say, f)) {
      // R4a-11: over a universal the whole stays one wrapped term, `T[every(K)]`, and the say word, whatever its
      // answer, reaches each one (permission-consent.md#say-reach).
      if (none || open || denied.denial || claim.verb === list) return { construction: "frameCombination", reason: "noRow" };
      const whole = new Map(ctx.subst).set(list, { text: `every(${k})` });
      this.rule(ctx, this.w(ctx, this.claim(claim, { ...ctx, subst: whole })), []);
    }
    if (lone) {
      // R4a-3: inside a holder's view, *no K* clashes with the holder's own `isa` views.
      if (!none || frames.hinge || frames.because || (ctx.wrap && !plainView(ctx.wrap))) return { construction: f.construction, key: f.key, reason: "noRow" };
      // Row 9: the `isa` premise and the exceptions are the caller's body.
      this.fromRow(ctx, 9, { values: { Id: ctx.id }, lead: body, leadFor: ["holds(isa(X, K))"], wrap: (t) => this.w(ctx, t) });
      return true;
    }
    return { sign, open, list };
  }

  /** Whole-list denial (row 4): the items cannot all hold. */
  wholeDenial(reading: Reading, claim: Claim, frames: Frames, ctx: Ctx, denial: ListTerm, inner: Join): true | Why {
    // R4a-2: inside a holder's view, the items are the holder's views. A say word reaches the whole denied list as one
    // act, so under it the head and each item are written inside the say word, as in a plain view
    // (permission-consent.md#say-reach).
    if (frames.hinge || frames.because || frames.zone || frames.restrictor || (ctx.wrap && !plainView(ctx.wrap) && ctx.wrap.kind !== "say")) return { construction: "join.u", key: "joinSeries:u", reason: "noRow" };
    if (inner.series === "e" && (inner.ending === "l" || inner.ending === "m")) return notOne(this, reading, claim, denial, ctx, inner.ending === "m");
    if (inner.series === "e" || inner.series === "ae") return noJoinRow("joinSeries:u");
    denial.members.forEach((m, i) => {
      const item = this.substituted(claim, denial, m, { ...ctx, asserted: false });
      this.slots.set(`i(${ctx.id},${i + 1})`, { reading: reading.id, claim: item.claim });
    });
    this.fromRow(ctx, 4, { values: { Id: ctx.id }, items: denial.members.length, wrap: (t) => this.w(ctx, t) });
    return true;
  }

  /**
   * Row 14's zone, outside MAY's choice. A say-word zone only on a plain claim or beside MAY (R4b-9); on a universal
   * only a closed `zual` (R4b-12, R4b-13).
   */
  bodyZone(reading: Reading, frames: Frames, ctx: Ctx, open: boolean): Zone | Why | undefined {
    const zone = frames.zone ? zoneOf(this, reading, frames.zone, { ...ctx, choice: false }) : undefined;
    if (!zone || "reason" in zone) return zone;
    if ((zone.say && (frames.universal || frames.restrictor || frames.hinge)) || (frames.universal && (frames.universal.key !== "joinSeries:ua" || open))) return zoneNoRow(frames);
    return zone;
  }

  /** A restrictor over the head (`hual`, `hal`, `huam`; restrictors.md); true, or why it has no row. */
  restrictorBody(reading: Reading, frames: Frames, restrictor: Frame, heads: Head[], ctx: Ctx, shape: Pick<HeadShape, "zone" | "denial" | "mayOver">): true | Why {
    const { zone, denial, mayOver } = shape;
    const v = restrictor.values;
    // R4d-6 (restrictors.md#only-when-never-hal): an occasion clause (`huxal blarl …`) is listed, in the marker's data.
    const occasion = restrictor.hosted?.kind === "clause" ? restrictor.hosted : undefined;
    const listed = !!restrictor.occasions?.length || !!occasion;
    const always = v["series"] === "ua" && v["ending"] === "l";
    const never = v["series"] === "a" && v["ending"] === "l";
    const usually = v["series"] === "ua" && v["ending"] === "m";
    const bad = { construction: restrictor.construction, key: restrictor.key, reason: "noRow" };
    if (denial || !(always || never || usually) || (usually && listed)) return bad;
    // R4b-22: MAY over bare `hual` / `hal` gates row 15 (the gate is already on ctx); `huam` has no row there.
    if (frames.may && usually) return bad;
    if (frames.may && mayOver === "outcome") {
      // R4b-23 (D13, restrictors.md#always-hual): `hual` over MAY is `may(T)` with the marker `always(may(T))`; it
      // clashes with *never*, not with one *not*. D18: it also writes row 15's choice on T.
      if (!always || listed) return bad;
      this.use(restrictor);
      const t = heads[0]!.text;
      this.fromRow(ctx, 15, { when: "hualMay", values: { T: t } });
      poolClaim(this, reading, t, heads[0]!.claim, 1);
      return true;
    }
    // R4b-14: a zone only with bare `hual` / `hal`.
    if (zone && (usually || listed)) return zoneNoRow(frames);
    this.use(restrictor);
    const h = heads[0]!;
    // R4a-1: inside a holder's view each term is wrapped, the marker too (`always(view(H, T))`).
    if (usually) {
      this.open(ctx, h.text, [], "huam");
    } else this.restrictorMark(reading, ctx, h, always, listed, occasion);
    // R4b-14 (restrictors.md#always-hual): `hual` marks its act against the zone, the marker too; `hal` has no event to mark.
    if (zone && always) {
      this.rule(ctx, `against(${h.text},${zone.term})`, []);
      this.rule(ctx, `against(${h.text},${zone.term})`, [], "always");
    }
    poolClaim(this, reading, h.text, h.claim, never && !listed ? -1 : 1);
    return true;
  }

  /** `hual` / `hal`'s row 15 rule, unless the occasions are listed, and its marker, inside a holder's view wrapped too. */
  restrictorMark(reading: Reading, ctx: Ctx, h: Head, always: boolean, listed: boolean, occasion: Extract<Term, { kind: "clause" }> | undefined): void {
    const wrap = (t: string): string => this.w(ctx, t);
    if (!listed) this.fromRow(ctx, 15, { when: always ? "hual" : "hal", values: { T: h.text }, wrap });
    const stand = occasion ? reading.links.find((l) => l.kind === "standIn" && l.to === occasion.reading.id) : undefined;
    let marked = h.text;
    if (occasion && stand) {
      const mark: Detail = { kind: "occasion", construction: stand.key, key: stand.key, anchor: stand.anchor, words: stand.words, values: {}, hosted: occasion };
      marked = this.claim({ ...h.claim, details: [...h.claim.details, mark] }, ctx);
    }
    // The marker: row 38's when an occasion clause stands in, else row 15's.
    this.fromRow(ctx, occasion && stand ? 38 : 15, { when: always ? "hualMark" : "halMark", values: { T: marked }, wrap });
  }

  /**
   * Each head's rule (or row 10's, open), its mark against a zone, its pooled claim or universal template, and its
   * `may(T)`.
   */
  headRules(reading: Reading, frames: Frames, ctx: Ctx, heads: Head[], body: Literal[], shape: HeadShape): void {
    const { open, list, zone, mayOver } = shape;
    // R2-7, R2-9: a ban's act is matched against the acts it may meet, as a denied term is.
    const ban = sayOf(ctx.wrap)?.answer === "u";
    const wrap = (t: string): string => this.w(ctx, t);
    for (const h of heads) {
      if (open) this.open(ctx, h.text, body);
      else {
        const read = headRule(h, frames, body, shape, wrap);
        this.fromRow(ctx, read.row, read.how);
      }
      // Row 67: RESIDUE claims the event (row 1, above) and that its outcome is still in effect.
      if (frames.climate && !ctx.wrap) this.fromRow(ctx, 67, { values: { T: h.text }, lead: body });
      // Row 72: *already*, *still* and *not yet* write their stage beside the claim or its denial.
      const stage = frames.phase && !ctx.wrap ? stageOf(frames.phase) : undefined;
      if (stage) this.fromRow(ctx, 72, { when: stage, values: { T: h.text }, lead: body });
      if (zone) this.headAgainst(reading, ctx, h, zone, body);
      if (list) this.templates.push({ ctx, list, claim: h.claim, sign: ban ? -1 : h.sign });
      else if (!h.unasked) poolClaim(this, reading, h.text, h.claim, ban ? -1 : h.sign);
      // R3-5: every MAY reading gives `may(T)`, which a hinge on a MAY condition reads; the holder's own MAY (R3-6) is
      // already a term inside the view.
      // R4b-18: over members the gate's `may(T)` is on the list term, ungated. R4b-20: over a say word, `may(say(..T))`.
      // R4b-21: the binder over MAY gives `may(T[X])` per member; MAY over the binder has only the gate.
      const mayRow = (frames.may && (!ctx.wrap || ctx.wrap.kind === "say") && !(frames.universal && mayOver === "gate")) || frames.mayHost;
      if (mayRow) this.rule({ ...ctx, choice: false, gate: undefined }, `may(${this.w(ctx, lit(h))})`, list ? body : []);
    }
  }

  /**
   * R2-1 row 9, R2-11: the act is still your claim, marked against its zone; a say-word zone claims its say word.
   * R4b-9: beside MAY the mark needs the act, and so it does beside your intention, which claims no act; R4b-12: on a
   * universal, each member's.
   */
  headAgainst(reading: Reading, ctx: Ctx, h: Head, zone: Zone, body: Literal[]): void {
    const plain = { ...ctx, choice: false };
    this.rule(plain, `against(${lit(h)},${zone.term})`, ctx.choice || ctx.wrap?.kind === "intention" ? [{ atom: `holds(${lit(h)})`, premise: lit(h) }] : body);
    if (zone.say) this.rule(plain, wrapText(zone.say, lit(h)), []);
    if (zone.say?.answer === "u") poolClaim(this, reading, h.text, h.claim, -1);
  }

  /**
   * Membership (row 10): the claim keeps its list term, and each member (or each paired place) holds; R2-5, inside a
   * view too. R4a-11: under a plain say word the content stays one wrapped term, and the say word, whatever its
   * answer, reaches each member.
   */
  memberRules(reading: Reading, claim: Claim, frames: Frames, ctx: Ctx, ranked: Ranked | undefined, denial: ListTerm | undefined): void {
    // R4c-2 (D17), R4c decision 2: a rank or tie with a verb gives each member's act, as row 11 does.
    const lists = ranked?.acts ? new Map<Term, object | undefined>([[ranked.acts, undefined]]) : undefined;
    // R4d-9: after a verb join, row 11 on each verb's claim; R4d-10's paired verbs wrote their member rules already.
    if (ranked?.verbs) {
      if (!ranked.paired) for (const h of ranked.heads) this.members(reading, h.claim, ctx);
    } else if (!denial && !frames.universal && !ranked?.one && (!sayOf(ctx.wrap) || ctx.wrap?.kind === "say")) this.members(reading, claim, ctx, lists);
  }

  /**
   * Row 10: an open generalization gives only *could be*; with everyday defaults switched on it holds until denied.
   * `body` stands for the row's `isa` premise (empty for open `huam`, row 15's key `huam`).
   */
  open(ctx: Ctx, head: string, body: Literal[], when?: "huam"): void {
    const how: RuleFill = { values: { "T[X]": head }, lead: body, leadFor: ["holds(isa(X, K))"], wrap: (t) => this.w(ctx, t) };
    this.fromRow(ctx, when ? 15 : 10, { ...how, when });
  }

  /**
   * A rank or tie list on one shared scale, and nothing else in the clause but a verb: the terms it claims, each with
   * the claim a question is matched against, and the list whose members each act; undefined for any other shape.
   * - R1-8: two names before `zol`, `more(S, A, B)`, the scale with its degree (comparative-arity.md#amount-scale).
   * - R4c decision 3: three or more before `zol`, `more(S, Xi, Xj)` for each i < j in text order; `zaol` sorts low to
   *   high, so each later name ranks higher (list-structure.md#a-word-for-the-whole-list).
   * - R4c-1: one name before `zol`, the superlative `most(S, A)` (comparatives.md#superlatives); a `/w/` degree goes to
   *   the notes.
   * - D22: an ordinal on `/w/` there is a place on the scale, `place(S, A, N)` (comparative-arity.md#place-on-a-scale);
   *   no `more(..)`, since the set it ranks in is unstated. The generic rules clash two places and deny the top.
   * - R4c-2 (D17): a tie, `tie(S, A, B, E)` per ordered pair, E `l` or `m` (comparatives.md#equatives); the unpicked
   *   marker before `zoem` (knowing.md#when-unsure) gives the bare `zoem` tie, E `m`.
   * - R4c decision 4: a closed tie of two with a factor is `ratio(S, A, B, V)`, no tie (comparative-arity.md#factor);
   *   D21: pooled for questions, since `match()` compares the scale, the factor and the ending.
   * - R4c decision 2, D17: with a verb the scale is `/h/` and each member's act holds (comparative-arity.md#manner-scale).
   * Beyond R1-8 the clause has no frame: a denied rank and `zom` wait.
   */
  ranked(reading: Reading, claim: Claim, frames: Frames, ctx: Ctx): { heads: RankHead[]; acts?: ListTerm } | undefined {
    const z = claim.roles.z;
    if (claim.predicate.length || claim.roles.d || claim.roles.b || claim.details.length) return undefined;
    if (z?.kind !== "list" || z.parts.length !== 1 || z.frames?.length || z.bound) return undefined;
    const shared = z.sharedDetails ?? [];
    const scale = shared[0];
    if (shared.length !== 1 || !scale) return undefined;
    // The unpicked marker before the tie (knowing.md#when-unsure) leaves its ending in `values.unpicked`: the tie is
    // read as the bare `zoem` tie, as MAY with the marker is read as bare MAY.
    const { series } = z.values;
    const ending = z.values["ending"] ?? z.values["unpicked"];
    const n = z.members.length;
    const named: string[] = [];
    const names = (i: number): string => (named[i] ??= this.kind(z.members[i]!, `z${i + 1}`, ctx));
    if (!claim.verb && series === "o" && n === 2 && scale.values["role"] === "scale") {
      this.use(z, scale);
      // Row 69: FORMER as the bar ranks the one name against how it used to be.
      if (formerBarOf(claim)) return { heads: [{ text: rowHead(69, 0, { S: this.detail(scale, ctx), A: names(0) }), claim }] };
      return { heads: [{ text: rowHead(17, 0, { S: this.detail(scale, ctx), A: names(0), B: names(1) }), claim }] };
    }
    if (!bareFrames(frames, ctx) || (claim.verb && (scale.kind !== "adverb" || collective(claim)))) return undefined;
    // The claim over two of the members, in that order, as `zol` or `zoel`: what a question about the pair is matched against.
    const pair = (i: number, j: number): Claim => {
      const members = [z.members[i]!, z.members[j]!];
      const values = series === "ao" ? { ...z.values, series: "o" } : z.values;
      return replaceTerm(claim, z, { ...z, members, values, parts: [{ ...z.parts[0]!, members }] });
    };
    const role = scale.values["role"];
    let heads: RankHead[] | undefined;
    if (series === "o" && role === "scale" && n === 1) heads = this.placeHeads(reading, claim, scale, ctx, names);
    else if ((series === "o" || (series === "ao" && !claim.verb)) && role === "scale" && n >= 2) heads = this.rankHeads(scale, ctx, series, n, names, pair);
    else if (series === "oe" && role === "equative" && n >= 2 && (ending === "l" || ending === "m")) heads = this.tieHeads(claim, scale, ctx, ending, n, names, pair);
    if (!heads) return undefined;
    this.use(z, scale);
    if (!claim.verb) return { heads };
    return { heads: [{ text: this.claim(claim, ctx), claim }, ...heads], acts: z };
  }

  /**
   * One name before `zol` (R4c-1): the superlative `most(S, A)`, its `/w/` degree to the notes; or (D22) its place on
   * the scale, `place(S, A, N)`, when an ordinal is on the `/w/`.
   */
  placeHeads(reading: Reading, claim: Claim, scale: Detail, ctx: Ctx, names: (i: number) => string): RankHead[] | undefined {
    const inner = scale.details ?? [];
    const place = inner.length === 1 ? detailNumber(inner[0]!) : undefined;
    if (place) {
      if (claim.verb) return undefined;
      return [{ text: rowHead(32, 0, { S: this.detail({ ...scale, details: undefined }, ctx), A: names(0), N: this.value(place) }), claim }];
    }
    if (inner.some((d) => detailNumber(d))) return undefined;
    const text = rowHead(23, 0, { S: this.detail({ ...scale, details: undefined }, ctx), A: names(0) });
    inner.forEach((d) => this.notes.push({ reading: reading.id, frame: d }));
    return [{ text, claim }];
  }

  /** Two or more names before `zol` (R1-8, R4c decision 3), or `zaol` low to high: `more(S, A, B)` for each pair. */
  rankHeads(scale: Detail, ctx: Ctx, series: string | undefined, n: number, names: (i: number) => string, pair: (i: number, j: number) => Claim): RankHead[] {
    const heads: RankHead[] = [];
    const s = this.detail(scale, ctx);
    for (let i = 0; i < n; i++)
      for (let j = i + 1; j < n; j++) {
        const [hi, lo] = series === "o" ? [i, j] : [j, i];
        heads.push({ text: rowHead(17, 0, { S: s, A: names(hi), B: names(lo) }), claim: pair(hi, lo) });
      }
    return heads;
  }

  /**
   * A tie (R4c-2, D17): `tie(S, A, B, E)` per ordered pair; a closed tie of two with a factor (R4c decision 4) is
   * `ratio(S, A, B, V)` instead.
   */
  tieHeads(claim: Claim, scale: Detail, ctx: Ctx, ending: string, n: number, names: (i: number) => string, pair: (i: number, j: number) => Claim): RankHead[] | undefined {
    const inner = scale.details ?? [];
    const factor = inner.length === 1 && inner[0]!.kind === "amount" ? detailNumber(inner[0]!) : undefined;
    if (factor) {
      if (ending !== "l" || n !== 2 || claim.verb) return undefined;
      // The inverse marker `ru` divides (*half as big*): the same ratio the other way round.
      const inverse = ["-", "ru"].includes(wordStem(factor)?.marker ?? "");
      const v = this.value(factor);
      if (inverse && !/^v\(-/.test(v)) return undefined;
      const [a, b] = inverse ? [names(1), names(0)] : [names(0), names(1)];
      return [{ text: rowHead(24, 1, { S: this.detail({ ...scale, details: undefined }, ctx), A: a, B: b, V: inverse ? v.replace(/^v\(-/, "v(") : v }), claim }];
    }
    if (inner.length) return undefined;
    const heads: RankHead[] = [];
    const s = this.detail(scale, ctx);
    for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) if (i !== j) heads.push({ text: rowHead(24, 0, { S: s, A: names(i), B: names(j), E: ending }), claim: pair(i, j) });
    return heads;
  }

  /** The claim with one list term replaced by one of its items. */
  substituted(claim: Claim, list: Term, item: Term, ctx: Ctx): { text: string; claim: Claim } {
    return this.substitutedAll(claim, [[list, item]], ctx);
  }

  /** The claim with each list term replaced by the item paired with it (R4c-4: one item of each of two denial lists). */
  substitutedAll(claim: Claim, pairs: [Term, Term][], ctx: Ctx): { text: string; claim: Claim } {
    const subst: Subst = new Map(ctx.subst);
    let out = claim;
    for (const [list, item] of pairs) {
      const enc = list === claim.verb && item.kind === "thing" ? thingKind(this, item) : claim.predicate.includes(list) ? this.kind(item, "g", ctx) : this.term(item, placeOf(claim, list), ctx);
      subst.set(list, { text: enc, term: item });
      this.use(list);
      out = replaceTerm(out, list, item);
    }
    return { text: this.claim(claim, { ...ctx, subst }), claim: out };
  }

  /**
   * An `a` verb list, closed or open, on a plain claim: a claim per verb, with the clause's roles and each shared unit; a verb's own
   * object stays its own (`verbs`, the claim with each verb as its own claim).
   * - R4d-9 (verb-and-stance-joins.md#vp-clause-forms): `holds(V_k(..)) :- on(Id).` per verb (`zazozon vowurol veruvol
   *   val.`); a member list in a role takes row 11 per verb.
   * - R4c-5 (list-structure.md#a-word-for-the-whole-list): a SHARED `/h/` adverb, or a `/d/` or `/b/` after the join (the
   *   `verbShared` link), is in each verb's term.
   * - R4d-10 (list-structure.md#respectively): `wubam` on the verb list pairs it with a role's list by index, row 11
   *   paired: `holds(V_k(z(X), ..)) :- member(ls(Id, z), X, k), on(Id).` (`paired`), with no list-term claim.
   * Undefined for any other shape.
   */
  verbJoin(reading: Reading, claim: Claim, frames: Frames, ctx: Ctx): { heads: { text: string; claim: Claim; unasked?: true; body?: Literal[] }[]; verbs: true; paired?: true } | undefined {
    const v = claim.verb;
    if (v?.kind !== "list" || !memberList(v) || !bareFrames(frames, ctx)) return undefined;
    const shared = v.sharedDetails ?? [];
    const links = reading.links.filter((l) => l.kind === "verbShared");
    if (!shared.every((d) => d.key === "unit:h" && d.values["role"] === "distribute")) return undefined;
    const others = claimTerms(claim, false).filter((t) => t !== v && t.kind === "list");
    const each: Claim = { ...claim, details: [...claim.details, ...shared] };
    // Each verb's claim. A verb with its own object is a clause item: its roles join the clause's, its object its own.
    const own = (m: Term): Claim | undefined => {
      if (m.kind === "thing") return { ...each, verb: m };
      if (m.kind !== "clause") return undefined;
      const inner = m.reading.claim;
      if (inner.verb?.kind !== "thing" || inner.predicate.length || m.reading.links.length) return undefined;
      if (m.reading.frames.some((f) => f.key !== "slot:newMember" || !f.hosted || f.hosted.kind === "list")) return undefined;
      if (claimTerms(inner, false).some((t) => t.kind === "list") || (["z", "d", "b"] as const).some((r) => inner.roles[r] && each.roles[r])) return undefined;
      return { ...each, verb: inner.verb, roles: { ...each.roles, ...inner.roles }, details: [...each.details, ...inner.details] };
    };
    const items = v.members.map(own);
    if (!items.every((c): c is Claim => c !== undefined)) return undefined;
    // A first mention as verb k's own object is `nm(Id, Rk)`, its role and the verb's place, so two verbs' never share one.
    const mention = (): void => {
      v.members.forEach((m, k) => {
        if (m.kind !== "clause" || !m.reading.frames.length) return;
        const r = m.reading;
        for (const f of r.frames) {
          const t = f.hosted!;
          this.newMembers.add(t);
          const role = (["z", "d", "b"] as const).find((x) => r.claim.roles[x] && throughAntecedent(r.claim.roles[x]!) === t);
          if (role && ctx.asserted === true && t.kind === "thing" && !t.named) this.firstMention(t, `${role}${k + 1}`, ctx);
        }
        this.use(...r.frames);
        if (!this.visited.includes(r)) this.visited.push(r);
      });
    };
    const pairing = v.join ? reading.links.find((l) => l.kind === "pairing" && l.words.includes(v.join!)) : undefined;
    if (!pairing) {
      // Row 11 per verb: a role list is read by `members()` on each verb's claim.
      const lists = claimMemberLists(each, reading);
      if (others.some((t) => !lists.has(t))) return undefined;
      mention();
      const heads = items.map((c) => ({ text: this.claim(c, ctx), claim: c }));
      this.use(v, ...shared, ...links);
      return { heads, verbs: true };
    }
    const l = pairing.partners?.find((t): t is ListTerm => others.includes(t) && memberList(t) && t.members.length === v.members.length && !claim.predicate.includes(t));
    if (!l || others.length !== 1) return undefined;
    mention();
    const place = placeOf(claim, l);
    const ls = this.term(l, place, ctx);
    const skip = excepted(this, reading.id, l);
    const heads = items.map((c, k) => {
      const enc = this.term(l.members[k]!, `${place}${k + 1}`, ctx);
      this.facts.add(`member(${ls},${enc},${k + 1}).`);
      // The pool keeps each verb's claim on its paired member, as row 11's member places.
      if (!skip.includes(enc)) poolClaim(this, reading, this.claim(c, { ...ctx, subst: new Map(ctx.subst).set(l, { text: enc }) }), replaceTerm(c, l, asMember(l.members[k]!, l)), 1);
      const text = this.claim(c, { ...ctx, subst: new Map(ctx.subst).set(l, { text: "X" }) });
      // Row 44's head body, read from the row; the head text is the claim encoder's, and the skip stays code.
      const body: Literal[] = [...filledHeads(44, { values: { "ls(Id, P)": ls, k: String(k + 1) } })[0]!.body, ...skip.map((m) => ({ atom: `X!=${m}` }))];
      return { text, claim: c, unasked: true as const, body };
    });
    this.use(v, l, pairing, ...shared, ...links);
    return { heads, verbs: true, paired: true };
  }

  /**
   * Members as one, with no verb and no member rule (`one`):
   * - R4c-7 (collectives.md#adjectives-g): a collective SHARED `/ɡ/` adjective (`-x`), `isa(ls(Id, z), K)`, the list as
   *   one unit, with no `member` facts and no `isa` per member (as row 11 for a collective verb).
   * - R4c-6 (relations.md, likeness): a SHARED likeness with no `bl-` word on named members, each to each other member:
   *   for each ordered pair A ≠ B the term of `A gewem blB.`
   */
  asOne(claim: Claim, frames: Frames, ctx: Ctx): { heads: { text: string; claim: Claim }[]; one: true } | undefined {
    const z = claim.roles.z;
    if (claim.verb || claim.predicate.length || claim.roles.d || claim.roles.b || claim.details.length) return undefined;
    if (z?.kind !== "list" || !memberList(z) || !bareFrames(frames, ctx)) return undefined;
    const shared = z.sharedDetails ?? [];
    const d = shared[0];
    if (shared.length !== 1 || !d || d.hosted || d.details?.length || d.words.length !== 1) return undefined;
    const word = d.words[0]!;
    if (word.family.kind !== "content") return undefined;
    const root = word.family.roots.join("");
    const kindOf = (detail: Detail): Term => ({ kind: "thing", head: word, root, named: false, details: [detail] });
    const heads: { text: string; claim: Claim }[] = [];
    if (d.values["role"] === "collective" && d.key === "slot:adj") {
      const one: Claim = { ...claim, predicate: [kindOf(d)] };
      heads.push({ text: filledHeads(29, { values: { "ls(Id, z)": this.term(z, "z", ctx), K: this.kind(one.predicate[0]!, "g", ctx) } })[0]!.term, claim: one });
    } else if (d.values["role"] === "distribute" && d.key === "overlay:likeness:g" && z.members.every((m) => m.kind === "thing" && m.named)) {
      z.members.forEach((a, i) =>
        z.members.forEach((b, j) => {
          if (i === j) return;
          const pair: Claim = { roles: { z: a }, predicate: [kindOf({ ...d, hosted: b })], details: [] };
          heads.push({ text: this.claim(pair, ctx), claim: pair });
        }),
      );
    } else return undefined;
    this.use(z, d);
    return { heads, one: true };
  }

  /**
   * Row 1 over row 11: named members with a SHARED `/ɡ/` adjective and no verb (`zazozon zalazun zal gamayam.`) are
   * each of its kind, `isa(X, K)`, as one name with the word is (`zazozon gamayam.`). The claim with the word as its
   * predicate, carrying the word as its detail as the reader gives a lone `/ɡ/` word; undefined for any other shape.
   */
  sharedPredicate(claim: Claim): Claim | undefined {
    const z = claim.roles.z;
    if (claim.verb || claim.predicate.length || claim.roles.d || claim.roles.b || claim.details.length) return undefined;
    if (z?.kind !== "list" || z.values["series"] !== "a" || z.parts.length !== 1 || z.frames?.length || z.bound) return undefined;
    const shared = sharedAdjectives(z);
    if (shared?.length !== 1 || !z.members.every((m) => m.kind === "thing" && m.named)) return undefined;
    const word = shared[0]!.words[0]!;
    if (shared[0]!.words.length !== 1 || word.family.kind !== "content") return undefined;
    this.use(shared[0]!);
    return { ...claim, predicate: [{ kind: "thing", head: word, root: word.family.roots.join(""), named: false, details: [shared[0]!] }] };
  }

  /**
   * Row 14 over row 11: a SHARED `/ɡ/` adjective on a list of first-mention nouns is a detail of each, `detail(nm(..),
   * dt(..))`, as the word on one noun is. The details, when every member is a first-mention noun of an asserted claim.
   */
  sharedDetails(list: ListTerm, ctx: Ctx): Detail[] | undefined {
    // R4c-5 (list-structure.md#a-word-for-the-whole-list): a hosting `/ɡ/` word, a SHARED hook, or a likeness with its model, too.
    const all = list.sharedDetails ?? [];
    const each = (d: Detail): boolean => d.values["role"] === "distribute" && (d.key === "slot:adj" || d.key === "hookJob:genitive" || (d.key === "overlay:likeness:g" && !!d.hosted));
    const shared = all.length && all.every(each) ? all : undefined;
    return shared && ctx.asserted === true && list.members.every((m) => this.newMembers.has(m)) ? shared : undefined;
  }

  members(reading: Reading, claim: Claim, ctx: Ctx, lists = claimMemberLists(claim, reading)): void {
    if (!lists.size) return;
    const say = ctx.wrap?.kind === "say" ? ctx.wrap : undefined;
    const groups = new Map<object | Term, ListTerm[]>();
    const order = (l: Term): number => ["z", "d", "b", "g"].indexOf(placeOf(claim, l)[0]!);
    for (const [l, g] of [...lists].sort((a, b) => order(a[0]) - order(b[0]))) {
      const key = g ?? l;
      groups.set(key, [...(groups.get(key) ?? []), l as ListTerm]);
    }
    for (const group of groups.values()) {
      const subst: Subst = new Map(ctx.subst);
      const body: Literal[] = [];
      for (const link of reading.links) if (link.kind === "pairing" && group.some((l) => l.join && link.words.includes(l.join))) this.use(link);
      group.forEach((l, i) => {
        this.use(l);
        const place = placeOf(claim, l);
        const ls = this.term(l, place, ctx);
        const v = group.length > 1 ? `X${i + 1}` : "X";
        subst.set(l, { text: v });
        body.push({ atom: `member(${ls},${v},G)` });
        for (const m of excepted(this, reading.id, l)) body.push({ atom: `${v}!=${m}` });
        const shared = claim.predicate.includes(l) ? undefined : this.sharedDetails(l, ctx);
        l.members.forEach((m, j) => {
          const enc = claim.predicate.includes(l) ? this.kind(m, `${place}${j + 1}`, ctx) : this.term(m, `${place}${j + 1}`, ctx);
          this.facts.add(`member(${ls},${enc},${j + 1}).`);
          for (const d of shared ?? []) this.witness(ctx, `detail(${enc},${this.detail(d, ctx)})`, "detail");
        });
        if (shared) this.use(...shared);
      });
      // R4a-11: a list in the say word's own part is its `Who` too.
      const own = say && (["z", "d", "b"] as const).find((r) => r === say.part && group.includes(claim.roles[r] as ListTerm));
      const wrap = own ? { ...say, who: subst.get(claim.roles[own]!)!.text } : ctx.wrap;
      this.rule(ctx, wrapText(wrap, this.claim(claim, { ...ctx, subst })), body);
      // Each member place as a ground term, for fits.
      const size = group[0]!.members.length;
      for (let j = 0; j < size; j++) {
        let c = claim;
        const s: Subst = new Map(ctx.subst);
        for (const l of group) {
          const m = asMember(l.members[j]!, l);
          const place = placeOf(claim, l);
          s.set(l, { text: claim.predicate.includes(l) ? this.kind(l.members[j]!, `${place}${j + 1}`, ctx) : this.term(l.members[j]!, `${place}${j + 1}`, ctx) });
          c = replaceTerm(c, l, m);
        }
        const skipped = group.some((l) => excepted(this, reading.id, l).includes(s.get(l)!.text));
        if (skipped) continue;
        poolClaim(this, reading, this.claim(claim, { ...ctx, subst: s }), c, 1);
      }
    }
  }

  /**
   * R4e-2: `fits(B, A)` for each ordered pair of conditionals where A says at least B, matched by their slots, never by
   * their texts: the same name, or A an *iff*; the same outcome sign; *if* needs B's condition to say at least A's and
   * A's outcome at least B's (reversed for a denied outcome), *only if* the converse, *iff* both. *Unless*
   * (`if(neg(c(Id)), o(Id))`) pairs only with *unless*, its conditions matched the other way round.
   */
  conditionalPairs(): string[] {
    const out: string[] = [];
    const m = (q: string, t: string): boolean => {
      const a = this.slots.get(q);
      const b = this.slots.get(t);
      return !!a && !!b && !!match(a.claim, b.claim, this.sites(a.reading, b.reading));
    };
    for (const [tb, b] of this.conditionals) {
      for (const [ta, a] of this.conditionals) {
        if (tb === ta || !(a.name === b.name || a.name === "iff") || a.negOut !== b.negOut || a.negCond !== b.negCond || a.may !== b.may) continue;
        const [cA, cB, oA, oB] = [`c(${a.id})`, `c(${b.id})`, `o(${a.id})`, `o(${b.id})`];
        const enough = (): boolean => (b.negCond ? m(cB, cA) : m(cA, cB)) && (b.negOut ? m(oA, oB) : m(oB, oA));
        const needs = (): boolean => (b.negCond ? m(cA, cB) : m(cB, cA)) && (b.negOut ? m(oB, oA) : m(oA, oB));
        if (!(b.name === "if" ? enough() : b.name === "onlyif" ? needs() : enough() && needs())) continue;
        out.push(`fits(${tb},${ta}).`);
        const set = this.conditionalFits.get(tb) ?? new Set<string>();
        set.add(ta);
        this.conditionalFits.set(tb, set);
      }
    }
    return out;
  }

  /**
   * R3-7: a stance number (number-roles.md#number-as-stance-by-marker, special-values.md#special-number-as-stance). An
   * estimate (`th+N`, `th+`, `th-`, ending `-l` or `-m`) is R3-1 row 1's choice with the figure as data, `likely(Id, V)`;
   * certain (`th+e`) is a plain claim and no chance (`th+0e`) a denial. Other markers and endings have no row.
   */
  likely(frame: Frame, ctx: Ctx): true | Why {
    const word = frame.words[0];
    const stem = word && wordStem(word);
    const bad = { construction: frame.construction, key: frame.key, reason: "noRow" };
    if (!word || !stem || (word.ending !== "l" && word.ending !== "m")) return bad;
    if (stem.marker === "+" && !stem.groups.length && word.ending === "l" && (stem.digitlessExp === "e" || stem.digitlessExp === "0e")) {
      ctx.deny = stem.digitlessExp === "0e";
      return true;
    }
    if (stem.digitlessExp || !(stem.marker === "+" || (stem.marker === "-" && !stem.groups.length))) return bad;
    const value = stem.groups.length ? wordValue(word) : undefined;
    if (stem.groups.length && value?.kind !== "scalar") return bad;
    ctx.choice = true;
    this.rule(ctx, `likely(${ctx.id},${value ? this.value(word) : valueTerm(word)})`, [], "likely");
    return true;
  }

  // ── After the readings ──

  sites(query: ReadingId, target: ReadingId): { querySite: TermSite; targetSite: TermSite } {
    return { querySite: this.site(query), targetSite: this.site(target) };
  }

  finish(): string {
    this.templateClaims();
    this.everyHingeMembers();
    const fits = this.fitLines();
    const heads = this.headLines();
    const numbers = this.numberLines();
    const switches = Object.entries(this.options.switches ?? {})
      .filter(([, on]) => on)
      .map(([s]) => `switch(${s}).`);
    const candidates = this.options.switches?.closed ? [...this.terms.keys()].map((t) => `candidate(${t}).`) : [];
    const section = (title: string, lines: string[]): string[] => (lines.length ? ["", `% ${title}`, ...lines] : []);
    return [
      ...GENERIC,
      ...section(VIEW_SAY_TITLE, [...this.wraps.values()].some((w) => sayOf(w) && w.kind === "view") ? VIEW_SAY : []),
      ...section(ABILITY_TITLE, abilitySection(this)),
      ...section("Switches.", switches),
      "",
      ...withdrawn(this.lines, this.withdrawn),
      ...section("Fits, from match().", [...new Set(fits)]),
      ...section("Members, from claimMemberLists().", [...this.facts]),
      ...section("Compound and prefix heads, from compoundHeads() and prefixHeads().", [...new Set(heads)]),
      ...section("Number order, from compareValues().", numbers),
      ...section("Closed world.", candidates),
      "",
    ].join("\n");
  }

  /** Universal templates with each individual, for fits. */
  templateClaims(): void {
    for (const t of this.templates) {
      const except = excepted(this, t.ctx.reading.id, t.list);
      for (const [text, term] of this.individuals) {
        if (except.includes(text)) continue;
        const subst: Subst = new Map(t.ctx.subst);
        subst.set(t.list, { text, term });
        poolClaim(this, t.ctx.reading, this.claim(t.claim, { ...t.ctx, subst, out: [] }), replaceTerm(t.claim, t.list, term), t.sign);
      }
    }
  }

  /**
   * R4b-16, R4e decision 2 (c): a universal hinge's member slots and member conditional, per member the log states of
   * its kind (`isa(M, K)` in the pool); a member known only through `widen` gets none.
   */
  everyHingeMembers(): void {
    for (const e of this.everyHinges) {
      for (const [text, term] of this.individuals) {
        if (!this.terms.has(`isa(${text},${e.kind})`)) continue;
        if (excepted(this, e.reading.id, e.list).includes(text)) continue;
        const id = `${e.ctx.id},${text}`;
        const cond = e.bound.reduce((claim, b) => replaceTerm(claim, b, term), e.cond);
        const out = replaceTerm(e.out, e.list, term);
        const condSubst: Subst = new Map(e.ctx.subst);
        e.bound.forEach((b) => condSubst.set(b, { text, term }));
        const outSubst: Subst = new Map(e.ctx.subst).set(e.list, { text, term });
        this.slots.set(`c(${id})`, { reading: e.condSite.id, claim: cond });
        this.slots.set(`o(${id})`, { reading: e.reading.id, claim: out });
        poolClaim(this, e.condSite, this.claim(cond, { ...e.ctx, reading: e.condSite, asserted: false, subst: condSubst, out: [] }), cond, 1);
        poolClaim(this, e.reading, this.claim(out, { ...e.ctx, asserted: false, subst: outSubst, out: [] }), out, 1);
        this.conditionals.set(e.member.replace(/\bX\b/g, () => text), { ...e.conditional, id });
      }
    }
  }

  /** The `fits` facts from match(): each slot against each pooled term both ways, each denied term, each conditional pair. */
  fitLines(): string[] {
    const fits: string[] = [];
    const pool = [...this.terms];
    for (const [slot, s] of this.slots) {
      for (const [text, p] of pool) {
        if (match(s.claim, p.claim, this.sites(s.reading, p.reading))) fits.push(`fits(${slot},${text}).`);
        if (match(p.claim, s.claim, this.sites(p.reading, s.reading))) fits.push(`fits(${text},${slot}).`);
      }
    }
    for (const q of this.denied) {
      const source = this.terms.get(q)!;
      for (const [text, p] of pool) if (text !== q && match(source.claim, p.claim, this.sites(source.reading, p.reading))) fits.push(`fits(${q},${text}).`);
    }
    fits.push(...this.conditionalPairs());
    return fits;
  }

  /** The `head` facts: each kind's compound heads, when a lexicon is given, then the prefix heads. */
  headLines(): string[] {
    const heads: string[] = [];
    if (this.options.lexicon) {
      for (const [k, term] of this.kinds) {
        let from = k;
        for (const h of compoundHeads(term, this.options.lexicon)) {
          heads.push(`head(${from},${name(h)}).`);
          from = name(h);
        }
      }
    }
    heads.push(...prefixHeads(this));
    return heads;
  }

  /** The number order facts from compareValues(): `less`, `same`, and `within` a range. */
  numberLines(): string[] {
    const numbers: string[] = [];
    const values = [...this.values];
    for (const [a, va] of values) {
      for (const [b, vb] of values) {
        const order = a === b ? undefined : compareValues(va, vb);
        if (order !== undefined && order < 0) numbers.push(`less(${a},${b}).`);
        if (order === 0 && a < b) numbers.push(`same(${a},${b}).`);
      }
      for (const [r, range] of this.ranges) if (inRange(va, range)) numbers.push(`within(${a},${r}).`);
    }
    return numbers;
  }
}

// ── Reading steps ───────────────────────────────────────────────────────────

/** R4c-8: the channel a bare sentence is carried to, which makes it row 1 too. */
function carriedChannelOf(reading: Reading): Link | undefined {
  return reading.frames.every((f) => f.key === "slot:newMember" || f.key === "edge:vocative" || statementAct(f) || !!CLIMATES[f.key] || PHASE_KEYS.has(f.key) || f.key === "overlay:mirative:th" || f.key === "hookJob:zone") && !reading.links.some((l) => l.kind === "carriedFrame" && l.key === "carry:holder") ? reading.links.find((l) => l.kind === "carriedFrame" && l.key === "carry:channel") : undefined;
}

/**
 * R4a-12 (D1): the hinge, *because*, MAY (the say rows' `data` pairs) or contrary zone a say word keeps the wrap over
 * as data, when it is the one such frame.
 */
function sayDataOver(reading: Reading, frames: Frames): Frame | undefined {
  if (!frames.say) return undefined;
  const sayOver = [frames.hinge, frames.because, frames.may, frames.zone].filter((f): f is Frame => !!f);
  if (sayOver.length !== 1) return undefined;
  const f = sayOver[0]!;
  const data = f === frames.zone ? over(reading, frames.say, f) : readingPair(reading, frames, frames.say, f).rule === "data";
  return data ? f : undefined;
}

/**
 * Why a reading's frames combine in no row: two of a hinge, a universal and a restrictor, or *because*, a zone or
 * *although* beside a frame no row reads it with.
 */
function frameCombinationWhy(reading: Reading, frames: Frames): Why | undefined {
  const pair = (a: Frame, b: Frame) => readingPair(reading, frames, a, b);
  const combination = { construction: "frameCombination", reason: "noRow" };
  const kinds = [frames.hinge, frames.universal, frames.restrictor].filter(Boolean).length;
  if (kinds > 1 && !(frames.hinge && frames.universal)) return combination;
  // R2-1 row 8: a hinge beside *because* only as *only because*, `thebem` over `thahum`; contrary to only on a plain claim.
  const onlyBecause = !frames.hinge || (frames.because && pair(frames.hinge, frames.because).rule === "rules" && !becauseDenied(reading));
  // R4b-2: *because* inside a holder's view; R4b-5, R4b-6 (D3, D11): MAY right before or after it; R4b-7 (D12): under
  // `hual` / `huam`, the restrictor over the hinge.
  const becauseOk =
    !(frames.likely || frames.zone) &&
    [frames.mayHost, frames.say].every((f) => !f || !frames.because || pair(f, frames.because).rule === "composes") &&
    onlyBecause &&
    (!frames.may || !(frames.holder || frames.hinge || frames.restrictor)) &&
    (!frames.restrictor || (!frames.holder && !frames.hinge && !!frames.because && over(reading, frames.restrictor, frames.because)));
  if (frames.because && !becauseOk) return combination;
  // Row 14 on a plain claim; R4b-9: beside MAY; R4b-12, R4b-13: on a closed universal; R4b-14: with `hual` / `hal`;
  // R4b-15 (D14, R4e decision 3): with a hinge. One of these at a time.
  const zoneOk = !(frames.mayHost || frames.likely || frames.holder || frames.say) && [frames.may, frames.hinge, frames.universal, frames.restrictor].filter(Boolean).length <= 1;
  if (frames.zone && !zoneOk) return combination;
  // Row 59: *although* beside a holder only.
  if (frames.although && !althoughAlone(frames)) return { construction: frames.although.construction, key: frames.although.key, reason: "noRow" };
  return undefined;
}

/**
 * Whether MAY, a seam MAY or a stance number meets a frame no row combines it with (R3-1 rows 4 to 6, R3-6), or
 * NOTIONAL (`notional`, stated or carried) one it has no row beside (`own`, a channel of its own; a holder but row 70's).
 */
function mayCombinationClash(reading: Reading, frames: Frames, notional: boolean, own: boolean): boolean {
  const pair = (a: Frame, b: Frame) => readingPair(reading, frames, a, b);
  if (frames.may && (frames.mayHost || frames.likely)) return true;
  // R4b-20: MAY over a plain say word (`thomam … hwuvam`); the say word first stays R4a-12's data (`say(.., may(T))`).
  if (frames.may && frames.say && !(pair(frames.may, frames.say).rule === "composes" && !(frames.universal || frames.restrictor || frames.hinge || frames.holder || frames.because || frames.zone))) return true;
  // R4b-21 to R4b-23: MAY with a universal or a restrictor, and nothing else.
  if (frames.may && (frames.universal || frames.restrictor) && (frames.hinge || frames.holder || frames.because || frames.zone)) return true;
  if (frames.may && frames.holder && (frames.hinge || pair(frames.holder, frames.may).rule === "noRow")) return true;
  // MAY as the seam word with a hinge: the holder rows' seam MAY over `hinge` has no row.
  const seamHinge = !!frames.mayHost && !!frames.hinge && pair(frames.mayHost, frames.hinge).rule === "noRow";
  if (frames.mayHost && (seamHinge || frames.universal || frames.restrictor || frames.likely)) return true;
  if (frames.likely && (frames.hinge || frames.universal || frames.restrictor || frames.holder || frames.say)) return true;
  // R4d decision O-6: NOTIONAL, stated or carried, is a view with no holder; MAY, a stance number or a channel of its
  // own beside it has no row. Row 70: a holder whose seam word is a channel covers the scene, on a plain claim only.
  const heldScene = !!frames.notional && !!frames.holder && !!frames.channel && only(frames, ["holder", "channel", "notional"]) && pair(frames.holder, frames.notional).rule === "rules" && pair(frames.channel, frames.notional).rule === "data";
  return notional && !!((frames.holder && !heldScene) || frames.may || frames.mayHost || frames.likely || own);
}

/** How MAY sits over a hinge, *because*, a universal or a restrictor; false when the pair has no row. */
function mayOverOf(reading: Reading, frames: Frames): MayOver | undefined | false {
  if (frames.may && (frames.because || frames.hinge)) {
    // R4b-5 (D3): MAY right before *because* hedges only the link; R4b-6 (D11): *because* over MAY makes the outcome
    // possible. R4e-6: MAY over a hinge gates the term; a hinge over MAY makes the outcome possible.
    const p = readingPair(reading, frames, frames.may, (frames.because ?? frames.hinge)!);
    if (p.rule === "noRow" || p.rule === "data") return false;
    return p.over !== frames.may ? "outcome" : frames.because ? "link" : "gate";
  }
  if (frames.may && (frames.universal || frames.restrictor)) {
    // R4b-21: MAY first gates the whole generalization; the binder first is a choice per member (no `mayOver`).
    // R4b-22: MAY over `hual` / `hal` gates row 15; R4b-23 (D13): `hual` over MAY is `may(T)` on every occasion.
    const other = (frames.universal ?? frames.restrictor)!;
    if (over(reading, frames.may, other)) return "gate";
    if (over(reading, other, frames.may)) return frames.restrictor ? "outcome" : undefined;
    return false;
  }
  return undefined;
}

/** Whether a list term carries the join frame `key` (`joinSeries:u`, `joinSeries:ue`). */
function denies(t: ListTerm, key: string): boolean {
  return !!t.frames?.some((f) => f.key === key);
}

/** A join with no row, by its join frame's key. */
function noJoinRow(key: string): Why {
  return { construction: key.replace("joinSeries:", "join."), key, reason: "noRow" };
}

/** A zone beside a frame it has no row with. */
function zoneNoRow(frames: Frames): Why {
  return { construction: frames.zone?.construction ?? "", key: frames.zone?.key, reason: "noRow" };
}

/** A head's term, written `neg(T)` when it is denied. */
function lit(h: { text: string; sign: number }): string {
  return h.sign < 0 ? `neg(${h.text})` : h.text;
}

/**
 * The row a head's rule is read from: a closed universal's member (row 8, its `isa` premise and exceptions the
 * caller's body; denied, a denied item too), each pair of two denial lists (row 26), each denied item of `ue`
 * (row 25) or `u` (row 2), whose text carries the denial, else the claim's (row 1); the caller's body before it.
 */
function headRule(h: Head, frames: Frames, body: Literal[], shape: HeadShape, wrap: (t: string) => string): { row: number; how: RuleFill } {
  const lead = h.body ? [...body, ...h.body] : body;
  if (frames.universal) return { row: 8, how: { values: { "T[X]": h.text }, lead, leadFor: ["holds(isa(X, K))"], sign: h.sign, wrap } };
  if (shape.second) return { row: 26, how: { values: { "T[a][b]": h.text }, lead, wrap } };
  if (shape.denial) return { row: denies(shape.denial, "joinSeries:ue") ? 25 : 2, how: { values: { "T[k]": h.text }, lead, wrap } };
  return { row: 1, how: { values: { T: h.text }, lead, sign: h.sign, wrap } };
}

/** The head texts of rows 17, 23, 24 and 32, read from the row; which head, and over which members, stays with the caller. */
function rowHead(row: number, i: number, values: FillValues): string {
  return filledHeads(row, { values })[i]!.term;
}

/**
 * The accounting guard's inventory of one reading: its frames (with the frames held inside them and a stance list's
 * own), its links, the SHARED details of its lists, its blanks, and (`members`, the reading itself rather than a
 * condition or a clause it holds) each list the matcher reads members of.
 */
export function readingParts(reading: Reading, members = true): Part[] {
  const out: Part[] = [];
  const id = reading.id;
  const add = (kind: Part["kind"], of: object, key: string, words: readonly { raw: string }[]): void => {
    out.push({ kind, of, reading: id, key, text: `${kind} ${key} "${raws(words)}"` });
  };
  const frame = (f: Frame): void => {
    add("frame", f, f.key, f.words);
    f.inner?.forEach(frame);
  };
  reading.frames.forEach(frame);
  for (const list of reading.stanceLists ?? []) list.inner?.forEach(frame);
  for (const l of reading.links) add("link", l, l.key, l.words);
  for (const t of claimTerms(reading.claim)) {
    if (t.kind === "list") for (const d of t.sharedDetails ?? []) add("shared", d, d.key, d.words);
    if (t.kind === "blank") add("blank", t, "blank", [t.word]);
  }
  if (members) for (const l of claimMemberLists(reading.claim, reading).keys()) if (l.kind === "list") add("list", l, `joinSeries:${l.values["series"]}`, l.join ? [l.join] : []);
  // R4d findings: an `a` verb list is a part too, which R4d-9's claim per verb uses (`verbJoin()`).
  const verb = reading.claim.verb;
  if (members && verb && memberList(verb)) add("list", verb, `joinSeries:${verb.values["series"]}`, verb.join ? [verb.join] : []);
  return out;
}

/** Translate a log's readings (top level; nested readings are reached through their frames) to a Clingo program. */
export function translate(log: Pick<Log, "readings"> & { entries?: readonly LogEntry[] | undefined }, options: TranslateOptions = {}): Translation {
  const t = new Translator(options);
  // The turn's speaker (a say word's `-m` on `v`, `uwen` in a role), from the log's entries when given.
  (log.entries ?? []).forEach((entry, turn) => {
    for (const r of entry.readings) {
      t.turnOf.set(r.id, { entry, turn });
    }
  });
  for (const reading of allReadings(log.readings)) {
    t.byId.set(reading.id, reading);
    for (const [term, id] of reading.people ?? []) t.people.set(term, id);
  }
  // Row 65: the program is written from the readings with every aside dropped; each aside of a written reading is a note.
  const dropped = dropAsides(log.readings);
  let program: string;
  try {
    for (const reading of log.readings) t.reading(reading);
    for (const id of t.readings) for (const frame of dropped.asides.get(id) ?? []) t.notes.push({ reading: id, frame });
    program = t.finish();
  } finally {
    dropped.restore();
  }
  return { program, readings: t.readings, terms: t.terms, slots: t.slots, left: t.left, notes: t.notes, wraps: t.wraps, witnesses: t.witnesses, holders: t.holders, accounting: t.accounting, site: (id) => t.site(id), conditionals: t.conditionals, conditionalFits: t.conditionalFits };
}
