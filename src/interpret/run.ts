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
 * dispatches the rest and leaves the log as it was. A turn is logged whole or not at all.
 */
import { invariant } from "../assert.js";
import { SERIES } from "../parse/series-jobs.js";
import type { ClassifyTables } from "../parse/classify.js";
import { isParseRejection } from "../parse/try-parse.js";
import { ask, type Match } from "./ask.js";
import { evaluate, conditionHinges, eachRoles, joinMembers, joinReadings, stepVerb, type ConditionResult, type Referred, type StepResult } from "./evaluate.js";
import { blankSites, composes, composesDetail, isTimeHinge, passThrough, thenNotVerb, type Bound, type Effect, type FillAnswer, type Held, type Host, type Session, type Verdict } from "./host.js";
import { appendTurn, emptyLog, readQuestion, ruleBroken, type RuleBroken } from "./log.js";
import { allReadings } from "./read.js";
import { plain } from "./standing.js";
import { checkStanding, emptyStanding, isStanding, withdraws, type Firing } from "./standing-orders.js";
import {
  answerLeaf,
  cannotSayDraft,
  fillClauseDraft,
  fillFragmentDrafts,
  heldLeaf,
  placeBlank,
  firstReply,
  noDraft,
  whyReply,
  yesDraft,
  type PlaceBlank,
  type Reply,
} from "./reply.js";
import type { Detail, Frame, Reading, ReadingId, Term } from "./types.js";
import { CLAIM_ROLES } from "./claim-roles.js";
import { roleCode } from "../parse/role-jobs.js";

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


/**
 * What puts a command (or one member of its clause join) beyond the loop: a frame on neither `PASS_THROUGH` nor
 * `COMPOSES` (and on a prohibition, any `COMPOSES` frame), a time hinge, a clause join the walk does not run (and any
 * on a prohibition), a verb that is not a root, no handler, roles with no `refer`, or an and-list in a role of a verb
 * with `-x` (acting together, which the walk does not run once per item). A joined command's verb, handler and refer
 * checks run on each member; a `xun` member's denied act runs as a prohibition, so only its own denial composes. A
 * standing form or a *no longer* runs only on the whole command (`top`), never on one member of a join.
 */
function commandBeyond<E>(reading: Reading, force: Force, host: Host<E>, top = true, sentence: Reading = reading): BeyondPart[] {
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
    for (const each of eachRoles(reading, sentence).filter((e) => !e.every)) out.push({ kind: "verb", reading: reading.id, name: `${verb.head.raw}: -x with the and-list in ${each.place ? "place" : roleCode(each.role)}` });
  }
  if (!host.refer && CLAIM_ROLES.some((role) => reading.claim.roles[role])) out.push({ kind: "refer", reading: reading.id, name: "refer" });
  return out;
}

