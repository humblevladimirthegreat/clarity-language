/**
 * The host (the interpreter plan's host section): what an application supplies to the interpreter. Every member is
 * optional; a host with none is a pure reader's client. `ask` (ask.ts) reads `referent`, `refer`, `switches` and
 * `lexicon`; the loop (run.ts) reads the rest.
 *
 * The loop's pass-through list is here too: the frame families a command may carry and still run. It is a const, not
 * a host member, because no host may widen it (`accepts` only narrows).
 */
import type { ClassifyTables } from "../parse/classify.js";
import { FRAME_KEYS, type FrameFamily } from "../parse/scope.js";
import type { LogEntry } from "./log.js";
import type { Log } from "./log.js";
import type { MatchOptions, Switch, TermSite } from "./match.js";
import type { Match } from "./ask.js";
import type { Claim, ClaimRole, Detail, Frame, Reading, ReadingId, Term } from "./types.js";
import { memberText } from "../forms/set-jobs.js";
import { ENDING, SERIES } from "../grammar/jobs.generated.js";
import { contraryToStance } from "./standing.js";
import { detailNumber } from "./value.js";
import type { Ending, Series } from "../parse/types.js";
import type { Pending } from "./run.js";

/** What a term refers to in the host's world: one entity, several (ask *which one?*), or none. */
export type Referent<E> = { kind: "one"; entity: E } | { kind: "several"; entities: E[] } | { kind: "none" };

export type { ClaimRole };

/** Where a term sits when the host is asked to refer it. */
export type ReferCtx<E> = TermSite & {
  /**
   * The sentence the reading is a clause-join member of, when the walk refers a member's role: the turn's edge frames
   * (its calls, its act word) are on the sentence and reach the member by nesting (interpreter.md#boundaries).
   */
  sentence?: Reading;
  /** The role the term fills, when it fills one. */
  role?: ClaimRole;
  /** A question's term (`query`) or a logged reading's (`target`); unset when the loop resolves a command's role. */
  side?: "query" | "target";
  /** The turn a logged term was said in: a `speaker` term's speaker is `entry.speaker`. */
  entry?: LogEntry;
  /** The session, when the loop asks. */
  session?: Session<E>;
};

/** The referents of a claim's roles, as the loop resolved them. */
export type Bound<E> = Partial<Record<ClaimRole, Referent<E>>>;

/**
 * Live state the host holds about a question's claim (beyond what the log says). `holds` is whether the claim holds;
 * `answers` gives a fill question's answer per blank as a morph-gloss leaf (`z-dog`), written by the host from a
 * concrete sense, never a spelling. A blank that fills a role is keyed by its role letter; any blank, including one
 * hosted in a detail (a *where* blank), by its `at` ({@link blankSites}). `source` names the state, for *why*.
 */
export type Held = { holds: boolean; source: string; answers?: Partial<Record<ClaimRole | string, HeldLeaf>> };

/** An answer from held state: its leaf and its English, and in `entity` the host's own entity, when it is one. */
export type HeldLeaf = { leaf: string; english: string; entity?: unknown };

/** A blank in a question's claim and its `at`: the same id a log match gives the blank it binds (match.ts). */
export type BlankSite = { at: string; blank: Term; detail?: Detail };

/**
 * Every blank in a claim's verb, roles, predicate and details, with its `at`: a verb blank's (`var`) is `verb`, a role's
 * is its letter (`z`), a what-kind blank's (`gar`, a clause `/ɡ/`) is `predicate.<i>`, a detail's hosted blank's is its
 * path (`claim/detail.0/hosted`; a number blank ends in `/number`). A host keys {@link Held} answers by it.
 */
