/**
 * Checks the table-source markers of the stage pages and each page's count of unmarked tables
 * (src/lint/table-sources.ts; docs/meta/doc-style.md#what-the-build-checks). `--record` writes the record of unmarked
 * tables; `--list` prints each table of the named bands or pages with its marker, or for an unmarked one the sources
 * that match its forms, for a survey.
 */

import { readdirSync, readFileSync, writeFileSync } from "node:fs";
import { join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

import { loadClosedWords } from "../src/closed-words.js";
import { defineCli } from "../src/define-cli.mjs";
import { GRAMMAR_SETS } from "../src/grammar/sets.generated.js";
import { parseOverlayCsv } from "../src/lexicon-search.js";
import { candidates, checkRecord, checkPage, pageTables, recordOf, sourceIndex, sourceNames, type SourceRow } from "../src/lint/table-sources.js";
import { tableSourceMarker } from "../src/page-contracts.js";
import { GRAMMAR_DIR, readData, REPO_ROOT } from "../src/repo-paths.js";

const BANDS = ["beginner", "intermediate", "advanced"] as const;
/** The record of unmarked tables, relative to the repo root. */
export const RECORD = "src/lint/table-sources-record.json";

const cli = defineCli({
  summary:
    "Table sources: checks each table-source marker on the stage pages against its source, and each page's count of\n" +
    `unmarked tables against ${RECORD}. A new table gets a marker;\n` +
    "only when it teaches and lists no inventory may --record raise the page's count.",
  args: [{ name: "NAME", optional: true, variadic: true, help: "with --list: the bands (beginner, intermediate, advanced) or pages to list; every stage page when none" }],
  flags: {
    record: { type: "boolean", help: `write ${RECORD} from the pages' counts of unmarked tables; no marker is checked` },
    list: { type: "boolean", help: "print each table with its marker, or for an unmarked one the sources that match its forms; no check" },
  },
  exits: { 0: "every marker holds and no page's count is above its record, or --record or --list ran", 1: "a finding" },
});

/** Each stage page as `[page key, band, markdown]`, sorted by band then page. */
function stagePages(): [string, string, string][] {
  return BANDS.flatMap((band) =>
    readdirSync(join(GRAMMAR_DIR, band))
      .filter((f) => f.endsWith(".md"))
      .sort()
      .map((f): [string, string, string] => [f, band, readFileSync(join(GRAMMAR_DIR, band, f), "utf8")]),
  );
}

function dataRows(): SourceRow[] {
  return [
    ...loadClosedWords().map((r): SourceRow => ({ kind: "closed", form: r.form, anchor: r.anchor })),
    ...parseOverlayCsv(readData("lexicon-overlays.csv")).map((r): SourceRow => ({ kind: "overlay", form: r.senseForm, anchor: r.anchor, pos: r.pos })),
  ];
}

function main(argv: string[]): number {
  const { flags, args } = cli.parse(argv);
  const positionals = (args.NAME ?? []) as string[];
  if (positionals.length && !flags.list) cli.refuse("a NAME is for --list");
  if (flags.record && flags.list) cli.refuse("--record and --list do not combine");
  const rows = dataRows();
  const index = sourceIndex(GRAMMAR_SETS, rows);
  const pages = stagePages();
  if (flags.list) {
    const names = sourceNames(GRAMMAR_SETS, rows);
    const wanted = pages.filter(([page, band]) => !positionals.length || positionals.includes(band) || positionals.includes(page));
    if (!wanted.length) cli.refuse(`no stage page or band matches ${positionals.join(", ")}`);
    for (const [page, band, markdown] of wanted) {
      for (const table of pageTables(markdown).tables) {
        const head = `${band}/${page}:${table.line} #${table.section ?? "-"} ${table.header.trim()} (${table.rows.length} rows)`;
        if (table.marker) console.log(`${head}\n  marked: ${table.marker.body}`);
        else {
          const found = candidates(table, index, names);
          console.log(found.length ? `${head}\n${found.map((c) => `  candidate: ${c.source} column=${c.column} ${c.hits}/${c.forms} forms, ${c.members} members`).join("\n")}` : head);
        }
      }
    }
    return 0;
  }
  const counts: Record<string, number> = {};
  const findings: string[] = [];
  for (const [page, , markdown] of pages) {
    const { tables, strayMarkers } = pageTables(markdown);
    counts[page] = tables.filter((t) => !t.marker).length;
    for (const line of strayMarkers) findings.push(`${page}:${line}: table-source marker is not right before a table`);
    for (const [table, found] of checkPage(tables, index)) for (const f of found) findings.push(`${page}:${table.marker!.line}: ${f}`);
  }
  if (flags.record) {
    writeFileSync(join(REPO_ROOT, RECORD), `${JSON.stringify(recordOf(counts), null, 2)}\n`);
    console.log(`lint-table-sources: wrote ${RECORD} (${Object.values(counts).reduce((a, b) => a + b, 0)} unmarked tables).`);
    return 0;
  }
  const record = JSON.parse(readFileSync(join(REPO_ROOT, RECORD), "utf8")) as Record<string, number>;
  findings.push(...checkRecord(counts, record));
  if (findings.length) {
    console.error(`Table sources (${findings.length}):`);
    for (const f of findings) console.error(`  ${f}`);
    return 1;
  }
  const marked = pages.reduce((n, [, , md]) => n + pageTables(md).tables.filter((t) => t.marker).length, 0);
  console.log(`OK: ${marked} ${tableSourceMarker.label} hold to their sources; no page has more unmarked tables than its record.`);
  return 0;
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) process.exitCode = main(process.argv.slice(2));
