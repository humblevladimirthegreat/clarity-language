/**
 * The log: readings in order, each with who said it and when (docs/meta/interpreter.md#terms, **log**).
 *
 * A session reads each new turn together with the transcript so far (or the host's window of it), so the resolver's
 * bindings cross turns with no parser change. The same turns always give the same log. A turn that does not parse adds
 * nothing and is reported in `rejected`.
 *
 * A sentence is one body of an utterance (`/y/` turns split utterances, periods split bodies), the unit a top-level
 * reading reads; a turn holds a run of them, so its range counts sentences, not utterances. A turn that is a call,
 * *yes* / *no*, or an interjection alone is its own entry and keeps its sentence: closed by a period, it is a whole move,
 * so the next body starts an utterance of its own (sentence-linkers.md#past-a-period). A turn that is a written act word
 * alone is its own entry too; once a sentence linker follows it in the parse, that body joins its utterance, so its entry
 * keeps no sentence and the next turn's body counts as its own new sentence.
 *
 * Speakers: the log parses the window with each sentence's speaker (`ParseOptions.speakers`), so the resolve stage keeps
 * a carried frame per speaker (`ResolveInfo.carried`): another speaker's reply neither takes nor ends it
 * (evidentiality.md#carry-forward).
 *
 * The log's readings, and a question's (`readQuestion`), are normal (normalize.ts, equal-readings.md#the-normal-pass), so
 * the solver, matching, standing and every other reader of the log read one spelling of a claim the pages give two. A
 * log with `asWritten` keeps them as written, for a tool that reads the spelling (the round trip's one-turn log).
 */
import { invariant } from "../assert.js";
import type { RejectionId } from "../grammar/ids.generated.js";
import type { ClassifyTables } from "../parse/classify.js";
import { ConstructionError } from "../parse/enforce.js";
import { parseWithTables } from "../parse/parse-core.js";
import { segmentUtterance } from "../forms/tokenize.js";
import { isParseRejection, tryParseWord } from "../parse/try-parse.js";
import { isPronounRoot } from "../parse/pronoun-parts.js";
import { ENDING, ROLE } from "../grammar/jobs.generated.js";
import { memberText } from "../forms/set-jobs.js";
import type { LexWord, ParseOptions, ParseResult } from "../parse/types.js";
import { allReadings, readParse } from "./read.js";
import { link } from "./read-context.js";
import { isNewOne } from "./read-terms.js";
import { POINTERS } from "./reply-record.js";
import { normalize } from "./normalize.js";
import { solverForm } from "./solver-form.js";
import { antecedentWords, throughAntecedent } from "./steps.js";
import { name, str } from "./translate-helpers.js";
import type { ClaimRole, Detail, Frame, Link, Reading, ReadingId, Term } from "./types.js";

/** One turn as the host gives it. `at` is the host's time or sequence number. */
export type Turn = {
  speaker: string;
  at: number;
  text: string;
  /**
   * Who else has the turn, as the host knows it (view.ts): a bystander who overheard the speech (`heard`), or someone who
   * saw what the turn reports, such as a narration line or a game event (`saw`). `party` is a log speaker key. The log
   * reads nothing from it; a party view does.
   */
  witnesses?: { party: string; how: "heard" | "saw" }[];
  /**
   * What the turn's words stand for in the host's world, for a turn the host itself writes: *the bell* does not say which
   * bell. `roles` gives the entity in each role, and `place` the first place detail's landmark; `named` lists every
   * entity the turn brings up. The log reads nothing from it; the host's `referent` does, from the entry it is handed.
   */
  referents?: TurnReferents;
};

export type TurnReferents = { roles: Partial<Record<ClaimRole | "place", string>>; named: string[] };

/**
 * One the turn is for: the party of a call (speech-moves.md#vocative), with the call's frame and the log index of the
 * turn that made it; or another speaker of the log.
 */
export type Addressee = { kind: "call"; party: Term; frame: Frame; turn: number } | { kind: "speaker"; speaker: string };

/**
 * Who a turn is for (`zawan`, `zaya`). A turn's own calls name them (`by: "call"`). A turn with no call is for the
 * speaker's last call since anyone's goodbye (`lastCall`); with none, when the log has two speakers (`LogOptions.participants` counted), for the other one (`otherSpeaker`); else it
 * is for no one the log names, and the entry has no `addressees`. Decision D16 of `solver-coverage.md`: this carries
 * forward as the current addressees do for `awanx` (collectives.md#vocatives-y).
 */
export type Addressed = { by: "call" | "lastCall" | "otherSpeaker"; to: Addressee[] };