export function blankSites(claim: Claim): BlankSite[] {
  const out: BlankSite[] = [];
  const details = (list: readonly Detail[], at: string): void =>
    list.forEach((d, i) => {
      const here = `${at}/detail.${i}`;
      if (d.hosted?.kind === "blank") out.push({ at: detailNumber(d) ? `${here}/number` : `${here}/hosted`, blank: d.hosted, detail: d });
      else if (d.hosted && "details" in d.hosted && d.hosted.details) details(d.hosted.details, `${here}/hosted`);
      details(d.details ?? [], here);
    });
  const term = (t: Term, at: string): void => {
    if (t.kind === "blank") out.push({ at, blank: t });
    if ("details" in t && t.details) details(t.details, at);
  };
  if (claim.verb) term(claim.verb, "verb");
  for (const [role, t] of Object.entries(claim.roles) as [ClaimRole, Term][]) term(t, memberText("form.roleLetter", role));
  claim.predicate.forEach((t, i) => term(t, `predicate.${i}`));
  details(claim.details, "claim");
  return out;
}

/** What a turn did beyond being read: the host's own record, opaque to the loop. */
export type Effect = { kind: string; reading?: ReadingId; data?: unknown };

/** A command or prohibition, its roles resolved, handed to the verb's handler. */
export type Action<E> = {
  /** The step: the command, or the member of its clause join that runs. */
  reading: Reading;
  /** The command the step is in: `reading` itself, or the sentence whose clause join holds it. The turn's edge frames (its calls, its act word) are on it. */
  sentence: Reading;
  /** True for a prohibition: the handler is asked to keep from the act. */
  prohibition: boolean;
  /** The entity each role refers to, as the host's `refer` resolved it. */
  roles: Partial<Record<ClaimRole, E>>;
  /**
   * The landmark of the command's first place detail, when the evaluator gives it: a member of an *every* or an
   * and-list there, or a referent the landmark points back to. Unset, the host resolves the landmark itself.
   */
  place?: E;
  /** The person's answer to the question this handler asked of the same step, when the loop calls it again with it. */
  answer?: Answer<E>;
  session: Session<E>;
};

/** The host said no: the reading is `refused`, with this reason. */
export type Refusal = { ok: false; reason: string };

/**
 * The host cannot check a question, and why. With `which`, the term in that role refers to several, and the loop asks
 * *which one?*. Nothing waits on it: the person asks again in short, the act word and the one meant (`yel zazozon.`),
 * which reads as the question with that word put in. A bare `zazozon.` would state the claim, as an answer does. `ask` is
 * a question of the host's own (*which application?*), shown and answered the same way. `may` is only in an
 * {@link Session.unasked} session: the lookup needs the person's leave, and `holds` is called again with their answer.
 */
export type HeldRefusal = Refusal & { which?: ClaimRole; ask?: { gloss?: string; english: string }; may?: MayAsk };

/** *May I?*, as the permission check asks it. */
export type MayAsk = { kind: "may"; about: string; gloss?: string; english: string };

/**
 * A step's question to the person, which ends the turn (interpreter-hosts.md#the-host). `which`: one of `candidates`
 * (*which one?*, *which application?*); the reply names it in `role`, or the host's `pick` finds it in the reply's
 * reading. `may`: yes or no, as the permission check's *may I?*. `about` is the turn's `refused` reason while the
 * question waits; `gloss` and `english` are the line the loop shows, the English alone when the gloss does not spell.
 */
export type Question<E> =
  | {
      kind: "which";
      about: string;
      candidates: E[];
      role?: ClaimRole;
      /** The place's landmark is asked, not the role's own term: `role` is then only the letter the reply takes. */
      place?: true;
      pick?: (reply: Reading, session: Session<E>) => E | undefined | Promise<E | undefined>;
      gloss?: string;
      english: string;
    }
  | MayAsk;

/** The person's answer to a step's question: the candidate picked, or *yes* / *no*. */
export type Answer<E> = { kind: "which"; entity: E } | { kind: "may"; yes: boolean };

/** A question the person has answered, with the answer. */
export type Answered<E> = { question: Question<E>; answer: Answer<E> };

/** The step asks the person before it runs: the turn ends with `ask`, and the reply calls the handler again with its answer. */
export type Asking<E> = { ok: false; ask: Question<E> };

export type HandlerResult<E = unknown> = { ok: true; effects?: Effect[] } | Refusal | Asking<E>;

/** The members a host found for a set, and the call it made for them; or why there are none, or what it asks first. */
export type MembersFound<E> = { ok: true; members: E[]; effects: Effect[] } | Refusal | Asking<E>;

