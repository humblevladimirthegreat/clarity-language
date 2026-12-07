/**
 * In force: which readings of a log still stand, because no later reading withdraws them (decision 3 of the
 * shared-interpretation epic; the say rows of solver.md#holders-and-say-words, item 6).
 *
 * A later reading withdraws an earlier one in two forms, and only when its frames are the withdrawing move and nothing
 * else ({@link WITHDRAWALS}):
 * - **opposite**: the same move with the opposite answer: a `yul` (*don't*) after a `yol` of the same act, either way
 *   round; a say word with the opposite answer and the same source, part, reach and ending (a later grant withdraws the
 *   same source's ban as a later ban withdraws its grant).
 * - **no longer**: the same say said again under `huvum` / `huvul` (*no longer*), the phase word over the say word
 *   (`zazozon huvum vowurol hwuvam.`). Say over phase (`zazozon vowurol hwuvam huvum.`) and `huvur` (*paused*) do not.
 *
 * *The same act* is `match()` both ways on the two claims, and *the same source* is `match()` both ways on the say
 * words' parties, each read in its own turn's persons, as the matcher's sites give them; never a rule of its own. No link
 * ties a withdrawal to the reading it withdraws, so every earlier move is tried. A withdrawn reading still withdraws
 * those before it, as `say.withdrawn` in the solver does.
 *
 * It reads readings only (frames, values, party, hosted, order); never the parse tree.
 */
import { turnPersons, youOf, type Log, type LogEntry } from "./log.js";
import { match, type MatchOptions, type TermSite } from "./match.js";
import type { Claim, Frame, Reading, Term } from "./types.js";

// ── The table ───────────────────────────────────────────────────────────────

export type WithdrawalForm = "opposite" | "noLonger";

/**
 * One frame that takes part in a withdrawal. A `move` row is a frame that can be withdrawn and can withdraw: `field` is
 * the value that says yes or no, and `opposite` its opposed pairs, either way round. A `noLonger` row is a phase frame
 * that, over a move frame, withdraws the same move said before.
 */
export type WithdrawalRow =
  | { role: "move"; key: string; field: string; opposite: readonly (readonly [string, string])[]; anchors: string[]; why: string }
  | { role: "noLonger"; key: string; values: Readonly<Record<string, string>>; anchors: string[]; why: string };

export const WITHDRAWALS: readonly WithdrawalRow[] = [
  {
    role: "move",
    key: "edge:force",
    field: "series",
    opposite: [["o", "u"]],
    anchors: ["speech-moves.md#speech-act-statement-question-command"],
    why: "`yol` gives a command and `yul` forbids the act: a later one of the same act takes the earlier back.",
  },
  {
    role: "move",
    key: "wordFamily:say",
    field: "answer",
    opposite: [["a", "u"], ["o", "u"]],
    anchors: ["permission-consent.md#say-precedence"],
    why: "A later say with the opposite answer and the same who, part, reach and ending withdraws the earlier one.",
  },
  {
    role: "noLonger",
    key: "overlay:phasal:h",
    values: { gloss: "no-longer" },
    anchors: ["already-still-yet.md#stage-of-change", "permission-consent.md#say-precedence"],
    why: "`huvum` says the state has stopped: the say repeated under it withdraws the earlier one.",
  },
  {
    role: "noLonger",
    key: "overlay:phasal:h",
    values: { gloss: "no-longer.lasting" },
    anchors: ["already-still-yet.md#stage-of-change", "permission-consent.md#say-precedence"],
    why: "`huvul` says the state has stopped and will not come back: the say repeated under it withdraws the earlier one.",
  },
];

const moveRow = (frame: Frame) => WITHDRAWALS.find((row): row is Extract<WithdrawalRow, { role: "move" }> => row.role === "move" && row.key === frame.key);