/** One logged turn: the turn as given, where its sentences and words sit in the log's parse, its readings, and who it is for. */
export type LogEntry = Turn & {
  /** The turn's sentences in the log's parse, in text order: `[first, first + count)`. Absent for a turn outside the window. */
  sentences?: { first: number; count: number };
  /**
   * The turn's words in the log's parse, as `LexWord.at` counts them (the word segments of the window's transcript):
   * `[first, first + count)`. Absent for a turn outside the window. `antecedentTurns` reads it.
   */
  words?: { first: number; count: number };
  /** Its sentences' readings (top level; nested readings sit inside them). Empty outside the window. */
  readings: Reading[];
  /** It does not parse without the turn before it (*yes*, a short reply), so the window never starts at it. Set when the log has a window. */
  leans?: true;
  /** Who the turn is for; absent when the log names no one. Kept as it was when the turn leaves the window. */
  addressees?: Addressed;
  /** The turn is a stored plan (docs/meta/ageben-plan.md): it says what could be done, so its commands are never in force. */
  plan?: true;
};

/** The grammar rule a parse error breaks, when it names one (a `ConstructionError`): its rejection id and anchor. */
export type RuleBroken = {
  /** The registry id of the broken rule. */
  rejection?: RejectionId;
  /** The grammar section that states the rule (`page.md#id`). */
  anchor?: string;
};

export type Rejected = Turn & { error: string } & RuleBroken;

/** The rule a caught parse error breaks: its rejection and anchor for a `ConstructionError`, else nothing. */
export function ruleBroken(error: unknown): RuleBroken {
  return error instanceof ConstructionError ? { rejection: error.rejection, anchor: error.anchor } : {};
}

export type LogOptions = {
  /** How many earlier turns are parsed with each new one, and more while the first of them leans on the one before it. Unset: the whole transcript. */
  window?: number;
  /**
   * Who takes part, as the turns name speakers, for a log that knows them before each has spoken: with two, a first turn's
   * *you* and *we* name the other one ({@link Addressed}). Unset, the speakers so far.
   */
  participants?: readonly string[];
  /** The text id that starts every reading id. */
  text?: string;
  /**
   * How the log parses a transcript; unset, `parseWithTables`. A caller that already holds a parse gives it here
   * (`readTurn`, src/round-trip/corpus.ts); it returns what `parseWithTables` returns for the same text and options.
   */
  parse?: LogParse;
  /** Keep the readings as written, not in normal form (normalize.ts): the realizer and the round trip read the spelling. */
  asWritten?: boolean;
};

/** A parse with `parseWithTables`'s signature and result (`LogOptions.parse`). */
export type LogParse = (text: string, tables: ClassifyTables, options?: ParseOptions) => ParseResult;

export type Log = {
  options: LogOptions;
  entries: LogEntry[];
  rejected: Rejected[];
  /** The parse of the turns in the window, and their readings in text order. */
  parse?: ParseResult;
  readings: Reading[];
};

export function emptyLog(options: LogOptions = {}): Log {
  return { options, entries: [], rejected: [], readings: [] };
}

/**
 * A turn the host hands in is a closed turn: without a final `.`, `?` or `!` it would run into the next turn when the
 * transcript is parsed again (a `/y/` word starts a turn only after a period), so the log closes it with `.`.
 */
const closed = (text: string): string => {
  const t = text.trim();
  return t && !/[.?!]$/.test(t) ? `${t}.` : t;
};

const transcript = (turns: readonly Turn[]): string => turns.map((t) => closed(t.text)).join(" ");

/** The text a new turn is parsed after: the turns of the log's window, each closed. Empty for a log with none. */
export const textBefore = (log: Log): string => transcript(windowOf(log.entries, log.options.window));

/** How many word segments a turn adds to the transcript: the words `LexWord.at` counts (a writing span is one). */
const wordCount = (turn: Turn, tables: ClassifyTables): number => segmentUtterance(closed(turn.text), tables.inventory).filter((s) => s.kind === "word").length;

/**
 * A text's parse with who says each of its sentences, from its parse with no options (`plain`). When one person says them
 * all, `resolve.speakers` is the only field that differs, since `speakers` only keeps one speaker's carried frames, calls
 * and sentences apart from another's (`src/parse/carry.ts`, `scope.ts`, `enforce-structure.ts`), so nothing is parsed again.
 */
export function saidBy(text: string, plain: ParseResult, speakers: readonly string[], tables: ClassifyTables, parse: LogParse = parseWithTables): ParseResult {
  if (new Set(speakers).size > 1) return parse(text, tables, { speakers });
  invariant(plain.resolve, "a parse has its resolve stage");
  return { ...plain, resolve: { ...plain.resolve, speakers } };
}