/** What a verb does, for a host that acts. It may answer later (a promise); the loop awaits it before the next step. */
export type Handler<E> = (action: Action<E>) => HandlerResult<E> | Promise<HandlerResult<E>>;

/**
 * The host's ruling on a question. `because` lists the readings that decided, by id (and held state by `source`).
 * `fill` answers are terms from the log or leaves from held state.
 */
export type Verdict =
  | { kind: "yes" | "no" | "unknown"; because: string[] }
  | { kind: "fill"; answers: FillAnswer[]; because: string[] }
  | { kind: "refused"; reason: string; which?: ClaimRole; ask?: { gloss?: string; english: string }; may?: MayAsk };

/** One answer to a fill question: the blank's role and the answer, a log term or a held leaf. */
export type FillAnswer = { at: string; term?: Term; leaf?: HeldLeaf };

/** What an application supplies to the interpreter: how it refers terms, what it holds and does, and how it rules on questions (interpreter-hosts.md#the-host). */
export type Host<E = string> = {
  /**
   * The host's referent for a term, when it can tell (a person or object in its world). Terms that both resolve match
   * by referent; otherwise by root. A `speaker` term in the log has its turn's speaker in `entry`. When unset, `ask`
   * uses `refer`: one entity that is a string or number is its own referent.
   */
  referent?: (term: Term, side: "query" | "target", site: TermSite & { entry?: LogEntry }) => string | undefined;
  /**
   * What a term refers to: one, several, none. The loop resolves a command's roles with it. It may answer later (a
   * promise), which the loop and `plan` await; `ask` then takes no referent from it, so such a host gives `referent`.
   */
  refer?: (term: Term, ctx: ReferCtx<E>) => Referent<E> | Promise<Referent<E>>;
  /**
   * The members of an *every* whose words say what they are in (*every file that the folder holds*), for a host that finds
   * them by a call. Undefined when `refer` says them. `answer` is the person's, to the question the host asked of this set.
   */
  members?: (set: ListTerm, ctx: ReferCtx<E>, answer?: Answer<E>) => Promise<MembersFound<E> | undefined>;
  /**
   * Live state, for a host with more than a log. `question` is the reading asked, for its frames. It may answer later (a
   * promise), which the loop awaits; a {@link HeldRefusal} makes the question `refused`, and no verdict is asked for.
   * `answer` is the person's, to its *may I?*.
   */
  holds?: (claim: Claim, bound: Bound<E>, question: Reading, session: Session<E>, answer?: Answer<E>) => Held[] | HeldRefusal | Promise<Held[] | HeldRefusal>;
  /** What a verb does, by its root, for a host that acts. */
  handler?: (root: string) => Handler<E> | undefined;
  /**
   * What a statement does beyond being logged. Called before the turn is logged; a {@link Refusal} makes the reading
   * `refused`, and the turn then leaves the log as it was. An {@link Asking} asks the person first, as a handler's does:
   * the reply calls it again, with each of its questions answered so far in `answers`, in order. It may answer later (a
   * promise); the loop awaits it before the turn's next statement.
   */
  told?: (reading: Reading, session: Session<E>, answers: readonly Answered<E>[]) => Effect[] | Refusal | Asking<E> | Promise<Effect[] | Refusal | Asking<E>>;
  /**
   * Which frames count, and who wins. Unset: the loop's default verdict (run.ts). It may answer later (a promise); the
   * loop awaits it before the turn's next reading.
   */
  verdict?: (question: Reading, matches: Match[], held: Held[]) => Verdict | Promise<Verdict>;
  /**
   * Parts of a reading this host cannot act on yet: each makes the turn `beyond`. Narrows only. `turn` is the turn's
   * readings. It may answer later (a promise), so a host can refer the reading's roles before anything runs.
   */
  accepts?: (reading: Reading, session: Session<E>, turn: readonly Reading[]) => string[] | Promise<string[]>;
  /**
   * A command or prohibition this host only logs: it runs nothing, needs no handler, and never stands as an order
   * (a rule, `yol yal`, for a host whose permission check reads the log).
   */
  onlyLogs?: (reading: Reading) => boolean;
  /** How many earlier turns are parsed with each new one (decision 5). Unset: the whole transcript. */
  window?: number;
  /** Switches, off by default ({@link Switch}). */
  switches?: Partial<Record<Switch, boolean>>;
  /** The parser's lexicon tables; `widen` reads compound heads from them. */
  lexicon?: MatchOptions["lexicon"];
};

