/**
 * The loop (the interpreter plan's loop section): `run(text, session)` reads one user turn against the session's log and
 * dispatches each top-level reading on its force frame.
 *
 * | Force | Loop does |
 * |-------|-----------|
 * | statement | calls `told`, then adds the turn to the log unless `told` refused |
 * | said | as a statement: a turn word that makes no claim (a greeting, an interjection alone) |
 * | question | `ask`, then `holds`, then `verdict`; replies |
 * | command, prohibition | resolves the roles with `refer`, then runs `handler` |
 *
 * A framed command fails closed: it runs only when every frame on it, other than its force, is on the pass-through
 * list (host.ts). Outcomes: `parse` (did not parse), `beyond` (parsed, but something on it is not read, not ordered,
 * not accepted, not handled, or framed off the list; always named), `refused` (the host or its verdict said no), `ok`.
 * A turn with any reading beyond dispatches nothing and leaves the log as it was; a turn with a refused statement
 * dispatches the rest and leaves the log as it was. A turn is logged whole or not at all, but cut where a sentence asks
 * the person something: the log then ends with that sentence, and the rest is logged after the reply (turn-parts.ts). One
 * whose statement asks waits outside the log ({@link Telling}), and enters it once every statement is told.
 * A command that starts with `xan` or `xun` runs nothing when the command before it was not done (then-stops.ts): it is
 * `refused`, with `stoppedBy`.
 */
import { ROLE, SERIES } from "../grammar/jobs.generated.js";
import { memberText } from "../forms/set-jobs.js";
import type { ClassifyTables } from "../parse/classify.js";
import { isParseRejection } from "../parse/try-parse.js";
import { parseWithTables } from "../parse/parse-core.js";
import { ask, type Match } from "./ask.js";
import { evaluate, conditionHinges, eachRoles, joinMembers, joinReadings, stepVerb, type Asked, type AskedAfter, type ConditionResult, type Evaluation, type Referred, type StepResult } from "./evaluate.js";
import {
  blankSites,
  composes,
  composesDetail,
  isTimeHinge,
  passThrough,
  thenNotVerb,
  type Answer,
  type Answered,
  type Bound,
  type ClaimRole,
  type Effect,
  type FillAnswer,
  type Held,
  type Host,
  type Question,
  type Session,
  type Verdict,
} from "./host.js";
import { firstPlace } from "./steps.js";
import { emptyLog, readQuestion, ruleBroken, type Log, type RuleBroken } from "./log.js";
import { allReadings } from "./read.js";
import { carriedOf } from "./reply-record.js";
import { plain } from "./standing.js";
import { checkStanding, emptyStanding, isStanding, sentenceKey, withdraws, type Firing } from "./standing-orders.js";
import { commandBefore, startsWithThen } from "./then-stops.js";
import {
  answerLeaf,
  askReply,
  cannotSayDraft,
  fillClauseDraft,
  fillFragmentDrafts,
  heldLeaf,
  placeBlank,
  firstReply,
  noDraft,
  whyReply,
  whichOneDraft,
  yesDraft,
  type PlaceBlank,
  type Reply,
} from "./reply.js";
import { logPart, logRest, referNoun, sentencesBefore, sentencesFrom, sentenceText, stopAt, type LogAt, type Part, type Place, type Stop, type Turn } from "./turn-parts.js";
import type { Detail, Frame, Reading, ReadingId, Term } from "./types.js";
import { CLAIM_ROLES } from "./claim-roles.js";

export type Outcome = "parse" | "beyond" | "refused" | "ok";

/**
 * `said`: a turn word that is neither an act word nor *yes* / *no* (a greeting, an interjection alone) makes no claim; it
 * is logged and handed to `told` like a statement, and no handler runs. A *yes* / *no* is a statement: the polar word
 * implies `yal` / `yam` (sentence-linkers.md#past-a-period).
 */
export type Force = "statement" | "said" | "question" | "command" | "prohibition";

/** One thing that put a turn beyond the loop, named. */
export type BeyondPart = {
  kind: "unread" | "unordered" | "accepts" | "force" | "frame" | "detail" | "clauses" | "verb" | "handler" | "refer";
  reading: ReadingId;
  /** The construction, frame key, host part, or verb root. */
  name: string;
  frame?: Frame;
};

/** What the loop did with one top-level reading of a turn: its force, its outcome, and what the host and the solver gave back. */
export type ReadingResult = {
  reading: Reading;
  force: Force;
  /** `beyond`, `refused` or `ok`, as the file header says; a reading that is there parsed. */
  outcome: Exclude<Outcome, "parse">;
  /** Why it was refused: the host's or the verdict's reason. */
  refused?: string;
  /**
   * For a command that starts with `xan` or `xun` and was not done because the one before it was not: the command that
   * could not be done, at the head of a chain of them. It is `refused`, and no host call was made for it.
   */
  stoppedBy?: ReadingId;
  /** What the reading did beyond being read: the host's own records. */
  effects: Effect[];
  /** The lines the interpreter shows for it. */
  replies: Reply[];
  /** For a question: the log readings that answer it (`ask`). */
  matches?: Match[];
  /** For a question: the host's live state for its claim (`holds`). */
  held?: Held[];
  /** For a question: the ruling on it, the host's or the loop's default. */
  verdict?: Verdict;
  /** A command's handler calls, in run order (evaluate.ts). */
  steps?: StepResult[];
  /** A command's conditions, each with the verdict it was asked to (evaluate.ts): a `no` is why it ran nothing. */
  conditions?: ConditionResult[];
};

