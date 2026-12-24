/**
 * A person's turn as the loop logs it (interpreter-hosts.md#the-host): in **parts**, each an entry of the log. A turn is
 * one part until a sentence of it asks the person something with more after it. It is then cut there, since a short reply
 * reaches the sentence right before it (fill-ask-jobs.md#short-replies): the reply is a part of its own, and the rest is
 * logged again after it. This file cuts and logs the parts; run.ts tells and dispatches their sentences.
 */
import { segmentUtterance } from "../forms/tokenize.js";
import type { ClassifyTables } from "../parse/classify.js";
import { isWord } from "../parse/scope.js";
import type { LexWord } from "../parse/types.js";
import type { AskedAfter, Referred } from "./evaluate.js";
import type { Referent, Session } from "./host.js";
import { appendTurn, type Log } from "./log.js";
import type { Reading, ReadingId, Term } from "./types.js";

/**
 * One part of a turn: its text and its sentences' readings. `reply` marks the person's answer to a question, which is
 * neither told nor dispatched. `logged` is its place in the log: the log before it, its `at`, and its words in the parse
 * its readings came from. A part with none is not in the log, or was read before the log had its place, and is never cut.
 */
export type Part = { text: string; readings: readonly Reading[]; reply?: true; logged?: { before: Log; at: number; words: { first: number; count: number } } };

/**
 * A turn in progress: its parts in spoken order, and the terms its steps referred. `before` is the command not done that
 * a `xan` or `xun` opening the turn follows (`Session.undone`).
 */
export type Turn = { parts: Part[]; referred: Referred; before?: ReadingId };

/** A sentence of a turn: its part, and its place there. */
export type Place = { part: number; index: number };

/** The log, and the next turn's `at`. */
export type LogAt = { log: Log; at: number };

/** A turn's sentences from a place on, in spoken order, less the replies. */
export function* sentencesFrom(turn: Turn, from: Place): Generator<{ place: Place; reading: Reading; part: Part }> {
  for (const [p, part] of turn.parts.entries()) {
    if (part.reply || p < from.part) continue;
    for (const [index, reading] of part.readings.entries()) if (p > from.part || index >= from.index) yield { place: { part: p, index }, reading, part };
  }
}

/** The readings of a turn's sentences before a place, in spoken order, less the replies; with no place, all of them. */
export function sentencesBefore(turn: Turn, to?: Place): Reading[] {
  const all = [...sentencesFrom(turn, { part: 0, index: 0 })];
  return all.filter(({ place }) => !to || place.part < to.part || (place.part === to.part && place.index < to.index)).map(({ reading }) => reading);
}

/** Log a text as the person's next turn; undefined when it does not parse there or holds no sentence, with why. */
export function logPart<E>({ log, at }: LogAt, text: string, session: Session<E>): { part: Part; log: Log; at: number } | { rejected: Log["rejected"][number] } {
  const next = appendTurn(log, { speaker: session.speaker, at, text }, session.tables);
  if (next.rejected.length > log.rejected.length) return { rejected: next.rejected.at(-1)! };
  const { readings, words } = next.entries.at(-1)!;
  return { part: { text, readings, ...(words ? { logged: { before: log, at, words } } : {}) }, log: next, at: at + 1 };
}

/**
 * A text cut after its `count`th sentence of `of`, and the words before the cut; undefined when the end marks do not
 * give the sentences one each, or something other than a word opens the rest.
 */
function cutText(text: string, count: number, of: number, tables: ClassifyTables): { head: string; tail: string; words: number } | undefined {
  const segments = segmentUtterance(text, tables.inventory);
  const marks = segments.flatMap((s, i) => (s.kind === "punct" ? [i] : []));
  if (marks.length + (segments.at(-1)?.kind === "punct" ? 0 : 1) !== of) return undefined;
  const end = marks[count - 1]!;
  const next = segments[end + 1];
  if (next?.kind !== "word") return undefined;
  return { head: text.slice(0, next.start).trimEnd(), tail: text.slice(next.start), words: segments.slice(0, end).filter((s) => s.kind === "word").length };
}

/** One sentence of a part, as it was said; the whole text when it cannot be cut there. */
export function sentenceText({ text, readings }: Part, index: number, tables: ClassifyTables): string {
  const from = index ? cutText(text, index, readings.length, tables)?.tail : text;
  if (from === undefined || index === readings.length - 1) return from ?? text;
  return cutText(from, 1, readings.length - index, tables)?.head ?? text;
}

/** A turn stopped at a sentence that asks: the parts up to it, the log up to it, the parts still to come, and how the question is said. */
export type Stop = LogAt & { parts: Part[]; rest: Part[]; asks: AskedAfter };

/**
 * Stop a turn at the sentence that asks. The log then ends with that sentence, and the rest waits. A turn that is not
 * in the log, or whose text cannot be cut there, stays whole.
 */
