/**
 * The proposed layer (docs/meta/knowledge-store.md#proposed-layer): batches of entries over a confirmed store, and what
 * was said of them. A layer is a value: proposing, saying and dropping each give a new one, and the store under it never
 * changes. What stands in it is admission.ts's to say. Browser-safe: no Node APIs.
 */
import type { Turn } from "../interpret/log.js";
import { nameOf } from "./names.js";
import { namesOf, PackError, type Entry, type Pack } from "./pack.js";
import type { Store } from "./store.js";

/**
 * Entries proposed together, a branch over the store. `into`: the pack they are for, which the caller names, never the
 * batch. `at`: when they were proposed, on the clock of the turns. `moves`: the names of the store (an `@ id`, or a
 * tool's name) that the caller lets the batch give to its own entries.
 */
export type Batch = { name: string; into: string; at: number; pack: Pack; moves?: readonly string[] };

/**
 * `says`: the turns that may confirm an entry or take a confirmation back, in the order they were said. `dropped`: each
 * batch taken out, with the batches that were beside it, for which what was said of a claim they share still counts.
 */
export type Layer = { store: Store; batches: readonly Batch[]; says: readonly Turn[]; dropped: readonly { batch: Batch; beside: readonly Batch[] }[] };

export const layerOver = (store: Store): Layer => ({ store, batches: [], says: [], dropped: [] });

/** The layer with one more batch. Throws a {@link PackError} when its name or an id is taken, or its sidecar names another batch. */
export function propose(layer: Layer, batch: Batch): Layer {
  const waiting = new Set(layer.batches.flatMap((b) => b.pack.entries.flatMap((e) => [e.id, nameOf(e)])));
  const stored = new Map(layer.store.entries.flatMap((e) => [...namesOf(e), nameOf(e)].map((name) => [name, nameOf(e)] as const)));
  /** Whether another entry has the id or the tool's name, and the caller did not say that it moves. */
  const taken = (e: Entry): boolean =>
    [e.id, nameOf(e)].some((name) => waiting.has(name) || (stored.has(name) && !(stored.get(name) === nameOf(e) && batch.moves?.includes(nameOf(e)))));
  const problems = [
    ...(layer.batches.some((b) => b.name === batch.name) ? [`${batch.name}: the layer already has a batch with this name`] : []),
    ...batch.pack.entries.flatMap((e) => [
      ...(taken(e) ? [`${e.id}: the store or another batch has an entry with this name`] : []),
      ...(e.batch !== undefined && e.batch !== batch.name ? [`${e.id}: its sidecar puts it in the batch ${e.batch}`] : []),
    ]),
  ];
  if (problems.length) throw new PackError(problems);
  return { ...layer, batches: [...layer.batches, batch] };
}

export const say = (layer: Layer, ...turns: readonly Turn[]): Layer => ({ ...layer, says: [...layer.says, ...turns] });

/** The layer without a batch, and what was confirmed of it, but for a claim that another batch gives too. Throws when there is none of that name. */
export function dropBatch(layer: Layer, name: string): Layer {
  const batches = layer.batches.filter((b) => b.name !== name);
  if (batches.length === layer.batches.length) throw new Error(`the layer has no batch ${name}`);
  const dropped = layer.batches.filter((b) => b.name === name).map((batch) => ({ batch, beside: batches }));
  return { ...layer, batches, dropped: [...layer.dropped, ...dropped] };
}