/** What the loop did with one turn: its outcome, each top-level reading's result, and what the turn did and showed as a whole. */
export type TurnResult = RuleBroken & {
  /** `parse`, `beyond`, `refused` or `ok`, as the file header says. For `parse`, `rejection` and `anchor` name the rule the turn breaks, when its error names one. */
  outcome: Outcome;
  /** The parse error, for `parse`. */
  error?: string;
  /** For `beyond`: every part, named. */
  beyond: BeyondPart[];
  readings: ReadingResult[];
  /** Every reading's effects, in reading order. */
  effects: Effect[];
  /** Every reading's replies, in reading order. */
  replies: Reply[];
  /** Every handler call the turn's commands made, in run order, with its outcome and effects. */
  steps: StepResult[];
  /** The standing orders that fired after the turn, in log order, each with its own steps (standing-orders.ts). */
  firings: Firing[];
  /**
   * The question a step or a told statement asked the person, which ended the turn: it waits on the next turn's reply (the
   * session's `pending`), and its reading is `refused` with the question's `about` until then.
   */
  asked?: { reading: ReadingId; question: Question<unknown> };
  /** The command or statement this turn replied to: its result is among `readings`, with what ran from the step that asked. */
  resumed?: ReadingId;
  /** The command or statement this turn did not reply to: it, and the rest of its turn, were dropped with no host call. */
  dropped?: ReadingId;
};

/** A session with a host: its log starts empty, with the host's re-parse window. */
export function createSession<E>(host: Host<E>, tables: ClassifyTables, options: { speaker?: string; text?: string } = {}): Session<E> {
  return {
    host,
    tables,
    log: emptyLog({ ...(host.window !== undefined ? { window: host.window } : {}), ...(options.text ? { text: options.text } : {}) }),
    speaker: options.speaker ?? "user",
    at: 0,
    standing: emptyStanding(),
  };
}

/** The reading's own force frame: its first act word. */
function forceFrame(reading: Reading): Frame | undefined {
  return reading.frames.find((f) => f.family === "force");
}

const SERIES_FORCE: Readonly<Record<string, Force>> = { [SERIES.and]: "statement", [SERIES.orExactlyOne]: "question", [SERIES.rankMore]: "command", [SERIES.not]: "prohibition" };

/** A claim with nothing in it: no verb, role, predicate, detail or clause join. */
function emptyClaim(reading: Reading): boolean {
  const { verb, roles, predicate, details, clauses } = reading.claim;
  return !verb && !clauses && !Object.keys(roles).length && !predicate.length && !details.length;
}

/** The force a reading is dispatched on; undefined for an act the loop does not dispatch. */
export function forceOf(reading: Reading): Force | undefined {
  const frame = forceFrame(reading);
  if (frame?.key === "reading:greeting") return "said";
  if (!frame) return emptyClaim(reading) && reading.frames.some((f) => f.key === "edge:interjection") ? "said" : "statement";
  return SERIES_FORCE[frame.values["series"] ?? ""];
}

/** Logged and handed to `told`: a statement, or a turn word that makes no claim. */
const isTold = (force: Force | undefined): boolean => force === "statement" || force === "said";

/** Every frame a command carries other than its force: on the clause, and on its terms and details at any depth. */
export function commandFrames(reading: Reading): Frame[] {
  const own = forceFrame(reading);
  const out: Frame[] = reading.frames.filter((f) => f !== own);
  const seen = new Set<object>();
  const detail = (d: Detail): void => {
    if (seen.has(d)) return;
    seen.add(d);
    out.push(...(d.frames ?? []));
    d.details?.forEach(detail);
    if (d.hosted) term(d.hosted);
  };
  const term = (t: Term): void => {
    if (seen.has(t)) return;
    seen.add(t);
    if ("frames" in t && t.frames) out.push(...t.frames);
    if ("details" in t && t.details) t.details.forEach(detail);
    if (t.kind === "list") {
      t.members.forEach(term);
      t.sharedDetails?.forEach(detail);
      if (t.bound) detail(t.bound);
    }
  };
  const { claim } = reading;
  if (claim.verb) term(claim.verb);
  Object.values(claim.roles).forEach((t) => t && term(t));
  claim.predicate.forEach(term);
  claim.details.forEach(detail);
  for (const list of reading.stanceLists ?? []) out.push(...(list.inner ?? []));
  return [...new Set(out)];
}


/** A host that takes every verb, for text that is read and never run: with it {@link commandBeyond} says only what no host could run. */
export const ANY_HOST: Host<unknown> = {
  handler: () => () => {
    throw new Error("this text is read, never run");
  },
  refer: () => ({ kind: "none" }),
};

/**
 * What puts a command (or one member of its clause join) beyond the loop: a frame on neither `PASS_THROUGH` nor
 * `COMPOSES` (and on a prohibition, any `COMPOSES` frame), a time hinge, a clause join the walk does not run (and any
 * on a prohibition), a verb that is not a root, no handler, roles with no `refer`, or an and-list in a role of a verb
 * with `-x` (acting together, which the walk does not run once per item). A joined command's verb, handler and refer
 * checks run on each member; a `xun` member's denied act runs as a prohibition, so only its own denial composes. A
 * standing form or a *no longer* runs only on the whole command (`top`), never on one member of a join.
 */
