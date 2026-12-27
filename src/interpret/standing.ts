/**
 * Standing (`interpreter.md#standing`): what a frame path does to the bare claim at its end.
 * {@link standingOf} lists the steps of a path, outermost first; {@link commitment} says whether an owner commits to the
 * bare claim: `yes`, `denial` or `no`. {@link plain} is a match with no step, no switch and no unsettled pair.
 *
 * A **content** is a clause another reading says, sees or is about: the sentence after a verb in `-rn` (`zuwen vuorn`),
 * after a stand-in in a role (`darl`, `zarl`), or past a period from either. Whose it is and how it is put forward are
 * the rows of {@link CONTENT}, and the steps that hold its telling back come first.
 *
 * Reads the path's readings, their frames and the claim's verb term, never the parse tree (interpreter.md#reader-rules).
 * {@link STANDING} is the one table of what a frame does, each row citing its grammar section, as `PASS_THROUGH` in
 * `host.ts`; no host widens it. A frame no row holds is `unclassified`, and never asserted. Browser-safe: no Node APIs.
 */
import { crosses, type BoundaryColumn } from "../parse/boundaries.js";
import { FRAME_KEYS, isActFrameKey, type FrameFamily } from "../parse/scope.js";
import { invariant } from "../assert.js";
import type { Match } from "./ask.js";
import { verbContent, type FramePath, type Via } from "./match.js";
import { nestedKinds } from "./read-context.js";
import { antecedentWords, universalInstance } from "./steps.js";
import type { Detail, Frame, Link, Reading, ReadingId, Term } from "./types.js";
import { marginOf } from "./value.js";
import { ENDING, SERIES, VOWEL } from "../grammar/jobs.generated.js";
import type { Ending, Series } from "../parse/types.js";
import { openAttitudeRoot } from "../parse/scope-profiles.js";

/**
 * What a frame does to the claim it governs: the claim is not the speaker's plain statement (`denied` flips it).
 * `ought`: the act ought to happen, for a sake. `proposed`: an action someone agrees to or declines. `disputed`: its
 * premise is disputed. `unsaid`: the content of a denied telling, of which nothing is said (word-reach.md#boxes).
 */
export type Mode = "denied" | "asked" | "directed" | "ought" | "proposed" | "disputed" | "supposed" | "conditional" | "possible" | "aimed" | "former" | "ruled" | "scoped" | "unsaid";

/**
 * Whose the rest of the path is: whoever says it (`told`: REPORTED with a source, a quote, a verb in `-rn`), a holder
 * (`view`), or whoever does an act it is the content of (`act`: *sees that …*, *tells … that …*). An `act` step says
 * nothing of whether that party holds the content, which hangs on the verb (*sees*, *fears*) and which no page states.
 */
export type OwnerKind = "told" | "view" | "act";

/**
 * Where the claim stands to a frame: on the frame's own reading (`own`: the outcome of a hinge, the claim under a
 * stance), or inside the clause the frame hosts (`content`: a hinge's condition, a quote's words).
 */
export type Place = "own" | "content";

/** One row of the standing table: a frame, and what it does to the claim it stands over or hosts. */
export type StandingRow = {
  /** The row's name, unique in the table. */
  name: string;
  family: FrameFamily;
  /** The classification key; any key of the family when absent. */
  key?: string;
  /** Where the claim stands to the frame; `own` when absent. */
  place?: Place;
  /** A condition on the frame, read from its values and its reading's other frames. */
  when?: (frame: Frame, reading: Reading) => boolean;
  /** What the frame does: a mode, a hand-off to an owner, or nothing (`transparent`). */
  does: Mode | Exclude<OwnerKind, "act"> | "transparent";
  /** The grammar sections that say what the frame does. */
  anchors: readonly string[];
  /** What those sections say, in one line. */
  why: string;
};

/**
 * Who puts a content forward: the speaker, in making the act a verb in `-rn` names (`own`: `zuwen vuorn`); anyone else
 * whose act such a verb reports (`report`: `zazozon vuorn`, `vuorn`); whoever's statement, denial … a noun in `-rn` names
 * (`noun`: `darn`, `duorn`); or no one by the word itself (`role`: `darl`, `zarl`).
 */
export type Teller = "own" | "report" | "noun" | "role";

/**
 * One row of the content table: who puts the content forward (`teller`), or how, by its stand-in's vowels (`series`); or
 * what a clause join says of each clause it holds (`join`).
 */
export type ContentRow = Pick<StandingRow, "name" | "anchors" | "why"> &
  (
    | { teller: Teller; does: "told" | "act" | "transparent" }
    /** `part`: the content is more than the bare claim asked about, or the claim is only a part of it. */
    | { series: readonly Series[]; part?: true; does: Mode | "transparent" }
    /** The mode of a step on the telling itself, and what it leaves of the content. */
    | { telling: Mode; does: Mode }
    /** The join's series, and its ending where that decides. `group`: the clause is in a group the join takes as one item. */
    | { join: readonly Series[]; ending?: Ending; group?: true; does: Mode | "transparent" }
  );

/**
 * One step of a path, outermost first. A content's step has the `link` from its telling and no `frame`; a clause join's
 * has neither, and its `reading` is the one that holds the join.
 */
export type Step =
  | { kind: "mode"; mode: Mode; frame?: Frame; link?: Link; reading: Reading; row: StandingRow | ContentRow }
  /** `act`: the verb, or the lone predicate word, whose content the rest of the path is (an `act` owner's). */
  | { kind: "owner"; owner: OwnerKind; party?: Term; act?: Term; frame?: Frame; link?: Link; reading: Reading; row: StandingRow | ContentRow }
  /** A frame no row holds in this place: never asserted. */
  | { kind: "unclassified"; frame: Frame; reading: Reading; place: Place }
  /** A pair no rule orders (`FramePath.unsettled`): never asserted. */
  | { kind: "unsettled"; pair: [Frame, Frame] };

/** An owner to ask {@link commitment} about: by its frame when given, else by kind and party. Never an `act`'s doer. */
export type Owner = { kind: Exclude<OwnerKind, "act">; party?: Term | undefined; frame?: Frame | undefined };

export type Commitment =
  | { value: "yes" }
  /** The claim is denied: an odd number of `denied` steps and nothing else in the owner's reach. */
  | { value: "denial"; by: Step[] }
  /**
   * Not committed: a mode other than `denied` (`mode`), a hand-off to another owner (`owner`), a pair no rule orders
   * (`unsettled`, with the pair), a frame no row holds (`unclassified`), or an owner the path never names (`absent`).
   */
  | { value: "no"; why: "mode" | "owner" | "unsettled" | "unclassified" | "absent"; step?: Step; pair?: [Frame, Frame] };

// ── Row conditions ──────────────────────────────────────────────────────────

const glossBase = (frame: Frame): string => (frame.values["gloss"] ?? "").split(".")[0]!;
const isNumber = (d: Detail): boolean => d.key.startsWith("lexReading:number") || d.key === "xFamily:numeric" || d.hosted?.kind === "number";

