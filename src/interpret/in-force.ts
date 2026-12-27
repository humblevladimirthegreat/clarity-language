/**
 * In force: which readings of a log still stand, because no later reading withdraws them (interpreter.md#in-force;
 * the say rows of solver.md#holders-and-say-words, row 6).
 *
 * A later reading withdraws an earlier one in two forms, and only when its frames are the withdrawing move and nothing
 * else ({@link WITHDRAWALS}), but for the frames that are part of its act (a command's first-mention noun,
 * `yol vohel dubogal.`), the second of two act words, which only says how the act sounds (`yul yal vowurol.`), and
 * those a caller lets ride with it ({@link Riders}):
 * - **opposite**: the same move with the opposite answer: a `yul` (*don't*) after a `yol` of the same act, either way
 *   round; a say word with the opposite answer and the same source, part, reach and ending (a later grant withdraws the
 *   same source's ban as a later ban withdraws its grant).
 * - **no longer**: the same say said again under `huvum` / `huvul` (*no longer*), the phase word over the say word
 *   (`zazozon huvum vowurol hwuvam.`). Say over phase (`zazozon vowurol hwuvam huvum.`) and `huvur` (*paused*) do not.
 *   A command's force is an edge, always ordered over the phase, so the same command under `huvum` withdraws it
 *   (`yol huvum vowurol.` after `yol vowurol.`).
 *
 * *The same act* is `match()` both ways on the two claims, and *the same source* is `match()` both ways on the say
 * words' parties, each read in its own turn's persons, as the matcher's sites give them; never a rule of its own. No link
 * ties a withdrawal to the reading it withdraws, so every earlier move is tried. A withdrawn reading still withdraws
 * those before it, as `say.withdrawn` in the solver does.
 *
 * It reads readings only (frames, values, party, hosted, order); never the parse tree.
 */
import { SERIES, VOWEL } from "../grammar/jobs.generated.js";
import { isActFrameKey } from "../parse/scope.js";
import { turnPersons, youOf, type Log, type LogEntry } from "./log.js";
import { match, type MatchOptions, type TermSite } from "./match.js";
import type { Claim, Detail, Frame, Reading, Term } from "./types.js";

// ── The table ───────────────────────────────────────────────────────────────

export type WithdrawalForm = "opposite" | "noLonger";

/**
 * One frame that takes part in a withdrawal. A `move` row is a frame that can be withdrawn and can withdraw: `field` is
 * the value that says yes or no, and `opposite` its opposed pairs, either way round. A `noLonger` row is a phase frame
 * that, over a move frame, withdraws the same move said before. An `act` row is a frame that is part of the act under
 * a move frame of `on`, not a move of its own: it does not count among the reading's frames, and the two readings must
 * carry the same such frames, with matching hosted terms. A `second` row is a frame that takes no part when it comes
 * after an act word that is a move with one of the `opposite` values (a command or a prohibition): neither it nor the
 * values it `leaves` on that first act word's frame count, in the move or in the comparison.
 */
export type WithdrawalRow =
  | { role: "move"; key: string; field: string; opposite: readonly (readonly [string, string])[]; anchors: string[]; why: string }
  | { role: "noLonger"; key: string; values: Readonly<Record<string, string>>; anchors: string[]; why: string }
  | { role: "act"; key: string; on: readonly string[]; anchors: string[]; why: string }
  | { role: "second"; key: string; leaves: readonly string[]; anchors: string[]; why: string };

export const WITHDRAWALS: readonly WithdrawalRow[] = [
  {
    role: "move",
    key: "edge:force",
    field: "series",
    opposite: [[SERIES.rankMore, SERIES.not]],
    anchors: ["speech-moves.md#speech-act-statement-question-command"],
    why: "`yol` gives a command and `yul` forbids the act: a later one of the same act takes the earlier back.",
  },
  {
    role: "move",
    key: "wordFamily:say",
    field: "answer",
    opposite: [[VOWEL.open, VOWEL.close], [VOWEL.back, VOWEL.close]],
    anchors: ["permission-consent.md#say-precedence"],
    why: "A later say with the opposite answer and the same who, part, reach and ending withdraws the earlier one.",
  },
  {
    role: "noLonger",
    key: "overlay:phasal:adverb",
    values: { gloss: "no-longer" },
    anchors: ["already-still-yet.md#stage-of-change", "permission-consent.md#say-precedence"],
    why: "`huvum` says the state has stopped: the say repeated under it withdraws the earlier one.",
  },
  {
    role: "noLonger",
    key: "overlay:phasal:adverb",
    values: { gloss: "no-longer.lasting" },
    anchors: ["already-still-yet.md#stage-of-change", "permission-consent.md#say-precedence"],
    why: "`huvul` says the state has stopped and will not come back: the say repeated under it withdraws the earlier one.",
  },
  {
    role: "act",
    key: "slot:newMember",
    on: ["edge:force", "wordFamily:say"],
    anchors: ["joins.md#new-member-in-a-command", "permission-consent.md#say-precedence"],
    why: "In a command or under a say word, a noun mentioned for the first time names what the act is done to, one such thing: it is part of the act, which a later `yul` or say of it withdraws.",
  },
  {
    role: "act",
    key: "overlay:clause_hinge:stance",
    on: ["wordFamily:say"],
    anchors: ["permission-consent.md#say-words", "permission-consent.md#say-precedence"],
    why: "A say word before an *if* is about the whole thought, so the condition is part of what the say is about, and only a later say with the same condition withdraws it.",
  },
  {
    role: "second",
    key: "edge:force",
    leaves: ["ask"],
    anchors: ["more-turn-words.md#stacked-acts", "more-turn-words.md#doubled-act"],
    why: "In two act words the first is what you really do; the second only says how it sounds, and a doubled one is the same act, more insistent: which one it is, or whether it is there, changes nothing in what is taken back.",
  },
];

