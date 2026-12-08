/**
 * Search data/lexicon-published.csv and data/lexicon-overlays.csv from the command line.
 *
 * Run: npm run lexicon-search -- happy
 *      npm run lexicon-search -- uhunum --limit 10
 *      npm run lexicon-search -- --json uze
 */
import { readFileSync } from "node:fs";
import { join } from "node:path";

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

type CliOptions = {
  query: string;
  json: boolean;
  limit: number;
};

function parseArgs(argv: string[]): CliOptions {
  let json = false;
  let limit = 20;
  const queryParts: string[] = [];

  for (let i = 0; i < argv.length; i++) {
    const arg = argv[i]!;
    if (arg === "--json") {
      json = true;
      continue;
    }
    if (arg === "--limit") {
      const value = argv[++i];
      if (!value || Number.isNaN(Number(value))) {
        throw new Error("Missing or invalid value for --limit");
      }
      limit = Number(value);
      continue;
    }
    if (arg === "--help" || arg === "-h") {
      printUsage();
      process.exit(0);
    }
    queryParts.push(arg);
  }

  const query = queryParts.join(" ").trim();
  if (!query) {
    printUsage();
    throw new Error("Missing search query");
  }

  return { query, json, limit };
}

function printUsage(): void {
  console.error(`Usage: npm run lexicon-search -- <query> [--limit N] [--json]

Examples:
  npm run lexicon-search -- happy
  npm run lexicon-search -- uhunum --limit 10
  npm run lexicon-search -- --json ezo`);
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