/** The first act word of its reading: the act you do; a later one only says how it sounds (more-turn-words.md#stacked-acts). */
const firstForce = (frame: Frame, reading: Reading): boolean => reading.frames.find((f) => isActFrameKey(f.key)) === frame;

/** Another hinge of the reading sharing this one's `/b/`, with the given gloss base: a stacked hinge (because-and-iff.md). */
const stackedWith = (frame: Frame, reading: Reading, base: string): boolean =>
  !!frame.hosted && reading.frames.some((f) => f !== frame && f.family === "hinge" && f.hosted === frame.hosted && glossBase(f) === base);

/** *Even if*: `thezem thohem`, the *although* hinge right before the *if* hinge (because-and-iff.md#unless-and-even-if). */
const evenIf = (frame: Frame, reading: Reading): boolean =>
  (glossBase(frame) === "if" && stackedWith(frame, reading, "although")) || (glossBase(frame) === "although" && stackedWith(frame, reading, "if"));

/** *Only because*: `thebem thahum`, the *only if* hinge right before the *because* hinge (because-and-iff.md#choosing-a-hinge). */
const onlyBecause = (frame: Frame, reading: Reading): boolean =>
  (glossBase(frame) === "only-if" && stackedWith(frame, reading, "because")) || (frame.values["gloss"] === "because" && stackedWith(frame, reading, "only-if"));

const lone = (frame: Frame, reading: Reading): boolean => !evenIf(frame, reading) && !onlyBecause(frame, reading);
const hinge = (...glosses: string[]) => (frame: Frame, reading: Reading): boolean => glosses.includes(glossBase(frame)) && lone(frame, reading);

/** A first-mention noun for one thing: one noun, no number on it, not plural (joins.md#new-member-in-a-statement). */
const singular = (frame: Frame): boolean => {
  const noun = frame.hosted;
  return !!noun && noun.kind === "thing" && !noun.values?.["plural"] && !noun.details.some(isNumber);
};

/** A closed `zual` bounded by a hook, with no items (`zexual blezahol`, hooked-joins.md#hooked-joins). */
const hookedClosed = (frame: Frame): boolean => {
  const list = frame.hosted;
  return list?.kind === "list" && list.values["series"] === SERIES.everythingBut && list.values["ending"] === ENDING.concrete && !!list.bound && !list.members.length && !list.frames?.length;
};

/** A `zual` or `zuam` list on the frame: `ending` `l` is closed, `m` open (joins.md#everything-ua). */
const everyList = (frame: Frame, ending: Ending): boolean => {
  const list = frame.hosted;
  return list?.kind === "list" && list.values["series"] === SERIES.everythingBut && list.values["ending"] === ending;
};

/** Bare *always* or *never*; *almost always* (`wruwul hual`) falls short of it (special-values.md#special-number-as-verb-and-adverb). */
const restrictor = (series: Series, ending: Ending) => (frame: Frame): boolean =>
  frame.values["series"] === series && frame.values["ending"] === ending && !frame.occasions?.length && !frame.details?.some((d) => marginOf(d)?.name === "almost");

/** A sourced REPORTED: a channel with its own `/b/` source, not a holder's seam host (evidentiality.md#source). */
const sourced = (frame: Frame): boolean => glossBase(frame) === "REPORTED" && !!frame.hosted && !frame.holderHost;

/**
 * A hand count beside a sourced REPORTED in its reading: the count goes before or after the channel with one reading,
 * so no order pairs them (evidentiality.md#hand-depth).
 */
const afterSource = (frame: Frame, reading: Reading): boolean =>
  reading.frames.includes(frame) && reading.frames.some((f) => f.key === "overlay:evidential:stance" && sourced(f));

/** The reasoned channels, which take grounds after `blarl`: CLUES, PATTERN, DEDUCED (evidentiality.md#evidence-clause). */
const reasoned = (frame: Frame): boolean => ["CLUES", "PATTERN", "DEDUCED"].includes(glossBase(frame));

/** A sake word with the stance vowel `e`: the act ought to happen (ought-for-a-sake.md). */
const prescription = (frame: Frame): boolean => frame.values["stanceVowel"] === VOWEL.front;

const onClause = (frame: Frame): boolean => FRAME_KEYS[frame.key]?.reach === "clause";

/**
 * An attitude about something still open (`theguyom` *hopefully*, `thevemem` *I doubt*), with no channel of your own beside
 * it: the channel makes the claim, as a guess or a report, and the attitude is then about that. Beside a question or a
 * command it is a remark outside what the sentence asks for.
 */
const leavesOpen = (frame: Frame, reading: Reading): boolean =>
  openAttitude(frame) !== undefined && !reading.frames.some((f) => f.key === "overlay:evidential:stance" || (f.family === "force" && f.values["series"] !== SERIES.and));

/** Contrary to a stance: what follows `uom` is a stance word or an intention adverb only (no say word, no holder). */
export const contraryToStance = (frame: Frame): boolean => {
  const inner = frame.inner ?? [];
  return inner.length > 0 && inner.every((f) => f.family === "stance" || f.family === "intention");
};

// ── The table ───────────────────────────────────────────────────────────────

const ACTS = "speech-moves.md#speech-act-statement-question-command";
const PHASE = "already-still-yet.md#stage-of-change";
const UNIVERSALS = "universals-domains.md#universals-domains-generics";
const NEW_MEMBER = "joins.md#new-member-in-a-statement";
const BOXES = "word-reach.md#boxes";

