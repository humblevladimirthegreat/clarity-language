/**
 * Structural search (docs/meta/structural-search.md): an Ageben query asked of one or more passages, each a log, with the
 * matches grouped under their standing. A surface over the interpreter: the query is read with `readQuestion` and asked
 * with `ask`, `widen` and `infer` on; every heading, label, filter and count is read from what `ask`, `standingOf`,
 * `commitment`, `evidenceOf` and `inForceReport` return. It adds no matching rule and no frame rule. Browser-safe: no
 * Node APIs.
 */
import type { ClassifyTables } from "../parse/classify.js";
import { ask, type Match } from "../interpret/ask.js";
import { evidenceOf, type Evidence } from "../interpret/evidence.js";
import { blankSites } from "../interpret/host.js";
import { inForceReport } from "../interpret/in-force.js";
import { entryOf, readQuestion, type Log } from "../interpret/log.js";
import type { Switch } from "../interpret/match.js";
import { allReadings } from "../interpret/read.js";
import { commitment, standingOf, type Step } from "../interpret/standing.js";
import type { Reading, Term } from "../interpret/types.js";
import { compareHeadings, headingOf, termText, type Heading } from "./headings.js";

/** One text to search: a log, and the name a result cites it by. */
export type Passage = { id: string; log: Log };

/** How a claim reached the speaker: `first` a channel of their own, `report` a REPORTED channel or a hand count past `#1`. */
export type Hand = "first" | "report" | "not stated";

export type SearchFilters = {
  /** Keep the matches whose evidence gives this channel (`LIVE`, `REPORTED`, …) and this hand; each optional. */
  source?: { channel?: string; hand?: Exclude<Hand, "not stated"> };
  /** Keep the matches a holder of this root commits to (`commitment` with that holder as the owner): *only what X believes*. */
  holder?: string;
};

export type SearchOptions = { tables: ClassifyTables; filters?: SearchFilters };

/** One match, with everything a person sees of it. */
export type SearchMatch = {
  passage: string;
  /** The turn it was said in (its `at`, -1 when the log has none), and its speaker and text. */
  turn: number;
  speaker?: string;
  text?: string;
  /** The top-level sentence it sits in, 1-based through the passage. */
  sentence: number;
  match: Match;
  /** The term each of the query's blanks binds, as `at` and its spelling. */
  answer: { at: string; term: Term; text: string }[];
  /** The steps of its standing, outermost first, and their heading. */
  steps: Step[];
  heading: Heading;
  evidence: Evidence[];
  /** The evidence in words (`by hearsay`), or `evidence not stated`. */
  evidenceLabels: string[];
  hand: Hand;
  /** Whether it holds still. */
  force: Force;
  /** Each switch the match went through, in words. */
  switchLabels: string[];
  /** Who holds the claim: the innermost owner step's party, else the turn's speaker. */
  owner: string;
};

/**
 * `former` when a later reading withdraws the match or a `former` step holds it; `in a stored plan` when its turn is a
 * plan's, which orders nothing and claims nothing (docs/meta/knowledge-store.md#types); else `in force`.
 */
export type Force = "in force" | "former" | "in a stored plan";

export type HeadingGroup = { heading: Heading; matches: SearchMatch[] };

/** A sentence the interpreter did not read, whole (a turn that does not parse) or in part (a construction with no row). */
export type NotRead = { passage: string; turn: number; text: string; what: string[] };

export type SearchResult = {
  /** `fill` when the query has a blank, else `yes-no`. */
  question: "fill" | "yes-no";
  /** For a yes/no question: whether any match exists, and under which headings. */
  any: boolean;
  headings: HeadingGroup[];
  notRead: NotRead[];
  tally: {
    byOwner: Record<string, number>;
    byHand: Record<Hand, number>;
    byForce: Record<Force, number>;
  };
};

/** The tally by {@link Force} in words; plans are named only when there is a match in one. */
export const forceTally = ({ byForce }: SearchResult["tally"]): string =>
  Object.entries(byForce)
    .filter(([force, n]) => n > 0 || force !== "in a stored plan")
    .map(([force, n]) => `${force} ${n}`)
    .join(", ");

/** What a switch did, as the label on the match: a switch names its kind only (match.ts `Switch`). */
export const SWITCH_LABELS: Readonly<Record<Switch, string>> = {
  widen: "matched on the compound's head",
  generalize: "matched on the head of the query's compound",
  infer: "inferred: a member of a stated list, an instance of every K, or a value in its range",
};

/** The channels in words, by the base of their gloss (evidentiality.md#evidentiality). */
export const CHANNEL_LABELS: Readonly<Record<string, string>> = {
  LIVE: "seen live",
  MEMORY: "by memory",
  PATTERN: "by a pattern",
  CLUES: "by clues",
  DEDUCED: "by deduction",
  REPORTED: "by hearsay",
  INTUITION: "by intuition",
};

/** One piece of evidence in words: *by hearsay from azozon (hand #2)*. */
export function channelLabel(e: Evidence): string {
  if (!e.channel) return `passed on${e.hand ? ` (hand ${e.hand})` : ""}`;
  const label = CHANNEL_LABELS[e.channel];
  if (label === undefined) throw new Error(`structural search: no label for the channel ${e.channel}`);
  return `${label}${e.source ? ` from ${termText(e.source)}` : ""}${e.hand ? ` (hand ${e.hand})` : ""}`;
}

