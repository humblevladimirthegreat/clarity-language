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
import { invariant } from "../assert.js";
import { memberJob, memberText } from "../forms/set-jobs.js";
import { ENDING, ROLE, SERIES, VOWEL } from "../grammar/jobs.generated.js";
import type { LexWord, Pos } from "../parse/types.js";
import { speakerId, turnPersons, youOf, type Log, type LogEntry, type TurnPersons } from "./log.js";
import { betweenSeveral, plainWords, sakeSayers, verbContent, type TermSite } from "./match.js";
import { allReadings } from "./read.js";
import { asMember, claimMemberLists, collective, contentKind, eventPart, listedAction, memberList, solePick, throughAntecedent, type ListTerm, type UniversalSet, boundMember, pickedMember } from "./steps.js";
import { normalize } from "./normalize.js";
import type { Claim, Detail, Frame, Link, Reading, ReadingId, Term } from "./types.js";
import { detailNumber, hedgeOf, isNamedLiteral, isNameInstance, marginOf, wordValue, type NumberValue } from "./value.js";

import { sayOf, wrapText, type Conditional, type Ctx, type EveryHinge, type Frames, type LeftOut, type Literal, type MayOver, type Note, type Part, type Subst, type Talk, type TermSource, type TranslateOptions, type Translation, type Why, type Wrap } from "./translate-types.js";
import { dropAsides } from "./translate-aside.js";
import { fillStandIns, useCarried } from "./translate-next-sentence.js";
import { askedWe, isSoft, SOFT_WE_WHY, softWeOf, softWeRows } from "./translate-soft-we.js";
import { unsolved } from "./solver-form.js";
import { bareFrames, becauseDenied, claimTerms, detailRange, existenceClaim, fragment, heldBack, hingeDenied, holderId, isEmptyClaim, isOrList, joinOf, looserCounts, mayDenied, name, nounHinge, over, ownChannel, placeOf, plainView, predicatePlace, replaceTerm, SAY_RANK, sayRules, sharedAdjectives, statementAct, str, termDetails, termFrames, undeniedLandmark, unsureVerb, valueTerm, seamVowelOf } from "./translate-helpers.js";
import { type Range } from "./value.js";
import { answerAgain, clauseList, excepted, heldHooks, linkedListener, namesException, openlyExcepted, pooled, resumedDetails, talkOf, topicSaid, unreadException, withdrawUnread, withdrawn } from "./translate-links.js";
import { reportedQuestion, zoneOf } from "./translate-say.js";
import { filledHeads, filledRules, viewClashes, viewWrap, type RuleFill } from "./translate-rows.js";
import { detailSake, loneSakeOf, loneSakeRow, nounSakeOf, prescriptionOf, prescriptionRow, propertySakes, sakeBesideVerb, sakeOf, sakeParts, sakeRow, stimulusSake } from "./translate-sake.js";
import { bidOf, bidRow, openingBidRow, openingBids } from "./translate-bid.js";
import { although } from "./translate-although.js";
import { soResult } from "./translate-result.js";
import { thing } from "./read-context.js";
import { ABILITY_TITLE, abilityDetail, abilitySection, abilityTermFrame, detailAbility, predicateAbility, unnamedAct } from "./translate-ability.js";
import { formerBarOf } from "./translate-climate.js";
import { bareClaimsOf, marginRows } from "./translate-margin.js";
import { type ClosedVerb, closedDenial, closedVerbs, everyone, turnPerson } from "./translate-closed.js";
import { deniedEach } from "./translate-condition-items.js";
import { type Filler, fillers, nobody, noteFiller, onlyFiller, shutOut, unnamed, type Unnamed } from "./translate-unnamed.js";
import { answerBeside, answeredTurns, withDoer } from "./translate-answers.js";
import { personTerms } from "./read-reply.js";
import { deniedMemberRows, likenessPairs, memberClaimRows, memberClaimsOf, memberRows, ofOneAlone, relatesMembers, toldEach, toldRows } from "./translate-members.js";
import { gradeOf, POSSIBLE, timeRules } from "./translate-marks.js";
import { bringsClaims, type HookedClaim } from "./translate-phrase-hooks.js";
import { recastHeads, recastListed } from "./translate-recast.js";
import { reciprocalOf, reciprocalRows } from "./translate-reciprocal.js";
import { UNDER_WAY_TITLE, underWaySection } from "./translate-under-way.js";
import { detailPhase, plainAlready, STAGE_TITLE, stageRows, stageSection } from "./translate-phase.js";
import { contentText, NoRow, saidTerm, sentenceTerm } from "./translate-speech-acts.js";
import { detailKind, noteKind, rootName, shutOutCounts, thingKind } from "./translate-numeric.js";
import { plainVerb } from "./built-kind.js";
import {
  because,
  hinge,
  nounHinge as sayNounHinge,
  pool as poolClaim,
  type Outcome,
  listedOutcomes,
  outcomeOf,
} from "./translate-conditions.js";
import { droppedParts } from "./translate-dropped.js";
import { filledAnswer } from "./translate-filled.js";
import { nestedLists } from "./translate-nested.js";
import { noJoinRow, zoneNoRow, headRule, lit, rowHead } from "./translate-steps.js";
import { rateRows } from "./translate-period.js";
import { findLabels, plainLabel, type SoughtLabel, deniedLists, labelAct, orGate, universalBody, wholeDenial, bodyZone, restrictorBody, memberRules, open as translatorOpen, headAgainst, takenAsThere, ofOne, bareAlways, deniedAlways, NOT_ALWAYS_TITLE, notAlwaysSection } from "./translate-body.js";
import { LOOSER_TITLE, looserSection, PLACED_TITLE, placedSection } from "./translate-at-place.js";
import { frontNoun } from "./translate-cover.js";
import { caseLines, templateClaims, fitLines, headLines, numberLines } from "./translate-facts.js";
import { everyHingeMembers, type HingePair } from "./translate-hinge-members.js";
import { CLAIM_ROLES, claimRoleOfCodeIn, type ClaimRole } from "./claim-roles.js";
import { talkReading, framedReading } from "./translate-reading.js";
import { deniedBeside, deniedFrame, sharedAdverbs, substitutedAll, ownedItems, placeHeads, rankHeads, rankTurned, tieHeads } from "./translate-rank.js";

// ── The program ─────────────────────────────────────────────────────────────


/** R4a-13: say rows 6 to 8 inside a holder's view, written only when a reading holds a say word in a view. */
const VIEW_SAY = sayRules(viewWrap("V")).filter((l) => !l.startsWith("%"));

const VIEW_SAY_TITLE = "Say words inside a holder's view (R4a-13).";

const GENERIC = [
  "% Generic rules (docs/meta/solver.md).",
  "clash(P) :- holds(P), holds(neg(P)), not apart(P, P).",
  "clash(Q) :- holds(neg(Q)), holds(P), fits(Q, P), not apart(Q, P).",
  "holds(isa(X, H)) :- holds(isa(X, C)), head(C, H), switch(widen).",
  "fired(widen, isa(X, H)) :- holds(isa(X, C)), head(C, H), switch(widen).",
  "used(widen, isa(X, H), isa(X, C)) :- holds(isa(X, C)), head(C, H), switch(widen).",
  "holds(neg(P)) :- candidate(P), not holds(P), switch(closed).",
  "% A holder's view (R2-1 row 1, R2-2): one holder's views clash; two holders' never do, nor a view and your claim.",
  ...viewClashes(),
  "% Rank and ties (R4c decision 1, R4c-2, D17): a rank one way and the other, or a closed tie and a rank, on one scale.",
  "clash(more(S, B, A)) :- holds(more(S, A, B)), holds(more(S, B, A)).",
  "clash(tie(S, A, B, concrete)) :- holds(tie(S, A, B, concrete)), holds(more(S, A, B)).",
  "% A place on a scale (D22): one place per member and scale, and a place below the top denies the top.",
  "clash(place(S, A, M)) :- holds(place(S, A, N)), holds(place(S, A, M)), N != M.",
  "holds(neg(most(S, A))) :- holds(place(S, A, N)), N != rk(1).",
  "fired(place, neg(most(S, A))) :- holds(place(S, A, N)), N != rk(1).",
  "used(place, neg(most(S, A)), place(S, A, N)) :- holds(place(S, A, N)), N != rk(1).",
  ...sayRules((t) => t),
  "% An act against a stated ban (R2-9): data, never a clash.",
  ...["", ", X"].flatMap((x) =>
    [["T", ""], ["Q", ", fits(Q, T)"]].flatMap(([q, fit]) => {
      const head = `against(T, say(W, P, R, close, E${x}))`;
      const body = `holds(T), holds(say(W, P, R, close, E, ${q}${x}))${fit}`;
      return [`holds(${head}) :- ${body}.`, `fired(against, ${head}) :- ${body}.`, `used(against, ${head}, T) :- ${body}.`, `used(against, ${head}, say(W, P, R, close, E, ${q}${x})) :- ${body}.`];
    }),
  ),
  ...SAY_RANK,
];

/** The rules that stand in a program whatever its log says: the generic ones, and the say rules inside a holder's view. */
export const SHARED_RULES: readonly string[] = [...GENERIC, ...VIEW_SAY];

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
export type Head = Outcome & { unasked?: true; body?: Literal[] };
/** A head of a rank or tie list ({@link Translator.ranked}). */
export type RankHead = { text: string; claim: Claim; unasked?: true };
/** The heads a rank or tie list, a verb join or members as one give the body, and what row 11 still writes for them. */
export type Ranked = { heads: { text: string; claim: Claim; sign?: -1; unasked?: true; body?: Literal[] }[]; acts?: ListTerm; one?: true; verbs?: true; paired?: true };
/** A join word's series and ending ({@link joinOf}). */
export type Join = NonNullable<ReturnType<typeof joinOf>>;
/** A claim's denial lists: the first, a second (R4c-4), the join the first denies as a whole, and whether it does (row 4). */
export type Denials = { denial: ListTerm | undefined; second: ListTerm | undefined; inner: Join | undefined; whole: boolean };
/**
 * A universal's sign, whether it is open, its list term and the row its set is written by (neither without a
 * universal); a closed `zual` over a set of its own ({@link UniversalSet}) adds its leftovers' constants.
 */
export type Every = { sign: 1 | -1; open: boolean; list: Term | undefined; row?: UniversalSet["row"]; leftovers?: readonly string[]; kind?: string | undefined; too?: SetVariable | undefined };
/** A closed `zual` a rule reads one member at a time: its list, its kind (undefined for *everything*) and the terms it leaves out. */
export type SetVariable = { list: Term; kind: string | undefined; leftovers: readonly string[] };
/**
 * A universal's claim, which `templateClaims` pools for each member of its set, or for each pair with a second set
 * (`too`). `matched` is the claim a question is matched against where a list's member stands in `claim` by its
 * substitution (`Translator.members`).
 */
export type UniversalTemplate = { ctx: Ctx; list: Term; kind?: string | undefined; claim: Claim; matched?: Claim; sign: 1 | -1; leftovers?: readonly string[] | undefined; too?: SetVariable | undefined; /** Only the ones a name tells apart (translate-closed.ts). */ named?: true };
/** The set beside a member list (row 11): its premises, first in each member's rule, and what its templates take. */
export type BesideSet = Pick<UniversalTemplate, "list" | "kind" | "leftovers" | "too" | "sign"> & { body: readonly Literal[] };
/** Row 14's zone, as `zoneOf` reads it. */
export type Zone = Exclude<ReturnType<typeof zoneOf>, Why>;
/** What the body writes each head's rule with ({@link Translator.headRules}). */
export type HeadShape = { open: boolean; list: Term | undefined; row?: UniversalSet["row"] | undefined; leftovers?: readonly string[] | undefined; kind?: string | undefined; too?: SetVariable | undefined; denial: ListTerm | undefined; second: ListTerm | undefined; zone: Zone | undefined; mayOver: MayOver | undefined };
/** One reading as `reading` checked it, for the steps that write it (translate-reading.ts `claimReading`, `closeReading`). */
export type Checked = { reading: Reading; frames: Frames; ctx: Ctx; out: string[]; mayOver: MayOver | undefined; wrapped: Wrap | undefined; own: ReturnType<typeof ownChannel>; acts: Frame[]; talk: Talk; carriedChannel: Link | undefined; carriedNotional: Link | undefined; askers: Frame[]; /** The claim as the reader gives it, before *instead* or another row puts a phrase in its place. */ said: Claim; /** What its hooks between phrases claim beside it (row 99). */ hooked: readonly HookedClaim[] };