export const STANDING: readonly StandingRow[] = [
  // force
  { name: "force.statement", family: "force", key: "edge:force", when: (f, r) => firstForce(f, r) && f.values["series"] === SERIES.and, does: "transparent", anchors: [ACTS], why: "`yal` makes a statement: the claim is said as so." },
  { name: "force.question", family: "force", key: "edge:force", when: (f, r) => firstForce(f, r) && f.values["series"] === SERIES.orExactlyOne, does: "asked", anchors: [ACTS], why: "`yel` asks a question (yes/no and fill-in ask): it claims nothing." },
  { name: "force.bare-question", family: "force", key: "reading:bareQuestion", does: "asked", anchors: ["questions.md#question"], why: "A question with no act word asks; it claims nothing." },
  { name: "force.command", family: "force", key: "edge:force", when: (f, r) => firstForce(f, r) && (f.values["series"] === SERIES.rankMore || f.values["series"] === SERIES.not), does: "directed", anchors: [ACTS], why: "`yol` commands and `yul` prohibits: they ask for the act and claim nothing." },
  { name: "force.later", family: "force", key: "edge:force", when: (f, r) => !firstForce(f, r), does: "transparent", anchors: ["more-turn-words.md#stacked-acts", "more-turn-words.md#doubled-act"], why: "In two act words the first is what you really do; the second only says how it sounds, and a doubled one grows more insistent." },
  // polarity
  { name: "polarity.negation", family: "polarity", key: "joinSeries:not", does: "denied", anchors: ["joins.md#negation-u"], why: "To deny the event, the `u` join goes on the verb; on a list it denies its items." },
  { name: "polarity.standalone", family: "polarity", key: "joinSeries:not:standalone", does: "transparent", anchors: ["verb-and-stance-joins.md#standalone-stance-joins"], why: "A standalone `/th/` join (`thul`) closes the stance words before it; it does not deny the claim." },
  // say
  { name: "say", family: "say", key: "wordFamily:say", does: "ruled", anchors: ["permission-consent.md#say-words"], why: "A say word tells who has a say over an act and what they say, not that the act happens." },
  // stance
  { name: "stance.may", family: "stance", key: "overlay:may:stance", does: "possible", anchors: ["knowing.md#may"], why: "MAY says the claim could be so, not that it is." },
  { name: "stance.sourced", family: "stance", key: "overlay:evidential:stance", when: sourced, does: "told", anchors: ["evidentiality.md#source"], why: "REPORTED with a `bl-` source passes the claim on from that source: it is the source's." },
  { name: "stance.channel", family: "stance", key: "overlay:evidential:stance", when: (f) => !sourced(f), does: "transparent", anchors: ["evidentiality.md#evidentiality"], why: "A channel says how you know the claim, which you still make." },
  { name: "stance.grounds", family: "stance", key: "overlay:evidential:stance", place: "content", when: reasoned, does: "transparent", anchors: ["evidentiality.md#evidence-clause"], why: "The grounds after a reasoned channel's `blarl` are asserted." },
  { name: "stance.hand-depth", family: "stance", key: "lexReading:number:stance", when: afterSource, does: "transparent", anchors: ["evidentiality.md#hand-depth"], why: "A hand count after a source says how many hands the report passed through, not whether it holds." },
  // holder
  { name: "holder", family: "holder", key: "xFamily:holder", does: "view", anchors: ["holder.md#naming-a-holder", "holder.md#what-the-holder-covers"], why: "A named holder makes what it covers the holder's view." },
  // hinge: the outcome (own) and the condition (content), per gloss
  { name: "hinge.if.outcome", family: "hinge", key: "overlay:clause_hinge:stance", when: hinge("if"), does: "conditional", anchors: ["causation.md#if"], why: "Whenever the condition holds, the outcome holds too; neither is claimed." },
  { name: "hinge.if.condition", family: "hinge", key: "overlay:clause_hinge:stance", place: "content", when: hinge("if"), does: "supposed", anchors: ["causation.md#if"], why: "*If* does not claim that the condition is a fact." },
  { name: "hinge.only-if-iff.outcome", family: "hinge", key: "overlay:clause_hinge:stance", when: hinge("only-if", "iff"), does: "conditional", anchors: ["causation.md#only-if", "because-and-iff.md#closed-hinges"], why: "*Only if* and *iff* tie the outcome to the condition; neither is claimed." },
  { name: "hinge.only-if-iff.condition", family: "hinge", key: "overlay:clause_hinge:stance", place: "content", when: hinge("only-if", "iff"), does: "supposed", anchors: ["causation.md#only-if", "because-and-iff.md#closed-hinges"], why: "None of *if*, *only if* and *iff* claims that the condition is a fact." },
  { name: "hinge.because.outcome", family: "hinge", key: "overlay:clause_hinge:stance", when: (f, r) => f.values["gloss"] === "because" && lone(f, r), does: "transparent", anchors: ["because-and-iff.md#choosing-a-hinge"], why: "*Because* states the outcome and gives its reason." },
  { name: "hinge.because.condition", family: "hinge", key: "overlay:clause_hinge:stance", place: "content", when: (f, r) => f.values["gloss"] === "because" && lone(f, r), does: "transparent", anchors: ["because-and-iff.md#choosing-a-hinge"], why: "`thahum` claims the condition as the reason, a fact." },
  { name: "hinge.only-because.outcome", family: "hinge", key: "overlay:clause_hinge:stance", when: onlyBecause, does: "transparent", anchors: ["because-and-iff.md#choosing-a-hinge"], why: "*Only because* narrows the reason, not the outcome: the outcome is stated." },
  { name: "hinge.only-because.condition", family: "hinge", key: "overlay:clause_hinge:stance", place: "content", when: onlyBecause, does: "transparent", anchors: ["because-and-iff.md#choosing-a-hinge"], why: "*Only because* says the outcome needs the condition, and the condition is a fact." },
  { name: "hinge.although.outcome", family: "hinge", key: "overlay:clause_hinge:stance", when: (f, r) => glossBase(f) === "although" && lone(f, r), does: "transparent", anchors: ["because-and-iff.md#unless-and-even-if"], why: "*Although* states the outcome against the obstacle." },
  { name: "hinge.although.condition", family: "hinge", key: "overlay:clause_hinge:stance", place: "content", when: (f, r) => glossBase(f) === "although" && lone(f, r), does: "transparent", anchors: ["because-and-iff.md#unless-and-even-if"], why: "`thezem blarl` alone takes the obstacle as a fact." },
  { name: "hinge.even-if.outcome", family: "hinge", key: "overlay:clause_hinge:stance", when: evenIf, does: "transparent", anchors: ["because-and-iff.md#unless-and-even-if"], why: "With *even if* the outcome holds either way." },
  { name: "hinge.even-if.condition", family: "hinge", key: "overlay:clause_hinge:stance", place: "content", when: evenIf, does: "supposed", anchors: ["because-and-iff.md#unless-and-even-if"], why: "With `thohem` after `thezem`, you don't claim the condition." },
  { name: "hinge.so-that.outcome", family: "hinge", key: "overlay:clause_hinge:stance", when: (f) => f.values["gloss"] === "so-that", does: "transparent", anchors: ["dependents.md#hinges"], why: "*So that* states the act and names what it aims at." },
  { name: "hinge.so-that.aim", family: "hinge", key: "overlay:clause_hinge:stance", place: "content", when: (f) => f.values["gloss"] === "so-that", does: "aimed", anchors: ["dependents.md#hinges"], why: "Unlike *because*, *so that* doesn't claim the aimed outcome happened." },
  // intention
  { name: "intention.want", family: "intention", key: "overlay:want:stance", does: "aimed", anchors: ["want-and-decide.md#want"], why: "WANT says the act is wanted, not that it happens." },
  { name: "intention.plan", family: "intention", key: "overlay:plan:stance", does: "aimed", anchors: ["intention.md#plan"], why: "PLAN says what you intend and doesn't claim that the act happens." },
  { name: "intention.decision", family: "intention", key: "overlay:decision:stance", does: "aimed", anchors: ["want-and-decide.md#decision-revisability"], why: "A decision says a choice is made, not that the act happens." },
  { name: "intention.attempt", family: "intention", key: "overlay:attempt:adverb", does: "aimed", anchors: ["try.md#trying"], why: "An attempt does not claim the act succeeds." },
  // ability
  { name: "ability.verb", family: "ability", key: "xFamily:ability", does: "possible", anchors: ["can-and-cant.md#ability"], why: "An ability on the verb, or on a verbless claim's one quality or role word, built in or with `oda` before the word, says what can be, not that it is." },
  { name: "ability.fallback", family: "ability", key: "overlay:ability:adverb", does: "possible", anchors: ["can-and-cant.md#ability-fallback"], why: "The ability fallback word says the same as an ability word." },
  // phase
  { name: "phase.already-still", family: "phase", key: "overlay:phasal:adverb", when: (f) => glossBase(f) === "already" || glossBase(f) === "still", does: "transparent", anchors: [PHASE], why: "*Already* and *still* place a state that holds on its stage of change." },
  { name: "phase.no-longer", family: "phase", key: "overlay:phasal:adverb", when: (f) => glossBase(f) === "no-longer", does: "former", anchors: [PHASE], why: "*No longer*: the state has stopped." },
  { name: "phase.not-yet", family: "phase", key: "overlay:phasal:stance", when: (f) => glossBase(f) === "not-yet", does: "denied", anchors: [PHASE], why: "*Not yet*: the change is expected but has not come." },
  // residue
  { name: "residue.former", family: "residue", key: "overlay:former_climate:adverb", does: "former", anchors: ["residue-and-former.md#former-climate"], why: "FORMER: you are not claiming the pattern holds now." },
  { name: "residue.residue", family: "residue", key: "overlay:residue:adverb", does: "transparent", anchors: ["residue-and-former.md#residue"], why: "RESIDUE says what is still in effect." },
  // notional, mirative, contrary
  { name: "notional", family: "notional", key: "overlay:notional:stance", does: "supposed", anchors: ["notional.md#notional-as-if-framing"], why: "NOTIONAL frames the act as if, and makes no claim that it happens." },
  { name: "mirative", family: "mirative", key: "overlay:mirative:stance", does: "transparent", anchors: ["mirative.md#mirative"], why: "MIRATIVE says the claim surprises you; you still make it." },
  { name: "contrary.stance", family: "contrary", key: "hookJob:zone", when: contraryToStance, does: "transparent", anchors: ["contrary-to.md#contrary-to-stance"], why: "`uom` and a stance: the event goes against the stance, and the claim is unchanged." },
  // occasion
  { name: "occasion.never", family: "occasion", key: "lexReading:restrictor", when: restrictor(SERIES.and, ENDING.concrete), does: "denied", anchors: ["restrictors.md#only-when-never-hal"], why: "No occasion: an empty closed list, *never*." },
  { name: "occasion.always", family: "occasion", key: "lexReading:restrictor", when: restrictor(SERIES.everythingBut, ENDING.concrete), does: "transparent", anchors: ["restrictors.md#always-hual"], why: "A bare `hual` (*always*) holds on every occasion." },
  { name: "occasion.other", family: "occasion", key: "lexReading:restrictor", when: (f) => !restrictor(SERIES.and, ENDING.concrete)(f) && !restrictor(SERIES.everythingBut, ENDING.concrete)(f), does: "scoped", anchors: ["restrictors.md#restrictors"], why: "Any other restrictor (`ham` as far as I know among them) limits the claim to some occasions." },
  // sake, attitude, call
  { name: "sake.prescription", family: "sake", when: (f) => onClause(f) && prescription(f), does: "ought", anchors: ["ought-for-a-sake.md#prescription-the-ought-this-act-for-this-sake"], why: "A sake word with `the` says the act ought to happen, not that it is happening." },
  { name: "sake.clause", family: "sake", when: (f) => onClause(f) && !prescription(f), does: "transparent", anchors: ["for-a-sake.md#whose-stake", "how-you-feel.md#feeling-word"], why: "A sake word on the clause is your own remark on what the act serves." },
  { name: "attitude.open", family: "attitude", key: "slot:stance", when: leavesOpen, does: "possible", anchors: ["feelings.md#speaker-attitude"], why: "*Hopefully* and *I doubt* are about something still open, so the sentence does not claim it." },
  { name: "attitude", family: "attitude", when: (f, r) => !leavesOpen(f, r), does: "transparent", anchors: ["tone-marks.md#showing-your-tone", "feelings.md#speaker-attitude", "tone-marks.md#speech-manner"], why: "A tone mark, speaker attitude or speech manner is your own, never part of the claim." },
  { name: "call", family: "call", does: "transparent", anchors: ["speech-moves.md#vocative"], why: "A call names who the turn is for and does not change what it claims." },
  // quote
  { name: "quote.telling", family: "quote", key: "unit:writingSpan", does: "transparent", anchors: ["spans.md#writing"], why: "A clause that quotes claims the telling; the quoted words stay the quoted speaker's." },
  { name: "quote.words", family: "quote", key: "unit:writingSpan", place: "content", does: "told", anchors: ["spans.md#writing"], why: "The words inside a quote are the quoted speaker's, not yours." },
  // binder
  { name: "binder.new-member", family: "binder", key: "slot:newMember", when: singular, does: "transparent", anchors: [NEW_MEMBER], why: "A noun mentioned for the first time says the claim holds of one such thing." },
  { name: "binder.new-members", family: "binder", key: "slot:newMember", when: (f) => !singular(f), does: "scoped", anchors: [NEW_MEMBER], why: "A plural or numbered first-mention noun binds several, and the claim is about them." },
  { name: "binder.every-kind", family: "binder", key: "joinSeries:everythingBut", when: (f) => !!f.hosted && !!universalInstance(f.hosted), does: "transparent", anchors: [UNIVERSALS], why: "*Every K*, closed with no leftovers, holds of each K in the situation." },
  { name: "binder.hooked-every", family: "binder", key: "joinSeries:everythingBut", when: hookedClosed, does: "transparent", anchors: ["hooked-joins.md#hooked-joins"], why: "A closed `zual` bounded by a hook covers everything the hook bounds." },
  { name: "binder.everything-closed", family: "binder", key: "joinSeries:everythingBut", when: (f) => everyList(f, ENDING.concrete) && !(f.hosted && universalInstance(f.hosted)) && !hookedClosed(f), does: "transparent", anchors: ["joins.md#everything-ua"], why: "A closed `zual`, bare or with items, holds of everything but the items before it." },
  { name: "binder.everything", family: "binder", key: "joinSeries:everythingBut", when: (f) => everyList(f, ENDING.abstract), does: "scoped", anchors: ["joins.md#everything-ua"], why: "An open `zuam` leaves exceptions open: the claim is about a scope." },
  { name: "binder.no-kind", family: "binder", key: "joinSeries:not:kind", does: "denied", anchors: [UNIVERSALS], why: "*No K* is `zul` and a kind: it denies the claim of each K." },
  { name: "binder.but", family: "binder", key: "joinSeries:rankLess", does: "scoped", anchors: ["rank-joins.md#invert-u-stacks"], why: "A `uo` binder ranks who counts: the claim is about a scope." },
];

