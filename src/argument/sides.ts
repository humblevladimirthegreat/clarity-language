/**
 * What each person holds (docs/meta/argument-map.md#sides): one row for each claim of each turn, nested ones included.
 * What a frame does to a claim is asked of `standing.ts` and kept in no table here; a reading is never compared with the
 * parse. Browser-safe: no Node APIs.
 */
import type { ClassifyTables } from "../parse/classify.js";
import { SERIES } from "../grammar/jobs.generated.js";
import { invariant } from "../assert.js";
import { clauseWords } from "../interpret/clause-words.js";
import { evidenceOf, type Evidence } from "../interpret/evidence.js";
import { callParty, linkedYou, turnPersons, type Log } from "../interpret/log.js";
import { framePath, readingTree, throughAntecedent, withListFrames, type Binding, type FramePath } from "../interpret/match.js";
import { allReadings } from "../interpret/read.js";
import { calledFor, commitment, replyTo, standingOf, type Step } from "../interpret/standing.js";
import type { Claim, Frame, Reading, ReadingId, Term } from "../interpret/types.js";
import { exchangeLog, type Exchange } from "./exchange.js";

/**
 * What a person does with a claim. `nothing`: they say whose it is, ask it, suppose it, plan it …, and claim nothing.
 * `not checked`: a frame no rule holds, or words the reader could not place.
 */
export type Side = "holds" | "denies" | "passes on" | "calls for" | "calls against" | "nothing" | "not checked";

/** Words of one turn: its place in the exchange, the words' places in it (both from 0), and their text. */
export type Said = { by: 0 | 1; turn: number; words: number[]; text: string };

/** One claim of one turn, and what its writer does with it. */
export type Stand = Said & {
  side: Side;
  /** The claim with its denial taken off: a denial shows in `side`, or in `denied`. */
  claim: Claim;
  /** The claim passed on is denied by its source. */
  denied?: true;
  /** The claim's reading: the answered sentence's for a *yes*. */
  reading: Reading;
  /** The reading that makes the stand: `reading`, or the *yes*. */
  from: ReadingId;
  /** The claim's steps, outermost first (`standingOf`). */
  steps: Step[];
  /** Every frame on the claim's path, and those of its denial. */
  path: FramePath;
  /** How the person says they know it: for a *yes*, how they know the answer. */
  evidence: Evidence[];
  /** What the act called for is for: each sake word on it. */
  sakes: Frame[];
  /** Who a command with no subject is to: *shut it*, said by each to the other, calls for two acts. */
  doer?: string;
  /** A *yes* to these words of the other person's holds the claim. */
  yesTo?: Said;
};

/** A no to a whole sentence, which denies no one claim in it. */
export type SentenceNo = Said & { to: Said };

export type Sides = {
  log: Log;
  stands: Stand[];
  noes: SentenceNo[];
  /** The turns that do not parse, by place, with the parser's reason. */
  notRead: { by: 0 | 1; turn: number; text: string; error: string }[];
  /** Who a turn person in a reading is, as one id for each person whoever says it. */
  person: (term: Term, reading: Reading) => string | undefined;
};

/** What each person holds, claim by claim, in the order said. */
export function sidesOf(exchange: Exchange, tables: ClassifyTables): Sides {
  const log = exchangeLog(exchange, tables);
  const tree = readingTree(log.readings);
  const said = (from: Reading, path: FramePath): Said => {
    const entry = log.entries.find((e) => e.readings.includes((path.readings[0] ?? from)));
    invariant(entry?.words, `argument: the reading ${from.id} is in no turn`);
    const words = clauseWords(path.readings);
    const own = words.length ? words : from.links.flatMap((l) => (l.kind === "polar" ? l.words.flatMap(({ at, raw }) => (at === undefined ? [] : [{ at, raw }])) : []));
    return { by: byOf(exchange, entry.at), turn: entry.at, words: own.map((w) => w.at - entry.words!.first), text: own.map((w) => w.raw).join(" ") };
  };
  const stands: Stand[] = [];
  const noes: SentenceNo[] = [];
  const byId = new Map([...tree.keys()].map((r) => [r.id, r]));
  for (const reading of tree.keys()) {
    const path = framePath(reading, tree);
    const where = said(reading, path);
    if (!isEmpty(reading.claim)) {
      const stand = standOf(reading, path, where);
      const directed = stand.steps.some((s) => s.kind === "mode" && s.mode === "directed");
      stands.push(directed && !stand.claim.roles.subject ? { ...stand, doer: listenerOf(log, where.turn) } : stand);
    }
    const reply = replyTo(path);
    const answered = reply && byId.get(reply.to);
    if (!answered) continue;
    const to = said(answered, framePath(answered, tree));
    if (to.by === where.by) continue;
    if (reply.says === "no") noes.push({ ...where, to });
    else for (const stand of stands.filter((s) => s.from === reply.to || s.from.startsWith(`${reply.to}/`))) stands.push(...agreed(stand, reading.id, path, where, to));
  }
  const notRead = log.rejected.map((r) => ({ by: byOf(exchange, r.at), turn: r.at, text: r.text, error: r.error }));
  return { log, stands, noes, notRead, person: personsOf(log, byId) };
}

/** Who a turn is for, as the matcher names a person. */
function listenerOf(log: Log, at: number): string {
  const turn = log.entries.findIndex((e) => e.at === at);
  return turnPersons(log.entries[turn], turn).listener;
}

