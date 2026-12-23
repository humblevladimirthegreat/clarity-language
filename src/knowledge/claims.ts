/** Finding a claim in a log, whoever makes it and whether it is made or denied. Browser-safe: no Node APIs. */
import { ask } from "../interpret/ask.js";
import type { Log } from "../interpret/log.js";
import { positive } from "../interpret/solve-questions.js";
import type { Reading } from "../interpret/types.js";
import type { ClassifyTables } from "../parse/classify.js";
import { pathStanding } from "./entry-type.js";

/** The same claim with its denial and its frames taken off, so the matcher finds whoever makes it. */
export const bareClaim = (reading: Reading): Reading => ({ ...reading, claim: positive(reading.claim).claim, frames: [], order: [], unordered: [], links: [] });

/**
 * The turns of `log` with a reading that claims `question`, under the commitment `as`. The commitment is read where the
 * claim is matched, since a denial on one word (*Lion isn't a guard*) is not on the entry's own frames.
 */
export const turnsThat = (question: Reading, log: Log, as: "yes" | "denial", tables: ClassifyTables, { widen }: { widen: boolean }): number[] =>
  ask(question, log, { lexicon: tables, switches: { widen } }).flatMap((m) => (m.entry && pathStanding(m.path).commitment === as ? [m.entry.at] : []));
