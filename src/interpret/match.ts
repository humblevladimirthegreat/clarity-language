/**
 * The matcher (docs/meta/interpreter.md#matching): does a query claim fit a target claim,
 * and under which frames does the target sit.
 *
 * It compares readings only; it never walks the parse tree, never decides that a framed claim holds (the host's verdict
 * does), and never picks an order for an unsettled pair (it travels with the match).
 *
 * - Verb by root and sense (sense.ts); roles by letter, never by word order; a role the query leaves out matches anything.
 * - Terms by the host's referent when both resolve; otherwise by root and sense, the query's details a subset of the target's. A
 *   pronoun matches through its antecedent; a share (pronouns.md#share) and a pointer to an unsaid part or a quality of
 *   an event have none, and fit only the same part of the same event. A literal matches by exact payload. A number
 *   matches by its value (`value.ts`), so the written and the spoken form of one number match. A speaker or listener
 *   term matches only the same turn's person, when the sites name it ({@link TermSite}).
 * - A query for one shared act (`-x` on the verb) fits only a target that says so; a query for a group (`-x` on a noun)
 *   does under {@link MatchOptions.groups}.
 * - A blank in the query binds to the target's term in that place, when that term's details hold the blank's own
 *   ({@link shapesQuestion} says which are not compared).
 * - Widening and inference are switches, off by default ({@link Switch}); every match found through one names it.
 */
import type { Claim, Detail, Frame, Link, Reading, ReadingId, StanceList, Term } from "./types.js";
import { ENDING, ROLE, SERIES } from "../grammar/jobs.generated.js";
import { isMemberJob, memberText } from "../forms/set-jobs.js";
import type { LexWord, Series } from "../parse/types.js";
import { kinNumber } from "../parse/kin-number.js";
import { pronounRoot } from "../parse/pronoun-parts.js";
import { against, boundRange, detailNumber, type End, hedgeOf, howOften, inRange, isNameInstance, isPlural, keptEnds, liesBetween, numberFits, numberRange, phraseHookOf, possibly, sameLiteral, sameNumberKind, termNumber, unclaimed, unsaidEnds, wholeDetails, wordStem, wordValue } from "./value.js";
import { asMember, claimMemberLists, collective, compoundHeads, contentKind, eventPart, firstPlace, isExistenceVerb, throughAntecedent, pickedMember, universalInstance, unnamedMember, type ListTerm, type StepLexicon } from "./steps.js";
import { builtFits } from "./built-kind.js";
import { hookFits, looserDetail, opensHinge } from "./looser.js";
import { isNumericPrefix, keepsKind } from "./numeric-kind.js";
import { invariant } from "../assert.js";
import { endsAsRoot, sameSense, sensedRoot, senseOf } from "./sense.js";
import { afterItsNoun, sameButEnding, withoutBuiltVowel } from "../forms/word-reads.js";

export { throughAntecedent };

// ── Switches ────────────────────────────────────────────────────────────────

/**
 * A way to match beyond the claim as said, off by default. Every match found through one names it in
 * {@link Binding.switches}.
 * - `widen`: a compound in the target matches on its head, the last root (compounds.md#two-roots-one-word): a query
 *   about a bell finds a doorbell. Dictionary compounds take their head from the lexicon's compound rows
 *   ({@link MatchOptions.lexicon}); a compound whose right part is a tail suffix or a hook has no root head.
 * - `generalize`: a compound in the query matches on its head, so a query about a textbook finds what is said of a book.
 *   What holds of a book need not hold of a textbook, so this finds candidates and answers nothing.
 * - `infer`: membership in a stated list, a universal to an instance, and a stated value to a range it lies in.
 *   - Membership:a query term matches one member of a target `a` (*and*) list (joins.md, set-joins.md). Only where the
 *     claim says who goes with what: the target claim has that one list, or its lists are paired by *respectively*
 *     (list-structure.md#respectively), and then every paired list gives the member at the same place. Two unpaired
 *     lists do not say who goes with what (list-structure.md#respectively), so they infer nothing.
 *   - Universal to instance, closed `zual` + kind only: *every K* with no exceptions holds of each K in the situation
 *     (universals-domains.md#universals-domains-generics). Open `zuam` leaves exceptions open, and `zual` without a
 *     kind or with leftovers is not *every K*, so neither infers.
 *   Neither of these two holds with a collective verb (`-x`): the members act together, not one by one
 *   (universals-domains.md#universals-domains-generics), nor with a list frame (a `u` join denies its items).
 *   - A value to a range: a range or a ray in the query (*more than 5 meters*, *at most 5*, *3 to 5*) fits a stated exact
 *     value of the same unit and kind that lies in it ({@link meetsRange}).
 * The conditions for membership and instances live in `steps.ts`, and a range's ends and hooks in `value.ts`, shared with
 * any engine that reads them; this file only applies them.
 */
export type Switch = "widen" | "generalize" | "infer";

const SWITCH_ORDER: Switch[] = ["widen", "generalize", "infer"];

/**
 * Where a term sits: the reading it is in, for the host's referent; and the person who speaks and the person addressed in
 * that reading's turn, as one name each (a turn's speaker, the solver's `sp("…")`). A speaker or listener term fits only
 * the same turn's person: when both sides name one, they must be the same; when either side names none, the term fits
 * any term of its kind, as a caller that does not know the turns needs.
 */
export type TermSite = {
  reading?: Reading;
  speaker?: string;
  listener?: string;
  /** The turn's `we`: the speaker and the addressees as one id (`turnPersons`). */
  we?: string;
  /**
   * Who one *you* term is by its links (`youOf`, the `listener` and `addressees` discourse slots), where the reading's
   * links name someone, and who a turn person said in another turn is (`Reading.people`); undefined falls back to
   * `speaker`, `listener` or `we`.
   */
  person?: (term: Term) => string | undefined;
  /** Whether a new noun is one thing the sentence says something of (`frontNoun`): as a query, only that thing fits it. */
  own?: (term: Term) => boolean;
  /**
   * Which one thing of the log a noun is, as one name for each (the solver's constant). When both sides name one, they must
   * be the same: a second `zodozel` is another dog, and `zodozer` the latest (pronouns.md#resume-r). Undefined for a
   * mere kind, and for what a question brings in itself: any dog may answer *does a dog sleep?*
   */
  thing?: (term: Term) => string | undefined;
  /**
   * Who said a sake word on `/ɡ/`: a short reply and a *yes* have it from the sentence before ({@link sakeSayers}), and it
   * stays that speaker's. Undefined when no one the caller names did, which fits anyone. Unset: `speaker`.
   */
  sayer?: (sake: Detail) => string | undefined;
};

/** How the matcher fits terms beyond their roots: the host's referents, where each side's terms sit, and the switches on. */
export type MatchOptions = {
  /** The host's referent for a term (a person, an object in its world); undefined when it cannot resolve the term. */
  referent?: (term: Term, side: "query" | "target", site: TermSite) => string | undefined;
  /** Where the query's terms sit. */
  querySite?: TermSite;
  /** Where the target's terms sit. */
  targetSite?: TermSite;
  switches?: Partial<Record<Switch, boolean>>;
  /** The parser's lexicon tables: `widen` and `generalize` read dictionary compound heads from them. Required when either is on. */
  lexicon?: StepLexicon | undefined;
  /**
   * The caller joins claims itself, as the solver's fill job does (*which distributor walks?* from *Alazun is a
   * distributor* and *Alazun walks*): in a query that says more than its blank, a blank also binds a term that does not
   * hold its details, and the match names them in {@link Binding.unsaid}. Unset, one claim must say them.
   */
  joins?: boolean;
  /**
   * A group in the query needs one in the target ({@link groupFits}). The solver sets it where the target is claimed, and
   * leaves it out where the query is denied: *no cats sit* leaves no cat sitting.
   */
  groups?: boolean;
};

/** One blank in the query and the target term it binds to. `at` names the place: `verb`, `z`, `d`, `b`, `predicate.<i>`, nested with `/`. */
export type BlankBinding = { at: string; blank: Term; term: Term };

/** A {@link BlankBinding} in the making; `back`: what a pronoun that points back at the blank fits, which must be whoever the blank binds. */
type BlankFit = BlankBinding & { back?: true };

/** How a target fits a query: the term each query blank binds, and what the match went through to fit. */
export type Binding = {
  /** Each blank in the query, with the target term it binds. */
  blanks: BlankBinding[];
  /** The switches the match went through; empty for a match on the claim as said. */
  switches: Switch[];
  /**
   * The scope islands whose roles the match used, where the target claim lacks the role (scope-islands.md#scope-islands):
   * their readings go on the frame path, so a stance inside the island stays with the match. Absent when none.
   */
  islands?: Reading[];
  /**
   * The list-reach frames of the target lists the match went into: a `u` list (*not X*, *neither A nor B*,
   * joins.md#negation-u) denies its items, so a query term that matches one of them comes back with the denial, to go on
   * the frame path ({@link withListFrames}). Absent when none.
   */
  listFrames?: { frame: Frame; term: Term }[];
  /**
   * The details of a blank that the term it binds does not hold here, for the caller to find in other claims
   * ({@link MatchOptions.joins}). Absent when none.
   */
  unsaid?: { blank: Term; term: Term; detail: Detail }[];
};

// ── Terms ───────────────────────────────────────────────────────────────────

type State = {
  options: MatchOptions;
  blanks: BlankFit[];
  switches: Switch[];
  /** Target lists whose members a query term may match (`infer`), each with its pairing group, if any. */
  memberLists: Map<Term, object | undefined>;
  /** Pairing group → the member place chosen in it. */
  pairChoice: Map<object, number>;
  undo: (() => void)[];
  /** The island readings whose roles the match used ({@link Binding.islands}). */
  islands: Reading[];
  /** The denied target lists the match went into ({@link Binding.listFrames}). */
  listFrames: { frame: Frame; term: Term }[];
  /** The pairs of events whose claims are being compared ({@link sameEvent}). */
  events: [Reading, Reading][];
  /** The target claim's verb is not collective: a closed `zual` + kind may stand for an instance. */
  inUniversal: boolean;
  /** A verbless question's adjective on its blank, all it asks ({@link askedOf}): compared, whatever {@link shapesQuestion} says of it. */
  asked: Set<Detail>;
  /** The adjectives being compared with the target's predicate, so not with the term their blank binds. */
  moved: Set<Detail>;
  /** The blanks that stand for a predicate asked about: they bind nothing. */
  standIns: Set<Term>;
  /** A blank here may leave details to the caller ({@link MatchOptions.joins}). */
  joinable: boolean;
  /**
   * Inside a sentence the query brings as a question (`derl`), whose blanks are that question's and not the query's
   * (fill-ask-roles.md#blank-in-dependent): each fits only a blank, since whoever knows whether Lee walks may not know who walks.
   */
  reported: boolean;
  /** The details left to the caller ({@link Binding.unsaid}). */
  unsaid: { blank: Term; term: Term; detail: Detail }[];
  /** The details whose ability the claim's wrap states ({@link wrapsAbility}): the match leaves their vowel to the wrap. */
  wrapped: Set<Detail>;
};