function byOf(exchange: Exchange, turn: number): 0 | 1 {
  const said = exchange.turns[turn];
  invariant(said, `argument: no turn ${turn}`);
  return said.by;
}

const isEmpty = (claim: Claim): boolean => !claim.verb && !claim.predicate.length && !claim.clauses && !Object.keys(claim.roles).length && !claim.details.length;

function standOf(reading: Reading, whole: FramePath, where: Said): Stand {
  const { claim, denial } = bareClaim(reading.claim);
  const path = withListFrames(whole, denial, reading);
  const steps = standingOf(path);
  const placed = [...path.readings, ...(path.stoodFor?.path.readings ?? [])].every((r) => !r.unread.length);
  const judged = placed ? sideOf(steps) : { side: "not checked" as const };
  const sakes = path.frames.flatMap((pf) => (pf.frame.family === "sake" && pf.reading === reading ? [pf.frame] : []));
  return { ...where, ...judged, claim, reading, from: reading.id, steps, path, evidence: evidenceOf(path), sakes };
}

/** The side the steps of a claim give its writer. */
function sideOf(steps: readonly Step[]): { side: Side; denied?: true } {
  if (steps.some((s) => s.kind === "unclassified" || s.kind === "unsettled")) return { side: "not checked" };
  const own = commitment(steps);
  if (own.value !== "no") return { side: own.value === "yes" ? "holds" : "denies" };
  const called = calledFor(steps);
  if (called) return { side: called === "for" ? "calls for" : "calls against" };
  // A source's or a quote's words are passed on; what someone is said to state, by a verb, is a report of their act.
  const [first] = steps;
  if (first?.kind !== "owner" || first.owner !== "told" || !first.frame) return { side: "nothing" };
  const theirs = commitment(steps, { kind: "told", frame: first.frame });
  return theirs.value === "no" ? { side: "nothing" } : { side: "passes on", ...(theirs.value === "denial" ? { denied: true } : {}) };
}

/**
 * What a *yes* makes of a claim of the sentence it answers: the claims the sentence makes become the answerer's, and
 * those a question asks. What the sentence passes on, or says nothing of, the *yes* leaves as it is.
 */
function agreed(stand: Stand, from: ReadingId, path: FramePath, where: Said, yesTo: Said): Stand[] {
  const [first, ...rest] = stand.steps;
  const asked = first?.kind === "mode" && first.mode === "asked" && first.frame?.family === "force";
  const { side } = asked ? sideOf(rest) : stand;
  if (side === "nothing" || side === "passes on") return [];
  return [{ ...stand, ...where, side, from, evidence: evidenceOf(path), yesTo }];
}

/**
 * A claim with a denial of its one verb or its one quality taken off (`vagowum vul`, `galayom gul`), its shared words
 * going back to the clause, and the denial's frames, for the claim's path. A `u` list of several items stays.
 */
export function bareClaim(claim: Claim): { claim: Claim; denial: NonNullable<Binding["listFrames"]> } {
  const { verb, predicate } = claim;
  const only = verb ?? predicate[0];
  if (only?.kind !== "list" || only.values["series"] !== SERIES.not || only.members.length !== 1 || only.bound || (!verb && predicate.length !== 1)) return { claim, denial: [] };
  const member = only.members[0]!;
  const details = [...claim.details, ...(only.sharedDetails ?? [])];
  return {
    claim: { ...claim, ...(verb ? { verb: member } : { predicate: [member] }), details },
    denial: (only.frames ?? []).map((frame) => ({ frame, term: only })),
  };
}

const inQuote = (reading: Reading): boolean => reading.id.includes("/q");

/**
 * Who *I*, *you* and *we* are, as one id a person (`turnPersons`): by the turn that said the word, so one carried into a
 * reply keeps its own turn's people. In a quote *I* is whoever the telling's subject names (here-there.md#deixis). A
 * group of some people and others (`zuwenx`, `zawanx`) fits no other mention, since nothing says who the others are.
 */
function personsOf(log: Log, byId: ReadonlyMap<ReadingId, Reading>): Sides["person"] {
  const links = log.entries.map((e) => allReadings(e.readings).flatMap((r) => r.links));
  const person = (given: Term, reading: Reading): string | undefined => {
    const term = throughAntecedent(given);
    if (term.kind !== "speaker" && term.kind !== "listener" && term.kind !== "we") return callParty(term);
    const { at, plural } = term.word;
    invariant(at !== undefined, `argument: the word ${term.word.raw} has no place in its text`);
    if (plural && term.kind !== "we") return `group(${reading.id}:${at})`;
    if (inQuote(reading)) {
      const telling = byId.get(reading.links.find((l) => l.kind === "speaker" && l.words.includes(term.word))?.to ?? "");
      const subject = term.kind === "speaker" ? telling?.claim.roles.subject : undefined;
      return (subject && telling && person(subject, telling)) ?? `quoted(${reading.id}:${term.kind})`;
    }
    const turn = log.entries.findIndex((e) => e.words && at >= e.words.first && at < e.words.first + e.words.count);
    invariant(turn >= 0, `argument: the word ${term.word.raw} is in no turn`);
    const people = turnPersons(log.entries[turn], turn);
    return linkedYou(term, links[turn]!, people.listener) ?? people[term.kind];
  };
  return person;
}
