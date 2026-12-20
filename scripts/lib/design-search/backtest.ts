/**
 * The backtest (docs/meta/design-search.md#backtest): the cost order held to the choices already made. Each entry under
 * *Rejected alternatives* of docs/meta/design-decisions.md is tagged in data/design-search-backtest.json, and each
 * `measurable` entry's chosen and rejected designs are scored as candidates. The backtest agrees on an entry when the
 * chosen design costs no more by the order of the cost terms; a miss is reported and changes nothing.
 */
import { readFileSync } from "node:fs";
import { join } from "node:path";

import { REPO_ROOT } from "../../../src/repo-paths.js";
import { applyCandidate, checkedCandidate, designCost, verdictOf, type Candidate, type Design, type Terms, type Verdict } from "./cost.js";
import type { RateTable } from "./frequency.js";

export const BACKTEST_FILE = "data/design-search-backtest.json";
export const DECISIONS_PAGE = "docs/meta/design-decisions.md";
/** The section of the decisions page whose entries the backtest tags. */
const SECTION = "## Rejected alternatives";

/** `measurable`: turned down for a cost the terms see; `aims`: for the language's aims; `not encodable`: no candidate states it, or no term counts its reason. */
export const BACKTEST_TAGS = ["measurable", "aims", "not encodable"] as const;
export type BacktestTag = (typeof BACKTEST_TAGS)[number];

/** One entry: its heading on the decisions page, its tag and why, and for a `measurable` one its two designs. */
export type BacktestEntry = { entry: string; tag: BacktestTag; why: string; chosen?: Candidate; rejected?: Candidate };

/** A `measurable` entry scored: each design's terms, and the rejected design's verdict against the chosen one. */
export type BacktestPair = { entry: string; chosen: Terms; rejected: Terms; verdict: Verdict; agrees: boolean };

/** Reads and checks the data file: a tag and a why on every entry, and the two candidates on a `measurable` one only. */
export function readBacktest(path = join(REPO_ROOT, BACKTEST_FILE)): BacktestEntry[] {
  return checkedBacktest(JSON.parse(readFileSync(path, "utf8")), path);
}

/** Checks the data file's JSON, `where` naming it in an error. */
export function checkedBacktest(json: unknown, where: string): BacktestEntry[] {
  const entries = (json as { entries?: unknown }).entries;
  if (!Array.isArray(entries)) throw new Error(`${where}: no "entries" list`);
  return entries.map((raw: BacktestEntry, i) => {
    const at = `${where}: entry ${i + 1}${typeof raw.entry === "string" ? ` (${raw.entry})` : ""}`;
    if (typeof raw.entry !== "string" || !raw.entry) throw new Error(`${at}: no "entry" heading`);
    if (!BACKTEST_TAGS.includes(raw.tag)) throw new Error(`${at}: tag ${JSON.stringify(raw.tag)} is not one of ${BACKTEST_TAGS.join(", ")}`);
    if (typeof raw.why !== "string" || !raw.why) throw new Error(`${at}: no "why"`);
    if (raw.tag === "measurable") {
      if (!raw.chosen || !raw.rejected) throw new Error(`${at}: a measurable entry needs its "chosen" and "rejected" candidates`);
      return { ...raw, chosen: checkedCandidate(raw.chosen, `${at} chosen`), rejected: checkedCandidate(raw.rejected, `${at} rejected`) };
    }
    if (raw.chosen || raw.rejected) throw new Error(`${at}: only a measurable entry is scored, so a ${raw.tag} one takes no candidate`);
    return raw;
  });
}

/** The `###` headings of the page's *Rejected alternatives* section, each without its `{#id}`. */
export function rejectedHeadings(page: string): string[] {
  const lines = page.split("\n");
  const start = lines.indexOf(SECTION);
  if (start < 0) throw new Error(`${DECISIONS_PAGE}: no "${SECTION}" section`);
  const end = lines.findIndex((l, i) => i > start && /^## /.test(l));
  return lines.slice(start + 1, end < 0 ? undefined : end).filter((l) => l.startsWith("### ")).map((l) => l.slice(4).replace(/\s*\{#[^}]*\}\s*$/, "").trim());
}

/** Each heading with no tag, each tag that names no heading, and each heading tagged twice. */
export function tagProblems(entries: readonly BacktestEntry[], headings: readonly string[]): string[] {
  const named = entries.map((e) => e.entry);
  return [
    ...headings.filter((h) => !named.includes(h)).map((h) => `${DECISIONS_PAGE}: "${h}" has no tag in ${BACKTEST_FILE}`),
    ...named.filter((n) => !headings.includes(n)).map((n) => `${BACKTEST_FILE}: "${n}" names no entry of ${SECTION.slice(3)}`),
    ...named.filter((n, i) => named.indexOf(n) !== i).map((n) => `${BACKTEST_FILE}: "${n}" is tagged twice`),
  ];
}

/** The agreement over the `measurable` entries and what was left out: the first line of `--backtest` and of `--audit`. */
export function agreementLine(entries: readonly BacktestEntry[], pairs: readonly BacktestPair[]): string {
  const count = (tag: BacktestTag) => entries.filter((e) => e.tag === tag).length;
  return `backtest: ${pairs.filter((p) => p.agrees).length} of ${pairs.length} measurable entries agree; left out: ${count("aims")} aims, ${count("not encodable")} not encodable`;
}

/**
 * Scores each `measurable` entry: the chosen and the rejected design, each applied to `base`, compared by the cost
 * order. It agrees unless the rejected design is an improvement on the chosen one: the first ranked term that differs
 * decides, so a trade costs the rejected design more.
 */
export function scoreBacktest(base: Design, entries: readonly BacktestEntry[], table?: RateTable): BacktestPair[] {
  return entries.flatMap((e) => {
    if (e.tag !== "measurable" || !e.chosen || !e.rejected) return [];
    const chosen = designCost(applyCandidate(base, e.chosen), table, base).whole.terms;
    const rejected = designCost(applyCandidate(base, e.rejected), table, base).whole.terms;
    const verdict = verdictOf(chosen, rejected);
    return [{ entry: e.entry, chosen, rejected, verdict, agrees: verdict.verdict !== "improvement" }];
  });
}