export function commandBeyond<E>(reading: Reading, force: Force, host: Host<E>, top = true, sentence: Reading = reading): BeyondPart[] {
  const out: BeyondPart[] = [];
  const frames = commandFrames(reading);
  const denied = thenNotVerb(reading) !== undefined;
  for (const frame of frames) {
    const row = force === "command" ? composes(frame, frames, reading) : undefined;
    const whole = top || (!row?.standing && !row?.withdraws);
    if (passThrough(frame, frames) || (row && whole && (!denied || row.family === "polarity"))) continue;
    out.push({ kind: "frame", reading: reading.id, name: `${frame.family}:${frame.key}`, frame });
  }
  for (const d of reading.claim.details.filter(isTimeHinge)) {
    if (force === "command" && top && !denied && composesDetail(d, reading)) continue;
    out.push({ kind: "detail", reading: reading.id, name: `${d.kind}:${d.key}` });
  }
  const clauses = reading.claim.clauses;
  if (clauses) {
    const joined = force === "command" ? joinMembers(clauses) : undefined;
    const word = clauses.kind === "list" ? clauses.join?.raw : undefined;
    if (!joined) return [...out, { kind: "clauses", reading: reading.id, name: word ? `clause join ${word}` : "clause join" }];
    for (const member of joinReadings(joined)) {
      // The act word is the sentence's and reaches each member by nesting (interpreter.md#boundaries): a member holds no force of its own.
      const own = forceFrame(member);
      if (own) out.push({ kind: "force", reading: member.id, name: own.key, frame: own });
      else out.push(...commandBeyond(member, force, host, false, sentence));
    }
    return out;
  }
  const verb = reading.claim.verb;
  const root = stepVerb(reading)?.root;
  if (root === undefined) out.push({ kind: "verb", reading: reading.id, name: verb?.kind ?? "none" });
  else if (!host.handler?.(root)) out.push({ kind: "handler", reading: reading.id, name: root });
  if (verb?.kind === "thing" && verb.values?.["plural"] === "x") {
    for (const each of eachRoles(reading, sentence).filter((e) => !e.every)) out.push({ kind: "verb", reading: reading.id, name: `${verb.head.raw}: -x with the and-list in ${each.place ? "place" : memberText("form.roleLetter", each.role)}` });
  }
  if (!host.refer && CLAIM_ROLES.some((role) => reading.claim.roles[role])) out.push({ kind: "refer", reading: reading.id, name: "refer" });
  return out;
}

/** What puts a reading beyond the loop before dispatch. */
async function beyondBefore<E>(reading: Reading, session: Session<E>, turn: readonly Reading[]): Promise<BeyondPart[]> {
  const { host } = session;
  const out: BeyondPart[] = [];
  for (const r of allReadings([reading])) {
    for (const u of r.unread) out.push({ kind: "unread", reading: r.id, name: u.construction });
    for (const [a, b] of r.unordered) out.push({ kind: "unordered", reading: r.id, name: `${a.key} / ${b.key}` });
  }
  const accepts = (await host.accepts?.(reading, session, turn)) ?? [];
  for (const part of accepts) out.push({ kind: "accepts", reading: reading.id, name: part });
  const force = forceOf(reading);
  if (!force) out.push({ kind: "force", reading: reading.id, name: forceFrame(reading)!.key, frame: forceFrame(reading)! });
  if ((force === "command" || force === "prohibition") && !host.onlyLogs?.(reading)) out.push(...commandBeyond(reading, force, host));
  return out;
}

/**
 * The sentences the turn's commands ask as conditions: each a later sentence a composing hinge's `grounds` link names
 * (`yol vowurol thohem blarl. zerulal vuzuvem.`). The loop does not tell them: a condition is asked, not stated. The
 * turn is beyond, the hinge named, when such a sentence is missing, is not a statement, or would be logged with other
 * statements (the log takes a turn whole, so it would hold the condition as said).
 */
function groundedConditions<E>(read: readonly Reading[]): { ids: Set<ReadingId>; beyond: BeyondPart[] } {
  const ids = new Set<ReadingId>();
  const beyond: BeyondPart[] = [];
  const hinges = read.flatMap((r) => (forceOf(r) === "command" ? allReadings([r]) : [])).flatMap((r) => conditionHinges(r, read).map((h) => ({ r, h })));
  for (const { r, h } of hinges) {
    if (!h.grounds) continue;
    ids.add(h.grounds);
    if (!h.condition || forceOf(h.condition) !== "statement") {
      beyond.push({ kind: "frame", reading: r.id, name: `${h.frame.family}:${h.frame.key} grounds ${h.grounds}`, frame: h.frame });
    }
  }
  if (ids.size && read.some((r) => !ids.has(r.id) && isTold(forceOf(r)))) {
    for (const { r, h } of hinges) {
      if (h.grounds) beyond.push({ kind: "frame", reading: r.id, name: `${h.frame.family}:${h.frame.key} grounds ${h.grounds} in a told turn`, frame: h.frame });
    }
  }
  return { ids, beyond };
}

/**
 * A command: its walk (evaluate.ts), each step referring its roles, then running the verb's handler. `after` is what a
 * question of a step comes after: *which one?* is a short reply to the person's line, so it is checked after that line
 * (fill-ask-jobs.md#short-replies).
 * A verb with no handler found here is beyond, before any step runs. A standing order, and a command under *no longer*
 * (a withdrawal), run nothing when given: they are `ok`, and logged as every turn is (standing-orders.ts).
 */
async function command<E>(
  reading: Reading,
  force: Force,
  after: () => AskedAfter,
  session: Session<E>,
  turn: readonly Reading[],
  referred: Referred,
): Promise<{ result: ReadingResult; asked?: Asked<E> } | BeyondPart[]> {
  if (session.host.onlyLogs?.(reading)) return { result: { reading, force, outcome: "ok", effects: [], replies: [], steps: [] } };
  const late = commandBeyond(reading, force, session.host).filter((p) => p.kind === "verb" || p.kind === "handler");
  if (late.length) return late;
  if (isStanding(reading) || withdraws(reading)) return { result: { reading, force, outcome: "ok", effects: [], replies: [], steps: [] } };
  const done = await evaluate(reading, session, { turn, after, referred });
  return { result: commandResult(reading, force, done), ...(done.asked ? { asked: done.asked } : {}) };
}

