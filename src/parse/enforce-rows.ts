// The parser's rejections that it reads from the grammar rows (src/grammar/, executable-grammar-tables pilot): one
// generic check per row shape. The row gives the words, the partner and the rejection id; the caller gives only where
// in the parse the check runs (which slot), since no row field names a parse site yet.
import { expandFiles } from "../grammar/expand.js";
import { GRAMMAR_FILES } from "../grammar/index.js";
import type { ConstructionRow, Slot } from "../grammar/types.js";
import { type ClassifyTables, isHolderSeamW } from "./classify.js";
import type { RejectionId } from "./constructions.js";
import { ConstructionError } from "./enforce.js";
import type { LexWord } from "./types.js";

/** A rule a row names as `predicate`: a test no row field can state, kept as code under the row's id. */
type WordPredicate = (word: LexWord, tables: ClassifyTables) => boolean;

/** The named predicates, by the id a row's `predicate` gives. */
const PREDICATES: Record<string, WordPredicate> = {
  // Host + seam + `w`: where the seam sits depends on a lexicon lookup of each cut of the root (holder.md#naming-a-holder).
  isHolderSeamW,
};

/** The Slot fields `slotMatches` reads; a row the parser runs that uses any other is refused. */
const SLOT_FIELDS = new Set(["letters", "endings", "notEndings", "root"]);

// A set row comes in as its member rows (expand.ts).
const ROWS = new Map<string, ConstructionRow>(expandFiles(GRAMMAR_FILES).flatMap((file) => (file.constructions ?? []).map((row) => [row.id, row] as const)));

/** The row the parser runs under `id`, with its rejection id: a missing row or rejection is a build error, not a pass. */
function rejectionRow(id: string, shape: ConstructionRow["shape"]): ConstructionRow & { rejection: RejectionId } {
  const row = ROWS.get(id);
  if (!row || row.shape !== shape || !row.rejection) throw new Error(`grammar row ${id}: no ${shape} row with a rejection`);
  // A row with a predicate is read through it, so its slots stay what they are there: a description of the word.
  const read = row.predicate ? [] : (row.slots ?? []);
  for (const slot of [...read, ...(row.partner ? [row.partner.slot] : [])]) {
    const extra = Object.keys(slot).filter((key) => !SLOT_FIELDS.has(key));
    if (extra.length) throw new Error(`grammar row ${id}: the parser cannot read slot field ${extra.join(", ")}`);
  }
  return row as ConstructionRow & { rejection: RejectionId };
}

/** A word's root as a `Slot` reads it: a hook's vowels, a one-root content word's root. */
function slotRoot(word: LexWord): string | undefined {
  const family = word.family;
  if (family.kind === "hook") return family.form.slice(0, -1);
  if (family.kind === "content" && family.roots.length === 1) return family.roots[0];
  return undefined;
}

/** Whether the word is one a slot picks out: every field given holds. */
export function slotMatches(slot: Slot, word: LexWord): boolean {
  if (slot.letters && !(slot.letters as readonly string[]).includes(word.pos ?? "")) return false;
  if (slot.endings && !slot.endings.includes(word.ending ?? "")) return false;
  if (slot.notEndings?.includes(word.ending ?? "")) return false;
  if (slot.root !== undefined && slotRoot(word) !== slot.root) return false;
  return true;
}

/** Shape `word`: the row's named predicate picks out the word, and the parser raises the row's rejection. */
export function enforceWordRow(id: string, word: LexWord, tables: ClassifyTables): void {
  const row = rejectionRow(id, "word");
  const predicate = row.predicate ? PREDICATES[row.predicate] : undefined;
  if (!predicate) throw new Error(`grammar row ${id}: no registered predicate ${row.predicate ?? "(none)"}`);
  if (predicate(word, tables)) throw new ConstructionError(row.rejection, word.raw);
}

/** Shape `placement`: in the slot the caller runs it for, a word any of the row's slots picks out is rejected. */
export function enforceSlotRow(id: string, word: LexWord): void {
  const row = rejectionRow(id, "placement");
  if ((row.slots ?? []).some((slot) => slotMatches(slot, word))) throw new ConstructionError(row.rejection, word.raw);
}

/**
 * Shape `partner`: the word needs (or must not have) a partner on the row's side. `before` / `after` are the
 * clause words next to it, as the caller finds them; `detail` is the error's text (the word, or the word and its run).
 */
export function enforcePartnerRow(id: string, neighbours: { before?: LexWord; after?: LexWord }, detail: string): void {
  const row = rejectionRow(id, "partner");
  const partner = row.partner!;
  if (!partner.adjacent || partner.count !== undefined || partner.whenEnding || partner.unlessEnding) {
    throw new Error(`grammar row ${id}: the parser reads only an adjacent partner with no count or ending condition`);
  }
  const sides = partner.side === "both" ? [neighbours.before, neighbours.after] : [partner.side === "before" ? neighbours.before : neighbours.after];
  const found = sides.some((word) => word !== undefined && slotMatches(partner.slot, word));
  if (partner.need === "required" && !found) throw new ConstructionError(row.rejection, detail);
  if (partner.need === "forbidden" && found) throw new ConstructionError(row.rejection, detail);
}