/** One conversation with a host: its log, and who the user is. */
export type Session<E = string> = {
  host: Host<E>;
  tables: ClassifyTables;
  log: Log;
  /** The user's speaker name in the log. */
  speaker: string;
  /** The next turn's `at`. */
  at: number;
  /** The standing orders' last trigger answers and spent once-orders (standing-orders.ts); unset, nothing asked yet. */
  standing?: StandingState;
  /** A command or a told statement waiting on the person's reply to its question (run.ts): the next turn that parses answers it or drops it. */
  pending?: Pending<E>;
  /**
   * The last command said, when it was not done: what a turn that opens with `xan` or `xun` follows (then-stops.ts). `by` is
   * the command that could not be done, by its id in its own turn's result. It counts only while the log still has
   * `entries` entries: a line logged since stands between the two.
   */
  undone?: { by: ReadingId; entries: number };
  /**
   * Nobody has asked for what runs here (a plan that no person approved): the host makes a call only when a permission
   * allows it, and else asks *may I?*. Unset, it runs as the person's own command does.
   */
  unasked?: true;
  /** What hears of each call the host makes. */
  watch?: CallWatch;
};

/**
 * What a call came to, as whoever watches it hears it and may give it back. `values` are a query's, as its application
 * gave them. `lost`: no answer came, so it may still have happened.
 */
export type CallAnswer = { ok: true; text?: string; values?: readonly unknown[] } | (Refusal & { lost?: true });

/**
 * What hears of a call: `before` it is made, and once it is `answered`. The host awaits each, so that what `before`
 * writes down is there when the call is made. The call is the effect it will give, or of kind `query` when it only answers.
 */
export type CallWatch = {
  /** Hears of a call before it is made. An answer it gives stands for the call: the call is not made, and `answered` hears nothing. */
  before: (call: Effect) => void | CallAnswer | Promise<void | CallAnswer>;
  answered: (call: Effect, answer: CallAnswer) => void | Promise<void>;
};

/**
 * What the loop keeps between turns about the standing orders, by order key (`speaker@at#sentence`): `last` is each
 * order's last trigger answers (one per occasion asked, `true` for *yes*), `spent` the time-hinge orders that have fired,
 * `kept` each order in force as it was read while its turn was in the log's window: a turn that leaves the window has
 * no readings in the log, so its orders stand from here until a later turn withdraws them. `stopped` is each command that
 * was not done because the one before it was not (then-stops.ts): it is no order, and it withdraws none.
 */
export type StandingState = { last: Map<string, boolean[]>; spent: Set<string>; kept: Map<string, KeptOrder>; stopped: Set<string> };

/** A standing order kept on the session: its reading, and the turn that gave it, as they were read in the window. */
export type KeptOrder = { reading: Reading; entry: LogEntry };

/** The referent `ask` compares, from `referent`, or from `refer` when it gives one string or number. */
export function referentOf<E>(host: Host<E>): Host<E>["referent"] {
  if (host.referent) return host.referent;
  const refer = host.refer;
  if (!refer) return undefined;
  return (term, side, site) => {
    const r = refer(term, { ...site, side });
    if (r instanceof Promise || r.kind !== "one") return undefined;
    return typeof r.entity === "string" || typeof r.entity === "number" ? String(r.entity) : undefined;
  };
}

// ── The pass-through list (interpreter plan, the loop) ──────────────────────

/**
 * A frame family a command may carry and still run, because the owning grammar section shows it leaves what the
 * command does unchanged. `force` covers only the act words after the first: the first is the turn's own force.
 */
export type PassThroughRow = {
  family: FrameFamily;
  /** When set, the row holds only frames with this table key. */
  key?: string;
  /**
   * When set, the row holds a frame only when this says so; `all` is every frame the command carries other than its
   * force, `reading` the command (its links), when the caller has it.
   */
  when?: (frame: Frame, all: readonly Frame[], reading?: Reading) => boolean;
  /** The grammar sections that show the frame leaves the command unchanged. */
  anchors: readonly string[];
  /** What those sections say, in one line. */
  why: string;
};