const moveRow = (frame: Frame) => WITHDRAWALS.find((row): row is Extract<WithdrawalRow, { role: "move" }> => row.role === "move" && row.key === frame.key);

const noLongerRow = (frame: Frame) =>
  WITHDRAWALS.find(
    (row): row is Extract<WithdrawalRow, { role: "noLonger" }> =>
      row.role === "noLonger" && row.key === frame.key && Object.entries(row.values).every(([k, v]) => frame.values[k] === v),
  );

const actRow = (frame: Frame) => WITHDRAWALS.find((row): row is Extract<WithdrawalRow, { role: "act" }> => row.role === "act" && row.key === frame.key);

const secondRow = (frame: Frame) => WITHDRAWALS.find((row): row is Extract<WithdrawalRow, { role: "second" }> => row.role === "second" && row.key === frame.key);

// ── Moves ───────────────────────────────────────────────────────────────────

/**
 * A reading's move: its move frame, the phase frame over it when it says the move no longer holds, and the frames that
 * are part of its act ({@link WITHDRAWALS}' `act` rows), in reading order.
 */
type Move = { frame: Frame; row: Extract<WithdrawalRow, { role: "move" }>; noLonger?: Frame; acts: Frame[] };

/**
 * The reading's move, when its frames are one move frame alone, or a `noLonger` phase frame over one (under it, for the
 * force edge, which the reader always orders outermost), besides the frames `riders` lets ride with them, those
 * that are part of the move's act and a second act word's; else undefined.
 */
function moveOf(reading: Reading, riders: Riders = {}): Move | undefined {
  const kept = reading.frames.filter((f) => !riders.frame?.(f, reading.frames));
  const acts = kept.filter((f) => actRow(f));
  const seconds = secondsOf(reading);
  const move = moveAmong(reading, kept.filter((f) => !acts.includes(f) && !seconds.includes(f)));
  if (!move || !acts.every((f) => actRow(f)!.on.includes(move.row.key))) return undefined;
  const left = seconds.flatMap((f) => secondRow(f)!.leaves);
  const values = Object.fromEntries(Object.entries(move.frame.values).filter(([key]) => !left.includes(key)));
  return { ...move, frame: left.length ? { ...move.frame, values } : move.frame, acts };
}

/**
 * The frames of the reading that a `second` row leaves out: the act words after the first, in reading order as
 * `standing.ts` takes the first, when the first commands or forbids. Under one that asks or states (`yel yol`,
 * `yal yul`) none is left out, so the reading is no move.
 */
function secondsOf(reading: Reading): Frame[] {
  const [first, ...later] = reading.frames.filter((f) => isActFrameKey(f.key));
  const row = first && moveRow(first);
  return row?.opposite.flat().includes(first!.values[row.field] ?? "") ? later.filter((f) => secondRow(f)) : [];
}

/** The move of `frames`, a reading's frames less its riders, act frames and second act word: one move frame, or a phase frame and one. */
function moveAmong(reading: Reading, frames: Frame[]): Omit<Move, "acts"> | undefined {
  if (frames.length === 1) {
    const row = moveRow(frames[0]!);
    return row ? { frame: frames[0]!, row } : undefined;
  }
  if (frames.length !== 2) return undefined;
  const phase = frames.find((f) => noLongerRow(f));
  const frame = frames.find((f) => f !== phase);
  const row = frame && moveRow(frame);
  if (!phase || !frame || !row) return undefined;
  const over = reading.order.some((o) => (o.over === phase && o.under === frame) || (row.key === "edge:force" && o.over === frame && o.under === phase));
  return over ? { frame, row, noLonger: phase } : undefined;
}