/** A command's result, from its evaluation (or what ran of it since it resumed). */
function commandResult<E>(reading: Reading, force: Force, done: Evaluation<E>): ReadingResult {
  return {
    reading,
    force,
    outcome: done.outcome,
    ...(done.refused !== undefined ? { refused: done.refused } : {}),
    effects: done.effects,
    replies: done.replies,
    steps: done.steps,
    conditions: done.conditions,
  };
}

/**
 * A command or a told statement waiting on the person's reply to its question (interpreter-hosts.md#the-host): its turn,
 * cut after it when it can be, and its place there. The next turn that parses replies to it, and the turn goes on from
 * there with the `rest`; or it does not, and the command and the rest of its turn are dropped. A told statement's turn
 * is outside the log until it is told (`telling`).
 */
export type Pending<E> = { turn: Turn; place: Place; sentence: Reading; asked: Asked<E>; rest: Part[]; telling?: Telling };

/**
 * A turn whose statements are being told: the log as it will be once they are (a reply is read against it), and whether
 * one was refused for good, which keeps the turn out.
 */
type Telling = LogAt & { refused: boolean };

/** Each sentence's result, by its reading. */
type Results = Map<Reading, ReadingResult>;

/** The conversation the next turn is read in: the session's log, with the turn that waits outside it on a question. */
export const conversation = <E>(session: Session<E>): Log => session.pending?.telling?.log ?? session.log;

/** Tell the host one statement. A question of its own (`asked`) calls it again with the answer; a *no* to *may I?* refuses it. */
async function tell<E>(reading: Reading, after: () => AskedAfter, session: Session<E>, answers: readonly Answered<E>[] = []): Promise<Evaluation<E>> {
  const none = { steps: [], conditions: [], effects: [], replies: [] };
  const said = (await session.host.told?.(reading, session, answers)) ?? [];
  if (Array.isArray(said)) return { ...none, outcome: "ok", effects: said.map((e) => ({ reading: reading.id, ...e })) };
  if (!("ask" in said)) return { ...none, outcome: "refused", refused: said.reason };
  const question = said.ask;
  const asked: Asked<E> = {
    step: reading,
    sentence: reading,
    question,
    resume: async (answer) =>
      answer.kind === "may" && !answer.yes ? { ...none, outcome: "refused", refused: `${question.about}: no` } : tell(reading, after, session, [...answers, { question, answer }]),
    drop: async () => {},
  };
  return { ...none, outcome: "refused", refused: question.about, replies: [askReply(question, session.tables, after(), reading)], asked };
}

/** A told statement's result. */
function toldResult<E>(reading: Reading, done: Evaluation<E>): ReadingResult {
  return { reading, force: forceOf(reading)!, outcome: done.outcome, ...(done.refused !== undefined ? { refused: done.refused } : {}), effects: done.effects, replies: done.replies };
}

/** Where a turn stops if the sentence at `place` asks, worked out once and only when it does. */
function stopOnce<E>(turn: Turn, place: Place, now: () => LogAt, session: Session<E>): () => Stop {
  let stop: Stop | undefined;
  return () => (stop ??= stopAt(turn, place, now(), session));
}

/** Tell a turn's statements from a place on, in text order; one that asks the person stops there, waiting on the session. */
async function tellFrom<E>(turn: Turn, from: Place, session: Session<E>, results: Results, telling: Telling): Promise<void> {
  for (const { place, reading } of sentencesFrom(turn, from)) {
    if (!isTold(forceOf(reading))) continue;
    const stop = stopOnce(turn, place, () => telling, session);
    const done = await tell(reading, () => stop().asks, session);
    results.set(reading, toldResult(reading, done));
    if (done.asked) {
      const { parts, rest, log, at } = stop();
      turn.parts = parts;
      session.pending = { turn, place, sentence: reading, asked: done.asked, rest, telling: { ...telling, log, at } };
      return;
    }
    if (done.outcome === "refused") telling.refused = true;
  }
}

/**
 * What a sentence that starts with `xan` or `xun`, said right after `said`, is stopped by: the last command there, when it
 * was not done, or the one that stopped it. A command with no result ran nothing: its handler was gone when its turn came.
 * `before` is what stands from the turn before, when `said` holds no command and no statement.
 */
function undoneBefore(said: readonly Reading[], results: Results, before: ReadingId | undefined): ReadingId | undefined {
  const command = commandBefore(said);
  if (!command) return command === undefined ? before : undefined;
  const done = results.get(command);
  return !done || done.outcome === "refused" ? (done?.stoppedBy ?? command.id) : undefined;
}

/** Keep on the session what a `xan` or `xun` that opens the next turn is stopped by, if anything. */
function keepUndone<E>(session: Session<E>, by: ReadingId | undefined): void {
  if (by) session.undone = { by, entries: session.log.entries.length };
  else delete session.undone;
}

/**
 * Dispatch a turn's questions and commands from a place on, in text order. A command that starts with `xan` or `xun` after
 * one that was not done makes no host call, and neither stands as an order nor withdraws one. A command whose step asks the person ends
 * the turn there: it is kept as the session's `pending`, with the sentences after it.
 */