/** A number on a noun: the number word read as its adjective (number-roles.md#number-as-verb-by-marker), or a numeric prefix (numeric-derivation.md). */
const isNumber = (d: Detail): boolean => d.key.startsWith("lexReading:number") || d.key === "xFamily:numeric" || d.hosted?.kind === "number";

const NEW_MEMBER = "slot:newMember";

/** A plain first-mention noun: the binder hosts one noun (not a list: no and-list, no `-r` join, no `zual`), with no number on it. */
const isNewNoun = ({ key, hosted }: Frame): boolean => key === NEW_MEMBER && hosted?.kind === "thing" && !hosted.details.some(isNumber);

/**
 * First-mention nouns alone: this binder and every other one on the command is a plain new noun. Each asks for any one
 * such thing by itself, so their order says nothing (interpreter.md#pair-table); another binder beside one could range over it.
 */
const onlyNewNouns = (frame: Frame, all: readonly Frame[]): boolean => isNewNoun(frame) && all.every((f) => f.family !== "binder" || isNewNoun(f));

export const PASS_THROUGH: readonly PassThroughRow[] = [
  {
    family: "binder",
    key: NEW_MEMBER,
    when: onlyNewNouns,
    anchors: ["joins.md#new-member-in-a-command"],
    why: "In a command, a noun mentioned for the first time asks the listener to act on one such thing, whichever one they pick, and each such noun asks by itself; the host's `refer` picks it, and several give *which one?*.",
  },
  {
    family: "force",
    anchors: ["more-turn-words.md#doubled-act", "more-turn-words.md#stacked-acts"],
    why: "A doubled act word keeps the act and only grows more insistent; in two different act words the first is what you really do and the second only says how it sounds.",
  },
  {
    family: "call",
    anchors: ["speech-moves.md#vocative"],
    why: "A call names who the turn is for and commutes with every other frame in its clause.",
  },
  {
    family: "attitude",
    anchors: ["tone-marks.md#showing-your-tone", "feelings.md#speaker-attitude", "tone-marks.md#speech-manner"],
    why: "A tone mark changes only your voice and never the speech act; a speaker attitude or speech manner is always the speaker's own, never part of the act.",
  },
  {
    family: "sake",
    when: (frame) => FRAME_KEYS[frame.key]?.reach === "clause",
    anchors: ["for-a-sake.md#whose-stake", "how-you-feel.md#feeling-word"],
    why: "A sake word on the clause (met, unmet, prescription or motive, with or without a `bl-` stake holder) is your own remark on what the act serves, and a feeling word says how you feel; either way the command asks only for the act. A question asks about a prescription's *should*, and a command does not.",
  },
  {
    family: "contrary",
    when: contraryToStance,
    anchors: ["contrary-to.md#contrary-to-stance"],
    why: "`uom` and a stance on a command is a reluctant or defiant order: the ordered event goes against the stance, and the act is unchanged. A say word or a holder after `uom` is not on this row.",
  },
] as const;

/** The pass-through row that holds a frame, if one does; `all` is every frame the command carries other than its force. */
export function passThrough(frame: Frame, all: readonly Frame[] = [frame]): PassThroughRow | undefined {
  return PASS_THROUGH.find(
    (row) => row.family === frame.family && (row.key === undefined || row.key === frame.key) && (!row.when || row.when(frame, all)),
  );
}

// ── The composing list (bounded-evaluator: where it sits) ───────────────────

/** The hinge senses a command runs under: *if* and *only if* (causation.md#if, causation.md#only-if). */
export const CONDITION_HINGES: ReadonlySet<string> = new Set(["if", "only-if"]);

/** A hinge's sense: its word's overlay gloss (`if`, `only-if`, `because`, …). */
export const hingeGloss = (frame: Frame): string | undefined => frame.words[0]?.overlay?.gloss;

/**
 * A hinge frame's `blarl` condition: the hosted clause, or the sentence a `grounds` link from the frame names (a
 * `blarl` that closes its sentence). Undefined for a hosted noun (`[th-if | bl-rain]`): the reader gives it no claim.
 */
