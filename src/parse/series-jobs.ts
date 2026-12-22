/**
 * The join series by job (grammar-tables.md#code-table): a join word's series (`family.series`) is named by its job
 * through these lookups, never by the letters an inventory spells it with, so a trade of the series' form table moves
 * spellings and no reading (`src/forms/series-trade.test.ts`); a word spelled whole of a series and an ending (a bare
 * restrictor, an act word) takes the series its job names (series-parts.ts). The jobs are those
 * of `parser.JOIN_SERIES_CONSTRUCTIONS`, which the other series sets (`parser.KIND_SERIES`, `parser.RANK_SERIES`,
 * `parser.STAND_IN_CONSTRUCTIONS`, …) name by `same`. Uses no Node API, since the site bundles the parser.
 */
import { codeOfJob, codesIn, codeText, formOfJob, jobOfText, type FormInventory } from "../forms/inventory.js";
import type { Code, CodeText, Spelling } from "../forms/spelling.js";
import { JOIN_SERIES_CONSTRUCTIONS_FORMS } from "../grammar/forms/join-series-constructions.js";
import type { ParserJoinSeriesConstructionsJob } from "../grammar/sets.generated.js";
import type { FormTable } from "../grammar/types.js";

/** The series set whose jobs name a series. */
export const SERIES_SET = "parser.JOIN_SERIES_CONSTRUCTIONS";

/** A series' job. */
export type SeriesJob = ParserJoinSeriesConstructionsJob;

/** A join word's series, as `family.series` holds it: its job. */
export type Series = SeriesJob;

/** Each series, by its job: compare a word's series with `SERIES.and`, never with letters. */
export const SERIES: { readonly [J in SeriesJob]: J } = {
  and: "and",
  rankMore: "rankMore",
  inOrder: "inOrder",
  not: "not",
  everythingBut: "everythingBut",
  rankLess: "rankLess",
  orExactlyOne: "orExactlyOne",
  andOr: "andOr",
  equalRank: "equalRank",
  anythingBut: "anythingBut",
};

const JOBS: ReadonlySet<string> = new Set(Object.keys(SERIES));

/** A meaning value's series (`values.series`), checked: throws on a value that is no series. */
export function asSeries(value: string): Series {
  return seriesJob(value);
}

/** Whether a value is a series. */
export function isSeries(value: unknown): value is Series {
  return typeof value === "string" && JOBS.has(value);
}

/** A series' job (a series is its job); throws on a value that is no series. */
export function seriesJob(series: string): SeriesJob {
  if (!isSeries(series)) throw new Error(`no series ${String(series)}`);
  return series;
}

/** A series' code, for a word built from its parts. */
export function seriesCode(series: Series): Code {
  return codeOfJob(SERIES_SET, seriesJob(series));
}

/** A series' letters as text (`codeText`), for a key, the solver's `sa` atom or a message. */
export function seriesText(series: Series): CodeText {
  return codeText(seriesCode(series));
}

/** The series the tree's own data writes as `text` (the stem of an overlay's sense form); throws on a non-member. */
export function seriesOfText(text: string): Series {
  const job = jobOfText(SERIES_SET, text);
  if (job === undefined || !isSeries(job)) throw new Error(`${text} spells no series of ${SERIES_SET}`);
  return job;
}

/** Whether `series` is in a series set (`parser.RANK_SERIES`), whose members name theirs by `same`. */
export function seriesIn(set: string, series: Series): boolean {
  return codesIn(set).has(seriesCode(series));
}

/** What a learner sees for a series (a message, a gloss label, a cue): the inventory's spelling of its job. */
export function seriesSpelling(series: Series, inventory: FormInventory): Spelling {
  return formOfJob(inventory, SERIES_SET, seriesJob(series));
}

const SERIES_OF_SAME: ReadonlyMap<string, Series> = new Map(JOIN_SERIES_CONSTRUCTIONS_FORMS.members.map((member) => [member.same, seriesJob(member.job)]));

/**
 * A series set's jobs by series (`parser.STAND_IN_CONSTRUCTIONS`: `and` → `that`): each member names its series by
 * `same`; throws on a member that names none.
 */
export function jobsBySeries(table: FormTable): ReadonlyMap<Series, string> {
  return new Map(
    table.members.map((member) => {
      const series = "same" in member && typeof member.same === "string" ? SERIES_OF_SAME.get(member.same) : undefined;
      if (series === undefined) throw new Error(`${table.name}.${member.job} names no series by same`);
      return [series, member.job];
    }),
  );
}
