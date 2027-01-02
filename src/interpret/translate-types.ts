/** Translator types and the wrap helpers (docs/meta/solver.md): what `translate` takes and returns. */
import type { VowelJob } from "../forms/vowel-parts.js";
import { match, type TermSite } from "./match.js";
import { splitAtom } from "./atom-text.js";
import type { ListTerm, StepLexicon } from "./steps.js";
import type { ConditionItems } from "./translate-condition-items.js";
import type { HookMark } from "./translate-phrase-hooks.js";
import { fillRule, intentionTerm, rowRules, sceneTerm, viewTerm } from "./translate-rows.js";
import type { LexWord } from "../parse/types.js";
import type { Claim, Detail, Frame, Link, Reading, ReadingId, Term } from "./types.js";

/** What a caller may pass `translate` beyond the log: lexicon tables, host switches, the fill job's blanks, the question. */
export type TranslateOptions = {
  /** The parser's lexicon tables: compound heads (`head/2` facts) come from them. Without them no `head` facts. */
  lexicon?: StepLexicon | undefined;
  /** Host switches written as `switch(Name).` facts: `widen` (compound to head), `defaults` (everyday defaults), `closed` (closed world). */
  switches?: Partial<Record<"widen" | "defaults" | "closed", boolean>>;
  /** R4c-9: the blanks the fill job reads (`blank` terms, or a listed blank's list). Only `fill` marks them used. */
  blanks?: ReadonlySet<object> | undefined;
  /**
   * The reading asked as a question (solve-questions.ts `prepare`, told by its force frame before the frame is stripped): under
   * NOTIONAL it asks inside the view its `supposition` link names (notional.md#notional-as-if-framing).
   */
  question?: ReadingId | undefined;
  /**
   * The reading a yes/no job asks (solve-questions.ts `prepare`), with an act word or without one: its own terms are
   * kept in `Translation.asked`, and its `uom` pair stays the asker's, in the notes (contrary-to.md#contrary-to-stance).
   */
  asked?: ReadingId | undefined;
  /**
   * Who asks the reading `asked` names, as the log names speakers: its *I* is that speaker's `sp(…)`, so *did I walk?*
   * asks about the asker's own turns. An {@link AskedTurn} asks it as that turn's: its *I*, *you* and *we* are that
   * turn's. Unset: the constant `speaker`, which is no turn's speaker.
   */
  asker?: string | AskedTurn | undefined;
};

/** The place in the log of the turn a question is asked in, when it asks a statement back in the statement's own turn. */
export type AskedTurn = { turn: number };

/**
 * A reading left out of the program, as an `unread` part is: the turn is `beyond` for a solver job. Reason `noRow`: a
 * frame or combination with no row; `unused`: every frame has a row, but the rows that ran left a part of the reading
 * unused (the accounting guard), listed in `unused`; `fragment` (R4c decision 5): a verbless list (`zobudal zuel.`), an offer or
 * a name rather than a claim, with no claim term (`construction` `fragment`, `key` the list's join frame). `dropped`: the
 * reading is in the program, and `unused` names the one part of it that is not (`droppedParts`); {@link leftWhole} tells it.
 */
export type LeftOut = { reading: ReadingId; construction: string; key?: string | undefined; reason: string; unused?: string[] };

/** Whether a `left` line says a whole reading is out of the program, and not only a part of one that is in it (`dropped`). */
export const leftWhole = (left: LeftOut): boolean => left.reason !== "dropped";

/**
 * A part of a reading a row must use, or the reading is left out (the accounting guard): a frame (with the frames held
 * inside it), a link, a SHARED detail after a join, a blank, and a list the matcher reads members of (`claimMemberLists`).
 */
export type Part = { kind: "frame" | "hedge" | "link" | "grade" | "shared" | "blank" | "list"; of: object; reading: ReadingId; key: string; text: string };

/**
 * A frame the program does not encode but a reply may mention (R1-9: standalone `thul` leaves the claim untouched), a
 * detail (R4c-1: a `/w/` degree on a superlative's scale), or a link that adds no term (R4d: a sentence linker, a topic
 * word, a tag, a discourse hook, a polar word); a linker's note is `linker(Word, To)`, its words and the reading it points to.
 */
export type Note = { reading: ReadingId; frame: Frame | Detail | LinkNote };

/** A link as a note: its classification key doubles as the construction a reply names. */
export type LinkNote = Link & { construction: string };