export function stopAt<E>(turn: Turn, { part: p, index }: Place, now: LogAt, session: Session<E>): Stop {
  const part = turn.parts[p]!;
  const later = turn.parts.slice(p + 1);
  const mid = index < part.readings.length - 1;
  const said = (last: string): string => [...turn.parts.slice(0, p).map((x) => x.text), last].join(" ");
  const whole: Stop = { ...now, parts: turn.parts, rest: [], asks: { before: said(part.text), follows: mid || later.length > 0 } };
  if (!whole.asks.follows || !part.logged) return whole;
  if (!mid) {
    const next = later[0]!.logged;
    return next ? { ...whole, log: next.before, at: next.at, parts: turn.parts.slice(0, p + 1), rest: later } : whole;
  }
  const cut = cutText(part.text, index + 1, part.readings.length, session.tables);
  const { before, at, words } = part.logged;
  const head = cut && logPart({ log: before, at }, cut.head, session);
  if (!cut || !head || "rejected" in head || head.part.readings.length !== index + 1) return whole;
  const kept: Part = { text: cut.head, readings: part.readings.slice(0, index + 1), logged: { before, at, words: { first: words.first, count: cut.words } } };
  return {
    log: head.log,
    at: head.at,
    parts: [...turn.parts.slice(0, p), kept],
    rest: [{ text: cut.tail, readings: part.readings.slice(index + 1) }, ...later],
    asks: { before: said(cut.head), follows: true },
  };
}

/**
 * Log the rest of a turn after the person's reply, and add its parts to the turn, read again there: their pronouns now
 * resume the reply's nouns, and their ids are the log's. `same` says whether a part still reads as it did; one that does
 * not, or that no longer parses, keeps its first readings.
 */
export async function logRest<E>(turn: Turn, rest: readonly Part[], from: LogAt, session: Session<E>, same: (now: Part, first: Part, log: Log) => Promise<boolean>): Promise<LogAt> {
  let now = from;
  for (const first of rest) {
    const next = logPart(now, first.text, session);
    const { logged: _old, ...unplaced } = first;
    if ("rejected" in next) {
      turn.parts.push(unplaced);
      continue;
    }
    const part: Part = { ...next.part, ...(first.reply ? { reply: true as const } : {}) };
    const keeps = part.reply || (part.readings.length === first.readings.length && (await same(part, first, now.log)));
    if (keeps) carryReferents(turn, part, next.log);
    turn.parts.push(keeps ? part : unplaced);
    now = { log: next.log, at: next.at };
  }
  return now;
}

/** The word a term is read from; none for a list, a clause or a quote. */
const wordOf = (term: Term): LexWord | undefined => ("head" in term ? term.head : "word" in term ? term.word : undefined);

/** The fields that lead from a reading into the parse, or to the reading of another sentence, whose words count another transcript when a question points into the log. */
const LEADS_OUT = new Set(["source", "bind", "event"]);

/** Every term in the readings that is read from one word, its pronouns' antecedents included. */
function termsIn(readings: readonly Reading[]): { term: Term; at: number }[] {
  const out: { term: Term; at: number }[] = [];
  const seen = new Set<object>();
  const walk = (value: unknown): void => {
    if (value === null || typeof value !== "object" || seen.has(value) || isWord(value)) return;
    seen.add(value);
    const word = "kind" in value ? wordOf(value as Term) : undefined;
    if (word && isWord(word) && word.at !== undefined) out.push({ term: value as Term, at: word.at });
    if (Array.isArray(value)) value.forEach(walk);
    else for (const [key, child] of Object.entries(value)) if (!LEADS_OUT.has(key)) walk(child);
  };
  walk(readings);
  return out;
}

/** Give each term of a part read again the referent its word already has in the turn: the terms are new, the words are not. */
function carryReferents(turn: Turn, part: Part, log: Log): void {
  const { referred } = turn;
  const known = new Map<string, Referent<unknown>>();
  for (const { readings, logged } of turn.parts) {
    if (!logged) continue;
    for (const { term, at } of termsIn(readings)) {
      const referent = referred.get(term);
      const word = at - logged.words.first;
      if (referent && word >= 0 && word < logged.words.count) known.set(`${logged.at}.${word}`, referent);
    }
  }
  if (!known.size) return;
  const spots = log.entries.flatMap(({ at, words }) => (words ? [{ at, words }] : []));
  for (const { term, at } of termsIn(part.readings)) {
    const spot = spots.find(({ words }) => at >= words.first && at < words.first + words.count);
    const referent = spot && known.get(`${spot.at}.${at - spot.words.first}`);
    if (referent) referred.set(term, referent);
  }
}

/** Give the noun a reply said the referent the person picked with it, so a later pronoun that resumes it finds that one. */
export function referNoun(turn: Turn, reply: Part, noun: Term, referent: Referent<unknown>): void {
  const at = wordOf(noun)?.at;
  if (at === undefined) return;
  for (const found of termsIn(reply.readings)) if (found.at === at) turn.referred.set(found.term, referent);
}
