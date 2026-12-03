/**
 * The grammar tables' row tool (src/grammar/). A report for now; it joins the build when the migration is planned.
 *
 * Run:
 *   npm run grammar-rows -- --check [FILE…]   check every row of the files src/grammar/index.ts lists (or only those
 *                                             whose `file` or `page` is named): witnesses, same/differ pairs, cites,
 *                                             solver placeholders (src/grammar/check.ts)
 *   npm run grammar-rows -- --page PAGE        coverage: every construction id, rejection id, classification row and
 *                                             pair row whose anchor is on PAGE, and whether some row names it
 *
 *   npm run grammar-rows -- --lint             the grammar files hold literals only (src/lint/grammar-literals.ts)
 *
 *   npm run grammar-rows -- --statuses         the rejection ids no row gives a status (`open` or `closed`): a count,
 *                                             never a failure; the list goes to tmp/logs/grammar-rows-statuses.txt
 *
 *   npm run grammar-rows -- --render PAGE      the generated part of each heading's block from PAGE's rows
 *                                             (src/grammar/render.ts); writes them to tmp/logs/grammar-rows-render.md
 *
 * Prints a summary; a list past about 30 lines goes to tmp/logs/grammar-rows.txt. Exits 1 on a finding or an
 * unnamed coverage id.
 */
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";

import { checkGrammarFiles, coverage, pairId, rejectionStatuses, type CoverageItem, type CoverageRegistries, type Finding } from "../src/grammar/check.js";
import { GRAMMAR_FILES } from "../src/grammar/index.js";
import { renderBlocks, type Inventory } from "../src/grammar/render.js";
import { lintGrammarLiterals } from "../src/lint/grammar-literals.js";
import type { GrammarFile } from "../src/grammar/types.js";
import { loadClosedWords } from "../src/closed-words.js";
import { CLASSES } from "../src/interpret/classes.js";
import { constructionRegistry, REJECTIONS } from "../src/parse/constructions.js";
import { loadDefaultTables } from "../src/parse/index.js";
import { PAIR_ROWS } from "../src/parse/scope.js";
import { parseOverlayCsv } from "../src/lexicon-search.js";
import { grammarFile, readData, REPO_ROOT } from "../src/repo-paths.js";
import { tmpPath, tmpRel } from "../src/tmp-paths.js";
import { camelKind } from "./grammar-sets.ts";
import { fullKey, parseClassTable } from "./lib/class-row.ts";

const MAX_PRINTED = 30;
const LOG = ["grammar-rows.txt"] as const;
const RENDER_LOG = ["grammar-rows-render.md"] as const;
const STATUSES_LOG = ["grammar-rows-statuses.txt"] as const;

type Args = { check?: string[]; page?: string; lint?: true; render?: string; statuses?: true };

function parseArgs(argv: string[]): Args {
  const args: Args = {};
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i]!;
    if (a === "--check") {
      args.check = [];
      while (i + 1 < argv.length && !argv[i + 1]!.startsWith("--")) args.check.push(argv[++i]!);
    } else if (a === "--page" || a === "--render") {
      const value = argv[++i];
      if (!value) throw new Error(`${a} takes a page (join-relations.md)`);
      if (a === "--page") args.page = value;
      else args.render = value;
    } else if (a === "--lint") args.lint = true;
    else if (a === "--statuses") args.statuses = true;
    else throw new Error(`unknown argument ${a}; use --check [FILE…], --page PAGE, --lint, --statuses, --render PAGE`);
  }
  if (!args.check && !args.page && !args.lint && !args.render && !args.statuses) args.check = [];
  return args;
}

/** Print up to MAX_PRINTED lines; past that, write them all to the log and print where. */
function printList(title: string, lines: string[]): void {
  if (lines.length === 0) return;
  if (lines.length <= MAX_PRINTED) {
    console.log(title);
    for (const l of lines) console.log(`  ${l}`);
    return;
  }
  const path = tmpPath("logs", ...LOG);
  mkdirSync(dirname(path), { recursive: true });
  writeFileSync(path, `${title}\n${lines.map((l) => `  ${l}`).join("\n")}\n`);
  console.log(`${title} ${lines.length} lines, in ${tmpRel("logs", ...LOG)}`);
}

function selectFiles(names: string[]): GrammarFile[] {
  if (names.length === 0) return [...GRAMMAR_FILES];
  const unknown = names.filter((n) => !GRAMMAR_FILES.some((f) => f.file === n || f.page === n));
  if (unknown.length) throw new Error(`not in src/grammar/index.ts: ${unknown.join(", ")}`);
  return GRAMMAR_FILES.filter((f) => names.includes(f.file) || names.includes(f.page));
}

function runCheck(names: string[]): boolean {
  const files = selectFiles(names);
  const tables = loadDefaultTables();
  // A grammar page by name, else a meta page (every-program.ts cites solver.md).
  const readPage = (page: string) => {
    for (const path of [grammarFile(page), join(REPO_ROOT, "docs/meta", page)]) if (existsSync(path)) return readFileSync(path, "utf8");
    return undefined;
  };
  const { rows, findings } = checkGrammarFiles(files, { tables, readPage });
  const byKind = new Map<string, number>();
  for (const f of findings) byKind.set(f.kind, (byKind.get(f.kind) ?? 0) + 1);
  const counts = [...byKind].map(([k, n]) => `${n} ${k}`).join(", ");
  console.log(`grammar-rows --check: ${files.length} files, ${rows} rows, ${findings.length} findings${counts ? ` (${counts})` : ""}`);
  printList("findings:", findings.map((f: Finding) => `${f.file} ${f.row} [${f.kind}] ${f.message}`));
  return findings.length === 0;
}

