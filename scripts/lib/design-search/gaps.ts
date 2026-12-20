/**
 * The gaps of the design search (`--gaps`): jobs that could become feature specs, from four sources. Constructions the
 * realizer cannot write (a row's `prefer.gap`, and the key table `npm run round-trip -- --all-gaps --json` saves),
 * English the helper failed on in the last eval report, recipes of the `say-*.md` pages whose Ageben runs much longer
 * than their English, and the open reservation rows with their notes. Each source is a pure function over its rows or
 * text; {@link treeGaps} reads them from the tree.
 */
import { existsSync, readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";

import { expandFiles, rowSite } from "../../../src/grammar/expand.js";
import { GRAMMAR_FILES } from "../../../src/grammar/index.js";
import { NO_CITE } from "../../../src/grammar/render.js";
import { familyOf, reservedEntries, type ReservedEntry } from "../../../src/grammar/render-reserved.js";
import type { GrammarFile } from "../../../src/grammar/types.js";
import { headingSlug } from "../../../src/lint/grammar-anchors.js";
import { recipeTables } from "../../../src/page-contracts.js";
import { grammarFile } from "../../../src/repo-paths.js";
import type { GapRow } from "../../../src/round-trip/round-trip.js";
import { tmpPath } from "../../../src/tmp-paths.js";
import { syllables } from "./cost.js";

export const GAP_SOURCES = ["realizer", "english-helper", "recipe", "open-row"] as const;
export type GapSource = (typeof GAP_SOURCES)[number];

/**
 * One gap. `key` is stable across runs on the same tree (`${source}:${key}` is unique); `job` is the job in English
 * where the source gives one, else the row id or the recipe's English; `detail` says why it is a gap.
 */
export type Gap = { source: GapSource; key: string; job: string; detail: string; family?: string; anchor?: string };

// ---------------------------------------------------------------------------------------------
// realizer

/** The construction rows whose `prefer.gap` says the realizer does not write them. */
export function constructionGaps(files: readonly GrammarFile[]): Gap[] {
  return files.flatMap((file) =>
    (file.constructions ?? []).flatMap((row): Gap[] => {
      const gap = row.prefer?.gap;
      if (!gap) return [];
      const anchor = rowSite(row);
      return [{ source: "realizer", key: row.id, job: row.id, detail: `${gap.kind}: ${gap.why}`, family: familyOf(file), ...(anchor ? { anchor } : {}) }];
    }),
  );
}

const GAP_ROW_FIELDS = ["gaps", "nested", "trips", "details"] as const;

/** The round trip's key table (`tmp/state/round-trip-gaps.json`), one gap a key; throws on a row of another shape. */
export function roundTripGaps(rows: unknown): Gap[] {
  if (!Array.isArray(rows)) throw new Error("round-trip-gaps.json: not an array of key rows");
  return rows.map((row: Partial<GapRow>, i) => {
    if (typeof row?.key !== "string" || GAP_ROW_FIELDS.some((f) => typeof row[f] !== "number")) {
      throw new Error(`round-trip-gaps.json: row ${i} is not { key, gaps, nested, trips, details }: ${JSON.stringify(row)}`);
    }
    const r = row as GapRow;
    return { source: "realizer", key: `round-trip:${r.key}`, job: r.key, detail: `round trip: ${r.gaps} gaps and ${r.nested} nested, in ${r.trips} trips` };
  });
}

// ---------------------------------------------------------------------------------------------
// english-helper

/** The eval outcomes that count as the helper failing; `partly` (half a miss: the meaning mostly kept) does not. */
export const FAILED_OUTCOMES = ["wrong", "no-parse", "unreadable"] as const;
const OUTCOMES = ["exact", "same", "partly", ...FAILED_OUTCOMES];

/**
 * The report the module reads, of the names in `tmp/state/english-helper-eval/`: `report.md`, which each run of the
 * default variant overwrites, else the `report-YYYY-MM-DD.md` with the latest date in its name. A variant's report
 * (`report-summaries.md`) or another named copy is not the helper's last run.
 */
export function lastEvalReport(names: readonly string[]): string | undefined {
  if (names.includes("report.md")) return "report.md";
  return names.filter((n) => /^report-\d{4}-\d{2}-\d{2}\.md$/.test(n)).sort().at(-1);
}

const clip = (text: string, n = 160): string => (text.length > n ? `${text.slice(0, n - 1)}…` : text);

/** The items of an eval report (`report.md`) whose outcome is a failure; throws when it has no `## Items` or an item has no English. */
export function evalGaps(report: string): Gap[] {
  const at = report.indexOf("\n## Items\n");
  if (at < 0) throw new Error("english helper eval report: no `## Items` section");
  const items = report.slice(at).split(/\n(?=### )/).slice(1);
  return items.flatMap((item): Gap[] => {
    const head = /^### (.+) \((\w+)\): (\S+)$/m.exec(item);
    if (!head || !OUTCOMES.includes(head[3]!)) throw new Error(`english helper eval report: an item heading of another shape: ${item.split("\n")[0]}`);
    const [, source, , outcome] = head as unknown as [string, string, string, string];
    if (!(FAILED_OUTCOMES as readonly string[]).includes(outcome)) return [];
    const english = /^- English: "(.*)"$/m.exec(item)?.[1];
    if (english === undefined) throw new Error(`english helper eval report: item ${source} has no English line`);
    const why = /^- Judge: (.*)$/m.exec(item)?.[1] ?? /the reading refuses it: (.*)$/m.exec(item)?.[1];
    return [{ source: "english-helper", key: source, job: english, detail: why ? `${outcome}: ${clip(why)}` : outcome }];
  });
}

// ---------------------------------------------------------------------------------------------
// recipe

/** A recipe is long when its Ageben has at least this many times its English's syllables… */
export const RECIPE_RATIO = 2;
/** …and at least this many more. */
export const RECIPE_MARGIN = 4;

/**
 * Syllables of English text: one per run of vowel letters (`y` a vowel) in each word, less a silent final `e` (not
 * after `l`, as in *table*), at least one a word. Words without a letter (`25%`) count none.
 */
export function englishSyllables(text: string): number {
  return (text.toLowerCase().match(/[a-z']+/g) ?? []).reduce((n, word) => {
    const groups = word.match(/[aeiouy]+/g)?.length ?? 0;
    const silent = groups > 1 && /[^aeiouyl]e$/.test(word) ? 1 : 0;
    return n + Math.max(1, groups - silent);
  }, 0);
}

/** A table row's cells, split on `|` not escaped. */
const cellsOf = (line: string): string[] =>
  line
    .trim()
    .replace(/^\||\|$/g, "")
    .split(/(?<!\\)\|/)
    .map((c) => c.trim());

/** A cell's Ageben forms, when it holds only backticked forms between separators (`/`, `,`, `or`); else none. */
function agebenForms(cell: string): string[] {
  const plain = cell.replace(/\*\*/g, "");
  const forms = [...plain.matchAll(/`([^`]+)`/g)].map((m) => m[1]!);
  const rest = plain.replace(/`[^`]+`/g, " ");
  return forms.length && /^(\s|\/|,|;|\bor\b)*$/.test(rest) ? forms : [];
}

/** A whole Ageben sentence (an example with its participants, `zazozon dalazun vanumol.`), not a recipe's words alone. */
const isSentence = (form: string): boolean => /[.?!]$/.test(form);

/** English that reads as a whole sentence: a capital first (*I may be biased*) or a sentence's last mark (*do you want to…?*). */
const readsAsSentence = (english: string): boolean => /^[A-Z]/.test(english) || /[.?!…]$/.test(english);

/** A cell's English: its longest italic span, else its text with forms and markup dropped. */
function englishOf(cell: string): string {
  const italic = [...cell.replace(/\*\*/g, "").matchAll(/(?<![*\w])\*([^*]+)\*(?![*\w])/g)].map((m) => m[1]!.trim());
  if (italic.length) return italic.reduce((a, b) => (englishSyllables(b) > englishSyllables(a) ? b : a));
  return cell.replace(/`[^`]*`/g, " ").replace(/\[([^\]]*)\]\([^)]*\)/g, "$1").replace(/[*_]/g, "").replace(/\s+/g, " ").trim();
}

/**
 * The recipes of one `say-*.md` page whose Ageben runs long: in each table with an `Ageben` column and an English one
 * (the first header starting `English`, else `Reading`), a row whose shortest form has at least {@link RECIPE_RATIO}
 * times the syllables of its English (the longest italic span) and {@link RECIPE_MARGIN} more. A row whose Ageben cell
 * is prose around forms is no single recipe and is skipped, as is a row whose forms are all whole sentences
 * ({@link isSentence}) beside English that is not one (*agree with*: the example's participants are not the recipe's
 * cost); a form listed twice on the page is listed once.
 */
export function recipeGaps(page: string, content: string): Gap[] {
  const lines = content.split("\n");
  const out = new Map<string, Gap>();
  let section = "";
  for (let i = 0; i < lines.length; i++) {
    const heading = /^#{2,4} (.*?)(?: \{#([\w-]+)\})?\s*$/.exec(lines[i]!);
    if (heading) section = heading[2] ?? headingSlug(heading[1]!);
    if (!lines[i]!.startsWith("|") || !/^\|[\s:|-]+\|$/.test(lines[i + 1]?.trim() ?? "")) continue;
    const header = cellsOf(lines[i]!);
    const ageben = header.indexOf("Ageben");
    const english = header.findIndex((h) => h.startsWith("English")) >= 0 ? header.findIndex((h) => h.startsWith("English")) : header.indexOf("Reading");
    for (i += 2; i < lines.length && lines[i]!.startsWith("|"); i++) {
      if (ageben < 0 || english < 0) continue;
      const cells = cellsOf(lines[i]!);
      if (cells.length !== header.length) throw new Error(`${page}:${i + 1}: a table row of ${cells.length} cells under a header of ${header.length}`);
      const forms = agebenForms(cells[ageben]!);
      const gloss = englishOf(cells[english]!);
      if (!forms.length || !gloss || (forms.every(isSentence) && !readsAsSentence(gloss))) continue;
      const form = forms.reduce((a, b) => (syllables(b) < syllables(a) ? b : a));
      const [a, e] = [syllables(form), englishSyllables(gloss)];
      const key = `${page}#${form}`;
      if (a < RECIPE_RATIO * e || a - e < RECIPE_MARGIN || out.has(key)) continue;
      out.set(key, { source: "recipe", key, job: gloss, detail: `${a} Ageben syllables for ${e} English: \`${form}\``, anchor: `${page}#${section}` });
    }
    i--;
  }
  return [...out.values()];
}

// ---------------------------------------------------------------------------------------------
// open-row

/** The open reservation rows, each with its note. */
export function openRowGaps(entries: readonly ReservedEntry[]): Gap[] {
  return entries
    .filter((e) => e.status === "open")
    .map((e) => ({
      source: "open-row" as const,
      key: e.id,
      job: e.id,
      detail: e.note ?? "open, with no note",
      family: e.family,
      ...(e.site !== NO_CITE ? { anchor: e.site } : {}),
    }));
}

// ---------------------------------------------------------------------------------------------
// the tree

/** Gaps by source in {@link GAP_SOURCES} order, then by key; throws when two share `${source}:${key}`. */
export function sortGaps(gaps: readonly Gap[]): Gap[] {
  const rank = (g: Gap) => GAP_SOURCES.indexOf(g.source);
  const sorted = [...gaps].sort((a, b) => rank(a) - rank(b) || (a.key < b.key ? -1 : a.key > b.key ? 1 : 0));
  const twice = sorted.find((g, i) => i > 0 && g.source === sorted[i - 1]!.source && g.key === sorted[i - 1]!.key);
  if (twice) throw new Error(`gaps: two gaps share the key ${twice.source}:${twice.key}`);
  return sorted;
}

/**
 * Every gap of the tree, sorted ({@link sortGaps}), and a note for each optional report that is missing. `state` is the
 * `tmp/state` folder the reports are read from.
 */
export function treeGaps(state: string = tmpPath("state")): { gaps: Gap[]; notes: string[] } {
  const files = expandFiles(GRAMMAR_FILES);
  const gaps: Gap[] = [...constructionGaps(files), ...openRowGaps(reservedEntries(files))];
  const notes: string[] = [];
  const table = join(state, "round-trip-gaps.json");
  if (existsSync(table)) gaps.push(...roundTripGaps(JSON.parse(readFileSync(table, "utf8"))));
  // fallback: optional report: with no key table the round trip's gaps are left out, and the note names the command that writes it
  else notes.push("no round-trip key table (tmp/state/round-trip-gaps.json): its gaps are left out; `npm run round-trip -- --all-gaps --json` writes it");
  const evalDir = join(state, "english-helper-eval");
  const report = existsSync(evalDir) ? lastEvalReport(readdirSync(evalDir)) : undefined;
  if (report) gaps.push(...evalGaps(readFileSync(join(evalDir, report), "utf8")));
  // fallback: optional report: with no eval report the helper's failures are left out, and the note names the (paid) command that writes one
  else notes.push("no English helper eval report (tmp/state/english-helper-eval/report.md): its failures are left out; `npm run english-helper-eval` writes one (paid)");
  if (recipeTables.pages.kind !== "pages") throw new Error("recipeTables: a contract on named pages");
  for (const page of recipeTables.pages.pages) gaps.push(...recipeGaps(page, readFileSync(grammarFile(page), "utf8")));
  return { gaps: sortGaps(gaps), notes };
}

/** One gap as a line, its source first: `recipe: <job> (<detail>) at <anchor>`. */
export function gapLine(g: Gap): string {
  return `${g.source}: ${g.job} (${g.detail})${g.anchor ? ` at ${g.anchor}` : ""}`;
}

/** The `--gaps` report: a count line per source, the notes, then a line per gap. */
export function gapsLines(r: { gaps: readonly Gap[]; notes: readonly string[] }): string[] {
  const counts = GAP_SOURCES.map((s) => `${s}: ${r.gaps.filter((g) => g.source === s).length}`);
  return [`gaps: ${r.gaps.length} (${counts.join(", ")})`, ...r.notes.map((n) => `note: ${n}`), "", ...r.gaps.map(gapLine)];
}