/** Where a member list sits in its claim: its role or predicate place, or the kind of the place detail that hosts it. */
const placeIn = (claim: Claim, l: Term): string => claim.details.find((d) => d.hosted === l)?.kind ?? placeOf(claim, l);

export class Translator {
  readonly lines: string[] = [];
  readonly readings: ReadingId[] = [];
  readonly terms = new Map<string, TermSource>();
  /** The asked reading's own pooled terms (`TranslateOptions.asked`), and the top-level reading being written. */
  readonly asked = new Map<string, TermSource>();
  /** The conditions that deny something of several (`Translation.denials`). */
  readonly denials = new Map<string, TermSource>();
  /** The label each of row 89's sets is named by (`domainLabel`), for {@link findLabels}. */
  readonly setLabels: SoughtLabel[] = [];
  /** {@link Translation.apart}. */
  readonly apart: Translation["apart"] = new Map();
  top: ReadingId | undefined;
  readonly slots = new Map<string, TermSource>();
  /** Row 62: each group that is an item of an *or* list or a denial, its slot `i(Key, K)` with its term `grp(Key, K)`. */
  readonly groups = new Map<string, string>();
  readonly left: LeftOut[] = [];
  readonly notes: Note[] = [];
  /** Terms the log gives a constant (first-mention nouns, lists), by object, so a pronoun resumes the same one. */
  readonly consts = new Map<Term, string>();
  /** Individuals a closed or open universal may stand for: named things, first-mention nouns and literals. */
  readonly individuals = new Map<string, Term>();
  /** Whoever filled a part an event leaves unsaid ({@link noteFiller}), by the text of their term. */
  readonly fillers = new Map<string, Filler>();
  /** Each verb a claim is written with, by its functor (a verb with a reach by its plain one's), and the closed verb lists that deny the others. */
  readonly verbs = new Map<string, Term>();
  readonly closedVerbs: ClosedVerb[] = [];
  /** The places row 92's rules read, each as its detail is written: an act done at one puts its doer there ({@link placedSection}). */
  readonly places = new Set<string>();
  /** The looser place details row 92's rules read, each to its exact twin's ({@link looserSection}). */
  readonly looser = new Map<string, string>();
  /** The counts said to be *about* so many, each to those that say as much ({@link looserCounts}). */
  readonly aboutCounts = new Map<string, string[]>();
  /** The closed lists whose rules shut out the others, and whoever a claim leaves unnamed (translate-unnamed.ts). */
  readonly closed = new Set<Term>();
  readonly unnamed: Unnamed[] = [];
  /** Each phrase a hook adds beside another of its role (row 99), with what tells its constant's place from that one's. */
  readonly beside = new Map<Term, string>();
  /** The reading and id each noun written as its kind with details was first written in ({@link described}). */
  readonly homes = new Map<Term, Pick<Ctx, "reading" | "id">>();
  /** O-2: the readings a withdrawing hook took back, whose `on(Id)` facts finish() drops. */
  readonly withdrawn = new Set<ReadingId>();
  readonly denied = new Set<string>();
  /** Universal templates, each with the leftovers its own list leaves out (*everything but X*). */
  readonly templates: UniversalTemplate[] = [];
  readonly facts = new Set<string>();
  readonly values = new Map<string, NumberValue>();
  readonly ranges = new Map<string, Range>();
  readonly kinds = new Map<string, Term>();
  newMembers = new Set<Term>();
  /** Each new noun written as one thing for every member of a set (translate-cover.ts), by its text, and its kind's text. */
  readonly oneOf = new Map<string, string>();
  /** The statements' new nouns of {@link oneOf}: what is denied of one says nothing of another of its kind. */
  readonly front = new Set<Term>();
  readonly wraps = new Map<ReadingId, Wrap>();
  readonly holders = new Map<string, string>();
  readonly witnesses = new Map<ReadingId, Map<string, number>>();
  /** Each top-level reading's turn, and each aside's that states something (row 65), and its place in the log's entries, when they are given. */
  readonly turnOf = new Map<ReadingId, { entry: LogEntry; turn: number }>();
  /** The log's readings by id, for a link that names one (a backward stand-in's sentence). */
  readonly byId = new Map<ReadingId, Reading>();
  /** Who answered each turn that called no one, by the turn's `listener(N)` ({@link whoAnswers}). */
  readonly answered = new Map<string, string>();
  /** The log's readings, top level, in order. */
  sentences: readonly Reading[] = [];
  /** Each person term by the reading it was said in, a short reply's by its own record (D3, `Reading.people`), written in that turn's people. */
  readonly people = new Map<Term, ReadingId>();
  /** The reading each sake word on `/ɡ/` was said in first ({@link sakeSayers}), once one is asked for. */
  sakeWords: ((sake: Detail) => ReadingId | undefined) | undefined;
  /** The accounting guard: the parts the current reading's rows used, and the readings whose claims they wrote. */
  used = new Set<object>();
  visited: Reading[] = [];
  /**
   * The details the rows wrote as terms, and the lists whose members they wrote. {@link used} says that a row read a
   * part, and this that the program holds it: a part it lacks is reported dropped (`droppedParts`).
   */
  readonly wrote = new Set<object>();
  /** The list as said of each list a row reads in its place, as the one with its `om` on each item (translate-rank.ts `ownedItems`). */
  readonly madeFrom = new Map<object, ListTerm>();
  /** The lists written join by join (translate-nested.ts): each join of a list inside them is read. */
  readonly nested = new Set<ListTerm>();
  /** Row 100: what each reading's words say beside its claim (translate-marks.ts). */
  readonly marks = new Map<ReadingId, ReadonlySet<string>>();
  /** The kind word of the current reading's universal: a pronoun that resumes it is bound by the universal (no row yet). */
  bound = new Set<LexWord>();
  readonly accounting = new Map<ReadingId, { parts: Part[]; used: ReadonlySet<object> }>();
  readonly conditionals = new Map<string, Conditional>();
  readonly conditionalFits = new Map<string, Set<string>>();
  readonly everyHinges: EveryHinge[] = [];
  /**
   * What keeps a claim from clashing with a denial that does not reach it, `apart(Q, B)`: *always* in a stretch of time
   * (translate-body.ts `boundedAlways`), and what holds instead after a *no* (translate-links.ts `talkRules`).
   */
  readonly bounded = new Set<string>();
  /** Each claim that a reading says is *not always* so, by its wrapped term (row 111). */
  readonly notAlways = new Map<string, { T: string; wrap: (t: string) => string }>();
  /** Each `corrected(T)` a *no* writes, by its term: T as it was asked, and `by` the reading that says what holds instead. */
  readonly corrected: Translation["corrected"] = new Map();
  /** {@link Translation.results}. */
  readonly results = new Set<ReadingId>();
  /** The pairs a hinge over two sets is built for, by the arguments of its slots, `Id,M,N`: one `pair(Id, M, N)` fact each (row 22). */
  readonly pairs = new Map<string, HingePair>();
  /** R4d decision O-1: each plain claim's term (row 1, no frame, no list), by reading, for *therefore*'s `cause`. */
  readonly plainTerms = new Map<ReadingId, string>();
  /** What a lone sake word right after a reading is about (row 58): its plain term, a denied claim's `neg(T)`, or no act (""). */
  readonly sakeActs = new Map<ReadingId, string>();

  constructor(
    readonly options: TranslateOptions,
    /** The log's entries, when they are given. */
    readonly entries: readonly LogEntry[] = [],
  ) {}

  /**
   * A reading's turn persons (`turnPersons`): the constants when the turn is not known (a question), but for the asked
   * reading's, nested readings too, when `TranslateOptions.asker` names one: the asker's `sp(…)` as its speaker, or every
   * person of the turn it is asked in.
   */
  persons(reading: Reading | ReadingId): TurnPersons {
    const id = (typeof reading === "string" ? reading : reading.id).split("/")[0]!;
    const at = this.turnOf.get(id) ?? this.askedIn(id);
    const turn = turnPersons(at?.entry, at?.turn ?? 0, (t) => this.consts.get(t));
    const persons = { ...turn, listener: this.whoAnswers(turn.listener) };
    const { asker } = this.options;
    return !at && typeof asker === "string" && this.isAsked(id) ? { ...persons, speaker: speakerId(asker) } : persons;
  }

  /**
   * A turn's *you*, or whoever answered the turn when its *you* is no one the log names (`listener(N)`): the first of
   * two people to speak calls no one, and the one who replies is the other (speech-moves.md#vocative).
   */
  whoAnswers(listener: string): string {
    return this.answered.get(listener) ?? listener;
  }

  /** Whether `id` is the asked reading's or one's nested in it: no reading of the log has such an id (solve-questions.ts `askedAs`). */
  isAsked(id: ReadingId): boolean {
    const { asked } = this.options;
    return asked !== undefined && id.split("/")[0] === asked.split("/")[0];
  }

  /** The log turn the asked reading is asked in (`AskedTurn`); undefined for any other reading, and with no such turn. */
  askedIn(id: ReadingId): { entry: LogEntry; turn: number } | undefined {
    const { asker } = this.options;
    if (typeof asker !== "object" || !this.isAsked(id)) return undefined;
    const entry = this.entries[asker.turn];
    invariant(entry, `the turn a question is asked in is in the log (${asker.turn})`);
    return { entry, turn: asker.turn };
  }

  /** The speaker of a reading's turn as a term (`sp("a")`), or the constant `speaker` when the turn is not known. */
  speaker(reading: Reading | ReadingId): string {
    return this.persons(reading).speaker;
  }

  /**
   * *I* through its `speaker` link (here-there.md#deixis): inside a cite span, the teller of the reading the link points
   * to, its `/z/` ("the quoted person"); anywhere else, after `darl` too, the turn's speaker.
   */
  me(t: Term & { word: LexWord }, ctx: Ctx): string {
    const links = [...new Set([...ctx.reading.links, ...this.home(t, ctx).links])].filter((l) => l.kind === "speaker" && l.words.includes(t.word));
    this.use(...links);
    const told = links.find((l) => l.to)?.to;
    if (told === undefined) return this.turnPerson(t, "speaker", this.people.get(t) ?? ctx.reading.id);
    const telling = this.byId.get(told);
    const teller = telling?.claim.roles.subject;
    // A teller the telling reading leaves unsaid (`d[zuwen vowurol] vezuyol.`) has no row yet.
    if (!telling || !teller || teller.kind === "quote") throw new NoRow({ construction: "slot:speaker", key: "slot:speaker", reason: "noRow" });
    return this.term(teller, memberText("form.roleLetter", ROLE.subject), { ...ctx, reading: telling, asserted: false });
  }

  /**
   * The reading a person term was said in: a pronoun reaches the *I* of another turn (`zwuzer` after `zuwen vowurol.`),
   * and a short reply carries one ({@link people}), and each stays that turn's person.
   */
  home(t: Term, ctx: Pick<Ctx, "reading">): Reading {
    return this.byId.get(this.people.get(t) ?? "") ?? ctx.reading;
  }

  /** R4a-8 (D16): the one addressed in a reading's turn (`turnPersons`). */
  listener(reading: Reading | ReadingId): string {
    return this.persons(reading).listener;
  }

  /** *I* or *we* of a reading's turn, one of the people of the log ({@link turnPerson}). */
  turnPerson(t: Term, kind: "speaker" | "we", from: ReadingId): string {
    return turnPerson(this, t, from, this.persons(from)[kind]);
  }