/** The sentence index of each (utterance, body) in a parse: a bodiless utterance is one sentence, as in the reader. */
function sentenceIndex(parse: ParseResult): Map<string, number> {
  const out = new Map<string, number>();
  parse.utterances.forEach((u, ui) => {
    for (let bi = 0; bi < Math.max(u.bodies.length, 1); bi++) out.set(`${ui}.${bi}`, out.size);
  });
  return out;
}

/** A turn's sentence range; every turn in the window has one, so a turn without one is a bug. */
function sentencesOf(entry: LogEntry): { first: number; count: number } {
  invariant(entry.sentences, `log entry at ${entry.at} (${entry.speaker}): a turn in the window has no sentence range`);
  return entry.sentences;
}

/** The turns read together with the next one: the last `window`, and before them as far back as the first of them leans. */
function windowOf(entries: readonly LogEntry[], window: number | undefined): LogEntry[] {
  let from = window === undefined ? 0 : Math.max(0, entries.length - window);
  while (from > 0 && entries[from]?.leans) from -= 1;
  return entries.slice(from);
}

/** Whether a turn parses only after another one. */
function leans(log: Log, turn: Turn, tables: ClassifyTables): boolean {
  try {
    (log.options.parse ?? parseWithTables)(transcript([turn]), tables);
    return false;
  } catch (error) {
    // fallback: the turn parsed after the one before it, so its refusal alone is the answer
    if (!isParseRejection(error)) throw error;
    return true;
  }
}

/**
 * Whether the context's last turn gives its sentence to the new one. A turn can end on a turn word alone, a bodiless
 * utterance; when the parse puts the new turn's first body in that utterance, the turn word's own sentence is gone from
 * the combined parse. That turn stays its own entry, now with no sentence, and the new turn's sentences are counted
 * from it. A call, *yes* / *no*, or an interjection alone keeps its sentence: the body after it starts its own utterance
 * (sentence-linkers.md#past-a-period).
 */
function absorbsCall(log: Log, context: readonly LogEntry[], parsed: ParseResult, tables: ClassifyTables): boolean {
  if (!context.length || log.parse?.utterances.at(-1)?.bodies.length !== 0) return false;
  const alone = (log.options.parse ?? parseWithTables)(transcript(context), tables);
  const last = alone.utterances.length - 1;
  return alone.utterances[last]?.bodies.length === 0 && (parsed.utterances[last]?.bodies.length ?? 0) > 0;
}

/** The context with its last turn's sentence handed on, when the new turn absorbs a call. */
function handOn(context: readonly LogEntry[]): LogEntry[] {
  const last = context[context.length - 1]!;
  return [...context.slice(0, -1), { ...last, sentences: { first: sentencesOf(last).first, count: sentencesOf(last).count - 1 } }];
}

/** The turns the log's parse covers: the window before the last turn, and that turn. A turn before them has no sentence range. */
function parsedTurns(entries: readonly LogEntry[], window: number | undefined): LogEntry[] {
  return [...windowOf(entries.slice(0, -1), window), ...entries.slice(-1)];
}

/** Add one turn: parse it with the window before it; a turn that does not parse, or holds no sentence, is rejected. */
export function appendTurn(log: Log, turn: Turn, tables: ClassifyTables): Log {
  let context = windowOf(log.entries, log.options.window);
  let parsed: ParseResult;
  try {
    parsed = (log.options.parse ?? parseWithTables)(transcript([...context, turn]), tables);
  } catch (error) {
    if (!isParseRejection(error)) throw error;
    return { ...log, rejected: [...log.rejected, { ...turn, error: error.message, ...ruleBroken(error) }] };
  }
  let entries = log.entries;
  if (turn.text.trim() && absorbsCall(log, context, parsed, tables)) {
    const handed = handOn(context);
    entries = [...entries.slice(0, -1), handed[handed.length - 1]!];
    context = handed;
  }
  const before = context.reduce((n, e) => n + sentencesOf(e).count, 0);
  const count = (turn.text.trim() ? sentenceIndex(parsed).size : 0) - before;
  if (count < 1) return { ...log, rejected: [...log.rejected, { ...turn, error: "the turn holds no sentence" }] };
  const lean = log.options.window !== undefined && log.entries.length > 0 && leans(log, turn, tables);
  return reread(log, [...entries, { ...turn, ...(lean ? { leans: true } : {}), readings: [] }], count, parsed, tables);
}