/**
 * R4d: the links a reading's rows used with no term of their own, a polar word's verdict, *therefore*'s prior reading, and
 * the reading a withdrawing hook takes back (O-2).
 */
export type Talk = { used: Link[]; answer?: { to: Reading; sign: 1 | -1; /** The view or scene the answered sentence is said in. */ view?: Wrap | undefined }; therefore?: ReadingId; withdraws?: ReadingId };

/**
 * A term in the program and the claim it stands for: the matcher's input for a question asked of the answer set. A slot
 * whose claim no line of the program writes (an item of a whole-list denial, row 4) has the claim's term as `text`, and so
 * has a hinge's (`caseLines`, translate-facts.ts).
 * `also`: the claims of later readings that give the same term, since a term leaves out what its details add
 * (`sourcesOf`, solve-marks.ts, gives those that hold).
 */
export type TermSource = { reading: ReadingId; claim: Claim; text?: string; also?: TermSource[] };

/**
 * What a group (b) reading's claim is wrapped in (docs/meta/solver.md): a holder's view, `view(H, T)`, or a say word,
 * `say(Who, Part, Reach, Answer, Ending, T)` with `to(X)` as a seventh argument for pair reach `e` on `z` / `d` / `b`, or an
 * intention (rows 56 and 57): `plan(T)`, `want(T)` or `decision(T)` for your own, `plan(H, T)` for a holder's, or your
 * attitude about something still open (row 54): `feels(Root, T)`, the root the feeling's.
 */
export type Wrap =
  | { kind: "view"; holder: string; may?: boolean; say?: SayWrap | undefined; /** Row 70: the imagined scene the holder's view covers, its supposition's holder `notional(Id)`. */ scene?: string }
  | { kind: "intention"; name: string; holder?: string }
  | { kind: "attitude"; root: string }
  | { kind: "ability"; vowel: VowelJob; /** Row 61: the reading whose unnamed activity a resumed `oda` word names again. */ activity?: string }
  | { kind: "climate"; name: "residue" | "former" }
  | { kind: "phase"; name: PhaseName }
  | SayWrap;

/** Row 72: the stage a phase word names (already-still-yet.md#stage-of-change), as its term is written. */
export type PhaseName = "already" | "still" | "nolonger" | "notyet";

/** A say word's wrap. */
export type SayWrap = { kind: "say"; who: string; part: string; reach: VowelJob; answer: VowelJob; ending: string; to?: string | undefined };

/** The say word in a wrap: the wrap itself, or one a holder's view holds (R4a-13). */
export function sayOf(wrap: Wrap | undefined): SayWrap | undefined {
  return wrap?.kind === "say" ? wrap : wrap?.kind === "view" ? wrap.say : undefined;
}

/** Row 56's rule, your intention over the claim: `holds(W(T)) :- on(Id).` */
const OWN_INTENTION = rowRules(56)[0]!;

/** Row 54's rule, your attitude about something still open over the claim: `holds(feels(Root, T)) :- on(Id).` */
const OPEN_ATTITUDE = rowRules(54, "open")[0]!;

/** Row 61's term rule, an ability over the claim: `holds(able(V, T)) :- on(Id).` */
const ABILITY = rowRules(61, "term")[0]!;

/** Rows 67 and 68's rules, RESIDUE's and FORMER's term over the claim: `holds(residue(T)) :- on(Id).`, `holds(former(T)) :- on(Id).` */
const CLIMATE = { residue: rowRules(67)[0]!, former: rowRules(68)[0]! };

/** Row 72's rules, a stage's term over the claim: `holds(already(T)) :- on(Id).` and the like, one per stage. */
const PHASE: Record<PhaseName, ReturnType<typeof rowRules>[number]> = { already: rowRules(72, "already")[0]!, still: rowRules(72, "still")[0]!, nolonger: rowRules(72, "nolonger")[0]!, notyet: rowRules(72, "notyet")[0]! };

/** `T` of a denied term `neg(T)`, or undefined for any other term. */
function deniedTerm(term: string): string | undefined {
  const { name, args } = splitAtom(term);
  return name === "neg" && args.length === 1 ? args[0] : undefined;
}

