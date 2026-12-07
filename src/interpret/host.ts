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
import type { Claim, Detail, Frame, Reading, ReadingId, Term } from "./types.js";
import { detailNumber } from "./value.js";

/** What a term refers to in the host's world: one entity, several (ask *which one?*), or none. */
export type Referent<E> = { kind: "one"; entity: E } | { kind: "several"; entities: E[] } | { kind: "none" };

export type RoleLetter = "z" | "d" | "b";

/** Where a term sits when the host is asked to refer it. */
export type ReferCtx<E> = TermSite & {
  /** The role the term fills, when it fills one. */
  role?: RoleLetter;
  /** A question's term (`query`) or a logged reading's (`target`); unset when the loop resolves a command's role. */
  side?: "query" | "target";
  /** The turn a logged term was said in: a `speaker` term's speaker is `entry.speaker`. */
  entry?: LogEntry;
  /** The session, when the loop asks. */
  session?: Session<E>;
};

/** The referents of a claim's roles, as the loop resolved them. */
export type Bound<E> = Partial<Record<RoleLetter, Referent<E>>>;

/**
 * Live state the host holds about a question's claim (beyond what the log says). `holds` is whether the claim holds;
 * `answers` gives a fill question's answer per blank as a morph-gloss leaf (`z-dog`), written by the host from a
 * concrete sense, never a spelling. A blank that fills a role is keyed by its role letter; any blank, including one
 * hosted in a detail (a *where* blank), by its `at` ({@link blankSites}). `source` names the state, for *why*.
 */
export type Held = { holds: boolean; source: string; answers?: Partial<Record<RoleLetter | string, { leaf: string; english: string }>> };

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
  for (const [letter, t] of Object.entries(claim.roles) as [RoleLetter, Term][]) term(t, letter);
  claim.predicate.forEach((t, i) => term(t, `predicate.${i}`));
  details(claim.details, "claim");
  return out;
}

/** What a turn did beyond being read: the host's own record, opaque to the loop. */
export type Effect = { kind: string; reading?: ReadingId; data?: unknown };

/** A command or prohibition, its roles resolved, handed to the verb's handler. */
export type Action<E> = {
  reading: Reading;
  /** True for a prohibition: the handler is asked to keep from the act. */
  prohibition: boolean;
  roles: Partial<Record<RoleLetter, E>>;
  session: Session<E>;
};

/** The host said no: the reading is `refused`, with this reason. */
export type Refusal = { ok: false; reason: string };

export type HandlerResult = { ok: true; effects?: Effect[] } | Refusal;

/** What a verb does, for a host that acts. */
export type Handler<E> = (action: Action<E>) => HandlerResult;

/**
 * The host's ruling on a question. `because` lists the readings that decided, by id (and held state by `source`).
 * `fill` answers are terms from the log or leaves from held state.
 */
export type Verdict =
  | { kind: "yes" | "no" | "unknown"; because: string[] }
  | { kind: "fill"; answers: FillAnswer[]; because: string[] }
  | { kind: "refused"; reason: string };

/** One answer to a fill question: the blank's role and the answer, a log term or a held leaf. */
export type FillAnswer = { at: string; term?: Term; leaf?: { leaf: string; english: string } };