/** Name who said each person term a short reply carries (`Reading.saidBy`), from the parse's readings and their speakers. */
function nameSpeakers(replies: readonly Reading[], all: readonly Reading[], speakerOf: (r: Reading) => string | undefined): void {
  const byId = new Map(all.map((r) => [r.id, r]));
  for (const reply of replies) {
    if (!reply.people) continue;
    const said = [...reply.people].flatMap(([term, id]): [Term, string][] => {
      const from = byId.get(id);
      const speaker = from && speakerOf(from);
      return speaker === undefined ? [] : [[term, speaker]];
    });
    if (said.length) reply.saidBy = new Map(said);
  }
}

/** Read the window again, with the new turn last, and hand each turn in it its readings. `parsed` is its text's parse with no options. */
function reread(log: Log, entries: LogEntry[], lastCount: number, parsed: ParseResult, tables: ClassifyTables): Log {
  const window = log.options.window;
  const inWindow = parsedTurns(entries, window);
  const counts = inWindow.map((e) => (e === entries[entries.length - 1] ? lastCount : sentencesOf(e).count));
  const speakers = inWindow.flatMap((e, i) => Array<string>(counts[i]!).fill(e.speaker));
  const parse = saidBy(transcript(inWindow), parsed, speakers, tables, log.options.parse);
  const read = readParse(parse, { tables, text: log.options.text ?? "t" });
  const readings = log.options.asWritten ? read : normalize(read, solverForm);
  const index = sentenceIndex(parse);
  const at = (r: Reading): number => index.get(`${r.source.utterance}.${r.source.body}`) ?? -1;
  nameSpeakers(readings, readings, (r) => speakers[at(r)]);
  let first = 0;
  let firstWord = 0;
  const out = entries.map((entry): LogEntry => {
    if (!inWindow.includes(entry)) {
      const { sentences: _gone, words: _out, ...rest } = entry;
      return { ...rest, readings: [] };
    }
    const count = entry === entries[entries.length - 1] ? lastCount : sentencesOf(entry).count;
    const range = { first, count };
    first += count;
    const words = { first: firstWord, count: wordCount(entry, tables) };
    firstWord += words.count;
    return { ...entry, sentences: range, words, readings:readings.filter((r) => at(r) >= range.first && at(r) < range.first + count) };
  });
  const goodbyes = new Set((parse.resolve?.goodbyes ?? []).map((g) => `${g.utteranceIndex}.${g.bodyIndex}`));
  return { ...log, entries: addressed(out, goodbyes, log.options.participants), parse, readings };
}

/**
 * A turn's own calls: the call frames of its readings, one per call word. A call sits on the left edge of a parsed
 * utterance and frames each of its bodies, and an utterance runs on across host turns until a `/y/` word starts the next,
 * so a call is the turn's own only on the reading of its utterance's first body. A call on the listener root
 * (`yawanx`, collectives.md#vocatives-y) calls the people already addressed, so it is no call of the turn's own.
 */
function callsOf(entry: LogEntry, turn: number): Addressee[] {
  const out: Addressee[] = [];
  const seen = new Set<number | undefined>();
  for (const reading of entry.readings) {
    if (reading.source.body !== 0) continue;
    for (const frame of reading.frames) {
      if (frame.key !== "edge:vocative" || !frame.party || frame.party.kind === "listener" || seen.has(frame.words[0]?.at)) continue;
      seen.add(frame.words[0]?.at);
      out.push({ kind: "call", party: frame.party, frame, turn });
    }
  }
  return out;
}

/**
 * Each turn's addressees, in log order (D16): its own calls; else its speaker's last call; else, with two speakers in
 * the log so far (its `participants` from the start), the other one. A turn outside the window keeps the addressees it had. A goodbye by anyone ends every
 * speaker's last call (interpreter.md#discourse-slots): a turn that holds one (`goodbyes`, the parse's
 * `utterance.body` keys) reads only its own calls, and no later turn reads a call from before it.
 */
