/**
 * The join series by job (grammar-tables.md#code-table): a join word's series (`family.series`), and the series part of
 * a code built from it (a restrictor's, an act word's), is named by its job through these lookups, never by the letters
 * an inventory spells it with, so a trade of the series' form table moves spellings and no reading. The jobs are those
 * of `parser.JOIN_SERIES_CONSTRUCTIONS`, which the other series sets (`parser.KIND_SERIES`, `parser.RANK_SERIES`,
 * `parser.STAND_IN_CONSTRUCTIONS`, …) name by `same`. Uses no Node API, since the site bundles the parser.
 */
import { defaultFormInventory, formOfJob, jobOfFormIn, type FormInventory } from "../forms/inventory.js";
import type { ParserJoinSeriesConstructionsJob } from "../grammar/sets.generated.js";

/** The series set whose jobs name a series. */
export const SERIES_SET = "parser.JOIN_SERIES_CONSTRUCTIONS";

/** A series' job. */
export type SeriesJob = ParserJoinSeriesConstructionsJob;

/** A join word's series, as `family.series` holds it: still its letters until the series are read by job. */
export type Series = string;

/** Each series, by its job: compare a word's series with `SERIES.and`, never with letters. */
export const SERIES: { readonly [J in SeriesJob]: Series } = {
  and: "a",
  rankMore: "o",
  inOrder: "ao",
  not: "u",
  everythingBut: "ua",
  rankLess: "uo",
  orExactlyOne: "e",
  andOr: "ae",
  equalRank: "oe",
  anythingBut: "ue",
};

const JOB_OF: ReadonlyMap<string, SeriesJob> = new Map(Object.entries(SERIES).map(([job, series]) => [series, job as SeriesJob]));

/** Whether a value is a series. */
export function isSeries(value: unknown): value is Series {
  return typeof value === "string" && JOB_OF.has(value);
}

/** A series' job; throws on a value that is no series. */
export function seriesJob(series: Series): SeriesJob {
  const job = JOB_OF.get(series);
  if (job === undefined) throw new Error(`no series ${String(series)}`);
  return job;
}

/**
 * A series' code letters, for a code or key built from parts (a restrictor's `ual`, an act word's `yol`): the default
 * inventory's spelling of its job.
 */
export function seriesCode(series: Series): string {
  return formOfJob(defaultFormInventory(), SERIES_SET, seriesJob(series));
}

/** The series a code's letters spell (the series part of a restrictor's or an act word's code); throws on a non-member. */
export function seriesOfCode(code: string): Series {
  const job = jobOfFormIn(defaultFormInventory(), SERIES_SET, code);
  if (job === undefined) throw new Error(`${code} spells no series of ${SERIES_SET}`);
  return SERIES[job as SeriesJob];
}

/** What a learner sees for a series (a message, a gloss label, a cue): the inventory's spelling of its job. */
export function seriesSpelling(series: Series, inventory: FormInventory): string {
  return formOfJob(inventory, SERIES_SET, seriesJob(series));
}