const SPEECH_ACT = "stand-in-roles.md#speech-act-verbs";
const STAND_IN = "stand-in-vowels.md#stand-in";
const DEPENDENT = "dependents.md#dependent-clauses";
const CLAUSE_JOINS = "joins.md#clause-joins";
const CLAUSE_FORMS = "verb-and-stance-joins.md#vp-clause-forms";
const WHOLE_LIST = "set-joins.md#and-or-and-denying-a-whole-list";

/**
 * What a telling does to its content: a step for who puts it forward (`teller`), then one for how (`series`). A denied
 * content that is more than its bare claim (a joined sentence, *every K*, a hinge) is denied as a whole, and nothing is
 * said of a part (`part`). `telling` turns a step on the telling itself into what it leaves of the content. The `join`
 * rows say what a clause join does to each clause in it, by the reader's values (`xun` reads as `xan` over a denied clause).
 */
export const CONTENT: readonly ContentRow[] = [
  { name: "content.own", teller: "own", does: "transparent", anchors: [SPEECH_ACT], why: "With yourself as the subject (`zuwen`), a verb in `-rn` makes the act as you say it: the content is yours." },
  { name: "content.report", teller: "report", does: "told", anchors: [SPEECH_ACT], why: "With someone else as the subject you report their act, and claim nothing about the sentence; with none, who made it is left open." },
  { name: "content.noun", teller: "noun", does: "told", anchors: [SPEECH_ACT], why: "`darn` and its like name a statement, a denial …, and do not say whose it is." },
  { name: "content.role", teller: "role", does: "act", anchors: [BOXES, DEPENDENT], why: "A dependent only fills a role in the main sentence, so your act word stays out of it: you say nothing about it as so." },
  { name: "content.statement", series: [SERIES.and, SERIES.inOrder], does: "transparent", anchors: [SPEECH_ACT, STAND_IN], why: "`varn` states its sentence and `vaorn` confirms it." },
  { name: "content.denial", series: [SERIES.rankLess], does: "denied", anchors: [SPEECH_ACT], why: "`vuorn` claims that the sentence after it is false." },
  { name: "content.denial.part", series: [SERIES.rankLess], part: true, does: "unsaid", anchors: [SPEECH_ACT], why: "`vuorn` denies its sentence as a whole, and does not say which part fails." },
  { name: "content.question", series: [SERIES.orExactlyOne], does: "asked", anchors: [SPEECH_ACT, STAND_IN], why: "`e` marks question-like content (`vern`, `derl`), which leaves a yes or no open." },
  { name: "content.instruction", series: [SERIES.rankMore, SERIES.not], does: "directed", anchors: [SPEECH_ACT, STAND_IN], why: "`o` marks an instruction and `u` something to avoid: the act is called for, or against." },
  { name: "content.proposal", series: [SERIES.andOr, SERIES.anythingBut], does: "proposed", anchors: [SPEECH_ACT], why: "`vaern` agrees to a proposed action and `vuern` declines it; neither says it happens." },
  { name: "content.premise", series: [SERIES.everythingBut], does: "disputed", anchors: [SPEECH_ACT], why: "`vuarn` disputes the premise its sentence takes for granted, and leaves the sentence unclaimed." },
  { name: "content.denied-telling", telling: "denied", does: "unsaid", anchors: [BOXES, "joins.md#negation-u"], why: "A denied telling says nothing about its content: it is neither claimed nor denied." },
  { name: "join.each", join: [SERIES.and, SERIES.inOrder], does: "transparent", anchors: [CLAUSE_JOINS, "clause-sequence.md#clause-sequence", CLAUSE_FORMS], why: "Each clause in a join is a claim of its own: `xal` and `xam` add one, `xan` says it came next, and `xaol` puts it in its order." },
  { name: "join.before", join: [SERIES.rankLess], ending: ENDING.named, does: "transparent", anchors: [CLAUSE_FORMS], why: "`A xuon B` says that B happened before A: both happened." },
  { name: "join.choice", join: [SERIES.orExactlyOne, SERIES.andOr], does: "possible", anchors: [CLAUSE_JOINS, "clause-sequence.md#clause-sequence", WHOLE_LIST], why: "`xel` and `xen` say that exactly one of the clauses holds and `xael` that at least one does, never which: `xel xal` is *may*." },
  { name: "join.neither", join: [SERIES.not], does: "denied", anchors: [CLAUSE_JOINS, "joins.md#negation-u"], why: "A `u` join denies each item in its list: neither clause holds." },
  { name: "join.neither.group", join: [SERIES.not], group: true, does: "unsaid", anchors: [CLAUSE_JOINS, WHOLE_LIST], why: "A `u` join over a group denies it as a whole (*not both*), and does not say which clause fails." },
  { name: "join.rank", join: [SERIES.rankMore, SERIES.rankLess, SERIES.equalRank], does: "scoped", anchors: [CLAUSE_FORMS, CLAUSE_JOINS, "comparative-arity.md#covarying"], why: "A rank join says which clause comes first in priority, or that two amounts go together: the claim is about their rank." },
];