function addressed(entries: LogEntry[], goodbyes: ReadonlySet<string>, participants: readonly string[] = []): LogEntry[] {
  const out: LogEntry[] = [];
  const lastCall = new Map<string, Addressee[]>();
  const speakers: string[] = [...participants];
  entries.forEach((entry, i) => {
    if (!speakers.includes(entry.speaker)) speakers.push(entry.speaker);
    const saysGoodbye = entry.readings.some((r) => goodbyes.has(`${r.source.utterance}.${r.source.body}`));
    if (saysGoodbye) lastCall.clear();
    let addressees: Addressed | undefined;
    if (!entry.sentences) addressees = entry.addressees;
    else {
      const calls = callsOf(entry, i);
      const last = lastCall.get(entry.speaker);
      if (calls.length) addressees = { by: "call", to: calls };
      else if (last) addressees = { by: "lastCall", to: last };
      else if (speakers.length === 2) addressees = { by: "otherSpeaker", to: [{ kind: "speaker", speaker: speakers.find((s) => s !== entry.speaker) ?? entry.speaker }] };
    }
    if (addressees && addressees.by !== "otherSpeaker") lastCall.set(entry.speaker, addressees.to);
    if (saysGoodbye) lastCall.clear();
    const { addressees: _old, ...rest } = entry;
    out.push(addressees ? { ...rest, addressees } : rest);
  });
  return out;
}

export type QuestionOptions = {
  /** Who asks: the carried frames are kept per speaker. Unset: a speaker of its own, not one of the log's. */
  speaker?: string;
  /** The text id that starts every reading id of the question, never the log's own. Unset: `q`. */
  text?: string;
};

/**
 * Read a question against the log the way the log reads a new turn: parsed after the log's window, so the resolver binds
 * its pronouns to the log's terms (a resume with nothing earlier in the question's own text, pronouns.md#resume-r). The
 * log does not change. Returns the question's top-level readings, in text order, normal as the log's are (as written
 * when the log is); it throws when the text does not parse.
 */
export function readQuestion(log: Log, text: string, tables: ClassifyTables, options: QuestionOptions = {}): Reading[] {
  let context = windowOf(log.entries, log.options.window);
  const whole = transcript([...context, { speaker: "", at: 0, text }]);
  const sized = (log.options.parse ?? parseWithTables)(whole, tables);
  if (text.trim() && absorbsCall(log, context, sized, tables)) context = handOn(context);
  const before = context.reduce((n, e) => n + sentencesOf(e).count, 0);
  const count = sentenceIndex(sized).size - before;
  if (count < 1) return [];
  const speakers = [...context.flatMap((e) => Array<string>(sentencesOf(e).count).fill(e.speaker)), ...Array<string>(count).fill(options.speaker ?? "\u0000question")];
  const parse = saidBy(whole, sized, speakers, tables, log.options.parse);
  const index = sentenceIndex(parse);
  const loggedId = logIdOf(log, index, before, context[0]);
  let byId: Map<ReadingId, Reading> | undefined;
  const logged = (id: ReadingId): Reading | undefined => {
    const own = loggedId(id);
    return own === undefined ? undefined : (byId ??= new Map(allReadings(log.readings).map((r) => [r.id, r]))).get(own);
  };
  const name = options.text ?? "q";
  invariant(name !== (log.options.text ?? "t"), `a question's text id is not the log's, or its links to the log would name its own sentences (${name})`);
  const readings = readParse(parse, { tables, text: name, logged, loggedNoun: loggedNouns(log, context[0]) });
  const question = readings.filter((r) => (index.get(`${r.source.utterance}.${r.source.body}`) ?? -1) >= before);
  for (const l of allReadings(question).flatMap((r) => r.links)) {
    const own = loggedId(l.to);
    if (own !== undefined) l.to = own;
  }
  for (const reading of question) {
    ownEdge(parse, index, before, reading);
    suppositionLink(log, reading);
  }
  const out = log.options.asWritten ? question : normalize(question, solverForm);
  nameSpeakers(out, readings, (r) => speakers[index.get(`${r.source.utterance}.${r.source.body}`) ?? -1]);
  // `nameSpeakers` finds a sentence among the re-read ones, so the log's ids go in after it.
  for (const { people } of allReadings(out)) for (const [term, id] of people ?? []) people!.set(term, loggedId(id) ?? id);
  return out;
}

/**
 * The id the log's own reading of a sentence has, by the id a question's read gives it. The question is read with the
 * log's window again (`index`, its first `before` sentences), under a text id of its own, so a link from the question
 * back to the log (a stand-in, stand-in-vowels.md#stand-in-back) names the re-read sentence, which no reader of the log
 * holds. `first` is the window's first turn, whose range says where the window starts in the log's own parse. What
 * follows the sentence in the id (`/d`, `/m0`) is the same in both reads. Undefined for a sentence of the question.
 */