const raws = (words: readonly { raw: string }[]): string => words.map((w) => w.raw).join(" ");

function termDetails(term: Term): Detail[] {
  return "details" in term && term.details ? term.details : [];
}

function sameDetailWords(query: Detail, target: Detail): boolean {
  const q = detailNumber(query);
  const t = detailNumber(target);
  if (q && t) return numberFits(q, t);
  // A word read by its job (a discourse hook or a join-relation, read-context.ts) matches any spelling of that job.
  if (query.values["job"] || target.values["job"]) return query.values["job"] === target.values["job"];
  return plainWords(query) === plainWords(target) || looserDetail(query, target) || pointerFits(query, target) || pointerFits(target, query) || builtDetailFits(query, target) || pairwiseFits(query, target);
}

/** Strictly pairwise is more than both ways in general, so `hewul` fits a question on `hewum`, and never the other way round (collectives.md#reciprocal). */
function pairwiseFits(query: Detail, target: Detail): boolean {
  const both = (d: Detail): boolean => d.values["role"] === "reciprocal" && d.words.length === 1;
  return both(query) && both(target) && query.words[0]!.ending === ENDING.abstract && target.words[0]!.ending === ENDING.concrete;
}

/** An adjective or adverb built on a root fits a question on another build of it that says less (`builtFits`): *angry this time* says *angry*. */
function builtDetailFits(query: Detail, target: Detail): boolean {
  const [q, t] = [query.words, target.words];
  if (q.length !== 1 || t.length !== 1 || !target.values["built"] || q[0]!.pos !== t[0]!.pos) return false;
  return ["root", "ending", "plural"].every((k) => query.values[k] === target.values[k]) && builtFits(query.values, target.values, q[0]!.pos);
}

/**
 * A pointer adjective on **-r** (`gugowur`, `g-←quiet`) says the word of its stem before it again (pronouns.md#resume-r),
 * so it fits the plain adjective of its root in the sense it resumes (`gugowul`), as the translator writes both as one `isa`.
 * The **-r** of a sake word (`guwathar`) resumes nothing: it says how long the effect lasts (sakes.md#time-horizon-endings-on-met).
 */
function pointerFits(pointer: Detail, plain: Detail): boolean {
  if (!pointer.words.every(endsAsRoot)) return false;
  const root = pointer.values["root"];
  const sense = pointer.words.length === 1 ? senseOf(pointer.words[0]!) : undefined;
  if (pointer.values["ending"] !== ENDING.resume || plain.values["ending"] !== (sense ?? ENDING.concrete) || !root || plain.values["root"] !== root) return false;
  return sameButEnding(plainWords(pointer), plainWords(plain));
}

/**
 * A detail's words as the plain adjective spells them. A word with the ability vowel built in (its ability frame's own
 * word, `guzemexal`) drops the `x` and vowel before its ending, "the same `x`, vowel, and ending as a verb"
 * (can-and-cant.md#ability-fallback): the normal reading keeps the word as written and gives `oda` on `/w/` before the
 * plain word (`wodaxal guzemel`) the same detail and frame, so the two spell one word. An adjective before its noun is
 * the one after it ({@link afterItsNoun}), and a relation word's resume (`hewer`, `habar`) is that word.
 */
export function plainWords(d: Detail): string {
  if (d.resumes) return raws([d.resumes]);
  const words = d.words.map(afterItsNoun);
  const f = d.frames?.find((x) => x.key === "xFamily:ability");
  if (!f || f.words.length !== d.words.length || f.words.some((w, i) => w !== d.words[i])) return raws(words);
  const vowel = f.values["stanceVowel"];
  return isMemberJob("form.vowelSeries", vowel) ? withoutBuiltVowel(words, memberText("form.vowelSeries", vowel)) : raws(words);
}

/** An adjective graded by `wewem`: it names the scale and claims only the match (relations.md#likeness). */
const graded = (d: Detail): boolean => d.key === "slot:adj" && !!d.details?.some((x) => x.key === "slot:likeness");

/**
 * The stage a phase word on `/w/` gives its adjective (already-still-yet.md#stage-of-change), by the first part of its
 * gloss: `wawum guzemel` is *still*.
 */
const stageFrame = (d: Detail): Frame | undefined => d.frames?.find((f) => f.key === "overlay:phasal:nextDescriber");
const stage = (d: Detail): string | undefined => stageFrame(d)?.values["gloss"]?.split(".")[0];

/**
 * The ability vowel on an adjective (can-and-cant.md#ability): built into it or `oda` on `/w/` before it, which the
 * normal reading gives one frame (`xFamily:ability`).
 */
const ability = (d: Detail): string | undefined => d.frames?.find((f) => f.key === "xFamily:ability")?.values["stanceVowel"];

/** The sake word on `/ɡ/` that a detail is, with the `bl-` party it may name (`gawethal blalazun`). */
const sakeWord = (d: Detail): Frame | undefined => d.frames?.find((f) => f.key === "lexReading:sake:adjective");

/** The sake word on `/w/` right before `goyom` (`wawethal goyom`), with the `bl-` party after `goyom`. */
function stimulusWord(d: Detail): Frame | undefined {
  const word = d.key === "overlay:stimulus:adjective" ? d.frames?.find((f) => f.key === "lexReading:sake") : undefined;
  const party = word && d.frames?.find((f) => f.key === d.key)?.party;
  return word && party ? { ...word, party } : word;
}

/** The reading each sake word of a noun was said in first: one that carries it from there has the same word. */
export function sakeSayers(readings: Iterable<Reading>): (sake: Detail) => ReadingId | undefined {
  const first = new Map<LexWord, ReadingId>();
  for (const { id, claim } of readings) {
    for (const term of [...Object.values(claim.roles), ...claim.predicate]) {
      for (const t of term?.kind === "list" ? [term, ...term.members] : term ? [term] : []) {
        for (const word of termDetails(t).flatMap((d) => (sakeWord(d) ?? stimulusWord(d))?.words ?? [])) if (!first.has(word)) first.set(word, id);
      }
    }
  }
  return (sake) => (sakeWord(sake) ?? stimulusWord(sake))?.words.map((word) => first.get(word)).find((id) => id !== undefined);
}

/**
 * Whether two sake words on `/ɡ/` are about one person's noun and one stake. The word "says the noun is yours"
 * (sakes.md#personal-possession), so two speakers' are about two nouns. The stake is the `bl-` party's, else the speaker's
 * (for-a-sake.md#whose-stake), who may be named too (`gawethal bluwen`, or the speaker's own name). Before `goyom` the
 * noun is nobody's, so the sake word and the stake are what two have to share.
 */
function sakesFit(query: Detail, target: Detail, state: State, at: string): boolean {
  const unowned = stimulusWord(query) && stimulusWord(target);
  const [asked, stated] = unowned ? [stimulusWord(query), stimulusWord(target)] : [sakeWord(query), sakeWord(target)];
  if (!asked || !stated) return true;
  if (unowned && raws(asked.words) !== raws(stated.words)) return false;
  const { querySite, targetSite } = state.options;
  const sayer = (d: Detail, site: TermSite | undefined): string | undefined => (site?.sayer ? site.sayer(d) : site?.speaker);
  const [asker, teller] = [sayer(query, querySite), sayer(target, targetSite)];
  const two = asker !== undefined && teller !== undefined && asker !== teller;
  if (two && !unowned) return false;
  const [party, theirs] = [asked.party, stated.party];
  const own = (p: Term | undefined): boolean => p === undefined || throughAntecedent(p).kind === "speaker";
  if (own(party) && own(theirs)) return !two;
  if (party && theirs) return termMatch(party, theirs, state, `${at}/party`);
  const named = party ? personText(throughAntecedent(party), querySite) : personText(throughAntecedent(theirs!), targetSite);
  return named !== undefined && named === (party ? teller : asker);
}

/** The ability vowel on a claim's verb, its denial aside, or on a verbless claim's one predicate word (can-and-cant.md#ability). */
const claimAbility = (claim: Claim): string | undefined => {
  const own = claim.verb ?? (claim.predicate.length === 1 ? claim.predicate[0] : undefined);
  const word = own?.kind === "list" && own.members.length === 1 ? own.members[0] : own;
  const frames = word && "frames" in word ? (word.frames ?? []) : [];
  const built = [...frames, ...(claim.verb || word?.kind !== "thing" ? [] : word.details.flatMap((d) => d.frames ?? []))];
  return built.find((f) => f.key === "xFamily:ability")?.values["stanceVowel"];
};

/**
 * A hook between two phrases that takes something from the first (hooks.md#instead-el, hooks.md#except-ul): what is said
 * of *A except B* or *B instead of A* is not said of A.
 */
const takesFrom = (d: Detail): boolean => ["instead", "except"].includes(phraseHookOf(d) ?? "");

/**
 * Whether each target detail that takes something back of the word it grades (`hedgeOf`: *almost*, *sort of*, an error
 * bound, the mention marker) is asked too: such a word is not said on its own.
 */
const hedgesAsked = (query: readonly Detail[], target: readonly Detail[]): boolean => target.every((t) => !hedgeOf(t) || query.some((q) => hedgeOf(q) === hedgeOf(t)));

/**
 * Whether a sentence inside another asks for each word of `target` that leaves it unclaimed: *possibly* (`hogugem`) and
 * an as-of pair on `hunom`. On a sentence of its own a mark asks for them (docs/meta/solver.md#marks).
 */