async function dispatch<E>(turn: Turn, from: Place, session: Session<E>, results: Results, late: BeyondPart[]): Promise<void> {
  for (const { place, reading, part } of sentencesFrom(turn, from)) {
    const force = forceOf(reading)!;
    if (force === "statement" || force === "said") continue;
    if (force === "question") {
      results.set(reading, await question(reading, part.text, sentenceText(part, place.index, session.tables), session));
      continue;
    }
    const stoppedBy = startsWithThen(reading) ? undoneBefore(sentencesBefore(turn, place), results, turn.before) : undefined;
    if (stoppedBy) {
      results.set(reading, { reading, force, outcome: "refused", refused: "the command before it was not done", stoppedBy, effects: [], replies: [], steps: [] });
      if (part.logged) (session.standing ??= emptyStanding()).stopped.add(sentenceKey({ speaker: session.speaker, at: part.logged.at }, place.index));
      continue;
    }
    const stop = stopOnce(turn, place, () => session, session);
    const out = await command(reading, force, () => stop().asks, session, part.readings, turn.referred);
    if (Array.isArray(out)) {
      late.push(...out);
      continue;
    }
    results.set(reading, out.result);
    if (out.asked) {
      const { parts, rest, log, at } = stop();
      turn.parts = parts;
      session.log = log;
      session.at = at;
      session.pending = { turn, place, sentence: reading, asked: out.asked, rest };
      return;
    }
  }
}

/**
 * Go on with a turn from a place: tell its statements first (`telling`), log it once all are told and none was refused,
 * then dispatch its questions and commands. A turn whose statement asks stops before any command runs. `given` is the
 * first `at` the turn was logged at.
 */
async function goOn<E>(turn: Turn, from: Place, session: Session<E>, results: Results, telling?: Telling): Promise<{ late: BeyondPart[]; given?: number }> {
  const late: BeyondPart[] = [];
  if (!telling) {
    await dispatch(turn, from, session, results, late);
    return { late };
  }
  await tellFrom(turn, from, session, results, telling);
  if (session.pending) return { late };
  const given = session.at;
  if (telling.refused) turn.parts = turn.parts.map(({ logged: _out, ...part }) => part);
  else {
    session.log = telling.log;
    session.at = telling.at;
  }
  await dispatch(turn, { part: 0, index: 0 }, session, results, late);
  return { late, ...(telling.refused ? {} : { given }) };
}

/**
 * A short reply: a turn of one sentence with no verb of its own, which the reader reads as the sentence before with its
 * words put in (fill-ask-jobs.md#short-replies). The reading holds the whole sentence, so the turn's own parse says:
 * alone, it is rejected for having no sentence before it to answer.
 */
function isShortReply(text: string, reading: Reading, tables: ClassifyTables): boolean {
  if (!reading.claim.verb) return false;
  try {
    parseWithTables(text, tables, { afterSentence: true });
    return false;
  } catch (error) {
    if (!isParseRejection(error)) throw error;
    return ruleBroken(error).rejection === "shortReplyNoSentence";
  }
}

/**
 * The clause a short reply answers, with the reply's own words in place: the step that asked, each role, the predicate
 * and the first place detail the reply said put over its own. The log reads the reply after the last clause before it,
 * which in a clause join may not be the step's, so only what the reply said is taken from there (reply-record.ts).
 */
function answeredClause(reply: Reading, step: Reading, said: Reading["claim"]): Reading {
  const place = firstPlace(said);
  const own = firstPlace(step.claim);
  const { claim } = step;
  return {
    ...step,
    id: reply.id,
    links: [...step.links, ...reply.links],
    claim: {
      ...claim,
      roles: { ...claim.roles, ...said.roles },
      predicate: said.predicate.length ? said.predicate : claim.predicate,
      details: place ? [place, ...claim.details.filter((d) => d !== own)] : claim.details,
    },
  };
}

/** The noun a reply said in the asked role: the role's term, or for a place (`/b/` with no role term) the first place detail's landmark. */
const saidNoun = (said: Reading["claim"], role: ClaimRole): Term | undefined => said.roles[role] ?? (role === ROLE.extraNoun ? firstPlace(said)?.hosted : undefined);

/**
 * The term a short reply gives the asked role: the noun it said there. An adjective said with the noun, or alone
 * (`deboral gerulol.`, *a red bell*), says which one is meant, since the reply's own words have no verb: alone, it is
 * about the step's own noun. A reply with neither answers nothing.
 */
function replyTerm(clause: Reading, said: Reading["claim"], role: ClaimRole): Term | undefined {
  const noun = saidNoun(said, role);
  const adjectives = said.predicate.flatMap((p) => ("details" in p && p.details ? p.details.filter((d) => d.kind === "adjective") : []));
  if (!noun && (!adjectives.length || Object.keys(said.roles).length)) return undefined;
  const term = noun ?? saidNoun(clause.claim, role);
  if (!term || !adjectives.length || (term.kind !== "thing" && term.kind !== "pronoun")) return term;
  return { ...term, details: [...(term.details ?? []), ...adjectives] };
}

/** The polar word a turn answers *may I?* with: one linked to the sentence right before it, when that is the waiting turn's last. */
function polarReply<E>(waiting: Pending<E>, reply: Reading, log: Log): boolean | undefined {
  const before = log.entries.at(-2);
  if (!before || before.at !== waiting.turn.parts.at(-1)?.logged?.at) return undefined;
  const word = reply.links.find((l) => l.kind === "polar" && before.readings.some((r) => r.id === l.to))?.values?.["gloss"];
  return word === "yes" ? true : word === "no" ? false : undefined;
}

/**
 * The person's answer, when the turn replies to the waiting question: *may I?* takes a polar word, `yaol` or `yuol`;
 * *which?* a short reply whose noun in the asked role (or what the host's `pick` finds) refers to one of the candidates.
 * Undefined for any other turn, which drops the command, and for a reply that is beyond the loop. `log` ends with the reply.
 */