/** The row for who puts a content forward. */
function tellerRow(teller: Teller): Extract<ContentRow, { teller: Teller }> {
  for (const row of CONTENT) if ("teller" in row && row.teller === teller) return row;
  throw new Error(`standing: no content row for the teller ${teller}`);
}

/** The row for how a stand-in's vowels put its content forward; a `part` row only where the content is not `whole`. */
function seriesRow(series: string | undefined, whole: boolean): Extract<ContentRow, { series: readonly Series[] }> {
  const rows = CONTENT.flatMap((row) => ("series" in row && row.series.some((s) => s === series) ? [row] : []));
  const row = rows.find((r) => !!r.part === !whole) ?? rows[0];
  invariant(row, `standing: no content row for the stand-in vowels ${series}`);
  return row;
}

/** The row for what a clause join says of a clause in it; a `group` row only where the clause is in a group the join holds. */
function joinRow(list: ClauseList, group: boolean): Extract<ContentRow, { join: readonly Series[] }> {
  const { series, ending } = list.values;
  const rows = CONTENT.flatMap((row) => ("join" in row && row.join.some((s) => s === series) && (row.ending === undefined || row.ending === ending) ? [row] : []));
  const row = rows.find((r) => !!r.group === group) ?? rows[0];
  invariant(row, `standing: no content row for the clause join ${series} ${ending}`);
  return row;
}

/** A step on the telling as it stands for the content: a denied telling leaves it `unsaid`. */
function heldStep(step: Step): Step {
  if (step.kind !== "mode") return step;
  for (const row of CONTENT) if ("telling" in row && row.telling === step.mode) return { ...step, mode: row.does, row };
  return step;
}

