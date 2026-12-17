/**
 * Frequency estimates (docs/meta/design-search.md#frequency): `data/job-frequency.csv`, one row per classification key,
 * its rate as uses per 1,000 sentences with the run's lowest and highest estimates. A key with no row takes its band's
 * median, and a member of an inventory set takes the largest rate among the keys of the rows that name it.
 */
import { readFileSync } from "node:fs";
import { join } from "node:path";

import { parseCsv } from "../../../src/csv.js";
import { loadSections } from "../../../src/english-helper/load.js";
import { expandFiles } from "../../../src/grammar/expand.js";
import { GRAMMAR_FILES } from "../../../src/grammar/index.js";
import { CLASSES } from "../../../src/interpret/classes.js";
import { MEMBER_JOBS } from "../../../src/interpret/read-rows.js";
import type { Band } from "../../../src/lint/learning-order.js";
import { DATA_FORMS } from "../../../src/grammar/data-forms.generated.js";
import { FORM_TABLES, formsByJob } from "../../../src/forms/tables.js";
import { REPO_ROOT } from "../../../src/repo-paths.js";

export const FREQUENCY_FILE = "data/job-frequency.csv";
export const FREQUENCY_COLUMNS = ["key", "rate", "low", "high", "source", "model", "date"] as const;
const SOURCES = ["model", "corpus"] as const;

export type FrequencyRow = { key: string; rate: number; low: number; high: number; source: (typeof SOURCES)[number]; model: string; date: string };
/** Which estimate a table reads: the median, or every key at its lowest or highest. */
export type Estimate = "rate" | "low" | "high";
/** A key's band, or `none` for a key whose section no band holds. */
export type KeyBand = Band | "none";

/** Reads the frequency file's rows, every column required, each rate a number with `low <= rate <= high`. */
export function parseFrequency(content: string, file: string): FrequencyRow[] {
  const { rows } = parseCsv(content, file, { requireCols: [...FREQUENCY_COLUMNS] });
  const seen = new Set<string>();
  return rows.map((r, i) => {
    const where = `${file}:${i + 2}`;
    const { key, source: src, model, date } = r;
    const [rate, low, high] = [r["rate"], r["low"], r["high"]].map((v) => Number(v));
    if (![rate, low, high].every((n) => Number.isFinite(n) && n! >= 0)) throw new Error(`${where}: rate, low and high must be numbers >= 0`);
    if (!(low! <= rate! && rate! <= high!)) throw new Error(`${where}: needs low <= rate <= high`);
    const source = SOURCES.find((s) => s === src);
    if (!source) throw new Error(`${where}: source must be ${SOURCES.join(" or ")}, not ${src}`);
    if (seen.has(key!)) throw new Error(`${where}: key ${key} twice`);
    seen.add(key!);
    return { key: key!, rate: rate!, low: low!, high: high!, source, model: model!, date: date! };
  });
}

/** The tree's frequency file. */
export function readFrequency(file = join(REPO_ROOT, FREQUENCY_FILE)): FrequencyRow[] {
  return parseFrequency(readFileSync(file, "utf8"), FREQUENCY_FILE);
}

/** The file's text: its header, then the rows sorted by key. */
export function formatFrequency(rows: readonly FrequencyRow[]): string {
  const sorted = [...rows].sort((a, b) => a.key.localeCompare(b.key));
  return [FREQUENCY_COLUMNS.join(","), ...sorted.map((r) => FREQUENCY_COLUMNS.map((c) => String(r[c])).join(","))].join("\n") + "\n";
}

/** Each classification key's band, from the section its class row cites. */
export function keyBands(): Map<string, KeyBand> {
  const sections = loadSections();
  return new Map(Object.entries(CLASSES).map(([key, row]) => [key, sections.get(row.anchor)?.band ?? "none"]));
}

/** The median of some numbers: the middle one, or the mean of the middle two. */
export const median = (xs: readonly number[]): number => {
  const s = [...xs].sort((a, b) => a - b);
  const m = Math.floor(s.length / 2);
  return s.length % 2 ? s[m]! : (s[m - 1]! + s[m]!) / 2;
};

/** Rates by key for one estimate: each row's, a key with no row at its band's median, and the median of every row besides. */
export type RateTable = { rates: ReadonlyMap<string, number>; byBand: readonly string[]; fallback: number };

/** The rate table of some rows for the keys `bands` names; a band with no row takes the median of every row, and no row at all counts each form once. */
export function rateTable(rows: readonly FrequencyRow[], bands: ReadonlyMap<string, KeyBand>, which: Estimate = "rate"): RateTable {
  const own = new Map(rows.map((r) => [r.key, r[which]]));
  // fallback: optional data: before the first run the file holds no row, and each form counts once.
  const fallback = own.size ? median([...own.values()]) : 1;
  const perBand = new Map<KeyBand, number[]>();
  for (const [key, rate] of own) {
    const band = bands.get(key);
    if (band !== undefined) perBand.set(band, [...(perBand.get(band) ?? []), rate]);
  }
  const rates = new Map(own);
  const byBand: string[] = [];
  for (const [key, band] of bands) {
    if (own.has(key)) continue;
    const peers = perBand.get(band);
    rates.set(key, peers?.length ? median(peers) : fallback);
    byBand.push(key);
  }
  return { rates, byBand: byBand.sort(), fallback };
}

/** The tree's rate table: the frequency file over every classification key. */
export function treeRates(which: Estimate = "rate"): RateTable {
  return rateTable(readFrequency(), keyBands(), which);
}

let memo: Map<string, Map<string, string[]>> | undefined;

/**
 * Each inventory member's classification keys, by set and job: the keys of the expanded rows whose slot names its set
 * with the member as its root, or with no root. Read from the tree, so a candidate's respelled member keeps its job's keys.
 */
export function memberKeys(): ReadonlyMap<string, ReadonlyMap<string, string[]>> {
  if (memo) return memo;
  const rows = expandFiles(GRAMMAR_FILES, MEMBER_JOBS).flatMap((f) => f.constructions ?? []);
  const sets = new Map<string, Record<string, string>>(Object.entries(DATA_FORMS));
  for (const table of FORM_TABLES) if (!sets.has(table.name)) sets.set(table.name, formsByJob(table));
  memo = new Map();
  for (const [set, byJob] of sets) {
    const out = new Map<string, string[]>();
    for (const [job, form] of Object.entries(byJob)) {
      const keys = new Set<string>();
      for (const row of rows) {
        const key = row.reads?.classKey ?? row.idKey;
        if (key === undefined) continue;
        const slots = [...(row.slots ?? []), row.partner?.slot, row.count?.slot];
        if (slots.some((s) => s?.set === set && (s.root === undefined || s.root === form))) keys.add(key);
      }
      out.set(job, [...keys].sort());
    }
    memo.set(set, out);
  }
  return memo;
}

/** A member's rate: the largest of its keys' rates, or the table's fallback for a member no keyed row names. */
export function memberRate(table: RateTable, keys: readonly string[] | undefined): number {
  if (!keys?.length) return table.fallback;
  return Math.max(...keys.map((k) => {
    const rate = table.rates.get(k);
    if (rate === undefined) throw new Error(`frequency: no rate for key ${k}, which no class row states`);
    return rate;
  }));
}

/** Members no keyed row names: those that take the fallback rate. */
export function keylessMembers(sets: Iterable<string>): number {
  const keys = memberKeys();
  let n = 0;
  for (const set of sets) for (const k of keys.get(set)?.values() ?? []) if (!k.length) n++;
  return n;
}