export type Host<E = string> = {
  /**
   * The host's referent for a term, when it can tell (a person or object in its world). Terms that both resolve match
   * by referent; otherwise by root. A `speaker` term in the log has its turn's speaker in `entry`. When unset, `ask`
   * uses `refer`: one entity that is a string or number is its own referent.
   */
  referent?: (term: Term, side: "query" | "target", site: TermSite & { entry?: LogEntry }) => string | undefined;
  /** What a term refers to: one, several, none. The loop resolves a command's roles with it. */
  refer?: (term: Term, ctx: ReferCtx<E>) => Referent<E>;
  /** Live state, for a host with more than a log. */
  holds?: (claim: Claim, bound: Bound<E>) => Held[];
  /** What a verb does, by its root, for a host that acts. */
  handler?: (root: string) => Handler<E> | undefined;
  /**
   * What a statement does beyond being logged. Called before the turn is logged; a {@link Refusal} makes the reading
   * `refused`, and the turn then leaves the log as it was.
   */
  told?: (reading: Reading, session: Session<E>) => Effect[] | Refusal;
  /**
   * Which frames count, and who wins. Unset: the loop's default verdict (run.ts). It may answer later (a promise); the
   * loop awaits it before the turn's next reading.
   */
  verdict?: (question: Reading, matches: Match[], held: Held[]) => Verdict | Promise<Verdict>;
  /** Parts of a reading this host cannot act on yet: each makes the turn `beyond`. Narrows only. */
  accepts?: (reading: Reading) => string[];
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
};

