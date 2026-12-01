/**
 * Realizer entries (docs/meta/realizer.md#round-trip): a family file declares what it realizes as an exported constant
 * built by one of the helpers here, which tags the value with the table it feeds. `npm run realizer-tables -- --write`
 * finds each `export const NAME = <table>Entry(` line and lists it in `tables.generated.ts`; each consumer builds its
 * table from that list with {@link tableOf}.
 *
 * This file imports nothing but types, so a family file that imports it closes no cycle with a consumer.
 */
import type { DetailRealizer } from "./details.js";
import type { FrameRealizer } from "./frames.js";
import type { FrameFamily } from "./meaning.js";
import type { LinkKind, LinkRealizer } from "./body-order.js";

/** The keyed tables an entry may feed. */
export type EntryTable = "frame" | "detail" | "term" | "piece" | "link";

/** One tagged entry: the table it feeds, the keys it claims there, and the value it puts under each. */
export type Entry<T extends EntryTable, K extends string, V> = { readonly entry: T; readonly keys: readonly K[]; readonly value: V };

export type FrameEntry = Entry<"frame", FrameFamily, FrameRealizer>;
export type DetailEntry = Entry<"detail", string, DetailRealizer>;
export type TermEntry<V = (...args: never[]) => unknown> = Entry<"term", string, V>;
export type PieceEntry<V = (...args: never[]) => unknown> = Entry<"piece", string, V>;
export type LinkEntry = Entry<"link", LinkKind, LinkRealizer>;

/** An entry as the generated list holds it: with the file and constant that declare it, for a clash's message. */
export type Sourced<E> = { readonly file: string; readonly name: string; readonly entry: E };

/** The frame families `realize` writes, for `FRAME_REALIZERS` (`writeFrame` in frames.ts). */
export function frameEntry(families: readonly FrameFamily[], realize: FrameRealizer): FrameEntry {
  return { entry: "frame", keys: families, value: realize };
}

/** The claim-detail kinds `realize` writes, for `DETAIL_REALIZERS` (`placeDetails` in details.ts). */
export function detailEntry(kinds: readonly string[], realize: DetailRealizer): DetailEntry {
  return { entry: "detail", keys: kinds, value: realize };
}

/** The term kinds `realize` writes, for `TERM_REALIZERS` (`roleWord` in terms.ts). */
export function termEntry<V extends (...args: never[]) => unknown>(kinds: readonly string[], realize: V): TermEntry<V> {
  return { entry: "term", keys: kinds, value: realize };
}

/** The body position `write` fills, for `BODY_PIECES` (`bodyPieces` in claim.ts). */
export function pieceEntry<V extends (...args: never[]) => unknown>(position: string, write: V): PieceEntry<V> {
  return { entry: "piece", keys: [position], value: write };
}

/** The link kinds `realize` writes, for `LINK_REALIZERS` (`linkWords` in claim.ts). */
export function linkEntry(kinds: readonly LinkKind[], realize: LinkRealizer): LinkEntry {
  return { entry: "link", keys: kinds, value: realize };
}

/** The tables an entry tag may name. */
const TABLES: ReadonlySet<unknown> = new Set<EntryTable>(["frame", "detail", "term", "piece", "link"]);

/** Whether a module's export is a keyed realizer entry (tables.test.ts collects them by this). */
export function isEntry(value: unknown): value is Entry<EntryTable, string, unknown> {
  return typeof value === "object" && value !== null && TABLES.has((value as { entry?: unknown }).entry) && Array.isArray((value as { keys?: unknown }).keys);
}

/**
 * A table from its generated list: each key to the value of the one entry that claims it. Throws when two entries
 * claim one key, naming both files, so a clash fails at module load rather than as a wrong reading.
 */
export function tableOf<K extends string, V>(entries: readonly Sourced<Entry<EntryTable, K, V>>[]): Readonly<Partial<Record<K, V>>> {
  const table: Partial<Record<K, V>> = {};
  const owner = new Map<K, Sourced<unknown>>();
  for (const sourced of entries) {
    for (const key of sourced.entry.keys) {
      const first = owner.get(key);
      if (first) throw new Error(`realizer tables: ${sourced.entry.entry} key "${key}" is claimed by ${first.file} (${first.name}) and ${sourced.file} (${sourced.name})`);
      owner.set(key, sourced);
      table[key] = sourced.entry.value;
    }
  }
  return table;
}