function logIdOf(log: Log, index: ReadonlyMap<string, number>, before: number, first: LogEntry | undefined): (id: ReadingId | undefined) => ReadingId | undefined {
  if (!first || !log.parse) return () => undefined;
  const offset = sentencesOf(first).first;
  const logIndex = sentenceIndex(log.parse);
  const ids = new Map(log.readings.map((r) => [logIndex.get(`${r.source.utterance}.${r.source.body}`), r.id]));
  return (id) => {
    const [, sentence, rest] = /^[^:]*:(\d+\.\d+)(.*)$/.exec(id ?? "") ?? [];
    const at = sentence === undefined ? undefined : index.get(sentence);
    const own = at === undefined || at >= before ? undefined : ids.get(at + offset);
    return own === undefined ? undefined : `${own}${rest}`;
  };
}

/** The role letters a noun that a `-r` goes back to has: a party of the event, or the topic. */
const NOUN_ROLES: ReadonlySet<string | undefined> = new Set([ROLE.subject, ROLE.object, ROLE.extraNoun, ROLE.joiner]);

/**
 * The log's own term for each word for a kind in its window, or for a resume of one, by that word as a question's read has
 * it, which counts its words from the window's first turn (`first`). A name or a list is written alike wherever it is
 * said, so neither is here. Nor is a word inside a quote or an aside, whose words are counted apart.
 */
function loggedNouns(log: Log, first: LogEntry | undefined): (word: LexWord) => Term | undefined {
  let known: Map<number, Term> | undefined;
  return (word) => {
    if (!first?.words || word.at === undefined || !NOUN_ROLES.has(word.pos)) return undefined;
    return (known ??= nounTerms(log.readings)).get(word.at + first.words.first);
  };
}

/** The term of each word for a kind, and of each resume of one, by its place in the log's parse ({@link loggedNouns}). */
function nounTerms(readings: readonly Reading[]): Map<number, Term> {
  const out = new Map<number, Term>();
  const seen = new Set<unknown>();
  const put = (at: number | undefined, term: Term): void => {
    const end = throughAntecedent(term);
    if (at !== undefined && !out.has(at) && end.kind === "thing" && !end.named) out.set(at, term);
  };
  const walk = (value: unknown): void => {
    if (value === null || typeof value !== "object" || seen.has(value) || typeof (value as LexWord).raw === "string") return;
    seen.add(value);
    if (Array.isArray(value)) return value.forEach(walk);
    if ((value as Detail).kind === "aside") return;
    const part = value as Term;
    if (part.kind === "quote") return;
    if (part.kind === "thing") put(part.head.at, part);
    if (part.kind === "pronoun") {
      put(part.word.at, part);
      // A new one has the head of the noun it copies, and is another thing.
      if (!isNewOne(part.word, part.bind)) walk(part.antecedent);
    }
    for (const [key, child] of Object.entries(value)) if (!POINTERS.has(key)) walk(child);
  };
  walk(readings);
  return out;
}

/**
 * A question is its asker's own turn, so it never takes a log turn's left edge. A bare body continues the utterance
 * before it (speech-moves.md#turn-y), and the reader frames each body of an utterance with that utterance's left edge;
 * so on a question whose utterance started in the log, the frames on that left edge's words (a call, an act word,
 * *yes* / *no*, a reaction) are dropped, and the question reads as if it began its own turn.
 */
function ownEdge(parse: ParseResult, index: ReadonlyMap<string, number>, before: number, reading: Reading): void {
  const u = reading.source.utterance;
  if ((index.get(`${u}.0`) ?? before) >= before) return;
  const at = new Set<number>();
  const walk = (value: unknown): void => {
    if (Array.isArray(value)) value.forEach(walk);
    else if (value && typeof value === "object") {
      if ("raw" in value && "at" in value && typeof value.at === "number") at.add(value.at);
      else Object.values(value).forEach(walk);
    }
  };
  walk(parse.utterances[u]?.left);
  if (!at.size) return;
  const theirs = (f: Frame): boolean => f.words.length > 0 && f.words.every((w) => w.at !== undefined && at.has(w.at));
  reading.frames = reading.frames.filter((f) => !theirs(f));
  reading.order = reading.order.filter((o) => !theirs(o.over) && !theirs(o.under));
  reading.unordered = reading.unordered.filter(([a, b]) => !theirs(a) && !theirs(b));
}

/**
 * A question's NOTIONAL frame asks inside a supposition (notional.md#notional-as-if-framing): on a question, with a
 * question word or without one, a `supposition` link from it `to` the latest stated NOTIONAL reading whose frame is still in
 * force at the end of the log's window (`ResolveInfo.suppositions`), `frame` that reading's NOTIONAL frame. Either
 * speaker's supposition counts, and it ends with its owner's frame: the owner's new channel or supposition, written
 * statement word or *by the way*, or anyone's goodbye (interpreter.md#discourse-slots). With
 * none, there is no link. Choosing it is link resolution, like a carried frame's, so the reader does it and the solver
 * and `ask` read the link. The log's own parse chooses it: the question's re-read context is cut by the window.
 */