/** A claim term inside its wrap, as the program writes it. */
export function wrapText(wrap: Wrap | undefined, inner: string): string {
  if (!wrap) return inner;
  // Holders row 1 and R3-6 (the holder's own MAY, a term inside the view), from the holder's rows.
  // Row 70: a holder's view of an imagined scene, `view(H, view(notional(Id), T))`, from the holder over notional pair.
  if (wrap.kind === "view" && wrap.scene && !wrap.may) return sceneTerm(wrap.holder, wrap.scene, wrapText(wrap.say, inner));
  if (wrap.kind === "view") return wrap.may ? viewTerm(wrap.holder, inner, true) : viewTerm(wrap.holder, wrapText(wrap.say, inner));
  // Rows 56 and 57: your intention, `W(T)`, and a holder's, from the holder over intention pair.
  if (wrap.kind === "intention") return wrap.holder ? intentionTerm(wrap.name, wrap.holder, inner) : fillRule(OWN_INTENTION, { values: { W: wrap.name, T: inner } }).head;
  // Row 54: an attitude about something still open, `feels(Root, T)`.
  if (wrap.kind === "attitude") return fillRule(OPEN_ATTITUDE, { values: { Root: wrap.root, T: inner } }).head;
  // Row 61: an ability, `able(V, T)`. The vowel is inside the denied word (`vozuyexal vul`), so its denial covers the
  // ability, `neg(able(V, T))`, where a holder's or a say word's is inside the wrap.
  if (wrap.kind === "ability") {
    const act = deniedTerm(inner);
    const able = fillRule(ABILITY, { values: { V: wrap.vowel, T: act ?? inner } }).head;
    return act === undefined ? able : `neg(${able})`;
  }
  // Rows 67 and 68: RESIDUE, `residue(T)`, and FORMER, `former(T)`.
  if (wrap.kind === "climate") return fillRule(CLIMATE[wrap.name], { values: { T: inner } }).head;
  // Row 72: a stage of change, `already(T)`, `still(T)`, `nolonger(T)` or `notyet(T)`.
  if (wrap.kind === "phase") return fillRule(PHASE[wrap.name], { values: { T: inner } }).head;
  return `say(${wrap.who},${wrap.part},${wrap.reach},${wrap.answer},${wrap.ending},${inner}${wrap.to ? `,${wrap.to}` : ""})`;
}

/** The claim term inside an atom with this wrap, or undefined when the atom has another wrap or none. */
export function unwrapText(wrap: Wrap, atom: string): string | undefined {
  const denied = wrap.kind === "ability" ? deniedTerm(atom) : undefined;
  if (denied !== undefined) {
    const act = unwrapText(wrap, denied);
    return act === undefined ? undefined : `neg(${act})`;
  }
  const [before, after] = wrapText(wrap, "\u0000").split("\u0000") as [string, string];
  return atom.length > before.length + after.length && atom.startsWith(before) && atom.endsWith(after) ? atom.slice(before.length, atom.length - after.length) : undefined;
}

/**
 * R4e-1: a conditional term, `if(c(Id), o(Id))`, `onlyif(..)` or `iff(..)` (`neg(o(Id))` for a denied outcome, `neg(c(Id))` for *unless*, `negCond`), keyed by
 * its bare text. `denied`: the reading claims `neg(T)` (R4e-3). `may` (R4e-6): MAY on the condition, `if(may(c(Id)), o(Id))`,
 * or under the hinge, `if(c(Id), may(o(Id)))`; a conditional meets only one with the same wrapper. `every`: a universal's
 * template, which claims the conditional of each member of a kind; it meets only a template, never a member's own.
 * `there`: a noun's (`zerulal gohem blugalal`), whose two sides each say that there is such a thing, which no term denies.
 */
export type Conditional = { reading: ReadingId; name: "if" | "onlyif" | "iff"; id: string; negOut: boolean; denied: boolean; negCond?: true; may?: "cond" | "out"; every?: EveryTemplate; there?: true };

/** A universal hinge's template: each set it runs over, by the outcome's role that holds it, with its kind and the members a hook leaves out, and its two claims, which have no slots of their own. */
export type EveryTemplate = { sets: { role: string; kind: string | undefined; except: string[] }[]; cond: TermSource; items: readonly TermSource[]; out: TermSource };

/** What ends the id of the answer a reading gives before its body ({@link answerId}). */
const ANSWER = "+answer";

/**
 * The id of the *yes* or *no* that a reading `id` gives before a body of its own (`yaol zazozor vowurol.`), which is a
 * claim beside the body's: with its own id its words, its marks and its new nouns are never taken for the body's. It is a
 * first step of its own, so whatever is nested in the answer is under it. It holds where the reading does.
 */
export const answerId = (id: ReadingId): ReadingId => `${id}${ANSWER}`;