/**
 * Families with no row: what such a frame does is not stated, so it is `unclassified`. `unknown` is a word with no
 * reading; `bar` waits for a page to say what a bar does to the claim.
 */
export const NO_ROW: Readonly<Partial<Record<FrameFamily, string>>> = {
  unknown: "a word with no reading: never asserted",
  bar: "no page states what a bar does to the claim it sits in",
};

/** The standing row that holds a frame in a place, if one does. */
export function standingRow(frame: Frame, reading: Reading, place: Place = "own"): StandingRow | undefined {
  return STANDING.find(
    (row) => row.family === frame.family && (row.key === undefined || row.key === frame.key) && (row.place ?? "own") === place && (!row.when || row.when(frame, reading)),
  );
}

// ── Steps ───────────────────────────────────────────────────────────────────

const depthOf = (reading: Reading): number => reading.id.split("/").length - 1;

/** Frames in scope order (`reading.order`), outer first; frames no pair orders keep their path order. */
function scopeOrder(frames: readonly Frame[], reading: Reading): Frame[] {
  const rest = [...frames];
  const out: Frame[] = [];
  while (rest.length) {
    const at = rest.findIndex((f) => !reading.order.some((o) => o.under === f && o.over !== f && rest.includes(o.over)));
    out.push(rest.splice(Math.max(at, 0), 1)[0]!);
  }
  return out;
}

/**
 * The ability on a verbless claim's one predicate word (`zalazun gwuzaruyoxam.`, `zalazun wodaxam gwuzaruyom.`): it
 * covers the classification, as the vowel in a verb covers its act (can-and-cant.md#can-xa). The normal reading gives
 * `oda` on `/w/` the built vowel's frame, and a plain quality's ability is its verb's (`zazozon gozuyexal.`,
 * `zazozon wodaxal gozuyel.`), which {@link verbFrames} reads.
 */
function predicateFrames(reading: Reading): Frame[] {
  const [word] = reading.claim.predicate;
  if (reading.claim.predicate.length !== 1 || word?.kind !== "thing" || word.details.length !== 1) return [];
  return (word.details[0]!.frames ?? []).filter((f) => f.key === "xFamily:ability");
}

/**
 * The frames on the claim's verb term: a `u` verb list's denial first, then what each verb word carries (an ability).
 * With no verb, the ability built into the claim's one predicate word ({@link predicateFrames}).
 */
function verbFrames(reading: Reading): Frame[] {
  const verb = reading.claim.verb;
  if (!verb) return predicateFrames(reading);
  const own = "frames" in verb ? (verb.frames ?? []) : [];
  const members = verb.kind === "list" ? verb.members.flatMap((m) => ("frames" in m ? (m.frames ?? []) : [])) : [];
  return [...own, ...members];
}

/**
 * The link from a telling to its content when the next reading hangs in it as one: the sentence after a verb in `-rn`, or
 * a clause filling a role of its own (word-reach.md#boxes, a dependent). Not a frame's content (a hinge's condition), a
 * clause nested deeper in a term (an object or relative clause), nor a member of a clause join.
 */
function contentLink(telling: Reading, via: Via | undefined, next: Reading): Link | undefined {
  const { claim } = telling;
  const term = via?.term;
  const inRole = term?.kind === "clause" && term.reading === next && Object.values(claim.roles).includes(term);
  if (!inRole && verbContent(claim)?.content?.[0] !== next) return undefined;
  const link = telling.links.find((l) => l.kind === "standIn" && l.to === next.id);
  invariant(link, `standing: the content ${next.id} has no stand-in link from ${telling.id}`);
  return link;
}

type ClauseList = Extract<Term, { kind: "list" }>;

/** The clause lists of `term` that hold the clause `next`, outermost first; none when it is in no clause join there. */
function joinsAround(term: Term | undefined, next: Reading): ClauseList[] {
  if (term?.kind !== "list") return [];
  for (const member of term.members) {
    if (member.kind === "clause" && member.reading === next) return [term];
    const inner = joinsAround(member, next);
    if (inner.length) return [term, ...inner];
  }
  return [];
}

/** What a reading's clause join says of the clause `next` in it (joins.md#clause-joins): the outermost list's step first. */
function joinSteps(reading: Reading, next: Reading): Step[] {
  const lists = joinsAround(reading.claim.clauses, next);
  return lists.flatMap((list, i): Step[] => {
    const row = joinRow(list, i < lists.length - 1);
    return row.does === "transparent" ? [] : [{ kind: "mode", mode: row.does, reading, row }];
  });
}

/** The speaker alone, as a claim's `/z/`: `zuwen`, not a group, a described or a framed one. */
export const speakerAlone = (z: Term | undefined): boolean => z?.kind === "speaker" && !z.values?.["plural"] && !z.details?.length && !z.frames?.length;

/** The frames a sentence may carry and still be no more than its bare claim: a first mention, a standalone `/th/` join. */
const bareFrame = (frame: Frame): boolean => frame.key === "slot:newMember" || /^joinSeries:\w+:standalone$/.test(frame.key);

/**
 * A binder frame that an earlier clause of a join passes on (joins.md#everything-ua): it reaches to the end of its
 * sentence, and the later clause holds no copy of its list. The first clause's frame, which holds it.
 */
function binderOf(frame: Frame, outer: Reading | undefined): Frame | undefined {
  if (frame.family !== "binder" || frame.hosted) return undefined;
  const clauses = (term: Term | undefined): Reading[] => (term?.kind === "clause" ? [term.reading] : term?.kind === "list" ? term.members.flatMap(clauses) : []);
  return clauses(outer?.claim.clauses).flatMap((r) => r.frames).find((f) => f.family === "binder" && f.hosted && f.words[0] === frame.words[0]);
}

/** Whether a pronoun in `reading` is bound to the list on `binder`: to its join word, an item, or the kind after it. */
function pointsAt(reading: Reading, binder: Frame): boolean {
  const list = binder.hosted;
  if (list?.kind !== "list") return true;
  const words = [list.join, ...(list.sharedDetails ?? []).flatMap((d) => d.words), ...list.members.map((m) => ("head" in m ? m.head : undefined))];
  const bound = antecedentWords(reading);
  return words.some((w) => w?.at !== undefined && bound.has(w.at));
}

/**
 * The step of a frame on the claim's own reading. A binder an earlier clause passes on ({@link binderOf}) does here what
 * it does there when a word of this clause points at one of its members (`zuam godozel vowurol xam zogozer vehohel.`),
 * and nothing when none does: *no dog walks, and Alazun sits* says that Alazun sits.
 */
function ownStep(frame: Frame, reading: Reading, outer: Reading | undefined): Step | undefined {
  const binder = binderOf(frame, outer);
  if (!binder) return stepOf(frame, reading, "own");
  return pointsAt(reading, binder) ? stepOf(binder, reading, "own") : undefined;
}