/** First-hand, by report, or not stated, from the evidence nearest the claim. */
function handOf(evidence: readonly Evidence[]): Hand {
  const last = evidence[evidence.length - 1];
  if (!last) return "not stated";
  if (last.channel === "REPORTED" || (last.hand !== undefined && last.hand !== "#1")) return "report";
  return last.channel ? "first" : "not stated";
}

function holds(m: SearchMatch, filters: SearchFilters): boolean {
  const { source, holder } = filters;
  if (source && !m.evidence.some((e) => (source.channel === undefined || e.channel === source.channel) && (source.hand === undefined || handOf([e]) === source.hand))) return false;
  if (holder !== undefined) {
    const step = m.steps.find((s) => s.kind === "owner" && s.owner === "view" && s.party?.kind === "thing" && s.party.root === holder);
    if (!step || step.kind !== "owner" || commitment(m.steps, { kind: "view", frame: step.frame }).value !== "yes") return false;
  }
  return true;
}

/** The sentences of a log the interpreter did not read: rejected turns, and readings with an unread construction. */
function notReadOf(passage: Passage): NotRead[] {
  const { log } = passage;
  const out: NotRead[] = log.rejected.map((r) => ({ passage: passage.id, turn: r.at, text: r.text, what: [r.error] }));
  for (const reading of log.readings) {
    const what = allReadings([reading]).flatMap((r) => r.unread.map((u) => `${u.construction} (${u.reason})`));
    if (!what.length) continue;
    const entry = entryOf(log, reading);
    out.push({ passage: passage.id, turn: entry?.at ?? -1, text: entry?.text ?? reading.id, what });
  }
  return out;
}

function matchesOf(query: string, passage: Passage, tables: ClassifyTables): { question: Reading; matches: SearchMatch[] } {
  const { log } = passage;
  const question = readQuestion(log, query, tables)[0];
  if (!question) throw new Error("structural search: the query holds no sentence");
  const withdrawn = new Set(inForceReport(log, () => true).withdrawn.map((w) => w.reading));
  const matches = ask(question, log, { lexicon: tables, switches: { widen: true, infer: true } }).map((match): SearchMatch => {
    const top = match.path.readings[0] ?? match.reading;
    const steps = standingOf(match.path);
    const evidence = evidenceOf(match.path);
    const owners = steps.filter((s) => s.kind === "owner");
    const lastOwner = owners[owners.length - 1];
    return {
      passage: passage.id,
      turn: match.entry?.at ?? -1,
      ...(match.entry ? { speaker: match.entry.speaker, text: match.entry.text } : {}),
      sentence: log.readings.indexOf(top) + 1,
      match,
      answer: match.binding.blanks.map((b) => ({ at: b.at, term: b.term, text: termText(b.term) })),
      steps,
      heading: headingOf(steps),
      evidence,
      evidenceLabels: evidence.length ? evidence.map(channelLabel) : ["evidence not stated"],
      hand: handOf(evidence),
      force: match.entry?.plan ? "in a stored plan" : withdrawn.has(top) || steps.some((s) => s.kind === "mode" && s.mode === "former") ? "former" : "in force",
      switchLabels: match.switches.map((s) => SWITCH_LABELS[s]),
      owner: lastOwner?.kind === "owner" ? termText(lastOwner.party) : (match.entry?.speaker ?? "speaker"),
    };
  });
  return { question, matches };
}

/**
 * Ask `query` (Ageben, a question or a statement) of each passage, and group the matches under their headings, in
 * heading order, each heading's matches in passage order. Throws when the query does not parse.
 */
export function search(query: string, passages: readonly Passage[], options: SearchOptions): SearchResult {
  const all: SearchMatch[] = [];
  let fill = false;
  for (const passage of passages) {
    const { question, matches } = matchesOf(query, passage, options.tables);
    fill ||= blankSites(question.claim).length > 0;
    const kept = matches.filter((m) => holds(m, options.filters ?? {}));
    all.push(...kept.sort((a, b) => a.sentence - b.sentence || a.turn - b.turn));
  }
  const groups = new Map<string, HeadingGroup>();
  for (const m of all) {
    const group = groups.get(m.heading.title) ?? { heading: m.heading, matches: [] };
    group.matches.push(m);
    groups.set(m.heading.title, group);
  }
  const byOwner: Record<string, number> = {};
  const byHand: Record<Hand, number> = { first: 0, report: 0, "not stated": 0 };
  const byForce: Record<Force, number> = { "in force": 0, former: 0, "in a stored plan": 0 };
  for (const m of all) {
    byOwner[m.owner] = (byOwner[m.owner] ?? 0) + 1;
    byHand[m.hand]++;
    byForce[m.force]++;
  }
  return {
    question: fill ? "fill" : "yes-no",
    any: all.length > 0,
    headings: [...groups.values()].sort((a, b) => compareHeadings(a.heading, b.heading)),
    notRead: passages.flatMap(notReadOf),
    tally: { byOwner, byHand, byForce },
  };
}