  /** R4a-7: `zayan` in a reading's turn (`turnPersons`). */
  we(reading: Reading | ReadingId): string {
    return this.persons(reading).we;
  }

  /** A reading's turn persons as the program writes them, so a speaker, listener or `zaya` term fits only its own turn's. */
  site(id: ReadingId): TermSite {
    const at = this.turnOf.get(id.split("/")[0]!);
    const reading = this.byId.get(id);
    const sayer = (sake: Detail): string | undefined => this.sakeSayer(sake, id);
    const thing = (t: Term): string | undefined => this.thing(t);
    if (!at || !reading) return { ...this.persons(id), sayer, thing };
    const youIn = (r: Reading, turn: number, t: Term): string | undefined => {
      const you = youOf(r, turn, (p) => this.consts.get(p))(t);
      return you && this.whoAnswers(you);
    };
    // A person term said in another turn (a short reply's, a person topic word's, a pronoun's antecedent) is that turn's
    // person, as `term` writes it.
    const said = (t: Term): string | undefined => {
      const from = this.people.get(t);
      if (from === undefined || !(t.kind === "speaker" || t.kind === "listener" || t.kind === "we")) return undefined;
      const home = this.byId.get(from);
      const turn = this.turnOf.get(from.split("/")[0]!)?.turn;
      return (home && turn !== undefined ? youIn(home, turn, t) : undefined) ?? this.persons(from)[t.kind];
    };
    return { ...this.persons(id), person: (t) => said(t) ?? youIn(reading, at.turn, t), own: (t) => this.front.has(t), sayer, thing };
  }

  /** The constant of one thing the log brought in ({@link TermSite.thing}); undefined for any other term. */
  private thing(t: Term): string | undefined {
    const text = this.consts.get(t);
    const own = this.options.asked?.split("/")[0];
    return text?.startsWith("nm(") && !(own !== undefined && text.startsWith(`nm("${own}`)) ? text : undefined;
  }

  /** Who said a sake word on `/ɡ/` that the reading `id` has ({@link sakeSayers}); undefined when the log names no one, as for a question with no asker. In a holder's view it is the holder (holder.md#what-the-holder-covers). */
  sakeSayer(sake: Detail, id: ReadingId): string | undefined {
    const from = (this.sakeWords ??= sakeSayers(this.byId.values()))(sake) ?? id;
    const wrap = this.wraps.get(from);
    if (wrap?.kind === "view") return wrap.holder;
    const named = this.turnOf.has(from.split("/")[0]!) || (this.options.asker !== undefined && this.isAsked(from));
    return named ? this.persons(from).speaker : undefined;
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
    // *Who sees themself?* is not *who sees whom?*: the pointer is the blank's own filler, never a second blank.
    if (t.kind === "blank" && term !== t) return `same(${this.newTerm(t, place, ctx)},${placeOf(ctx.reading.claim, t)})`;
    const text = this.consts.get(t) ?? this.newTerm(t, place + (this.beside.get(t) ?? ""), ctx);
    // What a resume is said to be (`zahelar godozel om blazozon.`) is its own detail, a property of the thing it means.
    if (term !== t && t.kind === "thing" && termDetails(term).length) this.namedAdjectives({ ...t, details: termDetails(term) }, text, ctx, t);
    return text;
  }

  /** {@link term} for a term `t` with no antecedent and no constant of its own yet. */
  private newTerm(t: Term, place: string, ctx: Ctx): string {
    switch (t.kind) {
      case "thing": {
        // One of a name (proper-names.md#name-instance--ln): a new mention like `-l`, a fresh referent the name applies to,
        // written as a first mention of the name's kind where it is claimed and as `bearer(R)` elsewhere, never as the
        // named one's constant: who doesn't see an Azozon may see Azozon.
        if (t.named && isNameInstance(t)) return ctx.asserted === true ? this.firstMention(t, place, ctx) : `bearer(${this.described(t, ctx)})`;
        if (t.named) {
          // The kind itself (`zuan` + kind, universals-domains.md#kind-reference) is one individual, `kind(R)`, kept
          // apart from a name with the same root. A second adjective names a narrower kind (`zuan godozel gelazem`, the
          // big dog), of which nothing follows for the wider one, so it is part of the name.
          const narrower = t.values?.["reading"] === "kind" ? t.details.filter((d) => d.key === "slot:adj").map((d) => this.detail(d, ctx)) : [];
          const kind = rootName(t.head, t.root);
          const text = t.values?.["reading"] === "kind" ? `kind(${narrower.length ? `kd(${kind},w(${narrower.join(",")}))` : kind})` : name(t.root);
          this.individuals.set(text, t);
          this.namedAdjectives(t, text, ctx);
          return text;
        }
        if (ctx.front?.has(t)) return frontNoun(this, t, place, ctx);
        if ((ctx.asserted === true || ctx.claimed?.has(t)) && this.newMembers.has(t)) return this.firstMention(t, place, ctx);
        // A topic word brings in something new (topic.md#topic-return), which the first claim about it says is there.
        if (ctx.asserted === true && t.head.pos === ROLE.joiner && t.head.ending !== ENDING.resume) return this.firstMention(t, place, ctx);
        noteKind(this, t);
        return this.described(t, ctx);
      }
      case "list": {
        // The matcher reads the members, each pronoun through its antecedent.
        for (const m of t.members) this.resume(m, ctx);
        const text = `ls(${holderId(ctx)},${place})`;
        this.consts.set(t, text);
        // Someone in a hook's bound (`zexar blohahal`, hooked-joins.md#hooked-joins) is the list's own term, whose bound
        // the matcher compares; a join that speaks of everyone in the bound is dropped. An *I* as the landmark (`doxar
        // bluwen`) is the turn's speaker, all its link with no `to` says (here-there.md#deixis).
        // So is whatever ranks highest (`zor`) or any one (`zer`), whose join the matcher compares too: the bound's word says it, else its own.
        if (boundMember(t) || pickedMember(t)) {
          this.write(t);
          this.witness(ctx, `detail(${text},${t.bound ? this.detail(t.bound, ctx) : `dt(${str(`joinSeries:${t.values["series"]}`)},${str(t.join!.raw)})`})`, "detail");
        }
        const landmark = t.bound?.hosted;
        if (landmark) this.resume(landmark, ctx);
        if (landmark?.kind === "speaker") this.use(...ctx.reading.links.filter((l) => l.kind === "speaker" && !l.to && l.words.includes(landmark.word)));
        return text;
      }
      case "number":
        return this.value(t.word);
      case "speaker":
        return this.me(t, ctx);
      case "we":
        // Row 95 writes a soft `zayam` through `ctx.subst`; anywhere else its hedge has no row.
        if (isSoft(t)) throw new NoRow(SOFT_WE_WHY);
        return this.turnPerson(t, "we", this.people.get(t) ?? ctx.reading.id);
      case "listener":
        return linkedListener(this, t, ctx) ?? this.listener(this.people.get(t) ?? ctx.reading);
      case "pronoun": {
        // The generic pronoun in a role is written as the name its word is (pronouns.md#generic-pronoun); as a holder it is
        // `generic` (translate-say.ts).
        if (t.sort === "generic") return this.term(thing(t.word), place, ctx);
        // A share is the participant's part in the event, "not the participant" (pronouns.md#share), and a pointer to a
        // part no word fills is who or what filled it (row 96): each a term of its own, by the event's reading and the
        // part, so two pointers to one part are one term and nothing said of it is said of the person or the event.
        // With no event in the log it is the pronoun's own constant, below.
        const part = eventPart(t);
        if (part) {
          const text = `${part.share ? "part" : "filled"}(${[str(part.event.id), ...[part.part, ...(part.other ? [part.other] : [])].map((p) => memberText("form.roleLetter", p as Pos)), ...(part.reach ? [memberText("form.vowelSeries", part.reach)] : []), ...(part.who ? [str(part.who)] : [])].join(",")})`;
          noteFiller(this, text, t, part);
          return text;
        }
        // R4d-8 (stand-in-vowels.md#stand-in-back): a stand-in pointing back is the linked sentence's own term
        // (`sentenceTerm`), nested and not claimed again, as the forward stand-in's dependent is written.
        const linked = ctx.reading.links.find((l) => l.kind === "linker" && l.words.includes(t.word) && l.to);
        const earlier = linked && this.plainTerms.get(linked.to!);
        if (earlier) return `cl(${earlier})`;
        const back = ctx.reading.links.find((l) => l.kind === "standInBack" && l.words.includes(t.word) && l.to);
        const content = back?.to ? this.byId.get(back.to) : undefined;
        if (back && content && content !== ctx.reading) {
          this.use(back);
          return contentText(saidTerm(sentenceTerm(this, content, ctx, place)), contentKind(back.words[0]!));
        }
        return `pro(${ctx.id},${str(t.word.raw)})`;
      }
      case "blank": {
        // A join blank asks its own vowel's question (fill-ask-roles.md#fill-ask-arity), `zar` the plain one.
        const series = t.values?.["series"];
        return series && series !== SERIES.and ? `blank(${memberText("parser.JOIN_SERIES", memberJob("parser.JOIN_SERIES", series))})` : "blank";
      }
      case "literal": {
        // A mentioned loan is its spelling, or its name's (spans-as-words.md#mention), and not what it means.
        const mention = t.details?.find((d) => d.key === "lexReading:mention");
        if (mention) this.write(mention);
        const lit = `lit(${str(t.payload)})`;
        if (!mention && isNameInstance(t)) return this.titleInstance(t, lit, place, ctx);
        // A name is who or what is called that, never the foreign word spelled alike (spans.md#pos).
        const text = mention ? `mention(${name(mention.values["ending"]!.toLowerCase())},${lit})` : isNamedLiteral(t) ? `called(${lit})` : lit;
        this.individuals.set(text, t);
        return text;
      }
      case "clause": {
        // A content clause is one term; the stand-in that names it is written with it. Row 64: the term is the
        // sentence's own, with its denial and the joins between its clauses (`sentenceTerm`).
        if (!this.visited.includes(t.reading)) this.visited.push(t.reading);
        // A `/ɡ/` word on the stand-in word describes the clause (dependents.md#dependent-clauses: `darl gamahum`); no row
        // writes it, so it is left, not dropped.
        const described = t.details?.[0];
        if (described) throw new NoRow({ construction: described.construction, key: described.key, reason: "noRow" });
        for (const l of ctx.reading.links) if (l.kind === "standIn" && l.to === t.reading.id) this.use(l);
        this.use(...heldHooks(t.reading, ctx.reading));
        useCarried(this, ctx.reading, t.reading);
        reportedQuestion(this, t.reading, ctx);
        const content = contentText(saidTerm(sentenceTerm(this, t.reading, ctx)), t);
        // An `-rn` noun names the kind of speech act its sentence is (`darn` a statement, `daorn` a confirmation,
        // `duorn` a denial: stand-in-roles.md#speech-act-verbs): the clause term in `sa(V, …)`, `V` its series' code (`a`, `ao`).
        return t.named ? `sa(${memberText("parser.JOIN_SERIES", memberJob("parser.JOIN_SERIES", t.named))},${content})` : content;
      }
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

  /**
   * One thing a title applies to (`d^@<iPhone>`, spans-as-words.md#one-of-a-title): "it brings a new thing into the
   * conversation", so where it is claimed it is a first mention, a constant of its own of the kind `bearer(lit(..))`,
   * and elsewhere (a denial, a question) that kind. It is never the title's own `called(lit(..))`.
   */
  private titleInstance(t: Extract<Term, { kind: "literal" }>, lit: string, place: string, ctx: Ctx): string {
    const kind = `bearer(${lit})`;
    const text = ctx.asserted === true ? `nm(${holderId(ctx)},${place})` : kind;
    if (text === kind) return kind;
    this.individuals.set(text, t);
    this.consts.set(t, text);
    const isa = `isa(${text},${kind})`;
    this.witness(ctx, isa);
    if (!this.terms.has(isa)) this.terms.set(isa, { reading: ctx.reading.id, claim: { roles: { subject: t }, predicate: [], details: [] } });
    return text;
  }

  /** R1-3: a fresh constant per reading and place, its kind and details as facts. */
  firstMention(t: Extract<Term, { kind: "thing" }>, place: string, ctx: Ctx): string {
    const text = `nm(${holderId(ctx)},${place})`;
    this.consts.set(t, text);
    this.individuals.set(text, t);
    noteKind(this, t);
    const isa = `isa(${text},${thingKind(this, t)})`;
    this.witness(ctx, isa);
    // F4a (predication.md#existence): a first mention brings its thing in, so its `isa` answers *there is K*.
    if (!this.terms.has(isa)) this.terms.set(isa, { reading: ctx.reading.id, claim: { roles: { subject: t }, predicate: [], details: [] } });
    for (const detail of t.details) {
      const number = detailNumber(detail);
      // A kin number counts nothing: it says whose relative the thing is, so it is a detail with its party (generations.md#kin-generations).
      if (number && wordValue(number)?.kind !== "kin") {
        const range = detailRange(detail);
        if (range || wordValue(number)) this.writeNumber(detail);
        if (range) {
          this.ranges.set(range.text, range.range);
          range.values.forEach(([end, value]) => this.values.set(end, value));
        } else if (wordValue(number)) this.value(number);
        if (range || wordValue(number)) {
          const [said, ...exact] = looserCounts(detail, number);
          if (exact.length) this.aboutCounts.set(said, exact);
          this.witness(ctx, `count(${text},${said})`, "count");
        }
        continue;
      }
      // Rows 109 and 110: a sake word on a noun says how the thing stands toward the sake, as it does in a sentence of its own.
      const sake = nounSakeOf(this, t, text, detail, ctx);
      if (sake) {
        this.witness(ctx, sake.atom);
        if (!this.terms.has(sake.atom)) this.terms.set(sake.atom, { reading: ctx.reading.id, claim: sake.claim });
      }
      this.witness(ctx, `detail(${text},${this.detail(detail, ctx)})`, "detail");
    }
    return text;
  }

  /**
   * Row 1 (longer-chains.md): a plain `/ɡ/` adjective on a named thing in an asserted role is its property, written
   * as the verbless claim `isa(Name, Adj)` is, once per reading, and pooled as a first mention's kind is. In a held
   * clause it is the holder's, `view(H, isa(Name, Adj))` (holder.md#what-the-holder-covers), also under a say word in
   * the view. Under a say word alone it describes the person and is no part of what is said, so it writes nothing. Whose
   * it is (`zahelan godozel om blazozon.`, *Ahelan is Azozon's dog*) is its `detail(Name, D)`, which a set of
   * Azozon's dogs takes as its premise. `of` is the thing itself where `t` is it with a resume's own details. A question
   * brings no such adjective: it asks it beside its claim ({@link apart}).
   */
  namedAdjectives(t: Extract<Term, { kind: "thing" }>, text: string, ctx: Ctx, of: Term = t): void {
    const view = ctx.asserted === "held" && ctx.wrap?.kind === "view" ? ctx.wrap.holder : undefined;
    if (ctx.asserted !== true && !view) return;
    // With no verb and no predicate the adjective is what the sentence says (social-ties.md#genitive: `zodozel gelazem om
    // bluwen.`, *my dog is big*), so a question asks it and never brings it.
    const { verb, predicate, roles } = ctx.reading.claim;
    const bare = !verb && !predicate.length && !!roles.subject && throughAntecedent(roles.subject) === of;
    const asks = this.isAsked(ctx.reading.id);
    // What describes the topic word is no part of the clause ({@link topicSaid}).
    const says = (d: Detail): boolean => bare && termDetails(roles.subject!).includes(d);
    const beside = (d: Detail): boolean => asks && !says(d);
    const noun = of.kind === "thing" && !of.named ? { noun: text } : {};
    const plain = { ...t, details: [] };
    // Both are the thing itself, so a claim of either is about that one.
    if (this.consts.has(of)) for (const same of [t, plain]) this.consts.set(same, text);
    for (const d of t.details) {
      // Whose it is (social-ties.md#genitive), as a first mention's own detail is written: a fact of the thing, which no
      // view holds.
      if (d.key === "hookJob:genitive" && !view) {
        const owner: string[] = [];
        const head = `detail(${text},${this.detail(d, ctx)})`;
        if (beside(d)) {
          this.apart.set(d, { atom: head, ...noun });
          continue;
        }
        this.rule({ ...ctx, out: owner }, head, [], "detail");
        if (!ctx.out.includes(owner[0]!)) this.witness(ctx, head, "detail");
        continue;
      }
      const adj = plainLabel(d);
      // Rows 109 and 110: a sake word is said of a name, or of what a resume goes back to, as an adjective is, with its own term.
      const sake = verb ? nounSakeOf(this, { ...t, details: [] }, text, d, ctx) : undefined;
      if (!adj && !sake) continue;
      this.wrote.add(d);
      if (sake) d.frames!.forEach((f) => this.wrote.add(f));
      const isa = sake?.atom ?? `isa(${text},${thingKind(this, adj!)})`;
      const predicate = sake?.claim.predicate ?? [adj!];
      const head = view ? `view(${view},${isa})` : isa;
      if (beside(d)) this.apart.set(d, { atom: head, ...noun });
      const probe: string[] = [];
      this.rule({ ...ctx, out: probe }, head, []);
      if (ctx.out.includes(probe[0]!)) continue;
      if (says(d) || asks) this.rule(ctx, head, []);
      else this.witness(ctx, head);
      if (asks && !this.asked.has(isa)) this.asked.set(isa, { reading: ctx.reading.id, claim: { roles: { subject: plain }, predicate, details: [] } });
      if (!this.terms.has(isa)) this.terms.set(isa, { reading: ctx.reading.id, claim: { roles: { subject: t }, predicate, details: [] } });
    }
  }

  detail(detail: Detail, ctx: Ctx): string {
    // A hook that brings claims of its own is written by them (row 99): as a detail of the claim it says nothing of its B.
    if (!bringsClaims(detail)) this.wrote.add(detail);
    const number = detailNumber(detail);
    // Row 61: the vowel on the adjective, or `oda` on `/w/` before it, grades it, `able(V, Adj)`, by its plain word
    // (`dogozel guzemexal` and `dogozel wodaxal guzemel` write `able(open, "guzemel")`).
    const plain = number ? this.value(number) : (detailKind(this, detail) ?? str(plainWords(detail)));
    const able = detailAbility(detail);
    // Row 72: a phase word on `/w/` grades it the same way, `still(Adj)`.
    const stage = detailPhase(detail);
    // A frame of the detail's own word (a sake word on `/ɡ/`) is written with the word, and a sake word on `/w/` before
    // it as a mark beside the claim (translate-marks.ts). Any other (`blugorum womam grugel`,
    // *maybe three hours*) takes something back, and has no row.
    for (const f of detail.frames ?? []) {
      if (!able && !stage && !detailSake(detail) && !stimulusSake(detail) && !f.words.every((w) => detail.words.includes(w))) throw new NoRow({ construction: f.construction, key: f.key, reason: "noRow" });
      this.wrote.add(f);
    }
    const staged = stage && wrapText({ kind: "phase", name: stage }, plain);
    const words = able ? wrapText({ kind: "ability", vowel: seamVowelOf(able, "stanceVowel")! }, plain) : staged ? (gradeOf(detail.frames![0]!, staged) ?? staged) : plain;
    // A sake word on a noun is about one person's stake, and on `/ɡ/` about their noun, so its detail names both (rows 109 and 110).
    const sake = sakeParts(this, detail, ctx);
    const hosted = detail.hosted ? this.term(detail.hosted, `${detail.kind}`, { ...ctx, asserted: false }) : sake?.who;
    // Between several things (`hedam bledavolx`) the landmark is the group as one, as an adjective's on `-x` is.
    const landmark = hosted && betweenSeveral(detail) ? `joint(${hosted})` : hosted;
    const nested = detail.details?.length ? `w(${detail.details.map((d) => this.detail(d, ctx)).join(",")})` : sake && `w(${sake.apart})`;
    const rest = landmark || nested ? `,${landmark ?? "none"},${nested ?? "w"}` : "";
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
      this.writeNumber(d);
      this.ranges.set(range.text, range.range);
      range.values.forEach(([end, value]) => this.values.set(end, value));
      return `dt(${str(d.key)},${range.text})`;
    });
    return `kd(${kind},w(${details.join(",")}))`;
  }

