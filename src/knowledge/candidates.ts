/**
 * Candidates (docs/meta/knowledge-store.md#candidates): every entry the matcher fits to a query, each with how specific
 * the fit is and its standing, in the store's order. Whoever asks chooses among them: nothing here ranks or picks one.
 * Browser-safe: no Node APIs.
 */
import { ask, type Match } from "../interpret/ask.js";
import { readQuestion } from "../interpret/log.js";
import type { Step } from "../interpret/standing.js";
import type { ClassifyTables } from "../parse/classify.js";
import type { Counts, EntryCounts } from "./derived.js";
import { pathStanding, type EntryStanding } from "./entry-type.js";
import { narrowLog, type RootIndex } from "./index-roots.js";
import type { Entry } from "./pack.js";
import type { Store } from "./store.js";

/** How specific a fit is: on the words as said, or with a compound of the query's or the entry's read by its head (`match.switches` says whose). */
export type Fit = "exact" | "head";

export type Candidate = {
  entry: Entry;
  fit: Fit;
  /** The reading that fits, which may sit inside the entry's (a tool's act, a rule's condition), and what the query's blanks bind. */
  match: Match;
  /** The standing of that reading, not of the whole entry. Use its claim as a fact only when the commitment is `yes`. */
  standing: EntryStanding & { steps: Step[] };
  /** The entry stands: no later one withdraws it, and one of its sources holds. */
  live: boolean;
  /** How many runs used the entry, or the tool it is a line of, and how many of those reached their goal. */
  counts: Counts;
};

/** Every reading in the store that fits `query`, one sentence of Ageben. Throws when the query does not parse or holds no sentence. */
export function candidates(store: Store, { index, counts }: { index: RootIndex; counts: EntryCounts }, query: string, tables: ClassifyTables): Candidate[] {
  const [question] = readQuestion(store.log, query, tables);
  if (!question) throw new Error("candidates: the query holds no sentence");
  const log = narrowLog(store, index, query, { tables, widen: true, generalize: true });
  const byTurn = new Map(store.entries.map((e) => [e.turn, e]));
  return ask(question, log, { lexicon: tables, switches: { widen: true, generalize: true } }).map((match) => {
    const entry = byTurn.get(match.entry?.at ?? -1);
    if (!entry) throw new Error(`candidates: the match ${match.reading.id} is in no entry of the store`);
    return { entry, fit: match.switches.length ? "head" : "exact", match, standing: pathStanding(match.path), live: index.live.has(entry.turn), counts: counts.get(entry.turn) ?? { uses: 0, successes: 0 } };
  });
}
