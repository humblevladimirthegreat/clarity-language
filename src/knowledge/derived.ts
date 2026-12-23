/**
 * What is worked out from the store (docs/meta/knowledge-store.md#derived), each result kept by the hashes of what it was
 * worked out from: while those are the same it is not worked out again, and any change to them is another key, so nothing
 * is ever marked stale. Kept in memory only. Browser-safe: no Node APIs.
 */
import type { Answer, Prepared, SolveOptions } from "../interpret/solve-browser.js";
import { follows, prepare } from "../interpret/solve-browser.js";
import type { Reading } from "../interpret/types.js";
import type { ClassifyTables } from "../parse/classify.js";
import { digest, hashOf, HASH_VERSION, type Hash } from "./hash.js";
import { hashesOf } from "./names.js";
import { liveEntries, STORE_SPEAKER, type Entry } from "./pack.js";
import { ruleMap, type RuleMap } from "./rule-map.js";
import { readRun, type Run } from "./runs.js";
import { sliceFor, type Slice } from "./slice.js";
import { solverLog, type Store } from "./store.js";
import { currentHash, type StoredHashes } from "./stored-hashes.js";

/** How many runs used an entry, and how many of those reached their goal. */
export type Counts = { uses: number; successes: number };

/** The counts of the entries some run used, by their turns. A tool's lines each have the tool's. */
export type EntryCounts = ReadonlyMap<number, Counts>;

/** How the solver's jobs are asked of a slice: as the store itself, with a compound read by its head too. */
export const asStore = (tables: ClassifyTables) => ({ lexicon: tables, widen: true, asker: STORE_SPEAKER }) satisfies SolveOptions;

export type Derived = {
  /** {@link sliceFor} over the store's own rule map. */
  slice: (store: Store, goal: readonly Reading[]) => Promise<Slice>;
  /** The solver's rules for one sentence of a goal, on its slice. */
  rules: (slice: Slice, goal: Reading) => Promise<Prepared>;
  /** Whether the slice says the goal, by its kept {@link Derived.rules}. */
  follows: (slice: Slice, goal: Reading) => Promise<Answer>;
  /** What the runs, each the text of its log, say of the store's entries. */
  counts: (store: Store, runs: readonly string[]) => Promise<EntryCounts>;
  /** How many of each result were worked out so far, and not found kept. */
  made: Readonly<Record<"slice" | "rules" | "run", number>>;
};

/**
 * The results for one set of lexicon tables, kept while the caller keeps this. The tables are no part of a key, and a
 * kept program spells its roots, so other tables need another of these. `hashes` follows what a run recorded under an
 * earlier version (stored-hashes.ts).
 */
export function derivedResults(tables: ClassifyTables, hashes: Pick<StoredHashes, "version" | "moved"> = { version: HASH_VERSION, moved: {} }): Derived {
  const made = { slice: 0, rules: 0, run: 0 };
  const kept = new Map<string, Promise<unknown>>();
  const once = async <T>(kind: keyof typeof made, from: unknown, make: () => T | Promise<T>): Promise<T> => {
    const key = `${kind} ${await digest(JSON.stringify(from))}`;
    let result = kept.get(key) as Promise<T> | undefined;
    if (!result) {
      made[kind]++;
      result = (async () => make())();
      kept.set(key, result);
      // A failure is the caller's and is not kept, since the solver may only have failed to load.
      result.catch(() => kept.delete(key));
    }
    return result;
  };

  /** What a slice takes from a store: each entry's hash and name in order, and whether it stands. A store is a value, so this is made once for each. */
  const inputs = new WeakMap<Store, Promise<string>>();
  const inputOf = (store: Store): Promise<string> => {
    const make = async (): Promise<string> => {
      const live = new Set(liveEntries(store).map((e) => e.turn));
      const all = await hashesOf(store.entries, tables);
      return digest(JSON.stringify(store.entries.map((e, i) => [all[i], e.id, live.has(e.turn)])));
    };
    return inputs.get(store) ?? inputs.set(store, make()).get(store)!;
  };
  const maps = new WeakMap<Store, RuleMap>();
  const mapOf = (store: Store): RuleMap => maps.get(store) ?? maps.set(store, ruleMap(store, tables)).get(store)!;

  const slice: Derived["slice"] = async (store, goal) => {
    const ids = await once("slice", [await hashOf(goal, tables), await inputOf(store)], () => new Set(sliceFor(store, mapOf(store), goal, tables).entries.map((e) => e.id)));
    // Filled from the store in hand, whose entries may have more sources than those the slice was made from.
    const entries = store.entries.filter((e) => ids.has(e.id));
    return { entries, log: solverLog(store, entries) };
  };

  const rules: Derived["rules"] = async ({ entries, log }, goal) => {
    const turns = new Set(log.entries.map((e) => e.at));
    const said = await Promise.all(entries.filter((e) => turns.has(e.turn)).map(async (e: Entry) => [await hashOf(e.readings, tables), e.id]));
    // A program names each reading by its id, the goal's too, and leaves out a goal that is one of the log's own readings.
    return once("rules", [await hashOf([goal], tables), goal.id, log.readings.includes(goal), said], () => prepare(log, goal, asStore(tables)));
  };

  return {
    slice,
    rules,
    follows: async (of, goal) => follows(of.log, goal, asStore(tables), await rules(of, goal)),
    counts: async (store, runs) => {
      const read = await Promise.all(runs.map((text) => once<Run>("run", text, () => readRun(text, tables))));
      const totals = new Map<Hash, Counts>();
      for (const { uses, reached } of read)
        for (const hash of new Set([...uses].map((h) => currentHash(h, hashes)))) {
          const { uses: before, successes } = totals.get(hash) ?? { uses: 0, successes: 0 };
          totals.set(hash, { uses: before + 1, successes: successes + (reached ? 1 : 0) });
        }
      const all = await hashesOf(store.entries, tables);
      return new Map(store.entries.flatMap((e, i) => (totals.has(all[i]!) ? [[e.turn, totals.get(all[i]!)!] as const] : [])));
    },
    made,
  };
}
