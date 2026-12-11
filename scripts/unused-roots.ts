/**
 * Report legal 2- and 3-syllable Ageben roots not yet used in lexicon-published.csv.
 */
import { readFileSync } from "node:fs";

import { defineCli } from "../src/define-cli.mjs";

import { parseCsv } from "../src/csv.js";
import { allAgebenRoots, isAgebenRootShape } from "../src/word-converter.js";
import { dataPath } from "../src/repo-paths.js";

const publishedPath = dataPath("lexicon-published.csv");

type SyllableBand = 2 | 3;

type CliOptions = {
  syllables: SyllableBand[];
  summary: boolean;
  json: boolean;
};

type BandReport = {
  syllables: SyllableBand;
  total: number;
  used: number;
  unused: string[];
};

const cli = defineCli({
  summary:
    "Reports V(CV)+ roots from the phonology inventory that are absent from data/lexicon-published.csv\n" +
    "(2-syllable = VCV, 3-syllable = VCVCV).",
  flags: {
    syllables: { type: "string", value: "N", choices: ["2", "3"], help: "only this band; default both" },
    summary: { type: "boolean", help: "print only each band's counts, not the unused roots" },
    json: { type: "boolean", help: "print the report as JSON" },
  },
  exits: { 0: "the report printed", 1: "data/lexicon-published.csv could not be read" },
});

function parseArgs(argv: string[]): CliOptions {
  const { flags } = cli.parse(argv);
  return {
    syllables: flags.syllables ? [Number(flags.syllables) as SyllableBand] : [2, 3],
    summary: flags.summary,
    json: flags.json,
  };
}

function loadUsedRoots(path: string): Set<string> {
  const { rows } = parseCsv(readFileSync(path, "utf8"), path);
  const used = new Set<string>();

  for (const row of rows) {
    const root = (row["root"] ?? "").trim().toLowerCase();
    if (!root) {
      continue;
    }
    if (!isAgebenRootShape(root)) {
      console.warn(`Skipping non-V(CV)+ published root: ${root}`);
      continue;
    }
    used.add(root);
  }

  return used;
}

function reportBand(syllables: SyllableBand, used: Set<string>): BandReport {
  const inventory = allAgebenRoots(syllables);
  const unused = inventory.filter((root) => !used.has(root));
  return {
    syllables,
    total: inventory.length,
    used: inventory.length - unused.length,
    unused,
  };
}

function printText(reports: BandReport[], summaryOnly: boolean): void {
  for (const report of reports) {
    const unusedCount = report.unused.length;
    console.log(
      `${report.syllables}-syllable: ${unusedCount} unused / ${report.total} legal` +
        ` (${report.used} used in published lexicon)`,
    );
    if (!summaryOnly) {
      for (const root of report.unused) {
        console.log(root);
      }
      if (reports.indexOf(report) < reports.length - 1) {
        console.log("");
      }
    }
  }
}

function main(): void {
  const options = parseArgs(process.argv.slice(2));
  const used = loadUsedRoots(publishedPath);
  const reports = options.syllables.map((syllables) => reportBand(syllables, used));

  if (options.json) {
    const payload = {
      publishedPath,
      usedPublishedRoots: used.size,
      bands: reports.map((report) => ({
        syllables: report.syllables,
        total: report.total,
        used: report.used,
        unusedCount: report.unused.length,
        unused: options.summary ? undefined : report.unused,
      })),
    };
    console.log(JSON.stringify(payload, null, 2));
    return;
  }

  printText(reports, options.summary);
}

try {
  main();
} catch (error) {
  console.error(error instanceof Error ? error.message : error);
  process.exit(1);
}