export function conditionOf(frame: Frame, reading: Reading | undefined, turn: readonly Reading[] = []): { reading?: Reading; grounds?: ReadingId } | undefined {
  if (frame.hosted?.kind === "clause") return { reading: frame.hosted.reading };
  const link = reading?.links.find((l) => l.kind === "grounds" && l.frame === frame && l.to);
  if (!link?.to) return undefined;
  const next = turn.find((r) => r.id === link.to);
  return { grounds: link.to, ...(next ? { reading: next } : {}) };
}

export type ListTerm = Extract<Term, { kind: "list" }>;

/** A closed *every K*: a `zual` join (series `ua`, ending `l`) with a kind shared after it (joins.md#everything-ua); its items are the leftovers. */
export function isEvery(term: Term | undefined): term is ListTerm {
  return term?.kind === "list" && term.values["series"] === SERIES.everythingBut && term.values["ending"] === ENDING.concrete && (term.sharedDetails ?? []).some((d) => d.values["role"] === "kind");
}

/**
 * An and-list of one or more items under one `a` join (joins.md#and-lists-a), each item a noun with no number on it or
 * a pronoun: not a nested list, a clause, a blank or a quote.
 */
export function isAndList(term: Term | undefined): term is ListTerm {
  if (term?.kind !== "list" || term.values["series"] !== SERIES.and || term.parts.length !== 1 || !term.members.length) return false;
  return term.members.every((m) => (m.kind === "thing" && !m.details.some(isNumber)) || m.kind === "pronoun");
}

/**
 * A claim's first place detail with a landmark (`el bual ganal`, *at every book*): the one a command's step takes as
 * its place.
 */
export const firstPlace = (claim: Claim): Detail | undefined => claim.details.find((d) => d.kind === "place" && !!d.hosted && !!d.words[0]);

/** Whether a term fills one of the claim's roles, or is its first place detail's landmark (the same object). */
const fillsRole = (reading: Reading | undefined, term: Term | undefined): boolean =>
  !!reading && !!term && (Object.values(reading.claim.roles).includes(term) || firstPlace(reading.claim)?.hosted === term);

/**
 * The later member of a `xun` join (*and then not*, joins.md#clause-joins): the reader gives it a verb that is a `u`
 * list of one verb with no join word, and a wordless `joinSeries:not` frame on that list. The verb it denies, or undefined.
 */
export function thenNotVerb(reading: Reading | undefined): Extract<Term, { kind: "thing" }> | undefined {
  const verb = reading?.claim.verb;
  if (verb?.kind !== "list" || verb.join || verb.values["series"] !== SERIES.not || verb.members.length !== 1) return undefined;
  if (!(verb.frames ?? []).some((f) => f.key === "joinSeries:not" && !f.words.length)) return undefined;
  const denied = verb.members[0]!;
  return denied.kind === "thing" ? denied : undefined;
}

/**
 * What makes a command a standing order, by the row that lets its frame or detail through (standing-orders.ts): `always`
 * runs after each turn, `except` after each turn when none of its listed exceptions holds, `occasions` when one of its
 * listed occasions comes true, `hinge` when its *if* condition comes true, `once` when its time comes, and then never again.
 */
export type StandingTrigger = "always" | "except" | "occasions" | "hinge" | "once";

/** A composing row: a {@link PassThroughRow}, and what the command is when its frame is on it. */
export type ComposeRow = PassThroughRow & {
  /** The command is a standing order with this trigger: it is not run when given. */
  standing?: StandingTrigger;
  /** The command runs nothing: said again under this frame, it withdraws the same order said before (in-force.ts). */
  withdraws?: true;
};

const RESTRICTOR = "lexReading:restrictor";

/**
 * A restrictor's series and ending: `hual` (`ua`, `l`) is *always*, `hal` / `ham` (`a`, `l` / `m`) *only when* / *when*.
 * One with a bound (`haxual blozulul`, *always, during the thunderstorm*) is not the bare word: no trigger ends an order at its bound,
 * so a command with it is beyond, never an order that stands for good.
 */