/** The reading a claim in the program is of, from the id its rules have: an answer's ({@link answerId}) is the reading that gives it. */
export const readingOf = (id: ReadingId): ReadingId => (id.endsWith(ANSWER) ? id.slice(0, -ANSWER.length) : id);

/** The ids a reading's claims can have in the program, in the order it says them: its answer's, and its own. */
export const claimIds = (id: ReadingId): ReadingId[] => [answerId(id), id];

/** What `translate` writes for a log: the Clingo program, the readings it switches, and what each reading put in or left out. */
export type Translation = {
  /** The Clingo program text. */
  program: string;
  /** The readings switched by `on(Id)`, in log order. `Id` is the reading id as a Clingo string. */
  readings: ReadingId[];
  /** Ground claim terms (stated, derived through a list or a universal, and nested) and their claims. */
  terms: Map<string, TermSource>;
  /**
   * The terms the asked reading (`TranslateOptions.asked`) pooled, each with its own claim: `terms` keeps the first
   * reading that wrote a text, so a question's term a statement wrote first has the statement's claim there.
   */
  asked: Map<string, TermSource>;
  /**
   * The conditions that deny something of several (`both(neg(T1), .., neg(Tn))`), each with its sentence's claim, which
   * *why?* answers with. They are not in `terms`, since a claim fits any list its words are in, a denied one too.
   */
  denials: Map<string, TermSource>;
  /**
   * The adjectives the asked reading puts on a named or a resumed thing, and whose a topic word says one is
   * (`detail(..)`), each with the atom that asks it: a question asks them beside its claim, whose own fit leaves them
   * out ({@link askedAlone}). `noun`: the term of a resumed noun,
   * of which every part of the question speaks as one thing.
   */
  apart: Map<Detail, { atom: string; noun?: string }>;
  /**
   * Each `corrected(T)` a *no* wrote, whose speaker said what holds instead (translate-answers.ts): T as it was asked,
   * and `by`, the reading that says what holds. It rules out T itself, and nothing narrower.
   */
  corrected: Map<string, TermSource & { by: ReadingId }>;
  /** Row 79: each reading whose `cause(E, R)` is a result hinge's (`hahom`), a link of the two events themselves. */
  results: ReadonlySet<ReadingId>;
  /** `c(Id)` (a hinge's condition), `o(Id)` (its outcome), `i(Id, K)` (an item of a whole-list denial) and their claims. */
  slots: Map<string, TermSource>;
  /** Readings the program left out, each with why, and each part missing from a reading that is in it (`dropped`). */
  left: LeftOut[];
  /** Frames, details and links the program does not encode but a reply may mention. */
  notes: Note[];
  /** Each wrapped reading's wrap (a holder's view, a say word), so a question with the same wrap is matched inside it. */
  wraps: Map<ReadingId, Wrap>;
  /**
   * Each reading's witness lines, with how many times each is written as one: the facts its first-mention nouns bring
   * (kind, count, details) and a first-mention holder's kind. A question keeps only these on, and a line the reading
   * writes more times than that is its claim too, an existence claim (solver-jobs.md).
   */
  witnesses: Map<ReadingId, Map<string, number>>;
  /** Each holder term and its English possessive (*Azozon's*), for a reply that names whose view clashes. */
  holders: Map<string, string>;
  /** Each reading in the program: its parts and the ones its rows used (all of them, or it would be in `left`). */
  accounting: Map<ReadingId, { parts: Part[]; used: ReadonlySet<object> }>;
  /** Row 100: what each reading's words say beside its claim, which a question with them asks for (translate-marks.ts); an answer's before a body by its own id ({@link answerId}). */
  marks: ReadonlyMap<ReadingId, ReadonlySet<string>>;
  /** Each thing and person the program has a term for, by the term's text (`Translator.individuals`). */
  individuals: ReadonlyMap<string, Term>;
  /** Each new noun written as one thing for every member of a set (`frontNoun`), and its kind's text. */
  oneOf: ReadonlyMap<string, string>;
  /** A reading's turn persons as the program writes them (`sp("a")`, `listener(0)`), for {@link match}'s sites. */
  site: (reading: ReadingId) => TermSite;
  /** R4e-1: each conditional term, bare, with its reading. */
  conditionals: Map<string, Conditional>;
  /** R4e-2: for each conditional term B, the conditional terms A that say at least B (`fits(B, A)`). */
  conditionalFits: Map<string, Set<string>>;
};