async function replyTo<E>(waiting: Pending<E>, reply: Reading, text: string, log: Log, session: Session<E>): Promise<Answer<E> | undefined> {
  const { question, step } = waiting.asked;
  const beyond = async (): Promise<boolean> => (await beyondBefore(reply, session, [reply])).length > 0;
  if (question.kind === "may") {
    const yes = polarReply(waiting, reply, log);
    return yes === undefined || (await beyond()) ? undefined : { kind: "may", yes };
  }
  const short = shortReply(text, reply, step, session.tables);
  if (!short || (await beyond())) return undefined;
  const entity = await pickedBy(short, question, session);
  return entity === undefined ? undefined : { kind: "which", entity };
}

/** A short reply to a step's question: the step's clause with the reply's words in it, and what the reply itself said. */
export type ShortReply = { clause: Reading; said: Reading["claim"] };

/** The reply as {@link ShortReply}, or undefined for a turn that is none. `reply` was read after the sentence it answers. */
export function shortReply(text: string, reply: Reading, step: Reading, tables: ClassifyTables): ShortReply | undefined {
  const said = isShortReply(text, reply, tables) ? carriedOf(reply)?.said.reading.claim : undefined;
  return said && { clause: answeredClause(reply, step, said), said };
}

/** What a short reply names in a role. */
export async function namedIn<E>({ clause, said }: ShortReply, role: ClaimRole, session: Session<E>): Promise<E[]> {
  const term = replyTerm(clause, said, role);
  const referent = term && session.host.refer ? await session.host.refer(term, { reading: clause, role, session }) : undefined;
  return referent?.kind === "one" ? [referent.entity] : referent?.kind === "several" ? referent.entities : [];
}

/** The candidate of a *which?* that a short reply picks, when it picks one. */
export async function pickedBy<E>(short: ShortReply, question: Extract<Question<E>, { kind: "which" }>, session: Session<E>): Promise<E | undefined> {
  if (question.pick) {
    const entity = await question.pick(short.clause, session);
    return entity !== undefined && question.candidates.includes(entity) ? entity : undefined;
  }
  const fits = question.role ? (await namedIn(short, question.role, session)).filter((e) => question.candidates.includes(e)) : [];
  return fits.length === 1 ? fits[0] : undefined;
}

/**
 * The loop's verdict when the host gives none: held state first (a held claim that does not hold says *no*), then plain
 * matches from the log. A framed match never decides by default; that is the host's verdict.
 */
export function defaultVerdict(question: Reading, matches: readonly Match[], held: readonly Held[]): Verdict {
  const counted = matches.filter(plain);
  const ids = counted.map((m) => m.reading.id);
  // A fill question asked again in short (`yel zalazun.`) keeps its blank and not its act word's `ask`.
  if (forceFrame(question)?.values["ask"] === "fillAsk" || blankSites(question.claim).length) {
    const answers: FillAnswer[] = [
      ...counted.flatMap((m) => m.binding.blanks.map((b) => ({ at: b.at, term: b.term }))),
      ...held.filter((h) => h.holds).flatMap((h) => Object.entries(h.answers ?? {}).map(([at, leaf]) => ({ at, leaf: leaf! }))),
    ];
    const because = [...ids, ...held.filter((h) => h.holds).map((h) => h.source)];
    return answers.length ? { kind: "fill", answers, because } : { kind: "unknown", because: [] };
  }
  const yes = held.filter((h) => h.holds).map((h) => h.source);
  const no = held.filter((h) => !h.holds).map((h) => h.source);
  if (no.length && !yes.length && !ids.length) return { kind: "no", because: no };
  if (yes.length || ids.length) return { kind: "yes", because: [...ids, ...yes] };
  return { kind: "unknown", because: [] };
}

/** The referents of a question's roles that are not blanks, each `refer` awaited in role order. */
async function boundOf<E>(reading: Reading, session: Session<E>): Promise<Bound<E>> {
  const out: Bound<E> = {};
  const refer = session.host.refer;
  if (!refer) return out;
  for (const role of CLAIM_ROLES) {
    const term = reading.claim.roles[role];
    if (term && term.kind !== "blank") out[role] = await refer(term, { reading, role, side: "query", session });
  }
  return out;
}

/**
 * The yes / no question path: ask the log, then live state (`holds`, with the question's roles referred), then the
 * host's verdict, awaited, or the default verdict. A question and a command's condition (evaluate.ts) both go through
 * it, so a framed match is decided by the verdict alone. `answer` is the person's to the *may I?* of the last asking.
 */
export async function askVerdict<E>(reading: Reading, session: Session<E>, answer?: Answer<E>): Promise<{ matches: Match[]; held: Held[]; verdict: Verdict }> {
  const { host } = session;
  const matches = ask(reading, session.log, host, { asker: session.speaker });
  const held = host.holds ? await host.holds(reading.claim, await boundOf(reading, session), reading, session, answer) : [];
  if (!Array.isArray(held)) return { matches, held: [], verdict: { kind: "refused", reason: held.reason, ...(held.which ? { which: held.which } : {}), ...(held.ask ? { ask: held.ask } : {}), ...(held.may ? { may: held.may } : {}) } };
  const verdict = host.verdict ? await host.verdict(reading, matches, held) : defaultVerdict(reading, matches, held);
  return { matches, held, verdict };
}