function suppositionLink(log: Log, reading: Reading): void {
  const frame = reading.frames.find((f) => f.family === "notional");
  if (!frame) return;
  const latest = log.parse?.resolve?.suppositions?.at(-1);
  const stated = latest && log.readings.find((r) => r.source.utterance === latest.utteranceIndex && r.source.body === latest.bodyIndex);
  const notional = stated?.frames.filter((f) => f.family === "notional") ?? [];
  const supposed = notional.find((f) => f.words.includes(latest!.word)) ?? notional[0];
  if (!stated || !supposed) return;
  reading.links.push(link("supposition", "link:supposition", frame.words, { anchor: frame.anchor, to: stated.id, frame: supposed }));
}

const ALONE = new WeakMap<ClassifyTables, Map<string, Log>>();

/**
 * A logged turn read alone, as a log of that one turn: what it says whether or not it is still in the window. Its text is
 * parsed once. Undefined for a turn that needs the one before it to read (a short reply, *yes*).
 */
export function readAlone(entry: LogEntry, tables: ClassifyTables): Log | undefined {
  const cache = ALONE.get(tables) ?? new Map<string, Log>();
  ALONE.set(tables, cache);
  const log = cache.get(entry.text) ?? buildLog([{ speaker: entry.speaker, at: entry.at, text: entry.text }], tables);
  cache.set(entry.text, log);
  const read = log.entries[0];
  return read && { ...log, entries: [{ ...entry, sentences: read.sentences!, words: read.words!, readings: read.readings }] };
}

/** A log of the given turns, in order. */
export function buildLog(turns: readonly Turn[], tables: ClassifyTables, options: LogOptions = {}): Log {
  return turns.reduce((log, turn) => appendTurn(log, turn, tables), emptyLog(options));
}

/**
 * A turn's persons as the solver writes them, so a speaker, listener or `zaya` term fits only its own turn's
 * (docs/meta/interpreter.md#the-log). Opaque ids: compare them, never read them.
 */
export type TurnPersons = { speaker: string; listener: string; we: string };

/** Each speaker label's id, so a label is parsed once. */
const SPEAKER_IDS = new Map<string, string>();

/**
 * A log speaker as the solver writes one: a label that spells a name word (`ahelan`) is that person, written as the name
 * in a role is (`ahela`), so *I walk*, said by `ahelan`, is *Ahelan walks* (solver-encoding.md#words-times-and-people); any other label
 * (`policy`, `a`, `Bea`) only keeps speakers apart, `sp("a")`.
 */
export function speakerId(speaker: string): string {
  let id = SPEAKER_IDS.get(speaker);
  if (id === undefined) SPEAKER_IDS.set(speaker, (id = nameOfLabel(speaker) ?? `sp(${str(speaker)})`));
  return id;
}

/** The name a speaker label spells, as `nameKey` (view.ts) spells a name's label: one root on the name ending, no pronoun. */
function nameOfLabel(speaker: string): string | undefined {
  const word = tryParseWord(`${memberText("form.roleLetter", ROLE.subject)}${speaker}`);
  if (word?.family.kind !== "content" || word.family.roots.length !== 1 || word.ending !== ENDING.named || word.plural) return undefined;
  const root = word.family.roots[0]!;
  return speaker.startsWith(root) && !isPronounRoot(root) ? name(root) : undefined;
}

/** A call's party as the solver writes it: a name in a role is written (through `-r`'s antecedent); none for any other term. */
export function callParty(term: Term, party?: (term: Term) => string | undefined): string | undefined {
  const t = throughAntecedent(term);
  if (t.kind !== "thing") return undefined;
  return party?.(t) ?? name(t.root);
}

/**
 * The persons of the turn at place `turn` in the log (`entry`; undefined for a turn the log does not hold, such as a
 * question: the constants `speaker`, `listener`, `we`).
 *
 * - **speaker**: the name its label spells, else `sp("…")` ({@link speakerId}).
 * - **listener** (R4a-8, D16): from `LogEntry.addressees`, never the call frames on a reading. With exactly one
 *   addressee, that addressee's id: another speaker as {@link speakerId} writes one, a call's party as a name in a role is written (through
 *   `-r`'s antecedent); with none or several (R4a decision 1), `listener(N)`, which fits no other turn's.
 * - **we** (R4a-7): `we(S, A1, …, Ak)`, the speaker and the addressees sorted by text, so one pair of people is one id
 *   whoever speaks; `we(N)` when the turn has no addressees.
 *
 * `party` gives a call party's id when the caller has one of its own (the Translator's constant for a first mention).
 */
