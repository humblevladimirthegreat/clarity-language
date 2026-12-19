/**
 * Reader fields (docs/meta/round-trip.md#reader-fields): over the doc-example corpus, each reading part's word fields that
 * its meaning view does not carry, per (part key, field) (src/round-trip/fields.ts). A report, not a test.
 *
 * Prints the renamed copies it found, then the top rows grouped by part key (count, carried, in key, carried
 * elsewhere, distinct values, a sample); saves the full table to tmp/state/reader-fields.json.
 */
import { mkdirSync, writeFileSync } from "node:fs";
import { dirname } from "node:path";
import { defineCli } from "../src/define-cli.mjs";
import { loadDefaultTables } from "../src/parse/default-tables.js";
import { corpus } from "../src/round-trip/corpus.js";
import { readerFields, type FieldRow } from "../src/round-trip/fields.js";
import { tmpPath, tmpRel } from "../src/tmp-paths.js";

const cli = defineCli({
  summary:
    "Reader fields (docs/meta/round-trip.md#reader-fields): over the doc-example corpus, each reading part's word fields that\n" +
    "its meaning view does not carry, per (part key, field). Prints the renamed copies it found, then the top rows grouped\n" +
    "by part key; saves the full table to tmp/state/reader-fields.json. A report, not a test.",
  flags: {
    top: {
      type: "string",
      value: "N",
      default: "60",
      check: (value) => /^\d+$/.test(value),
      help: "rows to print",
    },
    key: {
      type: "string",
      value: "PREFIX",
      more: (word) => !word.startsWith("--"),
      help: "only rows whose part key starts with one of these prefixes (`frame:`, `detail:hook`); takes each next word up to the next flag",
    },
  },
  exits: { 0: "the report printed and saved" },
});
const { flags } = cli.parse(process.argv.slice(2));
const top = Number(flags.top);
const prefixes = flags.key ?? [];
const tables = loadDefaultTables();
const report = readerFields(corpus(tables).entries, tables);
const out = tmpPath("state", "reader-fields.json");
mkdirSync(dirname(out), { recursive: true });
writeFileSync(out, JSON.stringify(report, null, 2) + "\n");

const rows = report.rows.filter((row) => !prefixes.length || prefixes.some((prefix) => row.key.startsWith(prefix)));
console.log(`${report.pairs} word-part pairs; ${report.rows.length} (part key, field) rows with an uncarried value`);
console.log("\nRenamed copies (field → view key, pairs agreeing):");
for (const alias of report.aliases) console.log(`  ${alias.field} → ${alias.viewKey} (${alias.agree})`);

const shown = rows.slice(0, top);
const byKey = new Map<string, FieldRow[]>();
for (const row of shown) byKey.set(row.key, [...(byKey.get(row.key) ?? []), row]);
console.log(`\nTop ${shown.length} rows by count, grouped by part key (count / carried / in key / elsewhere; values; sample):`);
for (const [key, group] of byKey) {
  console.log(`${key}`);
  for (const row of group) {
    const values = row.values.slice(0, 5).join(" ") + (row.values.length > 5 ? ` …(${row.values.length})` : "");
    console.log(`  ${row.field.padEnd(12)} ${row.count} / ${row.carried} / ${row.inKey} / ${row.elsewhere}  [${values}]  ${row.sample}`);
  }
}
console.log(`\nFull table: ${tmpRel("state", "reader-fields.json")}`);