function stepOf(frame: Frame, reading: Reading, place: Place): Step | undefined {
  const row = standingRow(frame, reading, place);
  if (!row) return { kind: "unclassified", frame, reading, place };
  if (row.does === "transparent") return undefined;
  if (row.does === "told" || row.does === "view") {
    const party = row.does === "view" ? frame.party : place === "own" ? frame.hosted : undefined;
    return { kind: "owner", owner: row.does, ...(party ? { party } : {}), frame, reading, row };
  }
  return { kind: "mode", mode: row.does, frame, reading, row };
}

/** Whether a content is no more than its bare claim, and the claim the path ends at. */
const bareContent = (rest: FramePath): boolean => {
  const [content] = rest.readings;
  return rest.readings.length === 1 && !rest.stanceLists.length && !!content && content.frames.every(bareFrame);
};

/** The steps after the innermost quote's: those that hold a telling back from whoever says its words. */
function sinceQuote(steps: readonly Step[]): readonly Step[] {
  const at = steps.map((s) => s.kind === "owner" && s.frame?.family === "quote").lastIndexOf(true);
  return steps.slice(at + 1);
}

/**
 * What a telling does to its content: who puts it forward, then how. The act is the speaker's own when `zuwen` makes it
 * and nothing holds the telling back; inside a quote *I* is the quoted person (here-there.md#deixis), who makes it there.
 */
function contentSteps(held: readonly Step[], reading: Reading, link: Link, rest: FramePath): Step[] {
  const { claim } = reading;
  const word = link.words[0];
  const named = link.values?.["ending"] === ENDING.standInNamed;
  const onVerb = named && claim.verb?.kind === "thing" && claim.verb.head === word;
  const teller: Teller = !named ? "role" : !onVerb ? "noun" : speakerAlone(claim.roles.subject) && !sinceQuote(held).length ? "own" : "report";
  const who = tellerRow(teller);
  const how = seriesRow(link.values?.["series"], bareContent(rest));
  const steps: Step[] = [];
  if (who.does !== "transparent") {
    // The content filling the subject role has no doer: *it is important that …*.
    const subject = claim.roles.subject;
    const isContent = subject?.kind === "clause" || (!!subject && "word" in subject && subject.word === word);
    const party = teller === "noun" || isContent ? undefined : subject;
    const act = who.does === "act" ? (claim.verb ?? claim.predicate[0]) : undefined;
    steps.push({ kind: "owner", owner: who.does, ...(party ? { party } : {}), ...(act ? { act } : {}), link, reading, row: who });
  }
  if (how.does !== "transparent") steps.push({ kind: "mode", mode: how.does, link, reading, row: how });
  return steps;
}

/** The path cut at its innermost content: the telling's own path, its link, and the path from the content on. */
function splitAtContent(path: FramePath): { telling: FramePath; link: Link; rest: FramePath } | undefined {
  for (let i = path.readings.length - 2; i >= 0; i--) {
    const link = contentLink(path.readings[i]!, path.via[i], path.readings[i + 1]!);
    if (!link) continue;
    const readings = path.readings.slice(0, i + 1);
    const outer = new Set(readings);
    const unsettled = readings.flatMap((r) => r.unordered);
    const stanceLists = readings.flatMap((r) => r.stanceLists ?? []);
    const { stoodFor, ...inner } = path;
    return {
      telling: { readings, via: path.via.slice(0, i), frames: path.frames.filter((pf) => outer.has(pf.reading)), stanceLists, unsettled, ...(stoodFor ? { stoodFor } : {}) },
      link,
      rest: {
        ...inner,
        readings: path.readings.slice(i + 1),
        via: path.via.slice(i + 1),
        frames: path.frames.filter((pf) => !outer.has(pf.reading)),
        stanceLists: path.stanceLists.filter((l) => !stanceLists.includes(l)),
        unsettled: path.unsettled.filter((pair) => !unsettled.includes(pair)),
      },
    };
  }
  return path.stoodFor && { telling: path.stoodFor.path, link: path.stoodFor.link, rest: path };
}

/**
 * What a hinge or a channel does to its clause past a period (`thohem blarl. zodozel vodozel.`): what it does to one in
 * its own sentence (sentence-linkers.md#past-a-period), its `content` place, after the other frames of its reading that
 * reach into a dependent.
 */
function groundsSteps(telling: FramePath, reading: Reading, frame: Frame): Step[] {
  const outer = telling.readings.length > 1 ? standingOf(telling) : [];
  const own = scopeOrder(telling.frames.filter((pf) => pf.reading === reading).map((pf) => pf.frame), reading);
  const steps = own.map((f): Step | undefined => {
    if (f === frame) return stepOf(f, reading, "content");
    return crosses("standInDependent", f.family === "holder" ? "holder" : "outerFrames", "nesting") ? stepOf(f, reading, "own") : undefined;
  });
  return [...outer, ...steps.filter((s) => s !== undefined)];
}

/**
 * The steps of a frame path, outermost first. A content (`darl`, `varn`, …) takes its telling's own steps first, since a
 * telling only wanted, asked or reported passes nothing on, a denied one leaving its content `unsaid`; then the
 * telling's {@link CONTENT} rows; then the steps from the content on ({@link frameSteps}).
 */
export function standingOf(path: FramePath): Step[] {
  const byId = new Map([...path.readings, ...path.frames.map((pf) => pf.reading)].map((r) => [r.id, r]));
  const cut = splitAtContent(path);
  if (!cut) return frameSteps(path, byId);
  const reading = cut.telling.readings[cut.telling.readings.length - 1]!;
  if (cut.link.frame) return [...groundsSteps(cut.telling, reading, cut.link.frame), ...frameSteps(cut.rest, byId)];
  const held = standingOf(cut.telling).map(heldStep);
  return [...held, ...contentSteps(held, reading, cut.link, cut.rest), ...frameSteps(cut.rest, byId)];
}

/**
 * The steps the frames of a path with no content on it give, outermost first: each pair no rule orders, then for each
 * reading the frames that govern the claim at the end, in scope order. The claim's own reading gives every frame on it
 * (its own, carried, list and island frames) and the frames on its verb term (a `vul` verb list is denied, an ability
 * built into the verb possible). An outer reading gives the frame the next reading hangs from, in its `content` place,
 * and its other frames only where every boundary down to the claim passes them by nesting (interpreter.md#boundaries:
 * `outerFrames`, and `holder` for a holder), then what its clause join says of the next reading ({@link joinSteps}). A transparent frame gives no step; a frame no row holds gives an
 * `unclassified` step.
 */
