/**
 * The clause body's order as named positions (clause.md, speech-moves.md#act-word-order): the statement order, the
 * verb-first order a question or command sets, and the opening positions before the body. Each position names the page
 * that places it. `bodyPieces` (claim.ts) fills the core positions and a `BODY_PIECES` entry (`pieceEntry`, body-*.ts)
 * fills each other one from the {@link BodyContext}; the body is the positions joined in the order here.
 *
 * This file imports nothing but types, so a piece file that imports it closes no cycle with `claim.ts`.
 */
import type { ActOrder } from "./acts.js";
import type { DetailWriters, PlacedDetails } from "./details.js";
import type { FrameSlots } from "./frames.js";
import type { ListStyle } from "./lists.js";
import type { ClassifyTables } from "../parse/classify.js";
import type { MeaningLink, MeaningTerm } from "./meaning.js";
import type { assignedTags } from "./tags.js";
import type { LeafFront } from "../forms/leaf-front.js";

/** Each body position, with the page that places it. */
export const BODY_POSITIONS = {
  /** Frames that cover a frame whose own place is later. */
  early: "clause.md#which-covers-which",
  /** Details that host a fill-ask blank, first with the word they complete. */
  askedFirst: "questions.md#fill-ask",
  /** A question's first role group, or a fill-ask's blank role. */
  lead: "speech-moves.md#act-word-order",
  /** The predicate, first when it holds the fill-ask blank and no role does. */
  blankPredicate: "questions.md#fill-ask",
  /** Adverbs and hosted relations on a claim whose verb is a list, before the subject, where they cover every joined verb. */
  detailsFront: "verb-and-stance-joins.md#vp-clause-forms",
  /** The `z` and `d` roles, in the order their frames cover each other. */
  before: "clause.md#extra-nouns",
  /** Frames a framed noun covers that cover a frame whose own place is later, right after the framed nouns. */
  framedEarly: "clause.md#which-covers-which",
  /** The stance words after the framed nouns that cover them. */
  late: "clause.md#stance-th",
  /** The first of two extra-noun hooks. */
  detailsLead: "ranges.md#ranges",
  /** Adverbs and hosted relations, right before the verb. */
  detailsBefore: "clause.md#adverbs-h",
  verb: "speech-moves.md#act-word-order",
  /** The predicate, with a same-role hook after its first `/ɡ/` word (hooks.md#rather). */
  predicate: "predication.md#property-is-adj",
  /** The `b` role. */
  after: "clause.md#extra-nouns",
  /** Extra-noun hooks, after the plain extra nouns. */
  detailsAfter: "clause.md#extra-nouns",
  /** A restrictor and its occasions, where no other `/h/` word stands right before them. */
  restrictors: "restrictors.md#only-when-never-hal",
  /** Point-back hooks. */
  resumes: "in-clause-hooks.md#hook-resume",
  /** Time hinges. */
  detailHinges: "dependents.md#time-hinges",
  /** The hinges, after the outcome. */
  hinges: "causation.md#if",
  says: "permission-consent.md#say-words",
  /** A contrary-to zone. */
  zones: "contrary-to.md#contrary-to-stance",
  /** The stance list, last in the body. */
  stanceList: "verb-and-stance-joins.md#stance-joins",
  /** A channel with grounds, whose `blarl` ends the body. */
  grounds: "evidentiality.md#evidence-clause",
  /** The clause a stand-in word hosts, after the body; the stand-in word ends the body (hooks.md#extra-noun). */
  standInClause: "dependents.md#dependent-clauses",
} as const;

/** A named body position. */
export type BodyPosition = keyof typeof BODY_POSITIONS;

/** The statement order (clause.md): the verb late, the `b` role after it. */
export const STATEMENT_ORDER: readonly BodyPosition[] = ["early", "askedFirst", "lead", "blankPredicate", "detailsFront", "before", "framedEarly", "late", "detailsLead", "detailsBefore", "verb", "predicate", "after", "detailsAfter", "restrictors", "resumes", "detailHinges", "hinges", "says", "zones", "stanceList", "grounds", "standInClause"];

/**
 * The verb-first order (speech-moves.md#act-word-order): a question's first role group or nothing, the verb and the
 * `b` role, a restrictor right after them, then the rest. No `blankPredicate`: a fill-ask keeps the statement order.
 */
export const VERB_FIRST_ORDER: readonly BodyPosition[] = ["early", "askedFirst", "lead", "verb", "after", "restrictors", "detailsFront", "before", "framedEarly", "late", "detailsLead", "detailsBefore", "predicate", "detailsAfter", "resumes", "detailHinges", "hinges", "says", "zones", "stanceList", "grounds", "standInClause"];

/**
 * Where a position's words go next when the line that puts them there reads back as another reading
 * (docs/meta/realizer.md#canonical-choices): each position's fallbacks, in the order `realize` tries them, with the page
 * that allows the word there. The place a row's `preferSlot` names is always tried first (placement.ts). No fallback
 * is the stand-in clause or after it. `behind` names later positions whose words may go along, in front of the moved
 * words, where the moved words alone would attach to the phrase before them; `behindPage` allows those words there.
 */