/** A question: ask the log, then live state, then the verdict, then replies. `text` is what the person said, and `line` the question's own sentence of it. */
async function question<E>(reading: Reading, text: string, line: string, session: Session<E>): Promise<ReadingResult> {
  const { tables } = session;
  const { matches, held, verdict } = await askVerdict(reading, session);
  const base = { reading, force: "question" as const, effects: [], matches, held, verdict };
  const replies: Reply[] = [];
  const push = (reply: Reply | undefined) => reply && replies.push(reply);
  if (verdict.kind === "refused") {
    if (verdict.which) push(firstReply("whichOne", [whichOneDraft(verdict.which)], tables, { before: text }));
    if (verdict.ask) push(askReply(verdict.ask, tables, { before: text, follows: false }, reading));
    return { ...base, outcome: "refused", refused: verdict.reason, replies };
  }
  if (verdict.kind === "yes") push(firstReply("yes", [yesDraft()], tables));
  else if (verdict.kind === "no") push(firstReply("no", [noDraft()], tables));
  else if (verdict.kind === "unknown") push(firstReply("cannotSay", [cannotSayDraft()], tables));
  else if (verdict.kind === "fill") {
    // A where blank (a detail's, from blankSites) answers with the question's hook, and is found in its line by its at.
    const sites = blankSites(reading.claim);
    const placeAt = (at: string): PlaceBlank | undefined => {
      const site = sites.find((s) => s.at === at);
      return site ? placeBlank(line, site, sites, tables) : undefined;
    };
    // The host says the answer: a log term that names a person is said from the host to the asker; a held leaf already is.
    const leaves = verdict.answers.flatMap((a) => {
      const place = placeAt(a.at);
      const leaf = a.leaf ? heldLeaf(a.leaf, place) : a.term ? answerLeaf(a.term, a.at, tables, place, { log: session.log, asker: session.speaker }) : undefined;
      return leaf ? [{ at: a.at, place, ...leaf }] : [];
    });
    const unique = [...new Map(leaves.map((l) => [l.leaf, l])).values()];
    const fragments = fillFragmentDrafts(unique);
    push(firstReply("fillFragment", fragments, tables, { phrase: true }));
    if (unique.length === 1) {
      const clause = fillClauseDraft(line, unique[0]!.at, unique[0]!, tables, unique[0]!.place);
      if (clause) push(firstReply("fillClause", [clause], tables));
    }
    // An answer no line spells (a value such as `a>b.txt`) shows its English alone, as a host's question does.
    if (!replies.length) push(fragments[0] ? { shape: "fillFragment", english: fragments[0].english } : firstReply("cannotSay", [cannotSayDraft()], tables));
  }
  if (verdict.because.length) replies.push(whyReply(verdict.because));
  return { ...base, outcome: "ok", replies };
}

/**
 * Read one user turn against the session and act on it. Updates `session.log` and `session.at` for every turn that is
 * not `parse` or `beyond` (commands and prohibitions included, so the standing orders in force are a function of the
 * log), unless `told` refused a statement in it, or a command asks a sentence of it as its condition. Then checks the
 * standing orders in force, and runs those that fire (standing-orders.ts). Await each turn before sending the next, so
 * the log stays a function of its turns.
 *
 * With a question waiting, a turn that replies to it goes on with what asked. Any other turn drops that, with no host
 * call: the rest of a dropped command's turn is logged and not run, a dropped statement's turn was never logged, and the
 * new turn is read after it. One that does not parse there keeps the question open.
 */
export async function run<E>(text: string, session: Session<E>): Promise<TurnResult> {
  const waiting = session.pending;
  if (!waiting) return runTurn(text, session);
  const replied = await runReply(text, session, waiting);
  if (replied) return replied;
  const { log, at } = session;
  delete session.pending;
  for (const part of waiting.telling ? [] : waiting.rest) {
    const next = logPart(session, part.text, session);
    if ("rejected" in next) continue;
    session.log = next.log;
    session.at = next.at;
  }
  // The command that asked was not done, nor any after it in its turn. A dropped statement's turn was never said.
  if (!waiting.telling) {
    const said = [...sentencesBefore(waiting.turn), ...waiting.rest.flatMap((part) => (part.reply ? [] : part.readings))];
    keepUndone(session, commandBefore(said) ? waiting.sentence.id : undefined);
  }
  const result = await runTurn(text, session);
  if (result.outcome === "parse") {
    Object.assign(session, { log, at, pending: waiting });
    return result;
  }
  await waiting.asked.drop();
  return { ...result, dropped: waiting.sentence.id };
}

/** Read a turn that answers no question, and act on it. */
async function runTurn<E>(text: string, session: Session<E>): Promise<TurnResult> {
  const { tables } = session;
  const empty = { beyond: [], readings: [], effects: [], replies: [], steps: [], firings: [] };
  let read: Reading[];
  try {
    read = readQuestion(session.log, text, tables, { speaker: session.speaker });
  } catch (error) {
    if (!isParseRejection(error)) throw error;
    return { outcome: "parse", error: error.message, ...ruleBroken(error), ...empty };
  }
  if (!read.length) return { outcome: "parse", error: "the turn holds no sentence", ...empty };
  const grounded = groundedConditions(read);
  const beyond: BeyondPart[] = [];
  for (const r of read) beyond.push(...(await beyondBefore(r, session, read)));
  beyond.push(...grounded.beyond);
  if (beyond.length) return { ...empty, outcome: "beyond", beyond };

  // The turn's referred terms: a later step's role that points back to one takes its entity (decision 7).
  const { undone } = session;
  const turn: Turn = { parts: [{ text, readings: read }], referred: new Map(), ...(undone?.entries === session.log.entries.length ? { before: undone.by } : {}) };
  let telling: Telling | undefined;
  // Every turn is logged (open decision 4, (a)) but one with a sentence asked as a condition: the log takes a turn whole, so
  // it would hold the condition as said. Nothing in that one is told: a sentence a command asks as its condition is not
  // stated (decision 3, bounded-evaluator plan), and it holds no other statement (`groundedConditions`).
  if (!grounded.ids.size) {
    const next = logPart(session, text, session);
    if ("rejected" in next) {
      const { error, rejection, anchor } = next.rejected;
      return { outcome: "parse", error, ...(rejection ? { rejection } : {}), ...(anchor ? { anchor } : {}), ...empty };
    }
    turn.parts = [next.part];
    telling = { log: next.log, at: next.at, refused: false };
  }
  // Statements (and turn words that make no claim) first: `told` runs before the turn is logged, and a refusal keeps the turn out of the log.
  const results: Results = new Map();
  const { readings } = turn.parts[0]!;
  const { late, given } = await goOn(turn, { part: 0, index: 0 }, session, results, telling);
  return endTurn(turn, readings, results, late, session, given, {});
}