function frameSteps(path: FramePath, byId: ReadonlyMap<ReadingId, Reading>): Step[] {
  const claim = path.readings[path.readings.length - 1];
  const steps: Step[] = path.unsettled.map((pair): Step => ({ kind: "unsettled", pair }));
  if (!claim) return steps;
  const outer = new Set(path.readings.slice(0, -1));
  const kinds = nestedKinds(claim, byId);
  const reaches = (reading: Reading, column: BoundaryColumn): boolean => kinds.slice(depthOf(reading)).every((kind) => crosses(kind, column, "nesting"));
  const groups = new Map<Reading, Frame[]>();
  for (const pf of path.frames) groups.set(pf.reading, [...(groups.get(pf.reading) ?? []), pf.frame]);
  path.readings.forEach((reading, i) => {
    const own = groups.get(reading) ?? [];
    if (outer.has(reading)) {
      const via = path.via[i]?.frame;
      for (const frame of scopeOrder(own, reading)) {
        if (frame === via) push(stepOf(frame, reading, "content"));
        else if (reaches(reading, frame.family === "holder" ? "holder" : "outerFrames")) push(stepOf(frame, reading, "own"));
      }
      steps.push(...joinSteps(reading, path.readings[i + 1]!));
      return;
    }
    const verb = verbFrames(reading).filter((f) => !own.includes(f));
    for (const frame of [...scopeOrder(own, reading), ...verb]) push(ownStep(frame, reading, path.readings[i - 1]));
  });
  for (const [reading, frames] of groups) {
    if (path.readings.includes(reading)) continue;
    for (const frame of scopeOrder(frames, reading)) push(stepOf(frame, reading, "own"));
  }
  return steps;

  function push(step: Step | undefined): void {
    if (step) steps.push(step);
  }
}

// ── Commitment ──────────────────────────────────────────────────────────────

/** Two parties are the same: one term, or two things with the same root. */
function sameParty(a: Term | undefined, b: Term | undefined): boolean {
  if (a === b) return true;
  return !!a && !!b && a.kind === "thing" && b.kind === "thing" && a.root === b.root;
}

function isOwner(step: Step, owner: Owner): boolean {
  if (step.kind !== "owner") return false;
  if (owner.frame) return step.frame === owner.frame;
  return step.owner === owner.kind && (owner.party === undefined || sameParty(step.party, owner.party));
}

/**
 * Whether an owner commits to the bare claim, from the steps of its path (the speaker when `owner` is absent). An
 * unsettled pair or an unclassified frame gives `no` for anyone. The speaker's reach starts at the first step; another
 * owner's at its own owner step, and only when nothing but other owner steps comes before it. In the owner's reach an
 * owner step (an `act` too) hands the rest on and gives `no`, `denied` flips, and any other mode gives `no`; with none of these the
 * answer is `yes`, or `denial` after an odd number of flips.
 */
export function commitment(steps: readonly Step[], owner?: Owner): Commitment {
  for (const step of steps) if (step.kind === "unsettled") return { value: "no", why: "unsettled", step, pair: step.pair };
  for (const step of steps) if (step.kind === "unclassified") return { value: "no", why: "unclassified", step };
  if (owner && !steps.some((step) => isOwner(step, owner))) return { value: "no", why: "absent" };
  let active = owner === undefined;
  const flips: Step[] = [];
  for (const step of steps) {
    if (!active) {
      if (isOwner(step, owner!)) active = true;
      else if (step.kind === "mode") return { value: "no", why: "mode", step };
      continue;
    }
    if (step.kind === "owner") return { value: "no", why: "owner", step };
    if (step.kind === "mode" && step.mode === "denied") flips.push(step);
    else if (step.kind === "mode") return { value: "no", why: "mode", step };
  }
  if (!active) return { value: "no", why: "absent" };
  return flips.length % 2 ? { value: "denial", by: flips } : { value: "yes" };
}

/**
 * Whether a path calls for the act at its end, or against it: an act that ought to happen for a sake
 * (ought-for-a-sake.md#prescription-the-ought-this-act-for-this-sake) or a command
 * (speech-moves.md#speech-act-statement-question-command), with nothing before it. A denial of the act turns it round
 * (`valewul vul dohol thawethem`), as does an act word or a stand-in on `u`, which prohibits. An *ought* on a command is
 * the speaker's own remark on it (for-a-sake.md#whose-stake) and leaves it a command. Undefined for a denied, asked or
 * reported *ought*, and for any other step.
 */
export function calledFor(steps: readonly Step[]): "for" | "against" | undefined {
  const [first, ...after] = steps;
  if (first?.kind !== "mode" || (first.mode !== "ought" && first.mode !== "directed")) return undefined;
  const [next] = after;
  const rest = first.mode === "directed" && next?.kind === "mode" && next.mode === "ought" ? after.slice(1) : after;
  if (!rest.every((step) => step.kind === "mode" && step.mode === "denied")) return undefined;
  const prohibits = first.mode === "directed" && (first.link ?? first.frame)?.values?.["series"] === SERIES.not;
  return (rest.length % 2 === 1) !== prohibits ? "against" : "for";
}

/**
 * What a reply to a whole sentence does with it: `yes` holds it, `no` says no to it and to no one claim in it. A firm
 * polar word (`yaol`, `yuol`, polar-inventory.md#the-six-polar-words), or `zuwen` and a verb in `-rn` with the sentence
 * as its object (`zuwen vaorn darth`, stand-in-roles.md#speech-act-verbs); each does what the {@link CONTENT} row of its
 * vowels does to a content. `to` is the sentence. Undefined for a reply that is only asked, wanted or reported, for a soft
 * or provisional yes, and for any other reading.
 */
export function replyTo(path: FramePath): { says: "yes" | "no"; to: ReadingId } | undefined {
  const reading = path.readings[path.readings.length - 1];
  if (!reading || commitment(standingOf(path)).value !== "yes") return undefined;
  const { verb, roles } = reading.claim;
  for (const link of reading.links) {
    if (!link.to) continue;
    let series: string | undefined;
    if (link.kind === "polar" && link.values?.["ending"] === ENDING.concrete) series = link.values["series"];
    else if (link.kind === "standInBack" && verb?.kind === "thing" && verb.values?.["ending"] === ENDING.standInNamed && speakerAlone(roles.subject)) {
      if (roles.object && "word" in roles.object && link.words.includes(roles.object.word)) series = verb.values["series"];
    }
    if (series === undefined) continue;
    const row = CONTENT.find((r) => "series" in r && r.series.some((s) => s === series));
    if (row?.does === "transparent") return { says: "yes", to: link.to };
    if (row?.does === "denied") return { says: "no", to: link.to };
  }
  return undefined;
}

/**
 * A plain match: its path has no step (every frame on it is transparent, no unsettled pair), and it went through no
 * switch (an `infer` or `widen` match is not the claim as said). The loop's default verdict counts only these.
 */
export function plain(match: Match): boolean {
  return match.switches.length === 0 && match.unsettled.length === 0 && standingOf(match.path).length === 0;
}

/** The root of an attitude about something still open (`theguyom` *hopefully*, `thevemem` *I doubt*), which claims nothing; undefined for any other frame. */
export function openAttitude(f: Frame | undefined): string | undefined {
  const { root, ending, built } = f?.values ?? {};
  return f?.key === "slot:stance" && built === undefined && openAttitudeRoot(root, ending) ? root : undefined;
}
