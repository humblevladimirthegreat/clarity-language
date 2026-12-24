/**
 * Packs as one store (docs/meta/knowledge-store.md#slice): their entries in one log, and the part of it the solver may
 * use as the store's own claims. Browser-safe: no Node APIs.
 */
import { invariant } from "../assert.js";
import type { Log } from "../interpret/log.js";
import type { ClassifyTables } from "../parse/classify.js";
import { cycleFault, methodCycles } from "./methods.js";
import { liveEntries, PackError, type Entry, type Pack } from "./pack.js";

/** Entries that are searched and sliced together: a pack, or several joined by {@link joinPacks}. `past`: what each name that moved labelled before, a tool's lines together. */
export type Store = Pick<Pack, "entries" | "log" | "manifests"> & { past?: readonly (readonly Entry[])[] };

/** `store` with `entries` of `from` after its own, unchecked: {@link joinPacks} and the gate look for methods that use each other; each turn moved past those before it, and the functions of `from` that they describe. */
export function withEntries(store: Store, from: Store, entries: readonly Entry[] = from.entries): Store {
  const first = (store.log.entries.at(-1)?.at ?? -1) + 1;
  const turns = new Map(from.log.entries.map((e) => [e.at, e]));
  const said = entries.map((e, i) => {
    const turn = turns.get(e.turn);
    invariant(turn, () => `the log has no turn for the entry ${e.id}`);
    return { ...turn, at: first + i };
  });
  const tools = new Set(entries.flatMap((e) => e.tool ?? []));
  return {
    ...store,
    entries: [...store.entries, ...entries.map((e, i) => ({ ...e, turn: first + i }))],
    log: { ...store.log, entries: [...store.log.entries, ...said], readings: [...store.log.readings, ...said.flatMap((e) => e.readings)] },
    manifests: [...store.manifests, ...from.manifests.map((m) => ({ ...m, functions: m.functions.filter((f) => tools.has(f.name)) })).filter((m) => m.functions.length)],
  };
}

/** The packs as one store, in the order given. Throws when two packs use one id, or when methods of several packs use each other. */
export function joinPacks(packs: readonly Pack[], tables: ClassifyTables): Store {
  const from = new Map<string, string>();
  const twice: string[] = [];
  for (const { declaration, entries } of packs)
    for (const { id } of entries) {
      const before = from.get(id);
      if (before === undefined) from.set(id, declaration.name);
      else twice.push(`${id}: the packs ${before} and ${declaration.name} both have an entry with this id`);
    }
  if (twice.length) throw new PackError(twice);
  const empty: Store = { entries: [], log: { options: { window: 0 }, entries: [], rejected: [], readings: [] }, manifests: [] };
  const store = packs.reduce((joined, pack) => withEntries(joined, pack), empty);
  const cycles = methodCycles(store.entries, tables);
  if (cycles.length) throw new PackError(cycles.map((cycle) => `${from.get(cycle[0]!)}: ${cycleFault(cycle)}`));
  return store;
}

/**
 * The log the solver's jobs get for `entries`: those that stand, less what a source told. The solver claims a channel's
 * sentence plainly (solver.md#translation-table, row 30), so a told claim in its log would become the store's own. A plan
 * claims nothing, so it is left out too.
 */
export function solverLog(store: Store, entries: readonly Entry[]): Log {
  const live = new Set(liveEntries(store).map((e) => e.turn));
  const turns = new Set(entries.filter((e) => live.has(e.turn) && e.owner?.kind !== "told" && e.type !== "plan").map((e) => e.turn));
  const kept = store.log.entries.filter((e) => turns.has(e.at));
  return { ...store.log, entries: kept, readings: kept.flatMap((e) => e.readings) };
}
