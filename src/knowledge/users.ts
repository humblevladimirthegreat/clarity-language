/**
 * What uses a stored entry or tool (docs/meta/knowledge-store.md#users), so that whoever changes it knows what to look
 * at again. Browser-safe: no Node APIs.
 */
import type { ClassifyTables } from "../parse/classify.js";
import { stepsOf } from "../interpret/actions.js";
import { readMethod } from "./entry-type.js";
import { nameOf } from "./names.js";
import { liveEntries, namesOf, type Entry } from "./pack.js";
import { filled, meets, shapesOf } from "./rule-map.js";
import type { Store } from "./store.js";

/**
 * The live entries that use what `name` labels, in the store's order: a method with a step that the tool's act fits, and
 * an entry derived from it. The rule map is no help here: it also links a method to whatever its result could follow
 * from, which is most of a store.
 */
export function usersOf(store: Store, name: string, tables: ClassifyTables): Entry[] {
  const ids = new Set(store.entries.filter((e) => nameOf(e) === name).flatMap(namesOf));
  const calls = store.manifests.flatMap((m) => m.functions).filter((f) => f.name === name).flatMap((f) => f.record.calls.map((c) => shapesOf([c.reading], tables).claims[0]!));
  const steps = (entry: Entry) => {
    const method = readMethod(entry.text, tables);
    return "why" in method ? [] : stepsOf(method.steps).map((step) => shapesOf([step.reading], tables).claims[0]!);
  };
  const hasStep = (e: Entry): boolean => calls.length > 0 && e.type === "method" && steps(e).some((step) => calls.some((call) => meets(call, filled(step))));
  const isFrom = (e: Entry): boolean => [e, ...(e.joined ?? [])].some(({ from }) => from?.some((id) => ids.has(id)));
  return liveEntries(store).filter((e) => nameOf(e) !== name && (isFrom(e) || hasStep(e)));
}
