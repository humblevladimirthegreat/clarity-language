// The binding reader: a grammar row's `bind` on one binding resolve gave (`AnaphorBind`). A site that has a binding
// runs the rows about it by id (`enforceBindRow`), in the order the code raised them; enforce-rows.ts reads words.
import type { BindCondition, BindState, ConstructionRow } from "../grammar/types.js";
import type { RejectionId } from "../grammar/ids.generated.js";
import { ConstructionError } from "./enforce.js";
import { grammarRow } from "./enforce-rows.js";
import { checkSlot, type SlotTables, slotMatches } from "./slot-match.js";
import type { AnaphorBind } from "./types.js";

/** What each state reads on the binding (types.ts `BIND_STATES`): all but `rebind` and `linkerGroup` are set only on a binding resolve left with no antecedent. */
const STATES: Record<BindState, (bind: AnaphorBind) => boolean> = {
  rebind: (bind) => Boolean(bind.boundRebind),
  expired: (bind) => Boolean(bind.boundExpired),
  unbound: (bind) => !bind.antecedent,
  ownSlot: (bind) => Boolean(bind.ownSlot),
  pinnedName: (bind) => Boolean(bind.pinnedName),
  linkerGroup: (bind) => Boolean(bind.linkerGroup),
};

/** Whether a binding is as a row's `bind` says: of its kind, and in its state where it names one. */
export function bindMatches(condition: BindCondition, bind: AnaphorBind): boolean {
  if (bind.kind !== condition.kind) return false;
  return condition.state === undefined || STATES[condition.state](bind);
}

type BindRow = ConstructionRow & { bind: BindCondition; rejection: RejectionId };

/** A row the reader can run, or a build error that names it: a `bind`, a rejection, no predicate, slots it can read. */
function bindRow(id: string, row: ConstructionRow | undefined): BindRow {
  if (!row?.bind || !row.rejection) throw new Error(`grammar row ${id}: no row with a bind and a rejection`);
  if (row.predicate) throw new Error(`grammar row ${id}: a bind row names no predicate (the reader reads the condition, not ${row.predicate})`);
  for (const slot of row.slots ?? []) checkSlot(id, slot);
  return row as BindRow;
}

function runBindRow(row: BindRow, bind: AnaphorBind, tables?: SlotTables, detail?: string): void {
  if (!bindMatches(row.bind, bind)) return;
  // The slots, where the row has them, name the pronoun the rule is about, read with the binding (a pointer's vowel and part).
  if (row.slots?.length && !row.slots.some((slot) => slotMatches(slot, bind.pronoun, undefined, bind, tables))) return;
  throw new ConstructionError(row.rejection, detail ?? bind.pronoun.raw);
}

/**
 * Runs the row `id` on one binding: the parser raises the row's rejection when the binding is of the row's `bind`
 * kind and state and, where the row has slots, one of them picks out its pronoun. The site decides which bindings the
 * row is about and in what order the rows run; a condition no field holds (a cite, the lexicon) stays the site's. The
 * slots read sets in the inventory of `tables` (the default spellings with none). `detail` is the error's text where it
 * says more than the pronoun.
 */
export function enforceBindRow(id: string, bind: AnaphorBind, tables?: SlotTables, detail?: string): void {
  runBindRow(bindRow(id, grammarRow(id)), bind, tables, detail);
}

/** `enforceBindRow` with one row given whole, not by the grammar files (the tests' rows). */
export function readBindRow(row: ConstructionRow, bind: AnaphorBind, tables?: SlotTables): void {
  runBindRow(bindRow(row.id, row), bind, tables);
}
