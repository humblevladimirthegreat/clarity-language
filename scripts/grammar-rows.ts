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
 * Planned flag: `--render PAGE`.
 * Prints a summary; a list past about 30 lines goes to tmp/logs/grammar-rows.txt. Exits 1 on a finding or an
 * unnamed coverage id.
 */
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";

import { checkGrammarFiles, coverage, pairId, type CoverageItem, type CoverageRegistries, type Finding } from "../src/grammar/check.js";
import { GRAMMAR_FILES } from "../src/grammar/index.js";
import { lintGrammarLiterals } from "../src/lint/grammar-literals.js";
import type { GrammarFile } from "../src/grammar/types.js";
import { CLASSES } from "../src/interpret/classes.js";
import { constructionRegistry, REJECTIONS } from "../src/parse/constructions.js";
import { loadDefaultTables } from "../src/parse/index.js";
import { PAIR_ROWS } from "../src/parse/scope.js";
import { grammarFile, REPO_ROOT } from "../src/repo-paths.js";
import { tmpPath, tmpRel } from "../src/tmp-paths.js";
import { fullKey, parseClassTable } from "./lib/class-row.ts";

const MAX_PRINTED = 30;
const LOG = ["grammar-rows.txt"] as const;

type Args = { check?: string[]; page?: string; lint?: true; render?: string };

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
    else throw new Error(`unknown argument ${a}; use --check [FILE…], --page PAGE`);
  }
  if (!args.check && !args.page && !args.lint && !args.render) args.check = [];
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

function main(): void {
  const args = parseArgs(process.argv.slice(2));
  if (args.render) throw new Error("--render is not wired in yet");
  let ok = true;
  if (args.check) ok = runCheck(args.check) && ok;
  if (args.page) ok = runPage(args.page) && ok;
  if (args.lint) ok = runLint() && ok;
  process.exitCode = ok ? 0 : 1;
}

main();
