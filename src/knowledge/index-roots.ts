/**
 * The root index of a pack (docs/meta/knowledge-store.md#index): from each root to the entries whose readings use it,
 * built from the readings and rebuilt with them. It narrows a pack's log to the entries that could match a query, and
 * the matcher (or structural search) runs over that log as over any other. Browser-safe: no Node APIs.
 */
import { inForceReport } from "../interpret/in-force.js";
import { readQuestion, type Log } from "../interpret/log.js";
import { shapesQuestion } from "../interpret/match.js";
import { compoundHeads, throughAntecedent, type StepLexicon } from "../interpret/steps.js";
import type { Claim, Detail, Reading, Term } from "../interpret/types.js";
import { detailNumber, termNumber } from "../interpret/value.js";
import type { ClassifyTables } from "../parse/classify.js";
import { liveEntries } from "./pack.js";
import type { Store } from "./store.js";

type Turns = ReadonlyMap<string, ReadonlySet<number>>;
type Thing = Extract<Term, { kind: "thing" }>;

/** Turns of the pack's log by root: `roots` as the readings say them, `heads` the heads their compounds widen to. */
export type RootIndex = {
  roots: Turns;
  heads: Turns;
  /** By a withdrawn entry's turn, the turn of the entry that withdraws it. */
  withdrawnBy: ReadonlyMap<number, number>;
  /** The turns of the entries that stand ({@link liveEntries}). */
  live: ReadonlySet<number>;
};

/** Fields of a reading that point into the parse, not at a term. */
const PARSE = new Set(["source", "words", "word", "head", "join", "label", "bind"]);

/** Each root an entry's readings hold, a pronoun's antecedent and a universal's kind included, and each head of a compound. */
function rootsOf(readings: readonly Reading[], lexicon: StepLexicon): { roots: Set<string>; heads: Set<string> } {
  const roots = new Set<string>();
  const heads = new Set<string>();
  const seen = new Set<object>();
  const visit = (value: unknown): void => {
    if (!value || typeof value !== "object" || seen.has(value)) return;
    seen.add(value);
    if ("kind" in value && value.kind === "thing" && "root" in value) {
      const term = value as Thing;
      roots.add(term.root);
      for (const head of compoundHeads(term, lexicon)) heads.add(head);
    }
    // A detail names its word's root in its values: a universal's kind is one (steps.ts `universalInstance`).
    if ("values" in value) {
      const root = (value.values as Record<string, string> | undefined)?.["root"];
      if (root !== undefined) roots.add(root);
    }
    for (const [key, child] of Object.entries(value)) if (!PARSE.has(key)) visit(child);
  };
  visit(readings);
  return { roots, heads };
}

export function rootIndex(pack: Pick<Store, "entries" | "log">, lexicon: StepLexicon): RootIndex {
  const roots = new Map<string, Set<number>>();
  const heads = new Map<string, Set<number>>();
  const add = (to: Map<string, Set<number>>, root: string, turn: number): void => void (to.get(root) ?? to.set(root, new Set()).get(root)!).add(turn);
  for (const { readings, turn } of pack.entries) {
    const of = rootsOf(readings, lexicon);
    for (const root of of.roots) add(roots, root, turn);
    for (const head of of.heads) add(heads, head, turn);
  }
  return { roots, heads, withdrawnBy: new Map(inForceReport(pack.log, () => true).withdrawn.map((w) => [w.turn, w.byTurn])), live: new Set(liveEntries(pack).map((e) => e.turn)) };
}

/**
 * What a claim must hold to match a query's, as the matcher compares them (match.ts). `things`: each thing in the verb,
 * the roles, the predicate, the clauses and a list's members, and what their details host. `roots`: the root of each
 * adjective or other word on a blank, which the entry holds on the noun or as its predicate. What can match with no
 * root of its own is left out: a blank, a turn person, a number and a detail that carries one, a word read by its job,
 * a detail that only shapes the question ({@link shapesQuestion}), a quote, a part of an event, an aside.
 */
function needed(claim: Claim): { things: Thing[]; roots: string[] } {
  const things: Thing[] = [];
  const roots: string[] = [];
  const inDetails = (details: readonly Detail[] | undefined): void => {
    for (const d of details ?? []) {
      if (d.kind === "aside" || detailNumber(d)) continue;
      if (d.hosted) inTerm(d.hosted);
      inDetails(d.details);
    }
  };
  const inTerm = (said: Term): void => {
    const term = throughAntecedent(said);
    if (term.kind === "thing" && !termNumber(term)) {
      things.push(term);
      inDetails(term.details);
    } else if (term.kind === "blank") {
      const own = (term.details ?? []).filter((d) => !shapesQuestion(d));
      for (const d of own) if (d.kind !== "aside" && !detailNumber(d) && !d.values["job"] && d.values["root"] !== undefined) roots.push(d.values["root"]);
      inDetails(own);
    } else if (term.kind === "list") term.members.forEach(inTerm);
    else if (term.kind === "clause") inClaim(term.reading.claim);
  };
  const inClaim = ({ verb, roles, predicate, clauses, details }: Claim): void => {
    for (const term of [verb, ...Object.values(roles), ...predicate, clauses]) if (term) inTerm(term);
    inDetails(details);
  };
  inClaim(claim);
  return { things, roots };
}

export type NarrowOptions = {
  tables: ClassifyTables;
  /** The search widens: an entry also counts by the heads of its compounds. */
  widen: boolean;
  /** The search generalizes: an entry with the head of a compound in the query counts too. */
  generalize?: boolean;
};

/**
 * The pack's log with only the entries the matcher could match `query` on, each turn's `at` kept. An entry that
 * withdraws one of them comes along, so a match is in force here when it is in the whole log. Throws when the query does
 * not parse.
 */
export function narrowLog(pack: Pick<Store, "entries" | "log">, index: RootIndex, query: string, { tables, widen, generalize }: NarrowOptions): Log {
  const { log } = pack;
  const holds = (at: Turns, root: string, turn: number): boolean => !!at.get(root)?.has(turn);
  const fits = (thing: Thing, turn: number): boolean =>
    holds(index.roots, thing.root, turn) || (widen && holds(index.heads, thing.root, turn)) || (!!generalize && compoundHeads(thing, tables).some((head) => holds(index.roots, head, turn)));
  const keep = new Set<number>();
  for (const { claim } of readQuestion(log, query, tables)) {
    const { things, roots } = needed(claim);
    for (const { turn } of pack.entries) if (things.every((thing) => fits(thing, turn)) && roots.every((root) => holds(index.roots, root, turn))) keep.add(turn);
  }
  // A set visits what is added while it is walked, so a withdrawer's own withdrawer comes too.
  for (const turn of keep) {
    const by = index.withdrawnBy.get(turn);
    if (by !== undefined) keep.add(by);
  }
  const entries = log.entries.filter((e) => keep.has(e.at));
  return { ...log, entries, readings: entries.flatMap((e) => e.readings) };
}