export type Literal = { atom: string; premise?: string };
export type Subst = Map<Term, { text: string; term?: Term }>;
/**
 * `choice`: each `holds` rule is a choice (R3-1 rows 1, 4, 6, 8; R3-7). `gate`: a literal every rule of the content takes
 * beside `on(Id)` (R3-1 row 5, `maybe(Id)`). `deny`: the claim is denied (R3-7, no chance). `asserted`: the role is
 * your claim (a new noun is a first mention); `"held"`, it would be but sits in a holder's view, so a new noun is its kind
 * and an adjective on a named thing goes into the view (`Translator.namedAdjectives`). A nested term resets it to false.
 */
/** `says`: the clause's say words after the first, each wrapping the same claim with its own `say` term (permission-consent.md#say-reach). */
export type Ctx = { reading: Reading; id: string; subst: Subst; asserted: boolean | "held"; /** The new nouns that cover the reading's universal (`frontNouns`). */ front?: ReadonlyMap<Term, boolean>; /** The new nouns the sentence claims though its wrap claims nothing (`claimedBefore`). */ claimed?: ReadonlySet<Term>; /** What the say goes against, as marks (`contraryToSay`). */ contrary?: string[]; out: string[]; wrap?: Wrap; says?: SayWrap[]; choice?: boolean; gate?: string | undefined; own?: string; deny?: boolean; every?: readonly HingeSet[]; /** What a hook between phrases says beside the claim (row 99). */ marks?: readonly HookMark[] | undefined; /** Which member of a listed outcome a hinge is written for, from 1 (`listedOutcomes`). */ part?: number; /** The key of a list of the claim's own among a clause list's other lists ({@link listKey}). */ keyOf?: (list: ListTerm) => string };
/** The key of a claim's *or* list or whole-list denial in its item slots and markers: the reading's id, or its own beside a clause list's other lists. */
export const listKey = (ctx: Ctx, list: ListTerm): string => ctx.keyOf?.(list) ?? ctx.id;
/**
 * A closed `zual` a hinge runs over one member at a time, with no leftovers: its list, its kind (undefined for
 * *everything*), its kind word, and the variable its rules write the member as. A clause has one, or two (`X` and `Y`).
 */
export type HingeSet = { list: Term; kind: string | undefined; word: LexWord | undefined; variable: "X" | "Y" };
/**
 * R4b-16, R4b-17: a hinge on a closed universal, whose slots `c(Id, M)` / `o(Id, M)` are built per stated member M, and
 * over two sets `c(Id, M, N)` / `o(Id, M, N)` per pair a claim names. `bound`: the condition's words that name a member,
 * each with its set. `items`: the condition's *and* list, item by item (row 98), and `listTerms` its lists' terms, with
 * `X` (and `Y`). `template`: its claimed term, `member`: a member's, with `X` (and `Y`). `defines`: on a definition, the
 * kind the lexicon files its fence under, so that it runs over whoever the log names too.
 */
export type EveryHinge = { reading: Reading; condSite: Reading; ctx: Ctx; cond: Claim; bound: ReadonlyMap<Term, HingeSet>; items?: ConditionItems | undefined; listTerms: ReadonlyMap<Term, { text: string }>; out: Claim; sets: readonly HingeSet[]; member: string; template: string; conditional: Omit<Conditional, "id">; defines?: string };
export type Why = { construction: string; key?: string | undefined; reason: string };
/**
 * Where MAY sits against a hinge: over it (a gate), under it (the outcome), right before *because* or *although* (only
 * the link), or earlier than either (the whole: the outcome, the condition and the link).
 */
export type MayOver = "gate" | "outcome" | "link" | "whole";
/**
 * `universalToo`: a second closed `zual` in the clause, kept only where rows 8 and 88 read two sets together
 * (`readingFrames`). `motive` is the first sake word on `/th/` and `sakes` the ones after it, each about the same claim.
 */
export type Frames = { hinge?: Frame; universal?: Frame; universalToo?: Frame; restrictor?: Frame; holder?: Frame; channel?: Frame; say?: Frame; says?: Frame[]; may?: Frame; mayHost?: Frame; likely?: Frame; because?: Frame; although?: Frame; cause?: Frame; result?: Frame; zone?: Frame; notional?: Frame; heldChannel?: Frame; attitude?: Frame; mirative?: Frame; intention?: Frame; motive?: Frame; sakes?: Frame[]; ability?: Frame; climate?: Frame; phase?: Frame; standalone: Frame[]; other?: Frame | undefined };