const unclaimedAsked = (query: Claim, target: Claim): boolean => [possibly, unclaimed].every((by) => !wholeDetails(target).some(by) || wholeDetails(query).some(by));

function detailMatch(query: Detail, target: Detail, state: State, at: string): boolean {
  if (query.hosted?.kind === "blank" && detailNumber(query)) return numberBlank(query, target, state, at);
  if (switchOn(state, "infer") && tryIn(state, () => meetsRange(query, target, state, at))) return true;
  if ((query.key !== target.key || !sameDetailWords(query, target)) && !opensHinge(query, target)) return false;
  // A plain adjective never fits a graded one: *about as big as a house* does not say *big*.
  if (graded(target) && !graded(query)) return false;
  // Nor does a rank among some fit the rank alone (*first in the morning*), or a count's range an end of it (*three to five cats*).
  const count = detailNumber(target);
  if (count && target.hosted && !query.hosted && wordValue(count)?.kind === "rank") return false;
  if (numberRange(target) && !numberRange(query)) return false;
  // An adjective that is not yet or no longer so does not say the adjective, and a stage asked for is the stage stated.
  const [asked, stated] = [stage(query), stage(target)];
  if (asked !== stated && (asked || stated === "not-yet" || stated === "no-longer")) return false;
  // An end of the settled-to-passing scale is asked for by its ending; the middle `-m` is the best guess of whoever is not sure (knowing.md#when-unsure).
  const grade = stageFrame(query)?.values["ending"];
  if (grade !== undefined && grade !== ENDING.abstract && grade !== stageFrame(target)?.values["ending"]) return false;
  if (!sakesFit(query, target, state, at)) return false;
  // Row 61: what can or can't be so (`wodaxam guzemel`, `guzemexam`) does not say the adjective, nor the plain adjective
  // what can be; an ability asked for is the ability stated. A verbless claim's wrap states its predicate's.
  if (ability(query) !== ability(target) && !state.wrapped.has(query) && !state.wrapped.has(target)) return false;
  if (query.hosted && !(target.hosted && sidesFit(query, target) && termMatch(query.hosted, target.hosted, state, `${at}/hosted`))) return false;
  return detailsSubset(query.details ?? [], target.details ?? [], state, at);
}

/**
 * A number blank in a detail (`grar`, *how many? / how much?*, digitless-exponents.md#how-many): it binds to the target's number
 * detail of the same key and the same kind of number, as a number term. The unit is the term the detail sits on, which
 * the enclosing term match has already matched (a measure phrase, measures-and-percent.md#measure-phrases).
 */
function numberBlank(query: Detail, target: Detail, state: State, at: string): boolean {
  const q = detailNumber(query)!;
  const t = detailNumber(target);
  if (query.key !== target.key || !t || !sameNumberKind(q, t) || t.family.kind !== "number") return false;
  if (state.reported && target.hosted?.kind !== "blank") return false;
  if (!detailsSubset(query.details ?? [], target.details ?? [], state, at)) return false;
  state.blanks.push({ at: `${at}/number`, blank: query.hosted!, term: { kind: "number", word: t, stem: t.family.stem } });
  return true;
}

/**
 * `infer`: a number compared against a value fits a stated value that meets it. The query's number detail carries a
 * range: a ray (open-ranges.md#rays: `grawal uel grazal` *more than 5*, `gruwal oel grazal` *at most 5*) or a range of
 * numbers (ranges.md#number-ranges: `gragel oel grazal` *3 to 5*), each end and hook read as {@link inRange} reads them.
 * It fits a target number detail of the same key with no range of its own whose value lies in it.
 * - **The same unit:** the detail sits on the unit or the counted noun (measures-and-percent.md#measure-phrases), which
 *   the enclosing term match has already matched by its root, so *7 hours* never meets *more than 5 meters*.
 * - **The same kind of number:** the value orders against each end (`compareValues`): a rank or a percent never against
 *   a plain amount. ±∞ is an amount (open-ranges.md#rays), so a ray takes only an amount.
 * - **A stated value:** only an exact `-l` number states one. An *about* number (`grazam`, measures-and-percent.md#measure-phrases)
 *   blurs where it falls, and a vague amount (`thubom zol gral`, vague-amounts.md#vague-amounts) or a digitless `gral`
 *   states none, so neither fits.
 * The query's other details still need a match on the target.
 */
function meetsRange(query: Detail, target: Detail, state: State, at: string): boolean {
  const stated = numberRange(query);
  const word = detailNumber(target);
  if (!stated || !word || query.key !== target.key || word.ending !== ENDING.concrete || numberRange(target)) return false;
  const value = wordValue(word);
  const { first, second } = stated.range;
  if (!value || ((first.infinite || second.infinite) && value.kind !== "scalar")) return false;
  // Every amount an error bound leaves open must meet it: both its ends, and no end the range leaves out between them.
  const bound = boundRange(target);
  const between = (end: End): boolean => !!bound && !!end.value && inRange(end.value, stated.range) === false && against(end.value, { value: bound[0] })! >= 0 && against(end.value, { value: bound[1] })! <= 0;
  if (![value, ...(bound ?? [])].every((v) => inRange(v, stated.range) === true) || between(first) || between(second)) return false;
  const rest = (query.details ?? []).filter((d) => d.kind !== "range");
  if (!detailsSubset(rest, target.details ?? [], state, at)) return false;
  state.switches.push("infer");
  return true;
}

/**
 * Every query detail has a matching target detail. An aside asks nothing (spans.md#asides-th: "you can drop the aside
 * and the sentence means the same"), so a query's aside needs no match. A target's hedge ({@link hedgesAsked})
 * says only what is asked with it too, and so does what a hook takes something from ({@link takesFrom}). An end a range
 * leaves unsaid ({@link unsaidEnds}) fits only a question with a range.
 */
function detailsSubset(query: readonly Detail[], target: readonly Detail[], state: State, at: string, skip?: (q: Detail) => boolean): boolean {
  if (!hedgesAsked(query, target)) return false;
  if (!target.filter(takesFrom).every((t) => query.some((q) => tryIn(state, () => detailMatch(q, t, state, at))))) return false;
  const unsaid: ReadonlySet<Detail> = query.some((q) => q.kind === "range") ? new Set() : unsaidEnds(target);
  return query.every((q, i) => q.kind === "aside" || skip?.(q) || target.some((t) => !unsaid.has(t) && tryIn(state, () => detailMatch(q, t, state, `${at}/detail.${i}`))));
}

/**
 * D21: a list's SHARED words (list-structure.md#a-word-for-the-whole-list). Each query word fits a target word as a detail
 * does, so a rank or tie on one scale never fits one on another; a number under it (a factor, comparative-arity.md#factor,
 * or a place, comparative-arity.md#place-on-a-scale) is compared both ways, so a plain rank or tie never fits a ratio or
 * a place, nor the other way round.
 */
function sharedMatch(query: readonly Detail[], target: readonly Detail[], state: State, at: string): boolean {
  const numbers = (d: Detail): number => (d.details ?? []).filter((x) => detailNumber(x)).length;
  return query.every((q, i) => target.some((t) => numbers(q) === numbers(t) && tryIn(state, () => detailMatch(q, t, state, `${at}.${i}`))));
}

/** A ratio list (comparative-arity.md#factor): two members, `zoel`, and one SHARED equative word with a factor under it. */
function ratioFactor(list: Extract<Term, { kind: "list" }>): { scale: Detail; factor: LexWord } | undefined {
  const shared = list.sharedDetails ?? [];
  const scale = shared[0];
  if (list.members.length !== 2 || list.values["series"] !== SERIES.equalRank || shared.length !== 1 || scale?.values["role"] !== "equative") return undefined;
  const inner = scale.details ?? [];
  const factor = inner.length === 1 && inner[0]!.kind === "amount" ? detailNumber(inner[0]!) : undefined;
  return factor && { scale, factor };
}

/**
 * A ratio fits its inverse (comparative-arity.md#factor): *A is twice as big as B* fits *B is half as big as A*, the
 * two members swapped and the factor's value negated, since `ru` divides. The scale and the ending still match as
 * said; the translator writes both wordings as one `ratio(S, A, B, V)` atom.
 */
function inverseRatio(query: Extract<Term, { kind: "list" }>, target: Term, state: State, at: string): boolean {
  if (target.kind !== "list" || target.values["series"] !== query.values["series"] || !sameRank(query, target)) return false;
  const q = ratioFactor(query);
  const t = ratioFactor(target);
  if (!q || !t || q.factor.ending !== t.factor.ending) return false;
  const qv = wordValue(q.factor);
  const tv = wordValue(t.factor);
  if (qv?.kind !== "scalar" || tv?.kind !== "scalar" || qv.percent !== tv.percent || qv.value !== -tv.value) return false;
  return (
    detailMatch({ ...q.scale, details: undefined }, { ...t.scale, details: undefined }, state, `${at}/shared.0`) &&
    termMatch(query.members[0]!, target.members[1]!, state, `${at}/1`) &&
    termMatch(query.members[1]!, target.members[0]!, state, `${at}/0`)
  );
}

/** D21: a rank or tie list (a SHARED scale or equative word) fits only one with the same ending, `-l` or `-m`. */
function sameRank(query: Extract<Term, { kind: "list" }>, target: Extract<Term, { kind: "list" }>): boolean {
  const ranks = (l: Extract<Term, { kind: "list" }>): boolean => (l.sharedDetails ?? []).some((d) => d.values["role"] === "scale" || d.values["role"] === "equative");
  return !(ranks(query) || ranks(target)) || query.values["ending"] === target.values["ending"];
}

/** Whether one of two lists ranks its names highest first and the other lowest first (`zol`, `zuol`; rank-joins.md#invert-u-stacks), so that each is the other read from its end. One name's highest is not its lowest. */
function rankTurnedRound(query: ListTerm, target: ListTerm): boolean {
  const [q, t] = [query.values["series"], target.values["series"]];
  return query.members.length > 1 && ((q === SERIES.rankMore && t === SERIES.rankLess) || (q === SERIES.rankLess && t === SERIES.rankMore));
}

/** Run a test; on failure, drop the blanks it bound, the switches it went through, and the choices it made. */
function tryIn(state: State, test: () => boolean): boolean {
  const marks = [state.blanks.length, state.switches.length, state.undo.length] as const;
  if (test()) return true;
  state.blanks.length = marks[0];
  state.switches.length = marks[1];
  while (state.undo.length > marks[2]) state.undo.pop()!();
  return false;
}