/**
 * The claim with the riders' details left out: those a riding frame lists as its `occasions`, and those `riders.detail`
 * takes. The same claim when nothing rides.
 */
function actOf(reading: Reading, riders: Riders = {}): Claim {
  const riding = reading.frames.filter((f) => riders.frame?.(f, reading.frames));
  const occasions = new Set(riding.flatMap((f) => f.occasions ?? []));
  const details = reading.claim.details.filter((d) => !occasions.has(d) && !riders.detail?.(d));
  return details.length === reading.claim.details.length ? reading.claim : { ...reading.claim, details };
}

/** One picked or withdrawing reading in log order, with its turn, the matcher's site for it, and its act without the riders' details. */
type Placed = { reading: Reading; entry: LogEntry; turn: number; site: TermSite; act: Claim; move?: Move };

/** Every reading of the log that is said: a stored plan orders nothing and withdraws nothing. */
function placed(log: Log, riders?: Riders): Placed[] {
  return log.entries.flatMap((entry, turn) => (entry.plan ? [] : entry.readings.map((reading) => place(reading, entry, turn, riders))));
}

function place(reading: Reading, entry: LogEntry, turn: number, riders?: Riders): Placed {
  const move = moveOf(reading, riders);
  const site = { reading, ...turnPersons(entry, turn), person: youOf(reading, turn) };
  return { reading, entry, turn, site, act: actOf(reading, riders), ...(move ? { move } : {}) };
}

// ── Sameness, through the matcher ───────────────────────────────────────────

const both = (a: Claim, b: Claim, sa: TermSite, sb: TermSite, options: InForceOptions): boolean => {
  const base: MatchOptions = options.referent ? { referent: options.referent } : {};
  return !!match(a, b, { ...base, querySite: sa, targetSite: sb }) && !!match(b, a, { ...base, querySite: sb, targetSite: sa });
};

/** A frame's party and hosted term as a claim, so the matcher compares who has the say (and to whom) as it compares roles. */
const whoClaim = (frame: Frame): Claim => ({
  roles: { ...(frame.party ? { subject: frame.party } : {}), ...(frame.hosted ? { extraNoun: frame.hosted } : {}) },
  predicate: [],
  details: [],
});

const opposed = (row: Move["row"], a: string | undefined, b: string | undefined): boolean =>
  a !== undefined && b !== undefined && row.opposite.some(([x, y]) => (a === x && b === y) || (a === y && b === x));

/** Every value but the answer the same: part, reach, ending and a source the word names (`rules`, `unsaid`). */
function sameValues(a: Frame, b: Frame, skip?: string): boolean {
  const keys = new Set([...Object.keys(a.values), ...Object.keys(b.values)]);
  return [...keys].every((k) => k === skip || a.values[k] === b.values[k]);
}

const presence = (a: Term | undefined, b: Term | undefined): boolean => !a === !b;

/** A turn's listener as `turnPersons` names it, unless the turn names none (`listener(N)`, a different one each turn). */
const namedListener = (site: TermSite): string | undefined => (site.listener && !site.listener.startsWith("listener(") ? site.listener : undefined);

/**
 * Only the speaker who gave an order takes it back, and only from the listener it was given to: a *don't* from someone
 * else, or to someone else, is a new move, not a withdrawal. A turn that names no listener counts as the same one.
 */
function sameTalk(a: TermSite, b: TermSite): boolean {
  if (a.speaker !== b.speaker) return false;
  const la = namedListener(a);
  const lb = namedListener(b);
  return la === undefined || lb === undefined || la === lb;
}

/** The same act frames, pair by pair in reading order: the same key and values, and hosted terms that match both ways. */
function sameActs(a: readonly Frame[], b: readonly Frame[], sa: TermSite, sb: TermSite, options: InForceOptions): boolean {
  return (
    a.length === b.length &&
    a.every((f, i) => {
      const g = b[i]!;
      return f.key === g.key && sameValues(f, g) && presence(f.hosted, g.hosted) && both(whoClaim(f), whoClaim(g), sa, sb, options);
    })
  );
}

