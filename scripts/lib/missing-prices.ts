/**
 * Models with no price (docs/meta/procedures/queues.md#sessions-and-costs): a run line that names a model the token
 * report has no price for (`INPUT_USD_PER_TOKEN`), so an in-session line with its calls has no `cost_usd`, or a model
 * whose family `POINTS_PER_USD` has no rates for, so its dollars convert at opus's. The runner notes each at a step's
 * end in a pending file outside git, and at the next take-up writes each as an urgent follow-up on the run branch, so
 * the item reaches `main` with that run's merge.
 */
import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";

import { tmpRel } from "../../src/tmp-paths.ts";
import { withFollowUp } from "./agent-decisions.ts";
import { POINTS_PER_USD, rateFamily } from "./calculated-points.ts";
import type { RunLine } from "./full-runs-line.ts";
import { INPUT_USD_PER_TOKEN, modelFamily } from "./token-report-story.ts";
import { writeAtomic } from "./write-atomic.ts";

/** Which table lacks the model: the token report's price per token, or the calculated points' rates. */
export type PriceTable = "token price" | "points rate";

/** A model one table has no price for, and where it was first seen (`<story> <step>`). */
export type MissingPrice = { model: string; table: PriceTable; seen: string };

/** The pending file, in the main checkout: tmp/state/missing-prices.json. */
export function pendingPath(root: string): string {
  return join(root, tmpRel("state", "missing-prices.json"));
}

/** The model names a line's dollars come from: its `models` and the `unpriced_models` its pricing could not price. */
function lineModels(line: Pick<RunLine, "models" | "unpriced_models">): string[] {
  return [...new Set([...Object.keys(line.models ?? {}), ...(line.unpriced_models ?? [])])].filter((m) => m && m !== "<synthetic>");
}

/** What each table lacks for the models of `line`, seen at `seen`. */
export function lineMissingPrices(line: Pick<RunLine, "models" | "unpriced_models">, seen: string): MissingPrice[] {
  return lineModels(line).flatMap((model) => [
    ...(INPUT_USD_PER_TOKEN[modelFamily(model)] === undefined ? [{ model, table: "token price" as const, seen }] : []),
    ...(POINTS_PER_USD[rateFamily(model)] === undefined ? [{ model, table: "points rate" as const, seen }] : []),
  ]);
}

const key = (m: Pick<MissingPrice, "model" | "table">): string => `${m.model}\u0000${m.table}`;

/** The pending missing prices; empty with no file. A file that is not a list of them throws. */
export function loadPending(root: string): MissingPrice[] {
  const file = pendingPath(root);
  if (!existsSync(file)) return [];
  const json: unknown = JSON.parse(readFileSync(file, "utf8"));
  if (!Array.isArray(json) || !json.every((m) => typeof m?.model === "string" && (m.table === "token price" || m.table === "points rate") && typeof m.seen === "string")) {
    throw new Error(`${file}: not a list of missing prices`);
  }
  return json as MissingPrice[];
}

/** Adds each of `found` not pending yet to the pending file; returns those it added. */
export function notePending(root: string, found: readonly MissingPrice[]): MissingPrice[] {
  const pending = loadPending(root);
  const have = new Set(pending.map(key));
  const added = found.filter((m) => !have.has(key(m)) && have.add(key(m)));
  if (added.length) writeAtomic(pendingPath(root), `${JSON.stringify([...pending, ...added])}\n`);
  return added;
}

/** Empties the pending file. */
export function clearPending(root: string): void {
  if (existsSync(pendingPath(root))) writeAtomic(pendingPath(root), "[]\n");
}

/** Where a table lives, and what its missing row does. */
const TABLE_TEXT: Record<PriceTable, string> = {
  "token price": "no price in `INPUT_USD_PER_TOKEN` (`scripts/lib/token-report-story.ts`), so an in-session line with its calls has no `cost_usd` and the token report leaves it unpriced",
  "points rate": "no rates in `POINTS_PER_USD` (`scripts/lib/calculated-points.ts`), so its dollars convert at opus's",
};

/** The urgent follow-up item for `m`, dated `date`. */
export function missingPriceItem(m: MissingPrice, date: string): string {
  return `- ${date} (runner, ${m.seen}): **urgent:** a model has no price, so its cost is misreported. \`${m.model}\` has ${TABLE_TEXT[m.table]}; set it, fitted or from its list price.`;
}

/** Whether follow-ups text `text` already holds an item for `m`: one that names the model and the table's constant. */
export function hasItemFor(text: string, m: Pick<MissingPrice, "model" | "table">): boolean {
  const constant = m.table === "token price" ? "INPUT_USD_PER_TOKEN" : "POINTS_PER_USD";
  return text.split("\n").some((l) => l.includes(`\`${m.model}\``) && l.includes(constant));
}

/** Follow-ups text `text` with an urgent item, dated `date`, for each of `pending` it has none for yet, and those written. */
export function withMissingPrices(text: string, pending: readonly MissingPrice[], date: string): { text: string; written: MissingPrice[] } {
  const written = pending.filter((m) => !hasItemFor(text, m));
  return { text: written.reduce((t, m) => withFollowUp(t, missingPriceItem(m, date)), text), written };
}