function switchOn(state: State, name: Switch): boolean {
  return state.options.switches?.[name] === true;
}

/** Whether a noun's count is more than one: `gragel` *three*, `gral` *more than one*, or a range that leaves one out. */
const countsSeveral = (d: Detail): boolean => {
  const stem = d.words.length === 1 ? wordStem(d.words[0]!) : undefined;
  if (stem && stem.marker === "+" && !stem.groups.length && stem.digitlessExp === undefined) return d.words[0]!.ending !== ENDING.resume;
  const range = numberRange(d);
  if (range) return inRange({ kind: "scalar", value: 1 }, range.range) === false && inRange({ kind: "scalar", value: 0 }, range.range) === false;
  const number = detailNumber(d);
  const value = number && wordValue(number);
  return value?.kind === "scalar" && !value.percent && value.value > 1;
};

/**
 * How many a word for a kind speaks of (plurality.md#associative): one; `some` of the kind, on `-x` or with a count; or
 * `around`, one named earlier and the people around it (`zogozel vehohel. zogozerx vowurol.`). A plain `-r` is the
 * earlier one alone, unless that one was counted. Undefined for any other term: a name's `-x` is the solver's mark
 * `with(P)` (translate-marks.ts).
 */
function groupOf(term: Term): "one" | "some" | "around" | undefined {
  const t = throughAntecedent(term);
  if (t.kind !== "thing" || (t.named && t.values?.["ending"] !== ENDING.nameInstance)) return undefined;
  if ([...termDetails(term), ...t.details].some(countsSeveral)) return "some";
  if (term.kind !== "pronoun" || !term.antecedent) return isPlural(t) ? "some" : "one";
  const earlier = groupOf(term.antecedent);
  if (term.word.plural) return earlier === "one" ? "around" : earlier;
  return term.word.ending === ENDING.resume ? "one" : earlier;
}

/** How many things the landmark of *between* is (`hedam bledavolx`, locative-relations.md#locative-relations); undefined for any other word, and for a landmark that is no word for a kind. */
const sidesOf = (d: Detail): "one" | "several" | undefined => {
  const group = d.hosted && d.words[0]?.overlay?.job === "between" ? groupOf(d.hosted) : undefined;
  return group && (group === "one" ? "one" : "several");
};

/** Whether *between* has its two sides in one landmark, a plural or a counted one: whoever is between trains is not between one of them. */
export const betweenSeveral = (d: Detail): boolean => sidesOf(d) === "several";

/** Whether two landmarks of *between* are both one thing or both several. */
const sidesFit = (query: Detail, target: Detail): boolean => {
  const [asked, said] = [sidesOf(query), sidesOf(target)];
  return asked === undefined || said === undefined || asked === said;
};

/** Whether the target speaks of as many as the query asks about: *some cats* is not said by *a cat*, and *a cat* is by *some cats*. A count the query says or asks (`zogozelx grar`, *how many cats?*) decides alone. */
function groupFits(query: Term, target: Term): boolean {
  if ([...termDetails(query), ...termDetails(throughAntecedent(query))].some((d) => detailNumber(d))) return true;
  const asked = groupOf(query);
  const said = groupOf(target);
  return asked === undefined || said === undefined || asked === "one" || asked === said;
}

/** How many adjectives a kind itself has (`zuan` + kind, universals-domains.md#kind-reference); undefined for any other term. */
const kindAdjectives = (t: Term): number | undefined => (t.kind === "thing" && t.values?.["reading"] === "kind" ? t.details.filter((d) => d.key === "slot:adj").length : undefined);

/**
 * Whether two kinds themselves (`zuan` + kind, universals-domains.md#kind-reference) may be one: a kind with a further
 * adjective is another individual (*the big cat is extinct* is not said of the cat), so each has as many as the other.
 */
function kindFits(query: Term, target: Term): boolean {
  const [asked, said] = [kindAdjectives(query), kindAdjectives(target)];
  return asked === undefined || said === undefined || asked === said;
}

function termMatch(queryTerm: Term, targetTerm: Term, state: State, at: string): boolean {
  if (queryTerm.kind === "blank") return blankMatch(queryTerm, targetTerm, state, at);
  if (state.options.groups && !groupFits(queryTerm, targetTerm)) return false;
  const query = throughAntecedent(queryTerm);
  // *Who sees themself?* (`zar dwuzor vayebel`): the blank says what it asks for, and the pointer only that it is the same one.
  if (query.kind === "blank") return bindFit({ at, blank: query, term: targetTerm, back: true }, state);
  const target = throughAntecedent(targetTerm);
  if (!kindFits(query, target)) return false;
  const { referent, querySite = {}, targetSite = {} } = state.options;
  if (querySite.own?.(query) && query !== target) return false;
  const one = querySite.thing?.(query);
  if (one !== undefined && (targetSite.thing?.(target) ?? one) !== one) return false;
  if (referent) {
    const q = referent(query, "query", querySite);
    const t = referent(target, "target", targetSite);
    if (q !== undefined && t !== undefined) return q === t && detailsSubset(termDetails(query), termDetails(target), state, at);
  }
  if (tryIn(state, () => structural(query, target, state, at) && detailsSubset(termDetails(query), termDetails(target), state, at))) return true;
  if (tryIn(state, () => deniedMember(query, target, state, at))) return true;
  if (switchOn(state, "widen") && tryIn(state, () => widened(query, target, state, at))) return true;
  if (switchOn(state, "generalize") && tryIn(state, () => generalized(query, target, state, at))) return true;
  if (switchOn(state, "infer") && tryIn(state, () => inferred(query, target, state, at))) return true;
  return false;
}

/** A SHARED word that names the scale a list ranks on, and says nothing of its items (rank-joins.md#rank-joins). */
const ranks = (d: Detail): boolean => d.values["role"] === "scale" || d.values["role"] === "equative";

/**
 * A detail of a blank that shapes the question and says nothing of what fills it, so no target needs to hold it:
 * - the scale of a rank blank (`zor gugowul`, *which is the quietest?*), which picks among the answers;
 * - a plain count (`zar grazal`, *which five?*), which says how many answers are wanted. A number with a unit or a blank
 *   of its own (`zar grar`, *how many?*) is no plain count.
 * Every other detail says what the blank's filler is, and is compared: an adjective, a relation with its landmark
 * (`gobom blazozon`), any other number, a word the lexicon lacks, and a hooked join's bound ({@link boundFits}).
 * An aside asks nothing on any term ({@link detailsSubset}).
 */
export function shapesQuestion(d: Detail): boolean {
  return ranks(d) || (detailNumber(d) !== undefined && !d.hosted && d.values["marker"] === "+");
}

/**
 * A blank binds a term whose details hold the blank's own, as any query term's details are held. A list holds what its
 * SHARED words say of its members, or what each member says; its rank scale answers only a scale. A denied list
 * (`u`) never holds a detail as a whole: its items come back denied ({@link deniedMember}).
 */
function blankMatch(blank: Extract<Term, { kind: "blank" }>, targetTerm: Term, state: State, at: string): boolean {
  // A blank asks its own vowel's question (fill-ask-roles.md#fill-ask-arity): *who walks* is not *who else walks*.
  if (targetTerm.kind === "blank" && targetTerm.values?.["series"] !== blank.values?.["series"]) return false;
  if (state.reported && targetTerm.kind !== "blank") return false;
  const own = blank.details ?? [];
  const standIn = state.standIns.has(blank);
  const skip = (d: Detail): boolean => d.kind === "aside" || (!standIn && state.moved.has(d)) || (shapesQuestion(d) && !state.asked.has(d));
  const bind = (): boolean => standIn || bindFit({ at, blank, term: targetTerm }, state);
  if (own.every(skip)) return bind();
  const target = throughAntecedent(targetTerm);
  const denied = target.kind === "list" && target.values["series"] === SERIES.not && target.members.length > 0;
  // One detail at a time names the ones left to the caller; `left` skips every other.
  const holds = (left: (d: Detail) => boolean): boolean =>
    !denied && tryIn(state, () => own.every((d, i) => d.kind !== "bound" || left(d) || boundFits(d, target, state, `${at}/detail.${i}`)) && describes(own, target, state, at, (d) => d.kind === "bound" || left(d)));
  if (holds(skip)) return bind();
  const { joinable } = state;
  state.joinable = false;
  const inList = tryIn(state, () => deniedMember(blank, target, state, at)) || (switchOn(state, "infer") && tryIn(state, () => memberInferred(blank, target, state, at)));
  state.joinable = joinable;
  if (inList || !joinable) return inList;
  for (const detail of own) if (!skip(detail) && !holds((d) => d !== detail)) leaveUnsaid({ blank, term: targetTerm, detail }, state);
  return bind();
}

/** Bind a blank, or what points back at it, to a target term: a pointer and its blank have one individual between them. */
function bindFit(fit: BlankFit, state: State): boolean {
  const { targetSite } = state.options;
  if (state.blanks.some((b) => b.blank === fit.blank && !!b.back !== !!fit.back && !oneIndividual(b.term, fit.term, targetSite))) return false;
  state.blanks.push(fit);
  return true;
}

/** Whether two terms of one text are the same individual by what they say: one term, one name or title, or one person of a turn. */
function oneIndividual(a: Term, b: Term, site: TermSite | undefined): boolean {
  const [x, y] = [throughAntecedent(a), throughAntecedent(b)];
  if (x === y) return true;
  if (isNameInstance(x) || isNameInstance(y)) return false;
  if (x.kind === "literal" && y.kind === "literal") return sameLiteral(x, y);
  const who = personText(x, site);
  return who !== undefined && who === personText(y, site);
}

/** Leave a blank's detail to the caller, unless the match is undone ({@link tryIn}). */
function leaveUnsaid(entry: State["unsaid"][number], state: State): void {
  state.unsaid.push(entry);
  state.undo.push(() => state.unsaid.pop());
}

