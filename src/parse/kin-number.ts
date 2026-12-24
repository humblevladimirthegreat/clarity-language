/**
 * Kin numbers (generations.md#kin-generations): a rank with a generation on a noun letter or `/ɡ/`, and on `/y/` with
 * `-n`, where the digit says how close the relative is. On the other letters the same number counts the members of the
 * generation (`x#3e2`, generations.md#generation-counting). The rows `number.kin` and `number.generation` hold which
 * words each is.
 */
import { bodyDigitValue, bodyExponents, bodyStem, type KinNumber } from "../forms/number-body.js";
import { grammar } from "../grammar/numbers/generations.js";
import { invariant } from "../assert.js";
import type { ConstructionRow, Slot } from "../grammar/types.js";
import { slotMatches } from "./slot-match.js";
import type { LexWord } from "./types.js";

const ROWS: readonly ConstructionRow[] = grammar.constructions;
function slotsOf(id: string): readonly Slot[] {
  const slots = ROWS.find((row) => row.id === id)?.slots;
  invariant(slots?.length, () => `the grammar row ${id} names no word`);
  return slots;
}
const KIN_SLOTS = slotsOf("number.kin");
const COUNT_SLOTS = slotsOf("number.generation");

/** The relative a kin number names, or undefined for any other word. No digit is the closest: `growubal` is `growubayabal`. */
export function kinNumber(word: LexWord): KinNumber | undefined {
  if (word.family.kind !== "number" || !KIN_SLOTS.some((slot) => slotMatches(slot, word))) return undefined;
  const stem = bodyStem(word)!;
  const exponent = bodyExponents(stem)[0]!;
  const steps = Number(exponent.digits);
  return { generation: exponent.sign === "-" && steps !== 0 ? -steps : steps, closeness: bodyDigitValue(stem) ?? 1 };
}

/** Whether a number counts the members of one generation, from its start or its end (`x#3e2`, `h#-1e2`). */
export const isGenerationCount = (word: LexWord): boolean => word.family.kind === "number" && COUNT_SLOTS.some((slot) => slotMatches(slot, word));
