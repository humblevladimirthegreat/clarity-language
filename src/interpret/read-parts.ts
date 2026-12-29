/**
 * What a place does with each part of a unit (docs/meta/interpreter.md#every-part). The parser keeps what stands on a
 * word as fields of its unit, and a unit can stand in several places: an `/h/` word in the clause, after a join, as a
 * bar, after `uom`. Each place that reads a unit gives {@link readParts} a table with one reader per field, so a field
 * added to a unit's type fails the type check in every place until that place names it. A place where no page gives a
 * part a meaning says so with {@link noMeaning}, and the reading then says which words it did not take.
 */
import { wordsUnder } from "../parse/tree-words.js";
import { type Here, unread, wordKey } from "./read-context.js";

/** One reader for every field of the unit type `U`, the optional ones too: what this place does with that part. */
export type PartReaders<U> = { [K in keyof U]-?: (part: NonNullable<U[K]>) => void };

/** Gives each part the unit holds to its reader, in the order the table names them. */
export function readParts<U extends object>(unit: U, readers: PartReaders<U>): void {
  for (const name of Object.keys(readers) as (keyof U)[]) {
    const part = unit[name];
    if (part !== undefined && part !== null) readers[name](part);
  }
}

/** A part this place has no meaning for: each of its words is an `unread` entry of reason `noRow`. */
export function noMeaning(here: Here): (part: unknown) => void {
  return (part) => {
    for (const word of wordsUnder(part)) unread(here, "noRow", wordKey(word), word);
  };
}

/** A part that other code of the reader reads: `_by` names what does. The word coverage reports the part when nothing did. */
export function readBy(_by: string): (part: unknown) => void {
  return () => {};
}