const restrictorIs = (frame: Frame, series: Series, endings: readonly Ending[]): boolean =>
  frame.key === RESTRICTOR && !frame.hosted && frame.values["series"] === series && endings.some((e) => e === frame.values["ending"]);

/** A hinge the reading orders under a restrictor (`yol vowurol hual thohem blarl …`); with no reading, a restrictor among `all`. */
function underRestrictor(frame: Frame, all: readonly Frame[], reading?: Reading): Frame | undefined {
  if (reading) return reading.order.find((o) => o.under === frame && o.over.key === RESTRICTOR)?.over;
  return all.find((f) => f.key === RESTRICTOR);
}

/** The no-longer sense of the phasal `huvum` / `huvul` (already-still-yet.md#stage-of-change). */
const NO_LONGER: ReadonlySet<string> = new Set(["no-longer", "no-longer.lasting"]);

/**
 * A frame a command may carry and still run, because the evaluator runs what it does (src/interpret/evaluate.ts): the
 * row's grammar section says what the command means when run. A const, like {@link PASS_THROUGH}: no host widens it.
 * A prohibition with any of these stays beyond (bounded-evaluator: non-goals).
 */
export const COMPOSES: readonly ComposeRow[] = [
  {
    family: "hinge",
    key: "overlay:clause_hinge:stance",
    when: (frame, all, reading) => hingeGloss(frame) === "if" && frame.hosted?.kind === "clause" && !!underRestrictor(frame, all, reading) && restrictorIs(underRestrictor(frame, all, reading)!, SERIES.everythingBut, [ENDING.concrete]),
    standing: "hinge",
    anchors: ["more-occasions.md#occasions-vs-a-dependent-when"],
    why: "A bare `hual` before `thohem blarl` makes the order stand: it is done each time the condition comes true, not checked once. The condition must be the hosted clause; given as the next sentence, it stays beyond.",
  },
  {
    family: "hinge",
    key: "overlay:clause_hinge:stance",
    when: (frame, all, reading) => CONDITION_HINGES.has(hingeGloss(frame) ?? "") && conditionOf(frame, reading) !== undefined && !underRestrictor(frame, all, reading),
    anchors: ["causation.md#if", "causation.md#only-if"],
    why: "A command under *if* or *only if* with a `blarl` condition asks for the act when the condition holds: the condition is asked as a yes / no question, and the act runs only on *yes*. A hosted noun (`[th-if | bl-rain]`) gives no claim to ask and stays beyond.",
  },
  {
    family: "binder",
    key: "joinSeries:everythingBut",
    when: (frame, _all, reading) => isEvery(frame.hosted) && fillsRole(reading, frame.hosted),
    anchors: ["joins.md#everything-ua"],
    why: "`zual` with a kind after it is every member of that kind but the items listed before it; a command with it, in a role or as its first place detail's landmark, asks for the act on each of them. With no kind (*everything but*), or reaching on into a later clause, it stays beyond.",
  },
  {
    family: "binder",
    key: "slot:newMember",
    when: (frame, _all, reading) => isAndList(frame.hosted) && fillsRole(reading, frame.hosted),
    anchors: ["joins.md#and-lists-a"],
    why: "An and-list fills one role, or a command's first place detail, with every item; a command with it asks for the act on each item. The reader marks acting together only by the verb's `-x`, which keeps the command beyond.",
  },
  {
    family: "polarity",
    key: "joinSeries:not",
    when: (frame, _all, reading) =>
      !frame.words.length && reading?.claim.verb?.kind === "list" && (reading.claim.verb.frames ?? []).includes(frame) && thenNotVerb(reading) !== undefined,
    anchors: ["joins.md#clause-joins", "clause-sequence.md#clause-sequence"],
    why: "`xun` joins two clauses as *and then not*: the later clause is the act denied, as with `vul`, so a command asks the listener to keep from it.",
  },
  {
    family: "occasion",
    key: RESTRICTOR,
    when: (frame, all) => restrictorIs(frame, SERIES.everythingBut, [ENDING.concrete]) && !frame.occasions?.length && all.every((f) => f === frame || f.key !== RESTRICTOR),
    standing: "always",
    anchors: ["restrictors.md#always-hual"],
    why: "A command with a bare `hual` is a standing order: it stays in force and is done again after each turn, until a later *don't* of the same act ends it. With `thohem blarl` under it, the order is done each time the condition comes true.",
  },
  {
    family: "occasion",
    key: RESTRICTOR,
    when: (frame, all) => restrictorIs(frame, SERIES.everythingBut, [ENDING.concrete]) && !!frame.occasions?.length && all.every((f) => f === frame || (f.key !== RESTRICTOR && f.family !== "hinge")),
    standing: "except",
    anchors: ["restrictors.md#always-hual"],
    why: "Occasion words before `hual` are its exceptions: the standing order is done after each turn, except when a listed occasion holds (the excepted times are left out).",
  },
  {
    family: "occasion",
    key: RESTRICTOR,
    when: (frame, all) => restrictorIs(frame, SERIES.and, [ENDING.concrete, ENDING.abstract]) && !!frame.occasions?.length && all.every((f) => f === frame || (f.key !== RESTRICTOR && f.family !== "hinge")),
    standing: "occasions",
    anchors: ["restrictors.md#only-when-never-hal", "restrictors.md#listed-occasions-open"],
    why: "A command with listed occasions before `hal` or `ham` is a standing order, done each time an occasion comes; a later *don't* of the same act ends it. With no occasion (`hal` alone, *never*) it stays beyond.",
  },
  {
    family: "phase",
    key: "overlay:phasal:adverb",
    when: (frame, _all, reading) =>
      NO_LONGER.has(frame.values["gloss"] ?? "") && !reading?.claim.clauses && !!reading?.order.some((o) => o.under === frame && o.over.key === "edge:force"),
    withdraws: true,
    anchors: ["already-still-yet.md#stage-of-change"],
    why: "A command said again under *no longer* (`huvum`, `huvul`) says the order has stopped: it withdraws the same order said before and asks for nothing. Other phases (`huvur`, *paused*) stay beyond.",
  },
] as const;