/** What puts a reading beyond the loop before dispatch. */
function beyondBefore<E>(reading: Reading, host: Host<E>): BeyondPart[] {
  const out: BeyondPart[] = [];
  for (const r of allReadings([reading])) {
    for (const u of r.unread) out.push({ kind: "unread", reading: r.id, name: u.construction });
    for (const [a, b] of r.unordered) out.push({ kind: "unordered", reading: r.id, name: `${a.key} / ${b.key}` });
  }
  for (const part of host.accepts?.(reading) ?? []) out.push({ kind: "accepts", reading: reading.id, name: part });
  const force = forceOf(reading);
  if (!force) out.push({ kind: "force", reading: reading.id, name: forceFrame(reading)!.key, frame: forceFrame(reading)! });
  if (force === "command" || force === "prohibition") out.push(...commandBeyond(reading, force, host));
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
 * A command: its walk (evaluate.ts), each step referring its roles, then running the verb's handler. `text` is the
 * player's line: *which one?* is a short reply to it, so it is checked after that line (fill-ask-jobs.md#short-replies).
 * A verb with no handler found here is beyond, before any step runs. A standing order, and a command under *no longer*
 * (a withdrawal), run nothing when given: they are `ok`, and logged as every turn is (standing-orders.ts).
 */
async function command<E>(
  reading: Reading,
  force: Force,
  text: string,
  session: Session<E>,
  turn: readonly Reading[],
  referred: Referred,
): Promise<ReadingResult | BeyondPart[]> {
  const late = commandBeyond(reading, force, session.host).filter((p) => p.kind === "verb" || p.kind === "handler");
  if (late.length) return late;
  if (isStanding(reading) || withdraws(reading)) return { reading, force, outcome: "ok", effects: [], replies: [], steps: [] };
  const done = await evaluate(reading, session, { turn, text, referred });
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
 * The loop's verdict when the host gives none: held state first (a held claim that does not hold says *no*), then plain
 * matches from the log. A framed match never decides by default; that is the host's verdict.
 */
export function defaultVerdict(question: Reading, matches: readonly Match[], held: readonly Held[]): Verdict {
  const counted = matches.filter(plain);
  const ids = counted.map((m) => m.reading.id);
  if (forceFrame(question)?.values["ask"] === "fillAsk") {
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

/** The referents of a question's roles that are not blanks. */
function boundOf<E>(reading: Reading, session: Session<E>): Bound<E> {
  const out: Bound<E> = {};
  const refer = session.host.refer;
  if (!refer) return out;
  for (const role of CLAIM_ROLES) {
    const term = reading.claim.roles[role];
    if (term && term.kind !== "blank") out[role] = refer(term, { reading, role, side: "query", session });
  }
  return out;
}

/**
 * The yes / no question path: ask the log, then live state (`holds`, with the question's roles referred), then the
 * host's verdict, awaited, or the default verdict. A question and a command's condition (evaluate.ts) both go through
 * it, so a framed match is decided by the verdict alone.
 */
export async function askVerdict<E>(reading: Reading, session: Session<E>): Promise<{ matches: Match[]; held: Held[]; verdict: Verdict }> {
  const { host } = session;
  const matches = ask(reading, session.log, host, { asker: session.speaker });
  const held = host.holds?.(reading.claim, boundOf(reading, session)) ?? [];
  const verdict = host.verdict ? await host.verdict(reading, matches, held) : defaultVerdict(reading, matches, held);
  return { matches, held, verdict };
}

/** A question: ask the log, then live state, then the verdict, then replies. */
async function question<E>(reading: Reading, text: string, session: Session<E>): Promise<ReadingResult> {
  const { tables } = session;
  const { matches, held, verdict } = await askVerdict(reading, session);
  const base = { reading, force: "question" as const, effects: [], matches, held, verdict };
  if (verdict.kind === "refused") return { ...base, outcome: "refused", refused: verdict.reason, replies: [] };
  const replies: Reply[] = [];
  const push = (reply: Reply | undefined) => reply && replies.push(reply);
  if (verdict.kind === "yes") push(firstReply("yes", [yesDraft()], tables));
  else if (verdict.kind === "no") push(firstReply("no", [noDraft()], tables));
  else if (verdict.kind === "unknown") push(firstReply("cannotSay", [cannotSayDraft(tables)], tables));
  else if (verdict.kind === "fill") {
    // A where blank (a detail's, from blankSites) answers with the question's hook, and is found in its line by its at.
    const sites = blankSites(reading.claim);
    const placeAt = (at: string): PlaceBlank | undefined => {
      const site = sites.find((s) => s.at === at);
      return site ? placeBlank(text, site, sites, tables) : undefined;
    };
    const leaves = verdict.answers.flatMap((a) => {
      const place = placeAt(a.at);
      const leaf = a.leaf ? heldLeaf(a.leaf, place) : a.term ? answerLeaf(a.term, a.at, tables, place) : undefined;
      return leaf ? [{ at: a.at, place, ...leaf }] : [];
    });
    const unique = [...new Map(leaves.map((l) => [l.leaf, l])).values()];
    push(firstReply("fillFragment", fillFragmentDrafts(unique), tables, { phrase: true }));
    if (unique.length === 1) {
      const clause = fillClauseDraft(text, unique[0]!.at, unique[0]!, tables, unique[0]!.place);
      if (clause) push(firstReply("fillClause", [clause], tables));
    }
    if (!replies.length) push(firstReply("cannotSay", [cannotSayDraft(tables)], tables));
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
 */
export async function run<E>(text: string, session: Session<E>): Promise<TurnResult> {
  const { host, tables } = session;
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
  const beyond = [...read.flatMap((r) => beyondBefore(r, host)), ...grounded.beyond];
  if (beyond.length) return { ...empty, outcome: "beyond", beyond };
  // A sentence a command asks as its condition is not told (decision 3, bounded-evaluator plan).
  const told = (r: Reading): boolean => isTold(forceOf(r)) && !grounded.ids.has(r.id);

  let readings = read;
  let logged: Session<E>["log"] | undefined;
  // Every turn is logged (open decision 4, (a)) but one with a sentence asked as a condition: the log takes a turn whole, so it would hold the condition as said.
  if (!grounded.ids.size) {
    const log = appendTurn(session.log, { speaker: session.speaker, at: session.at, text }, tables);
    if (log.rejected.length > session.log.rejected.length) {
      const last = log.rejected[log.rejected.length - 1]!;
      return { outcome: "parse", error: last.error, ...(last.rejection ? { rejection: last.rejection } : {}), ...(last.anchor ? { anchor: last.anchor } : {}), ...empty };
    }
    const entry = log.entries[log.entries.length - 1];
    invariant(entry && log.entries.length > session.log.entries.length, "appendTurn neither logged nor rejected the turn");
    logged = log;
    readings = entry.readings;
  }

  // Statements (and turn words that make no claim) first: `told` runs before the turn is logged, and a refusal keeps the turn out of the log.
  const results: (ReadingResult | undefined)[] = readings.map((reading) => {
    const force = forceOf(reading);
    if ((force !== "statement" && force !== "said") || !told(reading)) return undefined;
    const said = host.told?.(reading, session) ?? [];
    if (!Array.isArray(said)) return { reading, force, outcome: "refused", refused: said.reason, effects: [], replies: [] };
    return { reading, force, outcome: "ok", effects: said.map((e) => ({ reading: reading.id, ...e })), replies: [] };
  });
  let given: number | undefined;
  if (logged && !results.some((r) => r?.outcome === "refused")) {
    session.log = logged;
    given = session.at;
    session.at += 1;
  }

  const late: BeyondPart[] = [];
  // The turn's referred terms: a later step's role that points back to one takes its entity (decision 7).
  const referred: Referred = new Map();
  for (const [i, reading] of readings.entries()) {
    const force = forceOf(reading)!;
    if (force === "statement" || force === "said") continue;
    if (force === "question") results[i] = await question(reading, text, session);
    else {
      const out = await command(reading, force, text, session, readings, referred);
      if (Array.isArray(out)) late.push(...out);
      else results[i] = out;
    }
  }
  const done = results.filter((r): r is ReadingResult => r !== undefined);
  const effects = done.flatMap((r) => r.effects);
  const replies = done.flatMap((r) => r.replies);
  const steps = done.flatMap((r) => r.steps ?? []);
  // A logged turn's orders are kept, and a trigger the log meets fires, whatever the turn's own outcome; a turn that
  // returned before this was not logged, so it gave no order to keep.
  const firings = (await checkStanding<E>(session, given !== undefined ? { given } : {})) as Firing[];
  if (late.length) return { outcome: "beyond", beyond: late, readings: done, effects, replies, steps, firings };
  const outcome: Outcome = done.some((r) => r.outcome === "refused") ? "refused" : "ok";
  return { outcome, beyond: [], readings: done, effects, replies, steps, firings };
}