const noLongerRow = (frame: Frame) =>
  WITHDRAWALS.find(
    (row): row is Extract<WithdrawalRow, { role: "noLonger" }> =>
      row.role === "noLonger" && row.key === frame.key && Object.entries(row.values).every(([k, v]) => frame.values[k] === v),
  );

// ── Moves ───────────────────────────────────────────────────────────────────

/** A reading's move: its move frame, and the phase frame over it when it says the move no longer holds. */
type Move = { frame: Frame; row: Extract<WithdrawalRow, { role: "move" }>; noLonger?: Frame };

/** The reading's move, when its frames are one move frame alone, or a `noLonger` phase frame over one; else undefined. */
function moveOf(reading: Reading): Move | undefined {
  const frames = reading.frames;
  if (frames.length === 1) {
    const row = moveRow(frames[0]!);
    return row ? { frame: frames[0]!, row } : undefined;
  }
  if (frames.length !== 2) return undefined;
  const phase = frames.find((f) => noLongerRow(f));
  const frame = frames.find((f) => f !== phase);
  const row = frame && moveRow(frame);
  if (!phase || !frame || !row) return undefined;
  const over = reading.order.some((o) => o.over === phase && o.under === frame);
  return over ? { frame, row, noLonger: phase } : undefined;
}

/** One picked or withdrawing reading in log order, with its turn and the matcher's site for it. */
type Placed = { reading: Reading; entry: LogEntry; turn: number; site: TermSite; move?: Move };

function placed(log: Log): Placed[] {
  return log.entries.flatMap((entry, turn) =>
    entry.readings.map((reading) => {
      const move = moveOf(reading);
      return { reading, entry, turn, site: { reading, ...turnPersons(entry, turn), person: youOf(reading, turn) }, ...(move ? { move } : {}) };
    }),
  );
}

// ── Sameness, through the matcher ───────────────────────────────────────────

const both = (a: Claim, b: Claim, sa: TermSite, sb: TermSite, options: InForceOptions): boolean => {
  const base: MatchOptions = options.referent ? { referent: options.referent } : {};
  return !!match(a, b, { ...base, querySite: sa, targetSite: sb }) && !!match(b, a, { ...base, querySite: sb, targetSite: sa });
};

/** A frame's party and hosted term as a claim, so the matcher compares who has the say (and to whom) as it compares roles. */
const whoClaim = (frame: Frame): Claim => ({
  roles: { ...(frame.party ? { z: frame.party } : {}), ...(frame.hosted ? { b: frame.hosted } : {}) },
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
  return both(earlier.reading.claim, later.reading.claim, earlier.site, later.site, options) ? form : undefined;
}

// ── In force ────────────────────────────────────────────────────────────────

export type InForceOptions = {
  /** The host's referent for a term, as the matcher takes it; unset, terms match by root. */
  referent?: MatchOptions["referent"];
};

/** One picked reading a later reading withdraws, the first such in log order. */
export type Withdrawal = { reading: Reading; turn: number; by: Reading; byTurn: number; form: WithdrawalForm };

export type InForceReport = {
  /** The picked readings no later reading withdraws, in log order. */
  inForce: Reading[];
  withdrawn: Withdrawal[];
  /**
   * Picked readings whose frames are not one move frame alone ({@link WITHDRAWALS}): nothing can withdraw them, so they
   * are in force; listed so a caller can see which.
   */
  unplaced: Reading[];
};

/**
 * The top-level readings of the log that `pick` selects (standing commands, say-framed readings, any reading), split
 * into those in force and those a later reading withdraws.
 */
export function inForceReport(log: Log, pick: (reading: Reading, entry: LogEntry) => boolean, options: InForceOptions = {}): InForceReport {
  const all = placed(log);
  const report: InForceReport = { inForce: [], withdrawn: [], unplaced: [] };
  all.forEach((p, i) => {
    if (!pick(p.reading, p.entry)) return;
    if (!p.move || p.move.noLonger) report.unplaced.push(p.reading);
    for (const later of all.slice(i + 1)) {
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
