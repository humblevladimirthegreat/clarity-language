/**
 * Search data/lexicon-published.csv and data/lexicon-overlays.csv from the command line.
 */
import { readFileSync } from "node:fs";
import { join } from "node:path";

import { defineCli } from "../src/define-cli.mjs";

import {
  parseCompoundCsv,
  parseOverlayCsv,
  parsePublishedCsv,
} from "../src/lexicon-search.js";
import {
  createCompoundIndex,
  createLexiconIndex,
  createOverlayIndex,
  searchLexicon,
  type LexiconSearchResult,
} from "../src/lexicon-index.js";
import { dataPath } from "../src/repo-paths.js";

const publishedPath = dataPath("lexicon-published.csv");
const overlayPath = dataPath("lexicon-overlays.csv");
const compoundsPath = dataPath("lexicon-compounds.csv");

const cli = defineCli({
  summary:
    "Searches data/lexicon-published.csv, data/lexicon-overlays.csv and data/lexicon-compounds.csv by English or\n" +
    "Ageben and prints the best matches as a table.",
  flags: {
    limit: {
      type: "string",
      value: "N",
      default: "20",
      check: (value) => (value.trim() !== "" && !Number.isNaN(Number(value))) || "a number",
      help: "print at most N matches",
    },
    json: { type: "boolean", help: "print the matches as JSON instead of a table" },
  },
  args: [{ name: "query", variadic: true, help: "the words to search for, joined with spaces (happy, uhunum)" }],
  exits: { 0: "the matches printed (or No matches.)", 1: "a data file could not be read" },
});

type CliOptions = {
  query: string;
  json: boolean;
  limit: number;
};

function parseArgs(argv: string[]): CliOptions {
  const { flags, args } = cli.parse(argv);
  const query = args.query.join(" ").trim();
  if (!query) cli.refuse("the query is empty");
  return { query, json: flags.json, limit: Number(flags.limit) };
}

function formatOverlayList(result: LexiconSearchResult): string {
  if (result.overlays.length === 0) return "—";
  return result.overlays
    .map((o) => `${o.senseForm}+${o.pos}: ${o.definition}`)
    .join("; ");
}

function formatTable(results: LexiconSearchResult[]): void {
  const headers = ["emoji", "concrete", "root", "abstract", "role English", "overlays", "synonyms", "score"];
  const rows = results.map((r) => [
    r.emoji || "—",
    r.concrete || (r.overlayOnly ? "(overlay)" : r.compoundOnly ? "(compound)" : "—"),
    r.root,
    r.abstract || "—",
    r.englishByPos || "—",
    formatOverlayList(r),
    r.englishAliases?.length ? r.englishAliases.join("; ") : "—",
    r.score.toFixed(2),
  ]);

  const widths = headers.map((header, i) =>
    Math.max(header.length, ...rows.map((row) => row[i]!.length)),
  );

  const formatRow = (cells: string[]) =>
    cells.map((cell, i) => cell.padEnd(widths[i]!)).join("  ");

  console.log(formatRow(headers));
  console.log(widths.map((w) => "-".repeat(w)).join("  "));
  for (const row of rows) {
    console.log(formatRow(row));
  }
}

function main(): void {
  const options = parseArgs(process.argv.slice(2));
  const rows = parsePublishedCsv(readFileSync(publishedPath, "utf8"));
  const overlays = parseOverlayCsv(readFileSync(overlayPath, "utf8"));
  const compoundRows = parseCompoundCsv(readFileSync(compoundsPath, "utf8"));
  const index = createLexiconIndex(rows);
  const overlayIndex = createOverlayIndex(overlays);
  const compoundIndex = createCompoundIndex(compoundRows);
  const results = searchLexicon(index, rows, options.query, {
    limit: options.limit,
    overlays,
    overlayIndex,
    compoundRows,
    compoundIndex,
  });

  if (options.json) {
    console.log(JSON.stringify(results, null, 2));
    return;
  }

  if (results.length === 0) {
    console.log("No matches.");
    return;
  }

  formatTable(results);
}

try {
  main();
} catch (err) {
  const message = err instanceof Error ? err.message : String(err);
  console.error(message);
  process.exit(1);
}
