// The grammar rows' preferences, as the realizer reads them (realizer.md#code): each construction row with a `prefer`,
// after its set rows are expanded, indexed by id. The rows are indexed the first time a reader asks, never while this
// module loads, and come from module imports only: the realizer is in the browser bundle, so nothing here reads a file.
// The `Preference` is passed on whole; no field of it is named here.
import { expandFiles } from "../grammar/expand.js";
import { GRAMMAR_FILES } from "../grammar/index.js";
import type { GrammarFile, Preference } from "../grammar/types.js";
import { Unrealized } from "./gaps.js";

/** A grammar row's id and its preference. */
export type PreferRow = { id: string; prefer: Preference };

/** The rows with a `prefer`, in file order, each file's construction rows expanded (`expandFiles`). */
export function preferRowsOf(files: readonly GrammarFile[]): PreferRow[] {
  const rows: PreferRow[] = [];
  for (const file of expandFiles(files)) {
    for (const row of file.constructions ?? []) {
      if (row.prefer) rows.push({ id: row.id, prefer: row.prefer });
    }
  }
  return rows;
}

/** The rows in order, and each one's preference by id. */
type PreferIndex = { rows: readonly PreferRow[]; byId: ReadonlyMap<string, Preference> };

/** The index of `rows`; throws when two rows share an id, naming it. */
function indexOf(rows: readonly PreferRow[]): PreferIndex {
  const byId = new Map<string, Preference>();
  for (const row of rows) {
    if (byId.has(row.id)) throw new Error(`realizer rows: two rows with a prefer have the id ${row.id}`);
    byId.set(row.id, row.prefer);
  }
  return { rows, byId };
}

let loaded: PreferIndex | undefined;
let override: PreferIndex | undefined;

/** The grammar's prefer rows, indexed on first use; a test's own rows while `withPreferRows` runs. */
function preferIndex(): PreferIndex {
  return override ?? (loaded ??= indexOf(preferRowsOf(GRAMMAR_FILES)));
}

/** Run `run` with `rows` in place of the grammar's prefer rows (tests: rows given whole). */
export function withPreferRows<T>(rows: readonly PreferRow[], run: () => T): T {
  const before = override;
  override = indexOf(rows);
  try {
    return run();
  } finally {
    override = before;
  }
}

/** The rows with a `prefer`, in file order. */
export function preferRows(): readonly PreferRow[] {
  return preferIndex().rows;
}

/** The `prefer` of the row with id `id`; throws, naming the id, when no row with that id has one. */
export function preferOf(id: string): Preference {
  const prefer = preferIndex().byId.get(id);
  if (!prefer) throw new Error(`realizer rows: no grammar row ${id} with a prefer`);
  return prefer;
}

/**
 * The side of its host that grammar row `id` puts its word on (realizer.md#code): the row's `preferSlot`, `beforeHost`
 * or `afterHost`. Any other value is a `noRule` gap naming the row: no word here is placed elsewhere.
 */
export function hostSide(id: string): "before" | "after" {
  const slot = preferOf(id).preferSlot;
  if (slot === "beforeHost") return "before";
  if (slot === "afterHost") return "after";
  throw new Unrealized("noRule",`${id} placing its word at ${slot ?? "no preferSlot"}, not beside its host`);
}

/** `word` beside `host`, on the side grammar row `id` names (`hostSide`). */
export const besideHost = (id: string, host: readonly string[], word: readonly string[]): string[] => (hostSide(id) === "before" ? [...word, ...host] : [...host, ...word]);