export const PLACEMENT_FALLBACKS: Readonly<Partial<Record<BodyPosition, { to: readonly BodyPosition[]; page: string; behind?: readonly BodyPosition[]; behindPage?: string }>>> = {
  /** An adverb after the verb, as after a rank join's list, where an `/h/` word is the list's SHARED scale (rank-joins.md#rank-joins). */
  detailsBefore: { to: ["detailsAfter"], page: "clause.md#adverbs-h" },
  /** A stance word last in the body, as after a rank join's list, where a `/th/` word is the list's SHARED word. */
  late: { to: ["stanceList"], page: "clause.md#stance-th" },
  /**
   * The predicate before the verb: a `/ɡ/` word right after the verb has no reading. Right after a noun it would describe
   * the noun, so a point-back hook, which may stand right before the predicate, goes between them, after the extra-noun
   * hook whose landmark it may point to (`zodozel gragel ar grazal vowurol`).
   */
  predicate: { to: ["detailsBefore"], page: "predication.md#property-is-adj", behind: ["detailsAfter", "resumes"], behindPage: "in-clause-hooks.md#hook-resume" },
  /** An extra-noun hook first in the body, as a titled `-n` hook with nothing before it, which after a unit titles that unit. */
  detailsAfter: { to: ["detailsFront"], page: "hooks.md#discourse-hooks" },
};

/** Each opening position, up to and including the body, with the page that places it. */
export const OPENING_POSITIONS = {
  /** Calls and reactions, the opening `/y/` words. */
  opening: "speech-moves.md#speech-act-statement-question-command",
  /** Discourse hooks, right before the first act word. */
  front: "firm-soft.md#firm-or-soft-act",
  actWords: "speech-moves.md#act-word-order",
  /** Polar words, after the act words. */
  polar: "questions.md#polar-particle",
  /** The sentence's one `/x/` word, starting the body after the `/y/` turn words and a fronted discourse hook: a sentence linker, or a topic word (topic.md#topic). */
  linker: "sentence-linkers.md#sentence-linkers",
  body: "clause.md",
} as const;

/** A named opening position. */
export type OpeningPosition = keyof typeof OPENING_POSITIONS;

/** The opening order: the calls and reactions, a discourse hook, the act words, polar words, the sentence's one `/x/` word (a sentence linker or a topic word), then the body. */
export const OPENING_ORDER: readonly OpeningPosition[] = ["opening", "front", "actWords", "polar", "linker", "body"];

/** The links the claim writes as words, and the list style its tags and *respectively* give. */
export type LinkWords = {
  /** Discourse hooks, at the left edge right before the first act word. */
  front: string[];
  /** Point-back hooks, extra nouns after the verb. */
  resumes: string[];
  /** Polar words, after the act words and before the body. */
  polar: string[];
  /** The sentence's `/x/` word, starting the body: a sentence linker, or a topic word with its mention marker. */
  linkers: string[];
  /** The assigning tags, by the term each names. */
  tags: ReturnType<typeof assignedTags>["tags"];
  style: ListStyle;
};

/** A link's kind, the key of `LINK_REALIZERS`. */
export type LinkKind = MeaningLink["kind"];

/**
 * Writes one link of its kind into the link words: true when it wrote it, or when reading the realized sentence makes
 * the link again with no word of its own; false when it has no rule for it, which files the link as a `noRule` gap.
 */
export type LinkRealizer = (link: MeaningLink, words: Pick<LinkWords, "front" | "resumes" | "polar" | "linkers">, tables: ClassifyTables) => boolean;

/**
 * What the body's pieces read, built by `bodyPieces` in the order a part's gap is found in (stance words, hinges, say
 * words, the early frames, the details, the asked details, then the roles, verb and predicate), so a piece is a pure read.
 */
export type BodyContext = {
  slots: FrameSlots;
  said: LinkWords;
  /** The pieces of the frames first in the body (frames-order.ts). */
  early: readonly string[];
  /** The pieces of the early frames a framed noun covers, right after the framed nouns (frames-order.ts). */
  framedEarly: readonly string[];
  /** The stance words after the roles (frames-stance.ts). */
  late: readonly string[];
  /** The hinges (frames-hinge.ts). */
  hinges: readonly string[];
  /** The say words (frames-say.ts). */
  says: readonly string[];
  /** The claim's details other than the asked ones and a restrictor's occasions. */
  details: PlacedDetails;
  /** The details before the subject of a verb list, which cover every joined verb (verb-and-stance-joins.md#vp-clause-forms); `details.before` then holds none of them. */
  front: readonly string[];
  /** The details that host a fill-ask blank. */
  asked: PlacedDetails;
  /** The phrase writers the details use, with the stand-in words. */
  writers: DetailWriters;
  /** Records the copied tone mark a written term carries, and returns its piece. */
  carrying: (term: MeaningTerm | undefined, piece: string) => string;
  /** The copied tone mark each written piece carries (tone-marks.md#showing-your-tone). */
  restMarks: Map<string, string>;
  /** A part's piece with the hooks attached after it, or one name with a named hook. */
  withAttached: (part: LeafFront, piece: string) => string[];
  /** The body order: the act word's, or the statement order for a fill-ask. */
  order: ActOrder;
};

/** A body piece: the words it writes in its position, read off the context. */
export type BodyPiece = (context: BodyContext) => readonly string[];