/** The referent `ask` compares, from `referent`, or from `refer` when it gives one string or number. */
export function referentOf<E>(host: Host<E>): Host<E>["referent"] {
  if (host.referent) return host.referent;
  const refer = host.refer;
  if (!refer) return undefined;
  return (term, side, site) => {
    const r = refer(term, { ...site, side });
    if (r.kind !== "one") return undefined;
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
  anchors: readonly string[];
  why: string;
};

/** A number on a noun: the number word read as its adjective (number-roles.md#number-as-verb-by-marker), or a numeric prefix (numeric-derivation.md). */
const isNumber = (d: Detail): boolean => d.key.startsWith("lexReading:number") || d.key === "xFamily:numeric" || d.hosted?.kind === "number";

/**
 * A lone first-mention noun: the binder hosts one noun (not a list: no and-list, no `-r` join, no `zual`), with no
 * number on it, and no other binder rides on the command.
 */
function loneNewMember(frame: Frame, all: readonly Frame[]): boolean {
  const noun = frame.hosted;
  if (!noun || noun.kind !== "thing" || noun.details.some(isNumber)) return false;
  return all.every((f) => f === frame || f.family !== "binder");
}

/** Contrary to a stance: what follows `uom` is a stance word or an intention adverb only (no say word, no holder). */
function contraryToStance(frame: Frame): boolean {
  const inner = frame.inner ?? [];
  return inner.length > 0 && inner.every((f) => f.family === "stance" || f.family === "intention");
}

export const PASS_THROUGH: readonly PassThroughRow[] = [
  {
    family: "binder",
    key: "slot:newMember",
    when: loneNewMember,
    anchors: ["joins.md#new-member-in-a-command"],
    why: "In a command, a noun mentioned for the first time asks the listener to act on one such thing, whichever one they pick; the host's `refer` picks it, and several give *which one?*.",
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
    anchors: ["tone-marks.md#showing-your-tone", "feelings.md#speaker-attitude", "speech-manner.md#speech-manner"],
    why: "A tone mark changes only your voice and never the speech act; a speaker attitude or speech manner is always the speaker's own, never part of the act.",
  },
  {
    family: "sake",
    when: (frame) => FRAME_KEYS[frame.key]?.reach === "clause",
    anchors: ["for-a-sake.md#whose-stake", "how-you-feel.md#feeling-word"],
    why: "A sake word on the clause (met, unmet, prescription or motive, with or without a `bl-` stake holder) is your own remark on what the act serves, and a feeling word says how you feel; either way the command asks only for the act, as a question asks only about it.",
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

type ListTerm = Extract<Term, { kind: "list" }>;

/** A closed *every K*: a `zual` join (series `ua`, ending `l`) with a kind shared after it (joins.md#everything-ua); its items are the leftovers. */
export function isEvery(term: Term | undefined): term is ListTerm {
  return term?.kind === "list" && term.values.series === "ua" && term.values.ending === "l" && (term.sharedDetails ?? []).some((d) => d.values.role === "kind");
}

/**
 * An and-list of one or more items under one `a` join (joins.md#and-lists-a), each item a noun with no number on it or
 * a pronoun: not a nested list, a clause, a blank or a quote.
 */
export function isAndList(term: Term | undefined): term is ListTerm {
  if (term?.kind !== "list" || term.values.series !== "a" || term.parts.length !== 1 || !term.members.length) return false;
  return term.members.every((m) => (m.kind === "thing" && !m.details.some(isNumber)) || m.kind === "pronoun");
}

/** Whether a term fills one of the claim's roles (the same object). */
const fillsRole = (reading: Reading | undefined, term: Term | undefined): boolean =>
  !!reading && !!term && Object.values(reading.claim.roles).includes(term);

/**
 * The later member of a `xun` join (*and then not*, joins.md#clause-joins): the reader gives it a verb that is a `u`
 * list of one verb with no join word, and a wordless `joinSeries:u` frame on that list. The verb it denies, or undefined.
 */
export function thenNotVerb(reading: Reading | undefined): Extract<Term, { kind: "thing" }> | undefined {
  const verb = reading?.claim.verb;
  if (verb?.kind !== "list" || verb.join || verb.values.series !== "u" || verb.members.length !== 1) return undefined;
  if (!(verb.frames ?? []).some((f) => f.key === "joinSeries:u" && !f.words.length)) return undefined;
  const denied = verb.members[0]!;
  return denied.kind === "thing" ? denied : undefined;
}

/**
 * A frame a command may carry and still run, because the evaluator runs what it does (src/interpret/evaluate.ts): the
 * row's grammar section says what the command means when run. A const, like {@link PASS_THROUGH}: no host widens it.
 * A prohibition with any of these stays beyond (bounded-evaluator: non-goals).
 */
export const COMPOSES: readonly PassThroughRow[] = [
  {
    family: "hinge",
    key: "overlay:clause_hinge:th",
    when: (frame, _all, reading) => CONDITION_HINGES.has(hingeGloss(frame) ?? "") && conditionOf(frame, reading) !== undefined,
    anchors: ["causation.md#if", "causation.md#only-if"],
    why: "A command under *if* or *only if* with a `blarl` condition asks for the act when the condition holds: the condition is asked as a yes / no question, and the act runs only on *yes*. A hosted noun (`[th-if | bl-rain]`) gives no claim to ask and stays beyond.",
  },
  {
    family: "binder",
    key: "joinSeries:ua",
    when: (frame, _all, reading) => isEvery(frame.hosted) && fillsRole(reading, frame.hosted),
    anchors: ["joins.md#everything-ua"],
    why: "`zual` with a kind after it is every member of that kind but the items listed before it; a command with it asks for the act on each of them. With no kind (*everything but*), or reaching on into a later clause, it stays beyond.",
  },
  {
    family: "binder",
    key: "slot:newMember",
    when: (frame, _all, reading) => isAndList(frame.hosted) && fillsRole(reading, frame.hosted),
    anchors: ["joins.md#and-lists-a"],
    why: "An and-list fills one role with every item; a command with it asks for the act on each item. The reader marks acting together only by the verb's `-x`, which keeps the command beyond.",
  },
  {
    family: "polarity",
    key: "joinSeries:u",
    when: (frame, _all, reading) =>
      !frame.words.length && reading?.claim.verb?.kind === "list" && (reading.claim.verb.frames ?? []).includes(frame) && thenNotVerb(reading) !== undefined,
    anchors: ["joins.md#clause-joins", "clause-sequence.md#clause-sequence"],
    why: "`xun` joins two clauses as *and then not*: the later clause is the act denied, as with `vul`, so a command asks the listener to keep from it.",
  },
] as const;

/** The composing row that holds a frame, if one does; `reading` is the command, for a condition the next sentence gives. */
export function composes(frame: Frame, all: readonly Frame[] = [frame], reading?: Reading): PassThroughRow | undefined {
  return COMPOSES.find(
    (row) => row.family === frame.family && (row.key === undefined || row.key === frame.key) && (!row.when || row.when(frame, all, reading)),
  );
}
