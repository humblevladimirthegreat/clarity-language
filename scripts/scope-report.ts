/**
 * The scope report: walks every grammar example (the walk `npm run sweep` runs) and records, per reading, its frame
 * families, frame order, unordered pairs, stance lists, nested-reading kind and links (`src/interpret/scope-report.ts`).
 */
import { mkdirSync, writeFileSync } from "node:fs";
import { dirname } from "node:path";

import { defineCli } from "../src/define-cli.mjs";
import { forEachExample, readSnapshot, writeSnapshot } from "../src/interpret/accounting-walk.js";
import {
  countReport,
  diffReports,
  formatReport,
  formatSummary,
  scopeReport,
  type ReportExample,
  type ScopeReport,
} from "../src/interpret/scope-report.js";
import { loadDefaultTables } from "../src/parse/default-tables.js";
import { tmpPath, tmpRel } from "../src/tmp-paths.js";

const SAVE = "scope-report.json";

const cli = defineCli({
  summary:
    "The scope report: walks every grammar example (the walk `npm run sweep` runs) and records, per reading, its frame\n" +
    "families, frame order, unordered pairs, stance lists, nested-reading kind and links. Prints a summary; the full\n" +
    "report goes to tmp/logs/scope-report.md.",
  flags: {
    save: { type: "boolean", help: "write the records to tmp/state/scope-report.json" },
    diff: {
      type: "boolean",
      help: "print only the examples whose record changed since the save (with --save, then save the new records)",
    },
  },
  exits: { 0: "the report printed", 1: "--diff with no saved report" },
});

const { save, diff } = cli.parse(process.argv.slice(2)).flags;
const before = diff ? readSnapshot<ScopeReport>(SAVE) : undefined;
if (diff && !before) {
  console.error(`No saved report at ${tmpRel("state", SAVE)}; run npm run scope-report -- --save first.`);
  process.exit(1);
}

const examples: ReportExample[] = [];
forEachExample(loadDefaultTables(), (file, example) => examples.push({ file, text: example.text, allReadings: example.allReadings }));
const report = scopeReport(examples);
const counts = countReport(report);

const out = tmpPath("logs", "scope-report.md");
mkdirSync(dirname(out), { recursive: true });
writeFileSync(out, `${formatReport(report, counts).join("\n")}\n`);

if (before) {
  const changed = diffReports(before, report);
  console.log(changed.length ? changed.join("\n") : "No example's record changed.");
} else {
  console.log(formatSummary(report, counts).join("\n"));
  console.log(`\nFull report: ${tmpRel("logs", "scope-report.md")}`);
}
if (save) console.log(`\nSaved to ${writeSnapshot(SAVE, report)}`);