/** Whether a term's details hold a blank's; for a list, what its SHARED words say or what each member says. */
function describes(own: readonly Detail[], term: Term, state: State, at: string, skip: (d: Detail) => boolean): boolean {
  const said = term.kind === "list" ? (term.sharedDetails ?? []) : termDetails(term);
  const words = own.some((d) => ranks(d) && !skip(d)) ? said : said.filter((d) => !ranks(d));
  if (tryIn(state, () => detailsSubset(own, words, state, at, skip))) return true;
  return term.kind === "list" && term.members.length > 0 && term.members.every((m) => describes(own, throughAntecedent(asMember(m, term)), state, at, skip));
}

/**
 * A hooked join's bound on a blank (`zexar blohahal`, *who at the house?*, hooked-joins.md#hooked-joins) fits a list
 * bounded by the same hook to the same landmark, whatever its join says of the members (`zexual blohahal`, *everyone at
 * the house*). No other term says it: a free hook is an extra of the whole clause, not of the noun. `fits` compares the
 * two hooks.
 */
function boundFits(query: Detail, target: Term, state: State, at: string, fits = (asked: string | undefined, said: string | undefined): boolean => asked === said): boolean {
  const bound = target.kind === "list" ? target.bound : undefined;
  if (!bound || !fits(query.values["hook"], bound.values["hook"])) return false;
  return !query.hosted || (!!bound.hosted && termMatch(query.hosted, bound.hosted, state, `${at}/hosted`));
}

/** The joins whose `-r` with a bound says the same join without it: *someone at the house* is someone, and *someone else* there is someone else. Whoever ranks first at the house need not rank first of all, nor is any one of those there any one of all (hooked-joins.md#hooked-joins-endings). */
const UNBOUND_TOO: ReadonlySet<Series | undefined> = new Set([SERIES.and, SERIES.not]);

/**
 * Whether two lists speak of one bound set: a query's bound is the target's too ({@link boundFits}), and a target's own is
 * asked for, but on a join that says no less without it ({@link UNBOUND_TOO}). *Someone at the house* is someone near it
 * (looser.ts), while whoever ranks highest at the house need not rank highest near it.
 */
function sameBound(query: Extract<Term, { kind: "list" }>, target: Extract<Term, { kind: "list" }>, state: State, at: string): boolean {
  const wider = target.values["ending"] === ENDING.resume && !target.members.length && UNBOUND_TOO.has(target.values["series"] as Series | undefined);
  if (query.bound) return boundFits(query.bound, target, state, at, wider ? hookFits : undefined);
  return !target.bound || wider;
}

/**
 * A turn person as its site names it: a speaker, listener or `we` term (R4a-7), or a name (its root, as a call's party
 * is written). Undefined for any other term, or when the site names no one.
 */
function personText(term: Term, site: TermSite | undefined): string | undefined {
  if (term.kind === "listener") return site?.person?.(term) ?? site?.listener;
  if (term.kind === "speaker" || term.kind === "we") return site?.person?.(term) ?? site?.[term.kind];
  // A kin number on -n is a name (`yrowuban`, *Mom!*, generations.md#kin-nouns); any other number names no one.
  if (term.kind !== "thing" || !term.named || (termNumber(term) && !kinNumber(term.head))) return undefined;
  return /^[a-z][a-z0-9_]*$/.test(term.root) ? term.root : JSON.stringify(term.root);
}

const isTurnPerson = (t: Term): boolean => t.kind === "speaker" || t.kind === "listener" || t.kind === "we";

/**
 * Whether two pointers name parts of one event. Two events of one text (a log, whose readings a question's pointers
 * reach too) are one only as one reading: a second cookie seen, in the same words, may have been seen by someone else.
 * Those of two texts are compared by their claims, an event that holds its own pointer (`dwuhor` *this very way*) once.
 */
function sameEvent(query: Reading, target: Reading, state: State, at: string): boolean {
  if (query === target) return true;
  if (query.id !== target.id && query.id.split(":")[0] === target.id.split(":")[0]) return false;
  if (state.events.some(([q, t]) => q === query && t === target)) return true;
  state.events.push([query, target]);
  const fits = claimMatch(query.claim, target.claim, state, at);
  state.events.pop();
  return fits;
}

/** Whether one predicate is a hinge and the other its closed form (`zerulal gerol blezuvel`): there the ending says whether B is the only one, and picks no sense of the root. */
const opensOwnHinge = (query: Term, target: Term): boolean => {
  const own = (t: Term): Detail | undefined => (t.kind === "thing" ? t.details.find((d) => d.words.includes(t.head)) : undefined);
  const [q, t] = [own(query), own(target)];
  return !!q && !!t && opensHinge(q, t);
};

/** Whether a term is the kind itself (`zuan` + kind, universals-domains.md#kind-reference). */
const kindItself = (t: Term): boolean => t.kind === "thing" && t.values?.["reading"] === "kind";

function structural(query: Term, target: Term, state: State, at: string): boolean {
  // R4a-7, R4a-8: a turn person fits whatever its site names it as (`zawan` after a call to Azozon is Azozon), and a
  // name fits a turn person the site names with that name; two turn terms with no site fall back to their kind.
  if ((isTurnPerson(query) || isTurnPerson(target)) && !(query.kind === target.kind && isTurnPerson(query))) {
    const q = personText(query, state.options.querySite);
    const t = personText(target, state.options.targetSite);
    if (q !== undefined && t !== undefined) return q === t;
    if (isTurnPerson(query) !== isTurnPerson(target)) return false;
  }
  switch (query.kind) {
    case "thing": {
      const q = termNumber(query);
      const t = termNumber(target);
      if (q || t) return q !== undefined && t !== undefined && numberFits(q, t);
      // One of a name (`-ln`, proper-names.md#name-instance--ln) is not the named one: each fits only its own ending.
      // The kind itself (`zuan` + kind, universals-domains.md#kind-reference) is not a name with its root.
      // A numeric prefix is part of the kind (numeric-derivation.md#numeric-derivation): a prefixed term fits only one
      // with the same body and seam, and a bare term only a bare one; `widen` lets a body that keeps the kind answer for
      // its root (`widened`). A reach, a part, a hook or an anchor makes a kind of its own too (`builtFits`).
      return (
        target.kind === "thing" &&
        target.root === query.root &&
        (sameSense(query.head, target.head) || opensOwnHinge(query, target)) &&
        target.named === query.named &&
        isNameInstance(target) === isNameInstance(query) &&
        kindItself(target) === kindItself(query) &&
        builtFits(query.values, target.values, query.head.pos)
      );
    }
    case "speaker":
    case "listener":
    case "we": {
      if (target.kind !== query.kind) return false;
      const q = personText(query, state.options.querySite);
      const t = personText(target, state.options.targetSite);
      return q === undefined || t === undefined || q === t;
    }
    case "pronoun":
      // A part of an event fits the same part of the same event, a share only a share (pronouns.md#share, #whoever-it-was,
      // role-parts.md#content-of-the-event): the part and the reach as said (role-parts.md#reach). It never fits the
      // participant, whose part it is, nor the event.
      if (target.kind === "pronoun") {
        const [q, t] = [eventPart(query), eventPart(target)];
        if (q && t) return q.share === t.share && q.part === t.part && q.other === t.other && q.reach === t.reach && q.who === t.who && sameEvent(q.event, t.event, state, `${at}/${q.share ? "share" : "part"}`);
      }
      // The generic pronoun fits the generic pronoun (pronouns.md#generic-pronoun); another unbound pronoun has no
      // antecedent to match through.
      return query.sort === "generic" && target.kind === "pronoun" && target.sort === "generic";
    case "literal":
      // One of a title (`^@`, spans-as-words.md#one-of-a-title) is not the titled thing.
      return sameLiteral(query, target) && isNameInstance(query) === isNameInstance(target);
    case "number": {
      const t = termNumber(target);
      return t !== undefined && numberFits(query.word, t);
    }
    case "list":
      // A set that a hook bounds and no item names (`zexal blohahal`, *nobody at the house*) is closed only where it is
      // said so: *nobody, as far as I know* (`zexam`) lets in someone (hooked-joins.md#hooked-joins-endings).
      return (
        tryIn(
          state,
          () =>
            target.kind === "list" &&
            (target.values["series"] === query.values["series"] || rankTurnedRound(query, target)) &&
            target.members.length === query.members.length &&
            (target.values["ending"] === ENDING.resume) === (query.values["ending"] === ENDING.resume) &&
            (query.members.length > 0 || query.values["ending"] !== ENDING.concrete || target.values["ending"] === ENDING.concrete) &&
            sameRank(query, target) &&
            sameBound(query, target, state, at) &&
            query.members.every((m, i) => termMatch(m, target.members[rankTurnedRound(query, target) ? target.members.length - 1 - i : i]!, state, `${at}/${i}`)) &&
            sharedMatch(query.sharedDetails ?? [], target.sharedDetails ?? [], state, `${at}/shared`),
        ) || tryIn(state, () => inverseRatio(query, target, state, at)) || leftUnnamed(query, target, state)
      );
    case "clause": {
      // An `-rn` noun's clause fits only a clause the same word names (`daorn` a confirmation, never `duorn` or `darl`).
      if (target.kind !== "clause" || query.named !== target.named) return false;
      // *Said that Lee sits*, *told Lee to sit* and *asked whether Lee sits* are three contents (stand-in-vowels.md#stand-in).
      if (query.content !== target.content) return false;
      // A denial inside the sentence is the sentence's own polarity (solver row 64), which no reader of the match
      // takes from the path: a sentence never fits one that denies it (`deniedMember`), as *said that Lee
      // paid* is not *said that Lee didn't pay*.
      // Nor does it fit one with another ability: *said that Lee can sing* is not *said that Lee sings*.
      if (claimAbility(query.reading.claim) !== claimAbility(target.reading.claim)) return false;
      // *Said that Lee may be sitting* is not *said that Lee sits*.
      if (!unclaimedAsked(query.reading.claim, target.reading.claim)) return false;
      const denials = state.listFrames.length;
      const { reported } = state;
      if (query.content === SERIES.orExactlyOne) state.reported = true;
      const fits = tryIn(state, () => claimMatch(query.reading.claim, target.reading.claim, state, at, target.reading) && state.listFrames.length === denials);
      state.reported = reported;
      return fits;
    }
    case "quote":
      return target.kind === "quote" && target.word.raw === query.word.raw;
    case "blank":
      return true;
  }
}