  /**
   * What a predicate word says someone is. An adjective on `-x` holds of the group as one unit, `joint(K)`, so a heavy pile
   * makes none of its boxes heavy (collectives.md#adjectives-g).
   */
  kind(term: Term, place: string, ctx: Ctx): string {
    const own = ctx.subst.get(term);
    if (own) return own.text;
    const word = term.kind === "thing" ? term.head : "word" in term ? term.word : undefined;
    const kind = this.plainKind(term, place, ctx);
    return word?.plural && word.pos === ROLE.adjective ? `joint(${kind})` : kind;
  }

  /** What a predicate word says someone is, its `-x` aside. */
  private plainKind(term: Term, place: string, ctx: Ctx): string {
    this.resume(term, ctx);
    const t = throughAntecedent(term);
    if (t.kind === "thing") {
      noteKind(this, t);
      // A predicate whose word hosts a `bl-` landmark (predication.md#identity: `zalazun gorel blazozon.`) keeps it,
      // `kd(K, w(D, ..))` as a hook-held landmark's kind does, so *is Azozon* and *is Emezen* stay apart.
      // An adjective graded by `wewem` claims only the match (relations.md#likeness): `kd(K, w(Likeness))`,
      // so *about as big as a house* never answers *is big*.
      // Row 94: so does one *almost* or *barely* so (`zazozon wruwul gonumul.`), its margin in place of the likeness.
      // And one that fits in part (`waburom`, very-and-slightly.md#grading-a-quality).
      const likeness = t.details.flatMap((d) => (d.key === "slot:adj" ? (d.details ?? []).filter((l) => l.key === "slot:likeness" || marginOf(l) || hedgeOf(l) === "partly") : []));
      const held = [...t.details.filter((d) => d.hosted), ...likeness];
      if (held.length) return `kd(${thingKind(this, t)},w(${held.map((d) => this.detail(d, ctx)).join(",")}))`;
      return thingKind(this, t);
    }
    return this.term(t, place, { ...ctx, asserted: false });
  }