/** The registries coverage reads: the parser's, the classification table (classes.ts and interpreter.md), the pair table. */
function registries(): CoverageRegistries {
  const constructions = constructionRegistry(loadDefaultTables().overlays.values());
  const classTable = parseClassTable(readFileSync(join(REPO_ROOT, "docs/meta/interpreter.md"), "utf8"));
  return {
    construction: [...constructions].map(([id, e]) => ({ id, anchors: [e.anchor] })),
    rejection: Object.entries(REJECTIONS).map(([id, e]) => ({ id, anchors: [e.anchor] })),
    class: [
      ...Object.entries(CLASSES).map(([id, row]) => ({ id, anchors: [row.anchor] })),
      ...classTable.map((row) => ({ id: fullKey(row), anchors: [row.anchor] })),
    ],
    pair: PAIR_ROWS.map((row) => ({ id: pairId(row.pair[0], row.pair[1]), anchors: row.cases.flatMap((c) => c.anchors) })),
  };
}

function runPage(page: string): boolean {
  const items = coverage(page, GRAMMAR_FILES, registries());
  const missing = items.filter((i) => !i.named);
  const kinds = ["construction", "rejection", "class", "pair"] as const;
  const counts = kinds.map((k) => `${items.filter((i) => i.kind === k).length} ${k}`).join(", ");
  console.log(`grammar-rows --page ${page}: ${items.length} ids (${counts}); ${missing.length} named by no row`);
  printList("named by no row:", missing.map((i: CoverageItem) => `${i.kind} ${i.id}`));
  return missing.length === 0;
}

function runLint(): boolean {
  const findings = lintGrammarLiterals();
  console.log(`grammar-rows --lint: ${findings.length} finding(s)`);
  printList("not a literal:", findings.map((f) => `${f.file}:${f.line}: ${f.message}`));
  return findings.length === 0;
}

/** The rejection ids with no status: a count, with the list in the log. Never a failure. */
function runStatuses(): boolean {
  const items = rejectionStatuses(GRAMMAR_FILES, Object.keys(REJECTIONS));
  const count = (status: string) => items.filter((i) => i.status === status).length;
  const without = items.filter((i) => i.status === "noStatus" || i.status === "noRow");
  const path = tmpPath("logs", ...STATUSES_LOG);
  mkdirSync(dirname(path), { recursive: true });
  const section = (title: string, status: string) => [`${title} (${count(status)}):`, ...items.filter((i) => i.status === status).map((i) => `  ${i.id}`)];
  const text = [
    `rejection ids: ${items.length}; no status: ${without.length}`,
    ...section("a row enforces it with no status", "noStatus"),
    ...section("no row enforces it", "noRow"),
    ...section("open", "open"),
    ...section("closed", "closed"),
  ];
  writeFileSync(path, `${text.join("\n")}\n`);
  console.log(
    `grammar-rows --statuses: ${without.length} of ${items.length} rejection ids have no status (${count("noRow")} with no row, ${count("noStatus")} with a row that gives none); ${count("open")} open, ${count("closed")} closed; list in ${tmpRel("logs", ...STATUSES_LOG)}`,
  );
  return true;
}

/** The inventory rows the renderer shows, by set name: `closed-words.csv` and `lexicon-overlays.csv` (as grammar-sets.ts). */
function loadInventory(): Inventory {
  const inventory: Inventory = {};
  const add = (set: string, entry: Inventory[string][number]) => (inventory[set] ??= []).push(entry);
  for (const row of loadClosedWords())
    add(`closed.${camelKind(row.kind)}`, { member: row.form, form: row.form, english: row.english.replace(/\*/g, ""), job: row.job });
  for (const row of parseOverlayCsv(readData("lexicon-overlays.csv")))
    add(`overlay.${camelKind(row.kind)}`, { member: row.senseForm, form: `${row.pos}${row.senseForm}`, english: row.gloss, job: row.job });
  return inventory;
}

function runRender(page: string): boolean {
  const name = page.split("/").pop()!;
  const file = GRAMMAR_FILES.find((f) => f.page === name);
  if (!file) throw new Error(`no grammar file in src/grammar/index.ts has page ${name}`);
  // Blocks on the page in heading order, then those resting on other pages.
  const markdown = readFileSync(grammarFile(name), "utf8");
  const at = (anchor: string) => {
    const i = anchor.startsWith(`${name}#`) ? markdown.indexOf(`{#${anchor.slice(name.length + 1)}}`) : -1;
    return i < 0 ? Infinity : i;
  };
  const blocks = renderBlocks(file, loadInventory()).sort((a, b) => at(a.anchor) - at(b.anchor));
  const text = blocks.map((b) => `## ${b.anchor}${b.onPage ? "" : " (not on this page)"}\n\n${b.lines.join("\n")}\n`).join("\n");
  const path = tmpPath("logs", ...RENDER_LOG);
  mkdirSync(dirname(path), { recursive: true });
  writeFileSync(path, text);
  console.log(`grammar-rows --render ${name}: ${blocks.length} blocks (${blocks.filter((b) => b.onPage).length} on the page), in ${tmpRel("logs", ...RENDER_LOG)}`);
  for (const b of blocks) console.log(`  ${b.anchor}: ${b.rows} rows, ${b.lines.length - 2} lines`);
  return true;
}

function main(): void {
  const args = parseArgs(process.argv.slice(2));
  let ok = true;
  if (args.check) ok = runCheck(args.check) && ok;
  if (args.page) ok = runPage(args.page) && ok;
  if (args.lint) ok = runLint() && ok;
  if (args.statuses) ok = runStatuses() && ok;
  if (args.render) ok = runRender(args.render) && ok;
  process.exitCode = ok ? 0 : 1;
}

main();
