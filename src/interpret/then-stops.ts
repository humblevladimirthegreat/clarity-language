/**
 * A command that can't be done stops the next one that starts with `xan` or `xun` (sentence-linkers.md#sentence-linkers).
 * This file reads which command such a sentence follows, off the readings alone; whether that one was done is the loop's
 * (run.ts), and `plan` (evaluate.ts) names it.
 */
import { isSequenceLinker } from "../parse/linkers.js";
import { allReadings } from "./read.js";
import { forceOf } from "./run.js";
import type { Reading } from "./types.js";

/** A command, or a *don't*. */
const isCommand = (reading: Reading): boolean => ["command", "prohibition"].includes(forceOf(reading) ?? "");

/** A command or a *don't* that starts with `xan` or `xun`. No other linker stops anything, `xevewom` included. */
export const startsWithThen = (reading: Reading): boolean => isCommand(reading) && reading.links.some((l) => l.kind === "linker" && l.words.some(isSequenceLinker));

/**
 * The command that a sentence said right after `said` follows. A question is passed over, and so is the clause of a
 * stand-in, which belongs to the sentence the stand-in is in (`yol vowurol thohem blarl. zerulal vuzuvem.`). `null` after
 * any other sentence, which stops nothing; undefined when nothing else is in `said`, so what came before it decides.
 */
export function commandBefore(said: readonly Reading[]): Reading | null | undefined {
  const clauses = new Set(allReadings([...said]).flatMap((r) => r.links.flatMap((l) => (l.kind === "grounds" || l.kind === "standIn" ? (l.to ?? []) : []))));
  const last = said.filter((r) => forceOf(r) !== "question" && !clauses.has(r.id)).at(-1);
  return last && (isCommand(last) ? last : null);
}