  /**
   * A claim as one term: `isa(Z, K)` for a classification, `<verb>(z(..), d(..), b(..), g(..), w(..))` otherwise, the verb its root in the sense its ending picks (sense.ts),
   * with `joint` last for one shared act (`-x` on the verb, collectives.md#verbs-v): *Azozon sings jointly* and *Azozon
   * sings* are two claims, so denying the first leaves the second open.
   */
  claim(claim: Claim, ctx: Ctx): string {
    // Row 64 (stand-in-roles.md#speech-act-verbs): the sentence after a speech-act verb is its object, written as a
    // stand-in's dependent is; with a `/d/` of its own the clause has no row (`unrowed`).
    const content = verbContent(claim);
    const role = (r: ClaimRole): Term | undefined => claim.roles[r] ?? (r === ROLE.object && content ? { kind: "clause", reading: content.content![0]!, ...contentKind(content.words[0]!) } : undefined);
    const roles = CLAIM_ROLES.filter((r) => role(r)).map((r) => `${memberText("form.roleLetter", r)}(${this.term(role(r)!, memberText("form.roleLetter", r), ctx)})`);
    const kinds = claim.predicate.map((p, i) => this.kind(p, predicatePlace(claim, i), ctx));
    const all = [...claim.details, ...resumedDetails(this, claim, ctx.reading)];
    const details = all.length ? [`w(${all.map((d) => this.detail(d, ctx)).join(",")})`] : [];
    // Row 61: a verbless ability claim is about an activity it does not name, unless the ability is its predicate's own
    // (`zalazun gwuzaruyoxam.`): then *can* covers the classification, `able(V, isa(X, K))`. A resumed `oda` word
    // (`hodaxor`) names its antecedent's activity again.
    if (!claim.verb && ctx.wrap?.kind === "ability" && claim === ctx.reading.claim && !predicateAbility(claim)) return unnamedAct(ctx.wrap.activity ?? ctx.id, [...roles, ...kinds.map((k) => `${memberText("form.roleLetter", ROLE.adjective)}(${k})`), ...details]);
    if (!claim.verb && kinds.length === 1 && roles.length === 1 && claim.roles.subject && !details.length) {
      return `isa(${this.term(claim.roles.subject, memberText("form.roleLetter", ROLE.subject), ctx)},${kinds[0]})`;
    }
    // An existence claim on a new noun (`existenceClaim`) is its witness, `isa(nm(Id, z), K)`.
    const lone = claim.roles.subject && throughAntecedent(claim.roles.subject);
    if (!claim.verb && !kinds.length && roles.length === 1 && lone?.kind === "thing" && !lone.named && !details.length) {
      return `isa(${this.term(claim.roles.subject!, memberText("form.roleLetter", ROLE.subject), ctx)},${thingKind(this, lone)})`;
    }
    const args = [...roles, ...kinds.map((k) => `${memberText("form.roleLetter", ROLE.adjective)}(${k})`), ...details];
    let functor = "be";
    if (claim.verb) {
      const verb = ctx.subst.get(claim.verb)?.text ?? (throughAntecedent(claim.verb).kind === "thing" ? thingKind(this, throughAntecedent(claim.verb) as Extract<Term, { kind: "thing" }>) : undefined);
      // Row 60: a prefixed verb is `act(px(B, K), ..)`, its kind no functor.
      const own = ctx.subst.get(claim.verb)?.term ?? throughAntecedent(claim.verb);
      // A denial's `vul` holds the verb as its item, so the verb put in for a list says it too.
      if (collective({ ...claim, verb: own }) || collective(claim)) args.push("joint");
      if (verb && /^[a-z][a-z0-9_]*$/.test(verb)) {
        functor = verb;
        if (own.kind === "thing" && !this.verbs.has(verb)) this.verbs.set(verb, own);
      }
      else args.unshift(verb ?? this.term(claim.verb, memberText("form.roleLetter", ROLE.verb), { ...ctx, asserted: false }));
      if (functor === "be") functor = "act";
      // A verb with a reach is still the verb, so a closed list of other acts shuts it out too.
      const plain = own.kind === "thing" ? plainVerb(own) : undefined;
      const said = plain && rootName(plain.head, plain.root);
      if (plain && said && !this.verbs.has(said)) this.verbs.set(said, plain);
    }
    return args.length ? `${functor}(${args.join(",")})` : functor;
  }

  // ── Rules ──