/** The composing row that holds a frame, if one does; `reading` is the command, for a condition the next sentence gives. */
export function composes(frame: Frame, all: readonly Frame[] = [frame], reading?: Reading): ComposeRow | undefined {
  return COMPOSES.find(
    (row) => row.family === frame.family && (row.key === undefined || row.key === frame.key) && (!row.when || row.when(frame, all, reading)),
  );
}

/** A claim detail a command may carry and still run, with the grammar section that says what it means. */
export type ComposeDetailRow = {
  kind: Detail["kind"];
  key: string;
  /** `reading` is the command, when the caller has it. */
  when?: (detail: Detail, reading?: Reading) => boolean;
  /** The command is a standing order with this trigger: it is not run when given. */
  standing: StandingTrigger;
  /** The grammar sections that say what the detail means. */
  anchors: readonly string[];
  /** What those sections say, in one line. */
  why: string;
};

/** A time hinge's detail on a claim (`herom blarl …`, *while*; `halam` *after*, `habam` *before*, …). */
export const isTimeHinge = (d: Detail): boolean => d.kind === "time" && d.key.startsWith("overlay:clause_hinge:*:");

/**
 * The claim details a command may carry: a time hinge that makes it an order waiting for its time. Other time hinges
 * stay beyond. A const, like {@link COMPOSES}.
 */
export const COMPOSES_DETAILS: readonly ComposeDetailRow[] = [
  {
    kind: "time",
    key: "overlay:clause_hinge:*:while",
    when: (d, reading) => d.hosted?.kind === "clause" && !(reading?.frames.some((f) => f.key === RESTRICTOR) ?? false),
    standing: "once",
    anchors: ["more-occasions.md#occasions-vs-a-dependent-when"],
    why: "A time hinge on a command waits for its time: with `herom blarl` the order is not done now but once, when the clause comes true, and then it is over. Other time hinges (`halam` *after*, `habam` *before*, …) stay beyond.",
  },
] as const;

/** The composing detail row that holds a claim detail, if one does. */
export function composesDetail(detail: Detail, reading?: Reading): ComposeDetailRow | undefined {
  return COMPOSES_DETAILS.find((row) => row.kind === detail.kind && row.key === detail.key && (!row.when || row.when(detail, reading)));
}