export function turnPersons(entry: Pick<LogEntry, "speaker" | "addressees"> | undefined, turn: number, party?: (term: Term) => string | undefined): TurnPersons {
  if (entry === undefined) return { speaker: "speaker", listener: "listener", we: "we" };
  const person = (a: Addressee): string | undefined => (a.kind === "speaker" ? speakerId(a.speaker) : callParty(a.party, party));
  const speaker = speakerId(entry.speaker);
  const to = entry.addressees?.to ?? [];
  const listener = (to.length === 1 ? person(to[0]!) : undefined) ?? `listener(${turn})`;
  const members = [...new Set([speaker, ...to.map((a) => person(a) ?? `listener(${turn})`)])].sort();
  return { speaker, listener, we: to.length ? `we(${members.join(",")})` : `we(${turn})` };
}

/**
 * Who a *you* term is by its links, as the solver writes it, or undefined when the reading holds no link for its word
 * (a question, a caller that read no links): the `listener` and `addressees` discourse slots,
 * interpreter.md#discourse-slots.
 *
 * - Singular *you* (`zawan`): the party of the one call its link points to (speech-moves.md#vocative); with no call, the
 *   other speaker its link names when two people are talking; else `none`, which the caller writes as no one the log
 *   names (a call to several people, or no one called).
 * - Plural *you* (`zawanx`, collectives.md#addressing-several-people): the party of each call its links point to, and
 *   with no call each speaker they name, sorted and once each: one person is that person, as a name with `-x` is
 *   written as the name; several are `you(A1,…,Ak)`; none is `none`.
 *
 * `links` are the reading's own links, nested readings included; `used` is told each link read.
 */
export function linkedYou(term: Term, links: readonly Link[], none: string, party?: (term: Term) => string | undefined, used?: (link: Link) => void): string | undefined {
  if (term.kind !== "listener") return undefined;
  const plural = !!term.word.plural;
  const mine = links.filter((l) => l.kind === (plural ? "addressees" : "listener") && l.words.includes(term.word));
  if (!mine.length) return undefined;
  mine.forEach((l) => used?.(l));
  const people = mine.flatMap((l) => {
    const p = l.frame?.party ? callParty(l.frame.party, party) : undefined;
    return p ? [p] : (l.speakers ?? []).map(speakerId);
  });
  if (!plural) return people.length === 1 ? people[0]! : none;
  const set = [...new Set(people)].sort();
  return set.length === 0 ? none : set.length === 1 ? set[0]! : `you(${set.join(",")})`;
}

/** A matcher site's `person` (`TermSite`): who each *you* term in a logged reading at place `turn` is, by its links. */
export function youOf(reading: Reading, turn: number, party?: (term: Term) => string | undefined): (term: Term) => string | undefined {
  const links = allReadings([reading]).flatMap((r) => r.links);
  return (term) => linkedYou(term, links, `listener(${turn})`, party);
}

/**
 * The turns that hold the antecedents of the pronouns in a reading of the log (its nested readings and the terms its
 * pronouns resume included, so a chain of pronouns gives each turn on it): log indices, ascending, distinct. The
 * resolver's binding, never re-derived (reader rule 6); an antecedent word maps to its turn by `LogEntry.words`, so an
 * antecedent outside the window gives none. A reading of a question (`readQuestion`) is not the log's: its word
 * positions count another transcript.
 */
export function antecedentTurns(log: Log, reading: Reading): number[] {
  const at = antecedentWords(reading);
  const turns = new Set<number>();
  log.entries.forEach((e, i) => {
    if (e.words && [...at].some((w) => w >= e.words!.first && w < e.words!.first + e.words!.count)) turns.add(i);
  });
  return [...turns];
}

/** The turn a top-level reading of the log belongs to. */
export function entryOf(log: Log, reading: Reading): LogEntry | undefined {
  return log.entries.find((e) => e.readings.includes(reading));
}

/**
 * Who said each sentence of the log's parse, by utterance and body index.
 */
export function sentenceSpeakers(log: Log): { utterance: number; body: number; speaker: string }[] {
  if (!log.parse) return [];
  const speakers = parsedTurns(log.entries, log.options.window).flatMap((e) => Array<string>(sentencesOf(e).count).fill(e.speaker));
  return [...sentenceIndex(log.parse)].map(([key, i]) => {
    const [utterance, body] = key.split(".").map(Number) as [number, number];
    return { utterance, body, speaker: speakers[i]! };
  });
}