  /**
   * One rule with its `fired` twin and a `used` line per premise. `head` is the `holds` argument (or the whole atom when
   * `pred` is not `holds`); `C`, the conclusion `fired` names, is the `holds` argument or the atom.
   */
  rule(ctx: Ctx, head: string, body: Literal[], kind: "holds" | "choice" | "clash" | "count" | "detail" | "via" | "source" | "at" | "always" | "never" | "likely" | "some" | "gate" | "mark" = "holds", conclusion?: string): void {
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
  witness(ctx: Ctx, head: string, kind: "holds" | "count" | "detail" = "holds", body: Literal[] = []): void {
    const from = ctx.out.length;
    this.rule(ctx, head, body, kind);
    if (ctx.choice) return;
    const lines = this.witnesses.get(ctx.reading.id) ?? new Map<string, number>();
    ctx.out.slice(from).forEach((l) => lines.set(l, (lines.get(l) ?? 0) + 1));
    this.witnesses.set(ctx.reading.id, lines);
  }

  // ── Readings ──

  /**
   * Why a reading has no row, or undefined when every frame on it has one. `own`: the reading is written with row 61's
   * wrap, by itself or as `clauseAbility` says; any other clause (a condition, an item) has no row with an ability.
   */
  unrowed(reading: Reading, own = false): Omit<LeftOut, "reading"> | undefined {
    if (reading.unread.length) {
      const u = reading.unread[0]!;
      return { construction: u.construction, key: u.key, reason: u.reason };
    }
    const held = heldBack(reading, own);
    if (held) return held;
    if (reading.claim.clauses) return { construction: "clauseJoin", reason: "noRow" };
    if (reading.stanceLists?.length && !mayDenied(reading) && !becauseDenied(reading) && !hingeDenied(reading)) return { construction: reading.stanceLists[0]!.construction, key: reading.stanceLists[0]!.key, reason: "noRow" };
    const terms = claimTerms(reading.claim);
    for (const t of terms) {
      // R4c-3 (D7): `ue` with a verb denies each listed item, as `u` does.
      // Row 61: the ability vowel in the verb, and on an adjective (also a verbless claim's one predicate word), where
      // the normal reading puts `oda` on `/w/` too. Row 69: FORMER as the bar.
      // Row 72: a phase word on `/w/` before an adjective of a role's noun; on a predicate's it would cover the claim.
      // Row 100: a sake word there, on either. Rows 109 and 110: a sake word on `/ɡ/` or before `goyom`, on a noun beside a verb.
      for (const f of termFrames(t)) if (!(t.kind === "list" && (f.key === "joinSeries:not" || (f.key === "joinSeries:anythingBut" && reading.claim.verb))) && !abilityTermFrame(reading, t, f, own) && f !== formerBarOf(reading.claim)) return { construction: f.construction, key: f.key, reason: "noRow" };
      for (const d of termDetails(t)) if ((d.frames?.length && !abilityDetail(reading.claim, t, d, own) && !(t.kind === "thing" && !reading.claim.predicate.includes(t) && detailPhase(d)) && !(own && detailSake(d) && propertySakes(reading)) && !sakeBesideVerb(reading.claim, t, d)) || (d.content?.length && d !== verbContent(reading.claim))) {
        const { construction, key } = detailAbility(d) ?? d;
        return { construction, key, reason: "noRow" };
      }
    }
    for (const d of reading.claim.details) if (d.frames?.length || d.content?.length) return { construction: d.construction, key: d.key, reason: "noRow" };
    // Row 75: a denied landmark the claim's denial does not take (`hedam` *between*, `habam` *before*); as a plain list
    // it would say the opposite.
    const unread = unsolved(reading.claim);
    if (unread) return { construction: unread.construction, key: unread.key, reason: "noRow" };
    const landmark = undeniedLandmark(reading.claim);
    if (landmark) return noJoinRow(`joinSeries:${landmark.values["series"]}`);
    return undefined;
  }

  leave(reading: Reading, why: { construction: string; key?: string | undefined; reason: string; unused?: string[] }): void {
    this.left.push({ reading: reading.id, ...why });
  }

  /** Mark parts used; undefined ones are skipped. */
  use(...parts: (object | undefined)[]): void {
    for (const p of parts) if (p) this.used.add(p);
  }

  /**
   * Mark parts used that a row writes by its own path: a list by its members, a detail as an argument of its own. A list
   * read in place of the one said writes that one too ({@link madeFrom}).
   */
  write(...parts: object[]): void {
    this.use(...parts);
    for (const p of parts) {
      this.wrote.add(p);
      const said = this.madeFrom.get(p);
      if (said) this.wrote.add(said);
    }
  }

  /** Mark a number detail written as its value or its range, with the far end of the range or its error bound. */
  writeNumber(detail: Detail): void {
    this.write(detail, ...(detail.details ?? []).filter((d) => d.kind === "range" || hedgeOf(d) === "bound"));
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
    const said = reading.claim;
    reading.claim = withDoer(this, reading);
    // R4c-9: a fill question's blanks are the fill job's, which matches them against the solved atoms.
    this.use(...(this.options.blanks ?? []));
    for (const blank of this.options.blanks ?? []) this.write(...termDetails(blank as Term));
    this.use(...filledAnswer(reading));
    // Row 64: a sentence that is a term and has no row (`NoRow`) leaves the reading, whatever row was writing it;
    // each row files its lines last, so nothing of the reading is written.
    try {
      this.rowed(reading);
    } catch (e) {
      if (!(e instanceof NoRow)) throw e;
      this.leave(reading, e.why);
    }
    if (this.readings.at(-1) === reading.id) {
      topicSaid(this, reading);
      this.left.push(...droppedParts(this, reading));
    } else if (!this.isAsked(reading.id)) withdrawUnread(this, reading);
    reading.claim = said;
  }

  /** The reading by the row that reads it: a noun hinge, a sake, a clause list, a reading of talk alone, or a claim. */
  rowed(reading: Reading): void {
    const held = heldBack(reading, true);
    if (held) return this.leave(reading, held);
    const g = nounHinge(reading);
    if (g) return sayNounHinge(this, reading, g);
    const sake = sakeOf(reading);
    if (sake) return sakeRow(this, reading, sake);
    const ought = prescriptionOf(reading);
    if (ought) return prescriptionRow(this, reading, ought);
    const bid = bidOf(reading);
    if (bid) return bidRow(this, reading, bid);
    if (clauseList(this, reading)) return;
    // R4c decision 5: a verbless list is a fragment, with no claim term.
    const frag = reading.unread.length ? undefined : fragment(reading);
    if (frag) return this.leave(reading, frag);
    const why = this.unrowed(reading, true);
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
    // Row 58: a lone sake word (thanks, sorry) is about the act before it.
    const lone = loneSakeOf(reading);
    if (lone) return loneSakeRow(this, reading, lone);
    // R4d-1: a topic word alone writes nothing; R4d-2, R4d-3: a bare polar word claims only its verdict, if any.
    if (reading.frames.every((f) => f.key === "edge:vocative" || statementAct(f)) && isEmptyClaim(reading.claim)) return answerAgain(this, reading) ? undefined : talkReading(this, reading, acts, talk);
    if (namesException(this, reading)) {
      // The claim it points to takes out whoever an *I* or a *you* here is (`excepted`).
      this.use(...reading.frames.filter((f) => f.key === "slot:newMember"), ...reading.links.filter((l) => l.kind === "speaker" || l.kind === "listener" || l.kind === "addressees"));
      for (const t of Object.values(reading.claim.roles)) if (t?.kind === "list" && t.values["series"] === SERIES.and && t.parts.length === 1) this.write(t);
      return talkReading(this, reading, acts, talk);
    }
    const beyond = unreadException(this, reading);
    if (beyond) return this.leave(reading, beyond);
    if (answerBeside(this, reading, talk)) return;
    framedReading(this, reading, acts, talk);
  }

  /** A term inside the reading's wrap. */
  w(ctx: Ctx, inner: string): string {
    return wrapText(ctx.wrap, inner);
  }

  /** The reading's rules into `ctx.out`; true, or why it is left out. */
  body(reading: Reading, frames: Frames, ctx: Ctx, givenMayOver?: MayOver): true | Why {
    const whole = existenceClaim(reading) ?? this.sharedPredicate(reading.claim) ?? recastListed(reading.claim) ?? ownedItems(this, reading.claim) ?? reading.claim;
    const beside = deniedBeside(whole, reading.frames);
    if (beside) return { construction: beside.construction, key: beside.key, reason: "noRow" };
    const framed = deniedFrame(whole);
    const [notAlways, notAlready] = framed ? [bareAlways(framed.frame), plainAlready(framed.frame)] : [false, false];
    const claim = framed && (notAlways || notAlready) ? framed.claim : whole;
    if (framed && claim === framed.claim) this.madeFrom.set(framed.lists[1], framed.lists[0]);
    if (framed && notAlready) this.write(framed.word, framed.frame);
    this.use(...reading.frames.filter((f) => rankTurned(reading, f)));
    const nested = nestedLists(this, reading, claim, frames, ctx);
    if (nested) return nested;
    const denied = deniedLists(this, claim, ctx, frames);
    if ("reason" in denied) return denied;
    const { denial, second, inner, whole: wholeList } = denied;
    const none = nobody(this, reading, claim, frames, ctx);
    if (none) return none;
    const someone = unnamed(this, reading, claim, frames, ctx, !!denial);
    if (someone !== true) return someone;
    const gated = orGate(this, reading, claim, frames, ctx, denied, givenMayOver);
    if (gated === true || "reason" in gated) return gated;
    const { mayOver } = gated;

    // Universal: the list term becomes X, its kind the body (rows 8, 9, R1-2).
    const body: Literal[] = [];
    const every: Every | true | Why = frames.universal ? universalBody(this, reading, claim, frames, frames.universal, ctx, denied, body) : { sign: 1, open: false, list: undefined };
    if (every === true || "reason" in every) return every;
    const { sign, open, list, row, leftovers, kind, too } = every;

    // Whole-list denial (row 4): the items cannot all hold.
    if (wholeList && denial && inner) return wholeDenial(this, reading, claim, frames, ctx, denial, inner);

    const soft = softWeOf(this, reading, claim, frames, ctx);
    if (soft && "reason" in soft) return soft;
    // The heads: the claim, or each denied item (row 2); a rank or tie list claims its rank terms (R1-8, R4c-1, R4c-2).
    // R4c-5: a verb join's SHARED part goes into each verb's term; R4c-6, R4c-7: a likeness or a collective word on the members.
    const ranked: Ranked | undefined = denial ? undefined : this.ranked(reading, claim, frames, ctx) ?? this.verbJoin(reading, claim, frames, ctx) ?? toldEach(this, reading, claim, frames, ctx) ?? this.asOne(claim, frames, ctx);
    const said: Head[] = second
      ? denial!.members.flatMap((a) => second.members.map((b) => ({ ...substitutedAll(this, claim, [[denial!, a], [second, b]], { ...ctx, asserted: false }), sign: -1 as const })))
      : denial
      ? denial.members.map((m) => ({ ...this.substituted(claim, denial, m, { ...ctx, asserted: false }), sign: -1 as const }))
      : (ranked?.heads ?? [{ text: this.claim(claim, ctx), claim }]).map((h) => ({ ...h, sign: ctx.deny ? -1 : (h.sign ?? sign) }));
    if (frames.universal && denial) said.forEach((h) => (h.sign = -1));
    // Row 2 beside an *and* list: each of its members is denied the claim.
    const apart = denial && !second && !frames.universal && (!ctx.wrap || plainView(ctx.wrap)) ? deniedEach(this, reading, said, ctx) : undefined;
    const heads = apart?.heads ?? said;
    if (denial) takenAsThere(this, reading, claim, ctx, apart?.lists);
    const othersAlways = (row: true | Why): true | Why => {
      if (row === true && apart) closedDenial(this, reading, claim, denial!, said.map((h) => h.claim), ctx, "always");
      return row;
    };
    if (framed && notAlways) return othersAlways(deniedAlways(this, reading, frames, framed.word, framed.frame, heads, ctx));
    if (soft) softWeRows(this, reading, soft, heads, ctx);
    else askedWe(this, reading, claim, heads, ctx);
    if (!denial && !ranked && !frames.universal) labelAct(this, reading, claim, heads[0]!.text, ctx);
    // Row 76: a same-role word's B, and each pair of members under a relation with no model, hold where the claim's term does.
    const more = denial || ranked || frames.universal || ctx.wrap || ctx.deny ? undefined : memberClaimsOf(claim);
    if (more) memberClaimRows(this, reading, more, heads[0]!.text, ctx);
    // Row 104: what someone is told, item by item.
    if (!denial && !ranked && !frames.universal) toldRows(this, reading, heads[0]!.text, claim, ctx);
    // Row 78: *each other* on a joined subject, each ordered pair of members (collectives.md#reciprocal).
    const pairs = denial || ranked || frames.universal || ctx.wrap || ctx.deny ? undefined : reciprocalOf(claim);
    if (pairs) reciprocalRows(this, reading, pairs, heads[0]!.text, ctx);
    // Rows 82 and 83: a recast's involvement and its same event (resume-sense.md#resuming-in-a-different-role).
    const recast = recastHeads(this, reading, claim, heads, ranked, ctx, !(denial || frames.universal || ctx.wrap || ctx.deny));
    if (recast !== true) return recast;
    // Row 94: what *almost* and *barely* leave of the claim, wherever it holds; a universal's per member, for fits too.
    const deniedParts = denial ? [denial, ...(second ? [second] : [])] : ctx.deny && frames.phase ? [] : undefined;
    for (const h of heads) {
      if (h.sign < 0) {
        // Row 76 where the part a same-role word's two share is denied: each of the two is, and *not yet* and *no longer* are said of each (row 72).
        const each = deniedParts ? deniedMemberRows(this, reading, h, deniedParts, denial ? { ...ctx, asserted: false } : ctx, list ? { list, kind, too, leftovers } : undefined) : [];
        for (const m of each) stageRows(this, reading, frames, ctx, m, []);
        if (each.length) h.each = each.filter((m) => ofOneAlone(m.claim));
        continue;
      }
      rateRows(this, reading, ctx, h);
      // Row 76 for each member of a universal's set, and on each verb of a list.
      if (frames.universal || ranked?.verbs) memberRows(this, reading, h.text, h.claim, ctx, list ? { set: { list, kind, too, leftovers } } : {});
      marginRows(this, reading, h.text, h.claim, ctx);
      if (list) for (const b of bareClaimsOf(this, reading, h.claim)) this.templates.push({ ctx, list, kind, too, claim: b.claim, sign: b.margin.name === "almost" ? -1 : 1, leftovers });
    }

    const outcomes = listedOutcomes(this, reading, claim, frames, heads, ranked, ctx);
    if (outcomes) return outcomes;
    if (frames.because) return because(this, reading, frames, heads, body, ctx, mayOver, open);
    if (frames.although) return although(this, reading, frames, heads, body, ctx);
    if (frames.result) return soResult(this, reading, frames, heads, body, ctx);
    const zone = bodyZone(this, reading, frames, ctx, open);
    if (zone && "reason" in zone) return zone;
    if (frames.hinge) {
      // An open *every* only could be (row 10), and a hinge's rules would say it of each member outright.
      if (open) return { construction: frames.universal!.construction, key: frames.universal!.key, reason: "noRow" };
      // R4b-15 (D14): the earlier covers the later; a zone first marks the conditional (R4e decision 3).
      const first = zone && (over(reading, frames.zone!, frames.hinge) ? true : over(reading, frames.hinge, frames.zone!) ? false : undefined);
      if (zone && first === undefined) return zoneNoRow(frames);
      return hinge(this, reading, frames.hinge, heads, body, ctx, mayOver, false, zone ? { term: zone.term, first: !!first } : undefined);
    }
    if (frames.restrictor) return othersAlways(restrictorBody(this, reading, frames, frames.restrictor, heads, ctx, { zone, denial, mayOver }));
    this.headRules(reading, frames, ctx, heads, body, { open, list, row, leftovers, kind, too, denial, second, zone, mayOver });
    memberRules(this, reading, claim, frames, ctx, ranked, denial, list && !open && sign === 1 ? { list, kind, leftovers, too, sign: sayOf(ctx.wrap)?.answer === VOWEL.close ? -1 : 1, body } : undefined);
    if (apart) closedDenial(this, reading, claim, denial!, said.map((h) => h.claim), ctx);
    return true;
  }

  /**
   * Each head's rule (or row 10's, open), its mark against a zone, its pooled claim or universal template, and its
   * `may(T)`.
   */
  headRules(reading: Reading, frames: Frames, ctx: Ctx, heads: Head[], body: Literal[], shape: HeadShape): void {
    const { open, list, zone, mayOver } = shape;
    // R2-7, R2-9: a ban's act is matched against the acts it may meet, as a denied term is.
    const ban = sayOf(ctx.wrap)?.answer === VOWEL.close;
    const wrap = (t: string): string => this.w(ctx, t);
    for (const h of heads) {
      if (open) translatorOpen(this, ctx, lit(h), body);
      else {
        const read = headRule(h, frames, body, shape, wrap);
        this.fromRow(ctx, read.row, read.how);
      }
      // Row 67: RESIDUE claims the event (row 1, above) and that its outcome is still in effect.
      if (frames.climate && !ctx.wrap) this.fromRow(ctx, 67, { values: { T: h.text }, lead: body });
      stageRows(this, reading, frames, ctx, h, body);
      if (zone) headAgainst(this, reading, ctx, h, zone, body);
      if (list) this.templates.push({ ctx, list, kind: shape.kind, too: shape.too, claim: h.claim, sign: ban ? -1 : h.sign, leftovers: shape.leftovers });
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
   * A rank or tie list on one shared scale, and nothing else in the clause but a verb: the terms it claims, each with
   * the claim a question is matched against, and the list whose members each act; undefined for any other shape.
   * - R1-8: two names before `zol`, `more(S, A, B)`, the scale with its degree (comparative-arity.md#amount-scale).
   * - R4c decision 3: three or more before `zol`, `more(S, Xi, Xj)` for each i < j in text order; `zaol` sorts low to
   *   high, so each later name ranks higher (list-structure.md#a-word-for-the-whole-list), and so does `zuol`
   *   (rank-joins.md#invert-u-stacks), matched as the `zol` of the same names turned round.
   * - R4c-1: one name before `zol`, the superlative `most(S, A)` (comparatives.md#superlatives), and before `zuol`
   *   `least(S, A)` (comparative-arity.md#full-comparative-arity); a `/w/` degree goes to the notes.
   * - D22: an ordinal on `/w/` there is a place on the scale, `place(S, A, N)` (comparative-arity.md#place-on-a-scale);
   *   no `more(..)`, since the set it ranks in is unstated. The generic rules clash two places and deny the top.
   * - R4c-2 (D17): a tie, `tie(S, A, B, E)` per ordered pair, E the ending's job, `concrete` or `abstract` (comparatives.md#equatives); the unpicked
   *   marker before `zoem` (knowing.md#when-unsure) gives the bare `zoem` tie, E `m`.
   * - R4c decision 4: a closed tie of two with a factor is `ratio(S, A, B, V)`, no tie (comparative-arity.md#factor);
   *   D21: pooled for questions, since `match()` compares the scale, the factor and the ending.
   * - R4c decision 2, D17: with a verb the scale is `/h/` and each member's act holds (comparative-arity.md#manner-scale).
   * Beyond R1-8 the clause has no frame: a denied rank and `zom` wait.
   */
  ranked(reading: Reading, claim: Claim, frames: Frames, ctx: Ctx): { heads: RankHead[]; acts?: ListTerm } | undefined {
    const z = claim.roles.subject;
    if (claim.predicate.length || claim.roles.object || claim.roles.extraNoun || claim.details.length) return undefined;
    if (z?.kind !== "list" || z.parts.length !== 1 || z.frames?.length || z.bound) return undefined;
    // An `om` after the scale is each member's already (`ownedItems`), so a second SHARED word is one no rank reads.
    const [scale, ...others] = z.sharedDetails ?? [];
    if (!scale || others.length) return undefined;
    // The unpicked marker before the tie (knowing.md#when-unsure) leaves its ending in `values.unpicked`: the tie is
    // read as the bare `zoem` tie, as MAY with the marker is read as bare MAY.
    const { series } = z.values;
    const ending = z.values["ending"] ?? z.values["unpicked"];
    const n = z.members.length;
    const named: string[] = [];
    const names = (i: number): string => (named[i] ??= this.kind(z.members[i]!, `${memberText("form.roleLetter", ROLE.subject)}${i + 1}`, ctx));
    if (!claim.verb && series === SERIES.rankMore && n === 2 && scale.values["role"] === "scale") {
      this.write(z, scale);
      // Row 69: FORMER as the bar ranks the one name against how it used to be.
      if (formerBarOf(claim)) return { heads: [{ text: rowHead(69, 0, { S: this.detail(scale, ctx), A: names(0) }), claim }] };
      return { heads: [{ text: rowHead(17, 0, { S: this.detail(scale, ctx), A: names(0), B: names(1) }), claim }] };
    }
    if (!bareFrames(frames, ctx) || (claim.verb && (scale.kind !== "adverb" || collective(claim)))) return undefined;
    const lowFirst = series === SERIES.inOrder || series === SERIES.rankLess;
    // The claim over two of the members, in that order, as `zol` or `zoel`: what a question about the pair is matched against.
    const pair = (i: number, j: number): Claim => {
      const members = [z.members[i]!, z.members[j]!];
      const values = lowFirst ? { ...z.values, series: SERIES.rankMore } : z.values;
      return replaceTerm(claim, z, { ...z, members, values, parts: [{ ...z.parts[0]!, members }] });
    };
    const role = scale.values["role"];
    let heads: RankHead[] | undefined;
    const rank = series === SERIES.rankMore || series === SERIES.rankLess;
    if (rank && role === "scale" && n === 1) heads = placeHeads(this, reading, claim, scale, ctx, series, names);
    else if ((rank || (series === SERIES.inOrder && !claim.verb)) && role === "scale" && n >= 2) heads = rankHeads(this, scale, ctx, series, n, names, pair);
    else if (series === SERIES.equalRank && role === "equative" && n >= 2 && (ending === ENDING.concrete || ending === ENDING.abstract)) heads = tieHeads(this, claim, scale, ctx, ending, n, names, pair);
    if (!heads) return undefined;
    this.write(z, scale);
    if (!claim.verb) return { heads };
    return { heads: [{ text: this.claim(claim, ctx), claim }, ...heads], acts: z };
  }

  /** The claim with one list term replaced by one of its items. */
  substituted(claim: Claim, list: Term, item: Term, ctx: Ctx): { text: string; claim: Claim } {
    return substitutedAll(this, claim, [[list, item]], ctx);
  }

  /**
   * The claim of each item of a verb list `v`, with the clause's roles and each shared unit: an item that is a list
   * itself is the verb of its claim as it stands (`groups`), which only a caller that reads the list in its turn asks for.
   * `each` is what the claims share, `used` the parts the list shares out, and `mention` brings in what a verb's own
   * object newly mentions. Undefined when an item has no claim of its own.
   */
  verbClaims(reading: Reading, claim: Claim, v: ListTerm, groups = false): { each: Claim; items: Claim[]; used: object[]; mention: (ctx: Ctx) => void } | undefined {
    const shared = sharedAdverbs(v);
    if (!shared) return undefined;
    // A resumed place (`val er`) is each verb's as one said in the sentence is (`val el blohahal`), and so is a *before that*.
    const each: Claim = { ...claim, details: [...claim.details, ...shared, ...resumedDetails(this, claim, reading)] };
    // Each verb's claim. A verb with its own object is a clause item: its roles join the clause's, its object its own.
    const own = (m: Term): Claim | undefined => {
      if (groups && m.kind === "list") return { ...each, verb: m };
      // One shared act on the join (`valx`) is one on each verb.
      if (m.kind === "thing") return listedAction(m) && { ...each, verb: v.values["plural"] === "x" ? { ...m, values: { ...m.values, plural: "x" } } : m };
      if (m.kind !== "clause") return undefined;
      const inner = m.reading.claim;
      if (inner.verb?.kind !== "thing" || inner.predicate.length || m.reading.links.length) return undefined;
      if (m.reading.frames.some((f) => f.key !== "slot:newMember" || !f.hosted || f.hosted.kind === "list")) return undefined;
      if (claimTerms(inner, false).some((t) => t.kind === "list") || CLAIM_ROLES.some((r) => inner.roles[r] && each.roles[r])) return undefined;
      return { ...each, verb: inner.verb, roles: { ...each.roles, ...inner.roles }, details: [...each.details, ...inner.details] };
    };
    // *Exists* beside another verb is what it is alone, the new noun itself (predication.md#existence).
    const items = v.members.map(own).map((c) => (c ? (existenceClaim({ ...reading, claim: c }) ?? c) : c));
    if (!items.every((c): c is Claim => c !== undefined)) return undefined;
    // A first mention as verb k's own object is `nm(Id, Rk)`, its role and the verb's place, so two verbs' never share one.
    const mention = (ctx: Ctx): void => {
      v.members.forEach((m, k) => {
        if (m.kind !== "clause" || !m.reading.frames.length) return;
        const r = m.reading;
        for (const f of r.frames) {
          const t = f.hosted!;
          this.newMembers.add(t);
          const role = CLAIM_ROLES.find((x) => r.claim.roles[x] && throughAntecedent(r.claim.roles[x]!) === t);
          if (role && !unsureVerb(m) && ctx.asserted === true && t.kind === "thing" && !t.named) this.firstMention(t, `${memberText("form.roleLetter", role)}${k + 1}`, ctx);
        }
        this.use(...r.frames);
        if (!this.visited.includes(r)) this.visited.push(r);
      });
    };
    return { each, items, used: [...shared, ...reading.links.filter((l) => l.kind === "verbShared")], mention };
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
    // What *possibly* covers may be so of each verb, so each verb's claim is held in the word's view.
    const { wrap, ...unwrapped } = ctx;
    if (v?.kind !== "list" || !memberList(v) || !(bareFrames(frames, wrap?.kind === "view" && wrap.holder === POSSIBLE ? unwrapped : ctx) || (outcomeOf(frames, ctx) && v.values["ending"] === ENDING.abstract))) return undefined;
    const listed = this.verbClaims(reading, claim, v);
    if (!listed) return undefined;
    const { each, items, mention, used } = listed;
    const others = claimTerms(claim, false).filter((t) => t !== v && t.kind === "list");
    const pairing = v.join ? reading.links.find((l) => l.kind === "pairing" && l.words.includes(v.join!)) : undefined;
    // Beside another list no row holds an unsure verb's claim in the word's view.
    if (v.members.some(unsureVerb) && (pairing || others.length || memberClaimsOf(each))) return undefined;
    if (!pairing) {
      // Row 11 per verb: a role list is read by `members()` on each verb's claim.
      const lists = claimMemberLists(each, reading);
      if (others.some((t) => !lists.has(t))) return undefined;
      mention(ctx);
      const heads = items.map((c, k) => {
        const text = this.claim(c, ctx);
        return unsureVerb(v.members[k]!) ? { text: wrapText({ kind: "view", holder: POSSIBLE }, text), claim: c, unasked: true as const } : { text, claim: c };
      });
      this.write(v);
      this.use(...used);
      return { heads, verbs: true };
    }
    const l = pairing.partners?.find((t): t is ListTerm => others.includes(t) && memberList(t) && t.members.length === v.members.length && !claim.predicate.includes(t));
    // An open exception (`um`) to paired lists has no row.
    if (!l || others.length !== 1 || openlyExcepted(this, reading.id, l)) return undefined;
    mention(ctx);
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
    this.write(v, l);
    this.use(pairing, ...used);
    return { heads, verbs: true, paired: true };
  }

  /**
   * Members as one, with no verb and no member rule (`one`):
   * - R4c-7 (collectives.md#adjectives-g): a collective SHARED `/ɡ/` adjective (`-x`), `isa(ls(Id, z), joint(K))`, the list as
   *   one unit, with no `member` facts and no `isa` per member (as row 11 for a collective verb).
   * - R4c-6 (relations.md, likeness; generations.md#kin-generations): a SHARED likeness or kin number with no `bl-` word
   *   on named members, each to each other member: for each ordered pair A ≠ B the term of `A gewem blB.`
   */
  asOne(claim: Claim, frames: Frames, ctx: Ctx): { heads: { text: string; claim: Claim }[]; one: true } | undefined {
    const z = claim.roles.subject;
    if (claim.verb || claim.predicate.length || claim.roles.object || claim.roles.extraNoun || claim.details.length) return undefined;
    if (z?.kind !== "list" || !memberList(z) || !bareFrames(frames, ctx)) return undefined;
    const shared = z.sharedDetails ?? [];
    const d = shared[0];
    if (shared.length !== 1 || !d || d.hosted || d.details?.length || d.words.length !== 1) return undefined;
    const word = d.words[0]!;
    const heads: { text: string; claim: Claim }[] = [];
    if (d.values["role"] === "collective" && d.key === "slot:adj" && word.family.kind === "content") {
      const one: Claim = { ...claim, predicate: [{ kind: "thing", head: word, root: word.family.roots.join(""), named: false, details: [d] }] };
      heads.push({ text: filledHeads(29, { values: { "ls(Id, z)": this.term(z, memberText("form.roleLetter", ROLE.subject), ctx), K: this.plainKind(one.predicate[0]!, memberText("form.roleLetter", ROLE.adjective), ctx) } })[0]!.term, claim: one });
    } else if (relatesMembers(d) && z.members.every((m) => m.kind === "thing" && m.named)) {
      this.write(z);
      // Row 28, the verbless case of row 76: the pairs are the list's whole claim, its heads.
      for (const pair of likenessPairs(z, d)) heads.push({ text: this.claim(pair, ctx), claim: pair });
    } else return undefined;
    this.use(z);
    this.write(d);
    return { heads, one: true };
  }

  /**
   * Row 1 over row 11: named members with a SHARED `/ɡ/` adjective and no verb (`zazozon zalazun zal gamayam.`) are
   * each of its kind, `isa(X, K)`, as one name with the word is (`zazozon gamayam.`); on an *or* list (`zazozon zalazun
   * zael gadamul.`) that is each item's claim ({@link orList}). The claim with the word as its predicate, carrying the
   * word as its detail as the reader gives a lone `/ɡ/` word; undefined for any other shape.
   */
  sharedPredicate(claim: Claim): Claim | undefined {
    const z = claim.roles.subject;
    if (claim.verb || claim.predicate.length || claim.roles.object || claim.roles.extraNoun || claim.details.length) return undefined;
    if (z?.kind !== "list" || (z.values["series"] !== SERIES.and && !isOrList(z)) || z.parts.length !== 1 || z.frames?.length || z.bound) return undefined;
    const shared = sharedAdjectives(z);
    if (shared?.length !== 1 || !z.members.every((m) => m.kind === "thing" && m.named)) return undefined;
    const word = shared[0]!.words[0]!;
    if (shared[0]!.words.length !== 1) return undefined;
    // A role compound (`zazozon zalazun zal gwuzowurol.`) is the label it is after one name.
    const role = shared[0]!.values["built"] === "role" ? plainLabel(ofOne(shared[0]!)) : undefined;
    if (!role && word.family.kind !== "content") return undefined;
    this.write(shared[0]!);
    if (role || word.family.kind !== "content") return role && { ...claim, predicate: [role] };
    return { ...claim, predicate: [{ kind: "thing", head: word, root: word.family.roots.join(""), named: false, details: [shared[0]!], ...(shared[0]!.recast ? { recast: shared[0]!.recast } : {}) }] };
  }

  /**
   * Row 14 over row 11: a SHARED `/ɡ/` adjective on a list of first-mention nouns is a detail of each, `detail(nm(..),
   * dt(..))`, as the word on one noun is; on a list of names it is a property of each (row 1), as the word on one name is
   * ({@link namedAdjectives}); and a noun beside a name, which a list writes as its kind, keeps it in its term
   * ({@link member}). The details, when the claim is asserted and each member is one of the three.
   */
  sharedDetails(list: ListTerm, ctx: Ctx): Detail[] | undefined {
    // R4c-5 (list-structure.md#a-word-for-the-whole-list): a hosting `/ɡ/` word, a SHARED hook, or a likeness with its model, too.
    const all = list.sharedDetails ?? [];
    const each = (d: Detail): boolean => d.values["role"] === "distribute" && (d.key === "slot:adj" || d.key === "hookJob:genitive" || (d.key === "overlay:likeness:adjective" && !!d.hosted));
    const shared = all.length && all.every(each) ? all : undefined;
    if (!shared || ctx.asserted !== true) return undefined;
    // What row 1 reads of a name: a plain word of its own, or an owner.
    const ofName = shared.every((d) => d.key === "hookJob:genitive" || (d.key === "slot:adj" && !d.hosted && !d.details?.length && !d.frames?.length && d.words.length === 1));
    // With no verb the word is what the sentence says, which no row reads of such a list.
    const acts = !!ctx.reading.claim.verb;
    return list.members.every((m) => this.newMembers.has(m) || (acts && m.kind === "thing" && (!m.named || ofName))) ? shared : undefined;
  }

  /** Member `j` of a member list, as the claim writes it in the list's place: a landmark as its place detail writes one (row 75). */
  member(claim: Claim, l: ListTerm, j: number, ctx: Ctx): string {
    const own = l.members[j]!;
    const m = own.kind === "thing" && !own.named && !this.newMembers.has(own) && this.sharedDetails(l, ctx) ? asMember(own, l) : own;
    const place = placeIn(claim, l);
    if (claim.details.some((d) => d.hosted === l)) return this.term(m, place, { ...ctx, asserted: false });
    return claim.predicate.includes(l) ? this.kind(m, `${place}${j + 1}`, ctx) : this.term(m, `${place}${j + 1}`, ctx);
  }

  /**
   * Row 11's member rules. Beside a closed `zual` (`set`), its premises come first in each rule, `X` is its variable, so
   * a list's own is `M`, and each member's claim is a template over the set.
   */
  members(reading: Reading, said: Claim, ctx: Ctx, lists = claimMemberLists(said, reading), set?: BesideSet): void {
    // What is chosen as one has its things written, and no claim of each.
    const pick = solePick(said);
    if (pick) {
      this.write(pick);
      const ls = this.term(pick, placeIn(said, pick), ctx);
      pick.members.forEach((_, j) => this.facts.add(`member(${ls},${this.member(said, pick, j, ctx)},${j + 1}).`));
    }
    if (!lists.size) return;
    // A word that points back at a list stands for it, so each member is said in the word's own place.
    const claim = claimTerms(said, false).reduce((c, t) => (lists.has(throughAntecedent(t)) ? replaceTerm(c, t, throughAntecedent(t)) : c), said);
    const say = ctx.wrap?.kind === "say" ? ctx.wrap : undefined;
    const groups = new Map<object | Term, ListTerm[]>();
  const places: readonly string[] = [...CLAIM_ROLES, ROLE.adjective].map((role) => memberText("form.roleLetter", role));
    const order = (l: Term): number => places.indexOf(placeOf(claim, l).replace(/\d+$/, ""));
    for (const [l, g] of [...lists].sort((a, b) => order(a[0]) - order(b[0]))) {
      const key = g ?? l;
      groups.set(key, [...(groups.get(key) ?? []), l as ListTerm]);
    }
    for (const group of groups.values()) {
      const subst: Subst = new Map(ctx.subst);
      const body: Literal[] = [...(set?.body ?? [])];
      const variable = set ? "M" : "X";
      for (const link of reading.links) if (link.kind === "pairing" && group.some((l) => l.join && link.words.includes(l.join))) this.use(link);
      group.forEach((l, i) => {
        this.write(l);
        const place = placeIn(claim, l);
        const ls = this.term(l, place, ctx);
        const v = group.length > 1 ? `${variable}${i + 1}` : variable;
        subst.set(l, { text: v });
        body.push({ atom: `member(${ls},${v},G)` });
        for (const m of excepted(this, reading.id, l)) body.push({ atom: `${v}!=${m}` });
        // With no verb the shared word is the claim's predicate ({@link sharedPredicate}), which each member's claim says.
        const said = claim.predicate.some((p) => p === l || ("details" in p && p.details?.some((d) => l.sharedDetails?.includes(d))));
        const shared = said ? undefined : this.sharedDetails(l, ctx);
        l.members.forEach((m, j) => {
          const enc = this.member(claim, l, j, ctx);
          this.facts.add(`member(${ls},${enc},${j + 1}).`);
          if (shared && m.kind === "thing" && m.named) this.namedAdjectives({ ...m, details: shared.map(ofOne) }, enc, ctx);
          else if (this.newMembers.has(m)) for (const d of shared ?? []) this.witness(ctx, `detail(${enc},${this.detail(d, ctx)})`, "detail");
        });
        if (shared) this.write(...shared);
      });
      // R4a-11: a list in the say word's own part is its `Who` too.
      const own = say && CLAIM_ROLES.find((r) => r === claimRoleOfCodeIn(say.part) && group.includes(claim.roles[r] as ListTerm));
      const wrap = own ? { ...say, who: subst.get(claim.roles[own]!)!.text } : ctx.wrap;
      // After an open exception (`um`) each member only could be: others may be excepted too.
      const open = group.some((l) => openlyExcepted(this, reading.id, l));
      this.rule(open ? { ...ctx, choice: true } : ctx, wrapText(wrap, this.claim(claim, { ...ctx, subst })), body);
      // Each member place as a ground term, for fits.
      const size = group[0]!.members.length;
      for (let j = 0; j < size; j++) {
        let c = claim;
        const s: Subst = new Map(ctx.subst);
        for (const l of group) {
          const m = asMember(l.members[j]!, l);
          s.set(l, { text: this.member(claim, l, j, ctx) });
          c = replaceTerm(c, l, m);
        }
        const skipped = group.some((l) => excepted(this, reading.id, l).includes(s.get(l)!.text));
        if (skipped) continue;
        if (set) {
          const { body: _, ...template } = set;
          this.templates.push({ ...template, ctx: { ...ctx, subst: s }, claim, matched: c });
          continue;
        }
        const text = this.claim(claim, { ...ctx, subst: s });
        poolClaim(this, reading, text, c, 1);
        memberRows(this, reading, text, claim, { ...ctx, subst: s }, { one: c, lists: group });
        labelAct(this, reading, claim, text, { ...ctx, subst: s }, c);
        // Row 94: each member almost or barely does it.
        marginRows(this, reading, text, claim, { ...ctx, subst: s }, c);
      }
    }
  }

  // ── After the readings ──

  finish(): string {
    fillers(this);
    templateClaims(this);
    const underWay = underWaySection(this);
    closedVerbs(this);
    shutOut(this);
    onlyFiller(this);
    shutOutCounts(this);
    everyHingeMembers(this);
    // A slot meets a claim as the pool keeps one: what a word points back to in place of the word (*Alazun or Ahelan says so*).
    for (const s of this.slots.values()) {
      const reading = this.byId.get(s.reading);
      if (reading) s.claim = pooled(this, s.claim, reading);
    }
    findLabels(this);
    const fits = fitLines(this);
    const cases = caseLines(this);
    const heads = headLines(this);
    const numbers = numberLines(this);
    const switches = Object.entries(this.options.switches ?? {})
      .filter(([, on]) => on)
      .map(([s]) => `switch(${s}).`);
    const candidates = this.options.switches?.closed ? [...this.terms.keys()].map((t) => `candidate(${t}).`) : [];
    const section = (title: string, lines: string[]): string[] => (lines.length ? ["", `% ${title}`, ...lines] : []);
    return [
      ...GENERIC,
      ...section(VIEW_SAY_TITLE, [...this.wraps.values()].some((w) => sayOf(w) && w.kind === "view") ? VIEW_SAY : []),
      ...section(ABILITY_TITLE, abilitySection(this)),
      ...section(STAGE_TITLE, stageSection(this)),
      ...section(NOT_ALWAYS_TITLE, notAlwaysSection(this)),
      ...section(PLACED_TITLE, placedSection(this)),
      ...section(LOOSER_TITLE, looserSection(this)),
      ...section("Counts that say *about* so many.", [...this.aboutCounts].flatMap(([about, said]) => said.flatMap((exact) => [`count(X,${about}) :- count(X,${exact}).`, `fired(I,count(X,${about})) :- fired(I,count(X,${exact})).`]))),
      ...section(UNDER_WAY_TITLE, underWay),
      ...section("Switches.", switches),
      "",
      ...withdrawn(this.lines, this.withdrawn),
      ...section("Fits, from match().", [...new Set(fits)]),
      ...section("Cases, from caseLines(): what hinges give together, whichever way an open condition is.", cases),
      ...section("Members, from claimMemberLists().", [...this.facts]),
      ...section("Pairs of a hinge over two sets, from everyHingeMembers().", [...this.pairs.keys()].map((id) => `pair(${id}).`)),
      ...section("Everyone: who the log names, and `else` for whoever it does not.", everyone(this)),
      ...section("Times, from the channels: a claim of one time never clashes with a denial of the other.", timeRules(this)),
      ...section("Claims a wider denial does not reach: *always* in a stretch of time, and what holds instead after a *no*.", [...this.bounded]),
      ...section("Compound and prefix heads, from compoundHeads() and prefixHeads().", [...new Set(heads)]),
      ...section("Number order, from compareValues().", numbers),
      ...section("Closed world.", candidates),
      "",
    ].join("\n");
  }

}

// ── The entry ───────────────────────────────────────────────────────────────

/**
 * Translate a log's readings (top level; nested readings are reached through their frames) to a Clingo program. The
 * translator reads their normal form (normalize.ts), so a claim the pages give two spellings has one encoding; a log's
 * readings are normal already and pass through.
 */
export function translate(log: Pick<Log, "readings"> & { entries?: readonly LogEntry[] | undefined }, options: TranslateOptions = {}): Translation {
  const readings = normalize(log.readings);
  const t = new Translator(options, log.entries);
  // The turn's speaker (a say word's `-m` on `v`, `uwen` in a role), from the log's entries when given.
  (log.entries ?? []).forEach((entry, turn) => {
    for (const r of entry.readings) {
      t.turnOf.set(r.id, { entry, turn });
    }
  });
  for (const reading of allReadings(readings)) {
    t.byId.set(reading.id, reading);
    for (const [term, id] of reading.people ?? []) t.people.set(term, id);
    const pointed = reading.links.filter((l) => l.kind === "speaker" || l.kind === "listener" || l.kind === "addressees");
    if (pointed.length) for (const term of personTerms([reading.frames, reading.claim])) if ("word" in term && !t.people.has(term) && pointed.some((l) => l.words.includes(term.word))) t.people.set(term, reading.id);
  }
  t.sentences = readings;
  for (const [turn, speaker] of answeredTurns(t, readings)) t.answered.set(turn, speaker);
  // A sentence that a stand-in before a period stands for is written in the stand-in's place, and claims nothing itself,
  // unless its hinge says it as so and has no row for the rest.
  const { stoodFor, restore } = fillStandIns(readings);
  // Row 65: the program is written from the readings with every aside dropped; each aside of a written reading is a note,
  // and what an aside states is a reading of the same turn after its sentence. The question's own asides ask nothing.
  const dropped = dropAsides(readings);
  // Row 80: a bid that opens a sentence is an offer of its own, beside what the sentence says.
  const opening = openingBids(readings);
  let program: string;
  try {
    for (const reading of readings) {
      const held = stoodFor.get(reading.id);
      if (held && (t.readings.includes(held.in) || t.readings.includes(held.host))) continue;
      if (held && !held.claimed) {
        t.leave(reading, { construction: held.link.key, key: held.link.key, reason: "noRow" });
        continue;
      }
      const remarks = reading.id === options.asked ? [] : (dropped.stated.get(reading.id) ?? []);
      const turn = t.turnOf.get(reading.id);
      if (turn) for (const remark of remarks) t.turnOf.set(remark.id, turn);
      for (const said of [reading, ...remarks]) {
        t.top = said.id;
        t.reading(said);
      }
    }
    t.top = undefined;
    for (const [of, bid] of opening.bids) openingBidRow(t, of, bid);
    for (const id of t.readings) for (const frame of dropped.asides.get(id) ?? []) t.notes.push({ reading: id, frame });
    program = t.finish();
  } finally {
    opening.restore();
    dropped.restore();
    restore();
  }
  return { program, readings: t.readings, terms: t.terms, asked: t.asked, denials: t.denials, apart: t.apart, corrected: t.corrected, results: t.results, slots: t.slots, left: t.left, notes: t.notes, wraps: t.wraps, witnesses: t.witnesses, holders: t.holders, accounting: t.accounting, marks: t.marks, oneOf: t.oneOf, individuals: t.individuals, site: (id) => t.site(id), conditionals: t.conditionals, conditionalFits: t.conditionalFits };
}