/**
 * A query's *someone* or *something* (`zar`, `var`; joins.md#unspecified-member-r-phrase) fits whoever or whatever the
 * target has in its place, and *someone other than X* a name that is not X's. A thing said by its kind may be X, and an
 * act may be a kind of X's (`widen`'s heads), so without the lexicon *something other* fits no act.
 */
function leftUnnamed(query: Extract<Term, { kind: "list" }>, target: Term, state: State): boolean {
  // Nobody named is *some others* (`zurx`), which asks for more than one.
  if (!unnamedMember(query) || query.values["plural"] || target.kind === "blank") return false;
  // *Something else* is something too, and so is whatever ranks highest or any one you pick; a list's own members are claims of their own.
  if (target.kind === "list") return !query.members.length && (unnamedMember(target) || pickedMember(target));
  const { lexicon } = state.options;
  const heads = (t: Extract<Term, { kind: "thing" }>): string[] => [t.root, ...(lexicon ? compoundHeads(t, lexicon) : [])].map((r) => sensedRoot(t.head, r));
  return query.members.every((m) => {
    const x = throughAntecedent(m);
    if (x.kind !== "thing" || target.kind !== "thing" || x.named !== target.named) return false;
    if (x.named) return x.root !== target.root;
    return query.join?.pos === ROLE.verb && !!lexicon && !heads(x).includes(heads(target)[0]!) && !heads(target).includes(heads(x)[0]!);
  });
}

/**
 * A `u` list in the target (*not X*, *neither A nor B*, joins.md#negation-u): the denial reaches only its items, so the
 * claim still stands about each item, denied. A query term that is not a list matches an item as said, and the list's
 * frames go with the match ({@link Binding.listFrames}), as *never paid* answers *did Lee pay?* with the denial on the
 * path. Not a switch: nothing is widened or inferred, and the matcher never decides the claim holds. On `-r` it is
 * *something else*, which says nothing of its items ({@link leftUnnamed}).
 */
function deniedMember(query: Term, target: Term, state: State, at: string): boolean {
  if (query.kind === "list" || target.kind !== "list" || target.values["series"] !== SERIES.not || target.values["ending"] === ENDING.resume || target.bound) return false;
  return target.members.some((member, i) =>
    tryIn(state, () => {
      if (!termMatch(query, asMember(member, target), state, `${at}/${i}`)) return false;
      for (const frame of target.frames ?? []) state.listFrames.push({ frame, term: target });
      const added = target.frames?.length ?? 0;
      state.undo.push(() => void (state.listFrames.length -= added));
      return true;
    }),
  );
}

// ── Widening ────────────────────────────────────────────────────────────────

/** A narrow term as the broader things it is one of, to compare with `broad`: its compound's heads, and its root without a numeric prefix. */
function broader(narrow: Term, broad: Term, state: State): Term[] {
  const lexicon = state.options.lexicon;
  if (!lexicon) throw new Error("match: the widen and generalize switches need options.lexicon (the parser's tables)");
  if (narrow.kind !== "thing") return [];
  const heads = compoundHeads(narrow, lexicon).map((root) => ({ ...narrow, root }));
  // A numeric prefix whose body keeps the kind is a thing of its root's kind (`numeric-kind.ts`): with the prefix off,
  // it fits a bare term on its root, and on that root's heads. A bare term is never one of a prefixed kind.
  if (broad.kind === "thing" && !isNumericPrefix(broad.values) && keepsKind(narrow.values)) {
    const { built: _built, number: _number, approx: _approx, ...values } = narrow.values ?? {};
    const bare = { ...narrow, values };
    heads.push(bare, ...compoundHeads(bare, lexicon).map((root) => ({ ...bare, root })));
  }
  return heads;
}

function widened(query: Term, target: Term, state: State, at: string): boolean {
  return broader(target, query, state).some((head) =>
    tryIn(state, () => {
      if (!(structural(query, head, state, at) && detailsSubset(termDetails(query), termDetails(target), state, at))) return false;
      state.switches.push("widen");
      return true;
    }),
  );
}

function generalized(query: Term, target: Term, state: State, at: string): boolean {
  return broader(query, target, state).some((head) =>
    tryIn(state, () => {
      if (!(structural(head, target, state, at) && detailsSubset(termDetails(query), termDetails(target), state, at))) return false;
      state.switches.push("generalize");
      return true;
    }),
  );
}

// ── Inference ───────────────────────────────────────────────────────────────

/** `infer`: a query term matches one member of a target list that says who goes with what ({@link Switch}). */
function memberInferred(query: Term, target: Term, state: State, at: string): boolean {
  if (!state.memberLists.has(target) || target.kind !== "list") return false;
  const group = state.memberLists.get(target);
  return target.members.some((member, i) =>
    tryIn(state, () => {
      if (group) {
        const chosen = state.pairChoice.get(group);
        if (chosen !== undefined && chosen !== i) return false;
        if (chosen === undefined) {
          state.pairChoice.set(group, i);
          state.undo.push(() => state.pairChoice.delete(group));
        }
      }
      if (!termMatch(query, asMember(member, target), state, `${at}/${i}`)) return false;
      state.switches.push("infer");
      return true;
    }),
  );
}

function inferred(query: Term, target: Term, state: State, at: string): boolean {
  if (query.kind === "list") return false;
  if (state.memberLists.has(target) && target.kind === "list") return memberInferred(query, target, state, at);
  const instance = state.inUniversal ? universalInstance(target) : undefined;
  if (!instance) return false;
  if (!(structural(query, instance, state, at) && detailsSubset(termDetails(query), termDetails(instance), state, at))) return false;
  state.switches.push("infer");
  return true;
}

/**
 * A genitive the reader puts on the clause (`zogozel om bahelan vowurol.`, social-ties.md#genitive) as a detail of the
 * `/z/` noun, so it fits a claim whose noun carries it, as a SHARED genitive on each member of a list does
 * (list-structure.md#a-word-for-the-whole-list). Only when `/z/` is a noun and the clause has no `/d/` or `/b/`: `om` sits
 * on the noun to its left, which with another role there may be that role's.
 */
function genitiveOnZ(claim: Claim): Claim {
  const z = claim.roles.subject;
  const genitives = claim.details.filter((d) => d.key === "hookJob:genitive");
  if (!genitives.length || z?.kind !== "thing" || claim.roles.object || claim.roles.extraNoun) return claim;
  return { ...claim, roles: { ...claim.roles, subject: { ...z, details: [...z.details, ...genitives] } }, details: claim.details.filter((d) => !genitives.includes(d)) };
}

/**
 * The sentence after a speech-act verb (`varn`, `vaorn`; stand-in-roles.md#speech-act-verbs), which the reader nests
 * on the verb's term under the verb's own word (read.ts `readClause`). Undefined when the clause names a `/d/` of its
 * own.
 */
export function verbContent(claim: Claim): Detail | undefined {
  const verb = claim.verb;
  if (verb?.kind !== "thing" || claim.roles.object) return undefined;
  return verb.details.find((d) => d.key === "slot:dependent" && d.words[0] === verb.head && d.content?.length === 1);
}

/**
 * A speech-act verb's content as the claim's `/d/`, a content clause: the verb with its sentence then fits the verb
 * with `darth` (stand-in-roles.md#speech-act-verbs), and two contents are compared as two sentences after `darl` are.
 */
function contentOnD(claim: Claim): Claim {
  const content = verbContent(claim);
  const verb = claim.verb;
  if (!content || verb?.kind !== "thing") return claim;
  return { ...claim, verb: { ...verb, details: verb.details.filter((d) => d !== content) }, roles: { ...claim.roles, object: { kind: "clause", reading: content.content![0]!, ...contentKind(verb.head) } } };
}

/**
 * A verbless claim's one predicate word's own detail, where the ability vowel (`zalazun gwuzaruyoxam.`,
 * `zalazun wodaxam gwuzaruyom.`) covers the classification, which the claim's wrap states (row 61's
 * `able(V, isa(X, K))`) as it states the vowel in a verb: so the word fits the plain word, as a verb with the vowel
 * fits the plain verb.
 */
function wrapsAbility(claim: Claim, state: State): void {
  const [term] = claim.predicate;
  if (!claim.verb && claim.predicate.length === 1 && term?.kind === "thing" && term.details.length === 1) state.wrapped.add(term.details[0]!);
}

/**
 * What a verbless question with no predicate asks of its blank: the last adjective, which the reader puts on the blank
 * (`yel zar gwuzarul.`, *who is a distributor?*), as the last one after a noun is what a verbless claim says of it
 * (predication.md#property-is-adj). A stand-in for the predicate carries it, so it is compared as a predicate is, a
 * denied one ({@link deniedMember}) and a list's member included.
 */
function askedOf(claim: Claim): { adjective: Detail; claim: Claim; standIn: Term } | undefined {
  const z = claim.roles.subject;
  if (claim.verb || claim.predicate.length || z?.kind !== "blank") return undefined;
  const adjective = z.details?.filter((d) => d.words[0]?.pos === ROLE.adjective).at(-1);
  if (!adjective) return undefined;
  const standIn: Term = { kind: "blank", word: adjective.words[0]!, details: [adjective] };
  return { adjective, claim: { ...claim, predicate: [standIn] }, standIn };
}

/**
 * A claim fits as it is said, or, when the query asks only an adjective of its blank ({@link askedOf}), with that
 * adjective as the predicate of a target that has no verb either. With a verb (*which distributor walks?*) one claim must
 * say both: joining two is the solver's.
 */
function claimMatch(query: Claim, target: Claim, state: State, at: string, targetReading?: Reading): boolean {
  const asks = askedOf(query);
  const { joinable } = state;
  // A query of nothing but its blank says only the blank's details, so none of them is left to the caller.
  state.joinable = !!state.options.joins && (query.verb !== undefined || query.predicate.length > 0);
  try {
    return asks ? askedMatch(asks, query, target, state, at, targetReading) : claimFits(query, target, state, at, targetReading);
  } finally {
    state.joinable = joinable;
  }
}

function askedMatch(asks: NonNullable<ReturnType<typeof askedOf>>, query: Claim, target: Claim, state: State, at: string, targetReading?: Reading): boolean {
  state.asked.add(asks.adjective);
  if (tryIn(state, () => claimFits(query, target, state, at, targetReading))) return true;
  if (target.verb) return false;
  state.standIns.add(asks.standIn);
  state.wrapped.add(asks.adjective);
  state.moved.add(asks.adjective);
  const fits = tryIn(state, () => claimFits(asks.claim, target, state, at, targetReading));
  state.moved.delete(asks.adjective);
  state.wrapped.delete(asks.adjective);
  return fits;
}

