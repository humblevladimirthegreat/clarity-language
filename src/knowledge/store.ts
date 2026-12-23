/**
 * Packs as one store (docs/meta/knowledge-store.md#slice): their entries in one log, and the part of it the solver may
 * use as the store's own claims. Browser-safe: no Node APIs.
 */
import type { Log } from "../interpret/log.js";
import { liveEntries, PackError, type Entry, type Pack } from "./pack.js";

/** Entries that are searched and sliced together: a pack, or several joined by {@link joinPacks}. */
export type Store = Pick<Pack, "entries" | "log" | "manifests">;

/** The packs as one store, in the order given, each entry's turn moved past the packs before it. Throws when two packs use one id. */
export function joinPacks(packs: readonly Pack[]): Store {
  const store: Store = { entries: [], log: { options: { window: 0 }, entries: [], rejected: [], readings: [] }, manifests: [] };
  const from = new Map<string, string>();
  const twice: string[] = [];
  for (const { declaration, entries, log, manifests } of packs) {
    const first = store.log.entries.length;
    for (const { id } of entries) {
      const before = from.get(id);
      if (before === undefined) from.set(id, declaration.name);
      else twice.push(`${id}: the packs ${before} and ${declaration.name} both have an entry with this id`);
    }
    store.entries.push(...entries.map((e) => ({ ...e, turn: e.turn + first })));
    store.log.entries.push(...log.entries.map((e) => ({ ...e, at: e.at + first })));
    store.log.readings.push(...log.readings);
    store.manifests.push(...manifests);
  }
  if (twice.length) throw new PackError(twice);
  return store;
}

/**
 * The log the solver's jobs get for `entries`: those that stand, less what a source told. The solver claims a channel's
 * sentence plainly (solver.md#translation-table, row 30), so a told claim in its log would become the store's own.
 */
export function solverLog(store: Store, entries: readonly Entry[]): Log {
  const live = new Set(liveEntries(store).map((e) => e.turn));
  const turns = new Set(entries.filter((e) => live.has(e.turn) && e.owner?.kind !== "told").map((e) => e.turn));
  const kept = store.log.entries.filter((e) => turns.has(e.at));
  return { ...store.log, entries: kept, readings: kept.flatMap((e) => e.readings) };
}
