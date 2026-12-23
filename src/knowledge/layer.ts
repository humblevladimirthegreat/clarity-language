/**
 * The proposed layer (docs/meta/knowledge-store.md#proposed-layer): batches of entries over a confirmed store, and what
 * was said of them. A layer is a value: proposing, saying and dropping each give a new one, and the store under it never
 * changes. What stands in it is admission.ts's to say. Browser-safe: no Node APIs.
 */
import type { Turn } from "../interpret/log.js";
import { PackError, type Pack } from "./pack.js";
import type { Store } from "./store.js";

/**
 * Entries proposed together, a branch over the store. `into`: the pack they are for, which the caller names, never the
 * batch. `at`: when they were proposed, on the clock of the turns.
 */
export type Batch = { name: string; into: string; at: number; pack: Pack };

/** `says`: the turns that may confirm an entry or take a confirmation back, in the order they were said. */
export type Layer = { store: Store; batches: readonly Batch[]; says: readonly Turn[] };

export const layerOver = (store: Store): Layer => ({ store, batches: [], says: [] });

/** The layer with one more batch. Throws a {@link PackError} when its name or an id is taken, or its sidecar names another batch. */
export function propose(layer: Layer, batch: Batch): Layer {
  const taken = new Set([layer.store, ...layer.batches.map((b) => b.pack)].flatMap((s) => s.entries.map((e) => e.id)));
  const problems = [
    ...(layer.batches.some((b) => b.name === batch.name) ? [`${batch.name}: the layer already has a batch with this name`] : []),
    ...batch.pack.entries.flatMap((e) => [
      ...(taken.has(e.id) ? [`${e.id}: the store or another batch has an entry with this id`] : []),
      ...(e.batch !== undefined && e.batch !== batch.name ? [`${e.id}: its sidecar puts it in the batch ${e.batch}`] : []),
    ]),
  ];
  if (problems.length) throw new PackError(problems);
  return { ...layer, batches: [...layer.batches, batch] };
}

export const say = (layer: Layer, ...turns: readonly Turn[]): Layer => ({ ...layer, says: [...layer.says, ...turns] });

/** The layer without a batch, whatever was confirmed of it. Throws when there is none of that name. */
export function dropBatch(layer: Layer, name: string): Layer {
  const batches = layer.batches.filter((b) => b.name !== name);
  if (batches.length === layer.batches.length) throw new Error(`the layer has no batch ${name}`);
  return { ...layer, batches };
}