/**
 * A count per unit (`hrubal blugorum`, *per hour*, `hrugel blazurom`, *every three days*; say-amounts.md) is a detail of the claim beside its count. With
 * `bleyel` it is each member's count (number-roles.md#number-as-adverb-by-marker), which is a count all the same.
 */
const isRate = (d: Detail): boolean => {
  const number = detailNumber(d);
  const value = number && wordValue(number);
  return d.kind === "adverb" && value?.kind === "scalar" && value.value < 0 && d.hosted?.kind === "thing" && d.hosted.root !== pronounRoot("generic");
};

/** A count on `/h/` of its own (`hragel` *three times*), with nothing after it. */
const timesCount = (d: Detail): number | undefined => {
  const number = d.kind === "adverb" && !d.hosted ? detailNumber(d) : undefined;
  const value = number && wordValue(number);
  return value?.kind === "scalar" && !value.percent && value.value > 0 ? value.value : undefined;
};

/** A count left out of a rate per unit of time is one (number-roles.md#number-as-adverb-by-marker), so `hrabal hrubal blazurom` is read as `hrubal blazurom`. */
function ratedOnce(claim: Claim): Claim {
  if (!howOften(claim)) return claim;
  const details = claim.details.filter((d) => timesCount(d) !== 1 || d.values["ending"] !== ENDING.concrete);
  return details.length === claim.details.length ? claim : { ...claim, details };
}

/** Whether a claim gives or asks a count, on a noun or on `/h/`. */
const counted = (claim: Claim): boolean => [...claim.details, ...Object.values(claim.roles).flatMap((t) => termDetails(throughAntecedent(t)))].some((d) => !isRate(d) && !!detailNumber(d));

/** At a place, *exists* says what *is there* says with no verb (`zazozon vuzuvem al blohahal.`, `zazozon al blohahal.`), so a query asks no verb there. */
function withoutPresence(claim: Claim): Claim {
  if (!isExistenceVerb(claim.verb) || termDetails(claim.verb!).length || claimAbility(claim) !== undefined || !firstPlace(claim)) return claim;
  const { verb: _verb, ...rest } = claim;
  return rest;
}

function claimFits(queryClaim: Claim, targetClaim: Claim, state: State, at: string, targetReading?: Reading): boolean {
  const query = withoutPresence(ratedOnce(contentOnD(genitiveOnZ(queryClaim))));
  const target = ratedOnce(contentOnD(genitiveOnZ(targetClaim)));
  wrapsAbility(query, state);
  wrapsAbility(target, state);
  const prefix = at ? `${at}/` : "";
  if (switchOn(state, "infer")) {
    for (const [list, group] of claimMemberLists(target, targetReading)) state.memberLists.set(list, group);
  }
  const outerUniversal = state.inUniversal;
  state.inUniversal = !collective(target);
  try {
    if (query.verb && !(target.verb && termMatch(query.verb, target.verb, state, `${prefix}verb`))) return false;
    // *They sing* leaves open whether they sing together (collectives.md#verbs-v), so it does not say *they sing together*.
    if (collective(query) && !collective(target)) return false;
    for (const [letter, term] of Object.entries(query.roles) as [keyof Claim["roles"], Term][]) {
      const other = target.roles[letter];
      const place = `${prefix}${memberText("form.roleLetter", letter)}`;
      const range = rangeOn(letter, target);
      const fits = (): boolean => (range && !rangeOn(letter, query) ? rangeMember(term, other!, range, state, place) : termMatch(term, other!, state, place));
      if (other ? !fits() : !islandRole(letter, term, target, state, prefix)) return false;
    }
    const predicateOk = query.predicate.every((term, i) =>
      target.predicate.some((other) => tryIn(state, () => termMatch(term, other, state, `${prefix}predicate.${i}`))),
    );
    if (!predicateOk) return false;
    // *Five kilometers per hour* does not say *five kilometers*.
    if (target.details.some(isRate) && !query.details.some(isRate) && counted(query)) return false;
    // *Three times a day* does not say *once a day*, as `hragel` does not say `hrabal`.
    if (howOften(target) && howOften(query) && target.details.some((d) => timesCount(d)) && !counted(query)) return false;
    if (query.clauses && !(target.clauses && termMatch(query.clauses, target.clauses, state, `${prefix}clauses`))) return false;
    return detailsSubset(query.details, target.details, state, `${prefix}claim`);
  } finally {
    state.inUniversal = outerUniversal;
  }
}

/** The range a claim's role is the first end of (`zazozon oel zahelan`, ranges.md#ranges): the claim's detail whose hook hosts the second end. */
const rangeOn = (letter: keyof Claim["roles"], claim: Claim): Detail | undefined => claim.details.find((d) => d.kind === "range" && d.hosted && d.values["part"] === letter);

/**
 * What is said of a range is said of each end its hook keeps ({@link keptEnds}), and of a number between two numbers. Of
 * an end it leaves out it says nothing, though the range still names someone, who fits *someone*.
 */
function rangeMember(query: Term, first: Term, range: Detail, state: State, at: string): boolean {
  const [keepsFirst, keepsSecond] = keptEnds(range);
  if (keepsFirst && tryIn(state, () => termMatch(query, first, state, at))) return true;
  if (keepsSecond && tryIn(state, () => termMatch(query, range.hosted!, state, at))) return true;
  const [asked, low] = [termNumber(query), termNumber(first)];
  if (asked && low && liesBetween(asked, low, range)) return true;
  return query.kind === "list" && unnamedMember(query) && termMatch(query, first, state, at);
}

/**
 * A role the target claim lacks, found in one of its scope islands (scope-islands.md#scope-islands): the island holds a
 * chunk of the clause, so its `/b/` is still the clause's recipient. The reader keeps the phrase in the island's
 * reading (rule 2); the match records the island, so its frames go on the path.
 */
function islandRole(letter: keyof Claim["roles"], query: Term, target: Claim, state: State, prefix: string): boolean {
  for (const detail of target.details) {
    if (detail.kind !== "island") continue;
    for (const island of detail.content ?? []) {
      const other = island.claim.roles[letter];
      if (!other) continue;
      const ok = tryIn(state, () => {
        if (!termMatch(query, other, state, `${prefix}${memberText("form.roleLetter", letter)}`)) return false;
        state.islands.push(island);
        state.undo.push(() => state.islands.pop());
        return true;
      });
      if (ok) return true;
    }
  }
  return false;
}

/**
 * The root a claim's verb fits by, or undefined where the verb may fit without an equal root: a number fits by its
 * value, a query's existence verb may be left out ({@link withoutPresence}), and a blank, a list or a pointer has no root.
 */
function verbRoot(claim: Claim): string | undefined {
  if (!claim.verb || isExistenceVerb(claim.verb)) return undefined;
  const verb = throughAntecedent(claim.verb);
  return verb.kind === "thing" && !termNumber(verb) ? verb.root : undefined;
}

/**
 * Whether the two verbs alone rule out a match: most pairs of a long log differ in their verbs, so this is asked before
 * a match is set up. Only without the switches and the host's referents, which let two roots fit.
 */
function verbsDiffer(query: Claim, target: Claim, options: MatchOptions): boolean {
  if (options.switches || options.referent) return false;
  const asked = verbRoot(query);
  if (asked === undefined) return false;
  if (!target.verb) return true;
  const said = verbRoot(target);
  return said !== undefined && said !== asked;
}

/** Does the query claim fit the target claim? The blanks it binds and the switches it went through, or undefined. */
export function match(query: Claim, target: Claim, options: MatchOptions = {}): Binding | undefined {
  if (verbsDiffer(query, target, options)) return undefined;
  const state: State = { options, blanks: [], switches: [], memberLists: new Map(), pairChoice: new Map(), undo: [], islands: [], listFrames: [], events: [], inUniversal: false, asked: new Set(), moved: new Set(), standIns: new Set(), joinable: false, reported: false, unsaid: [], wrapped: new Set() };
  if (!claimMatch(query, target, state, "", options.targetSite?.reading)) return undefined;
  const used = new Set(state.switches);
  const blanks = state.blanks.flatMap(({ back, ...bound }) => (back ? [] : [bound]));
  return { blanks, switches: SWITCH_ORDER.filter((s) => used.has(s)), ...(state.islands.length ? { islands: [...new Set(state.islands)] } : {}),
    ...(state.listFrames.length ? { listFrames: [...state.listFrames] } : {}),
    ...(state.unsaid.length ? { unsaid: [...state.unsaid] } : {}),
  };
}

// ── Where readings sit ──────────────────────────────────────────────────────

/** What holds a nested reading inside its parent: the frame, detail or term it hangs from. */
export type Via = { frame?: Frame; detail?: Detail; term?: Term };

export type Parent = { reading: Reading; via: Via };

/**
 * Every reading under the given ones, nested ones included, in text order (depth first), each with the reading that
 * contains it. Walks the readings, never the parse tree.
 */
export function readingTree(readings: readonly Reading[]): Map<Reading, Parent | undefined> {
  const out = new Map<Reading, Parent | undefined>();
  const visit = (reading: Reading, parent: Parent | undefined): void => {
    if (out.has(reading)) return;
    out.set(reading, parent);
    const inFrame = (frame: Frame, via: Via): void => {
      frame.content?.forEach((r) => visit(r, { reading, via }));
      if (frame.hosted) inTerm(frame.hosted, via);
      if (frame.party) inTerm(frame.party, via);
      frame.inner?.forEach((f) => inFrame(f, via));
      frame.details?.forEach((d) => inDetail(d, via));
    };
    const inDetail = (detail: Detail, via: Via): void => {
      detail.content?.forEach((r) => visit(r, { reading, via }));
      if (detail.hosted) inTerm(detail.hosted, via);
      detail.details?.forEach((d) => inDetail(d, via));
      detail.frames?.forEach((f) => inFrame(f, via));
    };
    const inTerm = (term: Term, via: Via): void => {
      if (term.kind === "clause") visit(term.reading, { reading, via });
      if (term.kind === "quote") term.readings.forEach((r) => visit(r, { reading, via }));
      if (term.kind === "list") {
        term.members.forEach((m) => inTerm(m, via));
        term.sharedDetails?.forEach((d) => inDetail(d, via));
        if (term.bound) inDetail(term.bound, via);
      }
      termDetails(term).forEach((d) => inDetail(d, via));
      ("frames" in term ? (term.frames ?? []) : []).forEach((f) => inFrame(f, via));
    };
    for (const frame of reading.frames) inFrame(frame, { frame });
    for (const list of reading.stanceLists ?? []) list.inner?.forEach((f) => inFrame(f, { frame: f }));
    const claim = reading.claim;
    for (const term of [claim.verb, ...Object.values(claim.roles), ...claim.predicate, claim.clauses]) {
      if (term) inTerm(term, { term });
    }
    for (const detail of claim.details) inDetail(detail, { detail });
  };
  readings.forEach((r) => visit(r, undefined));
  return out;
}