/** Whether a part read again after a reply is still what the loop checked: nothing on it beyond, and each sentence of the same force. */
async function sameTurn<E>(now: Part, first: Part, log: Log, session: Session<E>): Promise<boolean> {
  for (const [i, r] of now.readings.entries()) {
    if (forceOf(r) !== forceOf(first.readings[i]!) || (await beyondBefore(r, { ...session, log }, now.readings)).length) return false;
  }
  return true;
}

/**
 * A turn said while a question waits, when it answers it: the command or statement goes on from what asked, then the
 * rest of its turn is logged after the reply, and told and dispatched. A reply is logged, and not told or dispatched: it
 * claims nothing of its own. Undefined for a turn that is no reply, with the session as it was.
 */
async function runReply<E>(text: string, session: Session<E>, waiting: Pending<E>): Promise<TurnResult | undefined> {
  const { turn, asked, telling, sentence, place } = waiting;
  const next = logPart(telling ?? session, text, session);
  if ("rejected" in next || next.part.readings.length !== 1) return undefined;
  const reading = next.part.readings[0]!;
  const answer = await replyTo(waiting, reading, text, next.log, session);
  if (!answer) return undefined;
  delete session.pending;
  let given: number | undefined;
  if (!telling) {
    given = session.at;
    session.log = next.log;
    session.at = next.at;
  }
  const reply: Part = { ...next.part, reply: true };
  turn.parts.push(reply);
  const done = await asked.resume(answer);
  if (answer.kind === "which") pickedNoun(turn, reply, asked, answer.entity);
  const results: Results = new Map([[sentence, telling ? toldResult(sentence, done) : commandResult(sentence, forceOf(sentence)!, done)]]);
  const extra = { resumed: sentence.id };
  if (done.asked) {
    session.pending = { ...waiting, asked: done.asked, ...(telling ? { telling: { ...telling, log: next.log, at: next.at } } : {}) };
    return endTurn(turn, [sentence], results, [], session, given, extra);
  }
  const { log, at } = await logRest(turn, waiting.rest, next, session, (now, first, before) => sameTurn(now, first, before, session));
  if (!telling) {
    session.log = log;
    session.at = at;
  }
  const readings = turn.parts.flatMap((p) => p.readings);
  const still = telling && { log, at, refused: telling.refused || done.outcome === "refused" };
  const went = await goOn(turn, { ...place, index: place.index + 1 }, session, results, still);
  // An order given in the waiting turn is first checked after the next one, as any order is.
  return endTurn(turn, readings, results, went.late, session, given ?? went.given, extra);
}

/** The noun a reply said in the asked role takes the referent of the step's own noun there, or the one picked. */
function pickedNoun<E>(turn: Turn, reply: Part, { question, step }: Asked<E>, entity: E): void {
  if (question.kind !== "which" || !question.role) return;
  const said = carriedOf(reply.readings[0]!)?.said.reading.claim;
  const noun = said && saidNoun(said, question.role);
  const own = question.place ? undefined : step.claim.roles[question.role];
  if (noun) referNoun(turn, reply, noun, (own && own.kind !== "list" && turn.referred.get(own)) || { kind: "one", entity });
}

/**
 * The end of a logged turn: its results put together, then the standing orders checked. A logged turn's orders are
 * kept, and a trigger the log meets fires, whatever the turn's own outcome; a turn that returned before this was not
 * logged, so it gave no order to keep. A question left waiting on the session is this turn's: every turn that parses
 * takes the one before it. `readings` gives the order of the results.
 */
async function endTurn<E>(
  turn: Turn,
  readings: readonly Reading[],
  results: Results,
  late: BeyondPart[],
  session: Session<E>,
  given: number | undefined,
  extra: Pick<TurnResult, "resumed">,
): Promise<TurnResult> {
  const done = readings.flatMap((r) => results.get(r) ?? []);
  const effects = done.flatMap((r) => r.effects);
  const replies = done.flatMap((r) => r.replies);
  const steps = done.flatMap((r) => r.steps ?? []);
  const firings = (await checkStanding<E>(session, given !== undefined ? { given } : {})) as Firing[];
  const pending = session.pending;
  // A turn whose statement waits is not said yet, so what stood before it still does.
  if (!pending?.telling) keepUndone(session, undoneBefore(sentencesBefore(turn), results, turn.before));
  const asked = pending ? { asked: { reading: pending.sentence.id, question: pending.asked.question as Question<unknown> } } : {};
  if (late.length) return { outcome: "beyond", beyond: late, readings: done, effects, replies, steps, firings, ...asked, ...extra };
  const outcome: Outcome = done.some((r) => r.outcome === "refused") ? "refused" : "ok";
  return { outcome, beyond: [], readings: done, effects, replies, steps, firings, ...asked, ...extra };
}