/** Does `later` withdraw `earlier`, and in which form? */
function withdrawsBy(earlier: Placed, later: Placed, options: InForceOptions): WithdrawalForm | undefined {
  const target = earlier.move;
  const by = later.move;
  if (!target || !by || target.noLonger || target.row !== by.row) return undefined;
  const field = target.row.field;
  const form: WithdrawalForm | undefined = by.noLonger
    ? sameValues(target.frame, by.frame)
      ? "noLonger"
      : undefined
    : opposed(target.row, target.frame.values[field], by.frame.values[field]) && sameValues(target.frame, by.frame, field)
      ? "opposite"
      : undefined;
  if (!form) return undefined;
  if (target.row.key === "edge:force" && !sameTalk(earlier.site, later.site)) return undefined;
  if (!presence(target.frame.party, by.frame.party) || !presence(target.frame.hosted, by.frame.hosted)) return undefined;
  if (!both(whoClaim(target.frame), whoClaim(by.frame), earlier.site, later.site, options)) return undefined;
  if (!sameActs(target.acts, by.acts, earlier.site, later.site, options)) return undefined;
  return both(earlier.act, later.act, earlier.site, later.site, options) ? form : undefined;
}

// ── In force ────────────────────────────────────────────────────────────────

/**
 * What may ride with a move frame without leaving the reading unplaced: a standing order's restrictor, its hinge, its
 * time-hinge detail (decision 1 of the bounded evaluator, option (a)). The caller fills it, from the standing rows of
 * `COMPOSES` in `host.ts`. A riding frame does not count among the reading's frames, and the act is compared with the
 * riders' details left out on both sides, so a later *don't* of the act withdraws the order whatever its occasions.
 */
export type Riders = {
  /** Does this frame ride? `all` is every frame of the reading. A riding frame's `occasions` details ride with it. */
  frame?: (frame: Frame, all: readonly Frame[]) => boolean;
  /** Does this claim detail ride (a time hinge, `overlay:clause_hinge:*:while`)? */
  detail?: (detail: Detail) => boolean;
};

export type InForceOptions = {
  /** The host's referent for a term, as the matcher takes it; unset, terms match by root. */
  referent?: MatchOptions["referent"];
  /** The frames and claim details that may ride with a move frame; unset, a reading with any other frame is unplaced. */
  riders?: Riders;
  /** Is this later reading a command that was not done? It then withdraws nothing; unset, none is. */
  undone?: (reading: Reading, entry: LogEntry) => boolean;
};

/** One picked reading a later reading withdraws, the first such in log order. */
export type Withdrawal = { reading: Reading; turn: number; by: Reading; byTurn: number; form: WithdrawalForm };

/** Which picked readings of a log stand, which a later reading withdraws, and which nothing could withdraw. */
export type InForceReport = {
  /** The picked readings no later reading withdraws, in log order. */
  inForce: Reading[];
  /** Each picked reading a later reading withdraws, with the reading that does it. */
  withdrawn: Withdrawal[];
  /**
   * Picked readings whose frames are not one move frame alone, riders, act frames and a second act word aside ({@link WITHDRAWALS}): nothing can withdraw them, so they
   * are in force; listed so a caller can see which.
   */
  unplaced: Reading[];
};

/**
 * The top-level readings of the log that `pick` selects (standing commands, say-framed readings, any reading), split
 * into those in force and those a later reading withdraws.
 */
export function inForceReport(log: Log, pick: (reading: Reading, entry: LogEntry) => boolean, options: InForceOptions = {}): InForceReport {
  const all = placed(log, options.riders);
  const report: InForceReport = { inForce: [], withdrawn: [], unplaced: [] };
  all.forEach((p, i) => {
    if (!pick(p.reading, p.entry)) return;
    if (!p.move || p.move.noLonger) report.unplaced.push(p.reading);
    for (const later of all.slice(i + 1)) {
      if (options.undone?.(later.reading, later.entry)) continue;
      const form = withdrawsBy(p, later, options);
      if (form) return void report.withdrawn.push({ reading: p.reading, turn: p.turn, by: later.reading, byTurn: later.turn, form });
    }
    report.inForce.push(p.reading);
  });
  return report;
}

/** The top-level readings of the log that `pick` selects and no later reading withdraws, in log order. */
export function inForce(log: Log, pick: (reading: Reading, entry: LogEntry) => boolean, options: InForceOptions = {}): Reading[] {
  return inForceReport(log, pick, options).inForce;
}

/**
 * Does a reading of the log after turn `turn` withdraw `reading`, said in `entry` (`log.entries[turn]`), as `inForce`
 * matches a withdrawal to what it withdraws? For a reading its caller kept from when its turn was in the log's window:
 * outside the window the log gives that turn no readings, so `inForce` no longer sees it.
 */
export function withdrawnIn(log: Log, reading: Reading, entry: LogEntry, turn: number, options: InForceOptions = {}): boolean {
  const earlier = place(reading, entry, turn, options.riders);
  return placed(log, options.riders).some((later) => later.turn > turn && !options.undone?.(later.reading, later.entry) && withdrawsBy(earlier, later, options) !== undefined);
}