// ── Frame paths ─────────────────────────────────────────────────────────────

/**
 * What a stance list says of one frame it holds (verb-and-stance-joins.md#stance-joins; set-joins.md and rank-joins.md
 * for what each series means):
 * - `denied`: a `u` join (*not because of the rain*); with `whole`, the frame sits in an inner list the join denies as a
 *   whole (*not both*, set-joins.md#and-or-and-denying-a-whole-list).
 * - `excluded`: `ua` *every ground but these*, `ue` *any ground but these* (rank-joins.md#invert-u-stacks).
 * - `ranked`: `o`, first is the main one; `uo`, last first (rank-joins.md#invert-u-stacks). `rank` 1 is the main one.
 * - `inOrder`: `ao`, in the order the grounds arose; `rank` is that order (rank-joins.md#route-ao).
 * - `equal`: `oe`, equal weight (rank-joins.md#rank-joins).
 * - `listed`: any other series (`a`, `ae`, `e`, …): one of the list, nothing more.
 */
export type ListStanding = {
  list: StanceList;
  /** The list's join series (`u`, `ua`, `o`, …), which sets `standing`. */
  series: string;
  standing: "denied" | "excluded" | "ranked" | "inOrder" | "equal" | "listed";
  rank?: number;
  /** The frame sits in an earlier list that this list holds as one member. */
  whole?: true;
};

/** One frame on a path. */
export type PathFrame = {
  frame: Frame;
  /** The reading it sits on (own) or is carried onto (carried). */
  reading: Reading;
  /** `own`: the reading's own frame; `carried`: a frame a `carriedFrame` link carries onto it. */
  how: "own" | "carried";
  /** carried: the `carriedFrame` link. */
  link?: Link;
  /** carried: the reading's own frames that sit over it (the link's `coveredBy`, evidentiality.md#carry-forward). */
  coveredBy?: Frame[];
  /** The stance lists that hold it, innermost first. */
  lists: ListStanding[];
  /** A list-reach frame: the target list it sits on, which the match went into ({@link Binding.listFrames}). */
  term?: Term;
};

/** The frames a matched reading sits under: the readings that contain it, their frames, and their stance lists. */
export type FramePath = {
  /** The matched reading and every reading that contains it, outermost first; the matched reading is last. */
  readings: Reading[];
  /** How each reading after the first hangs in the one before it. */
  via: Via[];
  /**
   * The frames, outermost reading first. Within one reading: its own frames that a carried frame sits under, then the
   * carried frames, then its other frames in text order. Text order is not scope: the scope is each reading's `order`.
   */
  frames: PathFrame[];
  /** The stance lists on those readings, in text order. */
  stanceLists: StanceList[];
  /** Pairs no rule orders, from every reading on the path; a match with any is not to be filed under an order. */
  unsettled: [Frame, Frame][];
  /**
   * The scope islands of the matched reading the match looked into ({@link Binding.islands}): each island's frames
   * follow the matched reading's in `frames`, and its pairs are in `unsettled`. Absent when none.
   */
  islands?: Reading[];
  /**
   * The outermost reading fills a stand-in right before a period (`zuwen vuorn. zalazun vehohel.`,
   * sentence-linkers.md#past-a-period), a hinge's or a channel's included (`thohem blarl. zodozel vodozel.`): the frame
   * path of the reading with the stand-in, and its link (`standIn`, or `grounds` with the hinge or channel as its
   * `frame`). It nests nowhere, so its `readings` start at itself. Absent for any other.
   */
  stoodFor?: { path: FramePath; link: Link };
};

/** Each tree's sentences past a period, by id: the reading whose stand-in each fills, and the stand-in's link. */
const STOOD_FOR = new WeakMap<Map<Reading, Parent | undefined>, Map<ReadingId, { reading: Reading; link: Link }>>();

/**
 * Whether a `grounds` link's frame takes the next sentence as its own clause, as a hinge or a channel does. A binder has
 * a `grounds` link too, which only says that it reaches into that sentence (interpreter.md#boundaries).
 */
const takesClause = (frame: Frame | undefined): boolean => !!frame && frame.family !== "binder";

function stoodForIn(tree: Map<Reading, Parent | undefined>): Map<ReadingId, { reading: Reading; link: Link }> {
  const known = STOOD_FOR.get(tree);
  if (known) return known;
  const out = new Map<ReadingId, { reading: Reading; link: Link }>();
  for (const reading of tree.keys()) for (const link of reading.links) if ((link.kind === "standIn" || (link.kind === "grounds" && takesClause(link.frame))) && link.to) out.set(link.to, { reading, link });
  STOOD_FOR.set(tree, out);
  return out;
}

function frameMembers(list: StanceList): Frame[] {
  return list.members.flatMap((m) => ("kind" in m && m.kind === "stanceList" ? frameMembers(m) : [m as Frame]));
}

function standingOf(series: Series, index: number, size: number): Pick<ListStanding, "standing" | "rank"> {
  switch (series) {
    case SERIES.not:
      return { standing: "denied" };
    case SERIES.everythingBut:
    case SERIES.anythingBut:
      return { standing: "excluded" };
    case SERIES.rankMore:
      return { standing: "ranked", rank: index + 1 };
    case SERIES.rankLess:
      return { standing: "ranked", rank: size - index };
    case SERIES.inOrder:
      return { standing: "inOrder", rank: index + 1 };
    case SERIES.equalRank:
      return { standing: "equal" };
    case SERIES.and:
    case SERIES.orExactlyOne:
    case SERIES.andOr:
      return { standing: "listed" };
    default:
      throw new Error(`stance list with unknown join series \`${series}\``);
  }
}

/** For each frame a reading's stance lists hold, what they say of it, innermost list first. */
export function listStandings(reading: Reading): Map<Frame, ListStanding[]> {
  const out = new Map<Frame, ListStanding[]>();
  for (const list of reading.stanceLists ?? []) {
    const value = list.values["series"];
    invariant(value !== undefined, () => `stance list \`${list.key}\` has no join series`);
    invariant(isMemberJob("parser.JOIN_SERIES", value), () => `stance list with unknown join series \`${value}\``);
    const series = value;
    list.members.forEach((member, index) => {
      const nested = "kind" in member && member.kind === "stanceList";
      const frames = nested ? frameMembers(member) : [member as Frame];
      const standing: ListStanding = { list, series, ...standingOf(series, index, list.members.length), ...(nested ? { whole: true as const } : {}) };
      for (const frame of frames) out.set(frame, [...(out.get(frame) ?? []), standing]);
    });
  }
  return out;
}

/** A frame a stance list denies or excludes, directly or as part of a list it denies: the target does not carry it. */
export function negated(frame: PathFrame): boolean {
  return frame.lists.some((l) => l.standing === "denied" || l.standing === "excluded");
}

function readingFrames(reading: Reading): PathFrame[] {
  const standings = listStandings(reading);
  const carried = reading.links.filter((l) => l.kind === "carriedFrame" && l.frame);
  const covering = new Set(carried.flatMap((l) => l.coveredBy ?? []));
  const own = (frame: Frame): PathFrame => ({ frame, reading, how: "own", lists: standings.get(frame) ?? [] });
  return [
    ...reading.frames.filter((f) => covering.has(f)).map(own),
    ...carried.map(
      (link): PathFrame => ({ frame: link.frame!, reading, how: "carried", link, ...(link.coveredBy ? { coveredBy: link.coveredBy } : {}), lists: [] }),
    ),
    ...reading.frames.filter((f) => !covering.has(f)).map(own),
  ];
}

/**
 * A path with the list-reach frames a match went through ({@link Binding.listFrames}): they sit on terms of the matched
 * reading, so they follow its frames.
 */
export function withListFrames(path: FramePath, listFrames: Binding["listFrames"], reading: Reading): FramePath {
  if (!listFrames?.length) return path;
  return { ...path, frames: [...path.frames, ...listFrames.map(({ frame, term }): PathFrame => ({ frame, reading, how: "own", lists: [], term }))] };
}

/** A path with the islands a match looked into: their frames and unsettled pairs join the matched reading's. */
export function withIslands(path: FramePath, islands: readonly Reading[] | undefined): FramePath {
  if (!islands?.length) return path;
  return {
    ...path,
    frames: [...path.frames, ...islands.flatMap(readingFrames)],
    stanceLists: [...path.stanceLists, ...islands.flatMap((r) => r.stanceLists ?? [])],
    unsettled: [...path.unsettled, ...islands.flatMap((r) => r.unordered)],
    islands: [...islands],
  };
}

/** The frame path of a reading: its frames and those of every reading that contains it (`tree` from {@link readingTree}). */
export function framePath(reading: Reading, tree: Map<Reading, Parent | undefined>): FramePath {
  const readings: Reading[] = [];
  const via: Via[] = [];
  for (let at: Reading | undefined = reading; at; ) {
    readings.unshift(at);
    const parent = tree.get(at);
    if (parent) via.unshift(parent.via);
    at = parent?.reading;
  }
  // Only a sentence of its own: a stand-in's nested clause hangs in the tree.
  const host = stoodForIn(tree).get(readings[0]!.id);
  return {
    ...(host && !tree.get(readings[0]!) ? { stoodFor: { path: framePath(host.reading, tree), link: host.link } } : {}),
    readings,
    via,
    frames: readings.flatMap(readingFrames),
    stanceLists: readings.flatMap((r) => r.stanceLists ?? []),
    unsettled: readings.flatMap((r) => r.unordered),
  };
}
