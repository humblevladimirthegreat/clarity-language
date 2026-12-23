/**
 * Names on hashes (docs/meta/knowledge-store.md#names): what a name labels in a store, and how it moves to another
 * entry. A tool's name labels all its lines together. Browser-safe: no Node APIs.
 */
import type { ClassifyTables } from "../parse/classify.js";
import { digest, hashOf, HASH_VERSION, hexOf, type Hash } from "./hash.js";
import { namesOf, type Entry, type Source } from "./pack.js";
import type { Store } from "./store.js";

/** The name an entry is stored under: a tool's for each of its lines, else its `@ id`. */
export const nameOf = (entry: Pick<Entry, "id" | "tool">): string => entry.tool ?? entry.id;

/** The part of a description a tool's line gives, as its label says it: `needs` in `give.needs-2`. */
const partOf = (id: string): string => id.replace(/^[^.]*\./, "").replace(/-.*$/, "");

/** The hash of a tool: of its lines' hashes, each with its part, in any order. It leaves out their version, so a new one changes no tool whose lines keep their hashes. */
export async function toolHash(lines: readonly Pick<Entry, "id" | "readings">[], tables: ClassifyTables): Promise<Hash> {
  const parts = await Promise.all(lines.map(async (line) => `${partOf(line.id)} ${hexOf(await hashOf(line.readings, tables))}`));
  return `${HASH_VERSION}.${await digest(JSON.stringify(parts.sort()))}`;
}

/** The hash of each entry, a tool's for its lines, in the order given. `entries` holds all the lines of each tool in it. */
export async function hashesOf(entries: readonly Entry[], tables: ClassifyTables): Promise<Hash[]> {
  const lines = Map.groupBy(entries.filter((e) => e.tool !== undefined), (e) => e.tool);
  const tools = new Map(await Promise.all([...lines].map(async ([tool, of]) => [tool, await toolHash(of, tables)] as const)));
  return Promise.all(entries.map((e) => (e.tool === undefined ? hashOf(e.readings, tables) : tools.get(e.tool)!)));
}

/** What a hash stands for: an entry, or a tool's lines, whether a name still labels it or not. Empty when the store never held it. */
export async function byHash(store: Store, hash: Hash, tables: ClassifyTables): Promise<Entry[]> {
  for (const entries of [store.entries, ...(store.past ?? [])]) {
    const hashes = await hashesOf(entries, tables);
    const found = entries.filter((_, i) => hashes[i] === hash);
    if (found.length) return found[0]!.tool === undefined ? [found[0]!] : found.filter((e) => e.tool === found[0]!.tool);
  }
  return [];
}

/** The store with `names` free: what each labelled leaves the entries and the log, and {@link byHash} alone still finds it. */
export function withoutNames(store: Store, names: ReadonlySet<string>): Store {
  const gone = store.entries.filter((e) => names.has(nameOf(e)));
  if (!gone.length) return store;
  const turns = new Set(gone.map((e) => e.turn));
  const said = store.log.entries.filter((e) => !turns.has(e.at));
  return {
    entries: store.entries.filter((e) => !turns.has(e.turn)),
    log: { ...store.log, entries: said, readings: said.flatMap((e) => e.readings) },
    manifests: store.manifests.map((m) => ({ ...m, functions: m.functions.filter((f) => !names.has(f.name)) })).filter((m) => m.functions.length),
    past: [...(store.past ?? []), gone],
  };
}

/** The store with one more source of the entry `id`: a duplicate's name, batch and `from`. */
export const withSource = (store: Store, id: string, source: Source): Store => ({
  ...store,
  entries: store.entries.map((e) => (e.id === id && !namesOf(e).includes(source.id) ? { ...e, joined: [...(e.joined ?? []), source] } : e)),
});
