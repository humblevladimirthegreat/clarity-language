#!/usr/bin/env tsx
/**
 * Diff guard for the free English page review (`llm-gloss-prompt.md`, § diff guard).
 * Compares top-level grammar pages against a base revision (default `HEAD`) and fails when a
 * changed line is out of scope: a heading, a table row other than a word bank row, or an Ageben
 * code span whose rewrite changes the construction IDs (roots may differ). Free English lines
 * and new prose lines directly under an example block pass. Any other changed prose line is
 * listed for review against the subagent's strange-example report. A page deleted or moved fails too.
 */
import { existsSync, readFileSync } from "node:fs";
import { dirname, join, relative } from "node:path";

import { defineCli } from "../src/define-cli.mjs";
import { extractFreeEnglish } from "../src/lint/free-english.js";
import { fillSelf } from "../src/learner-name.js";
import { tryParse } from "../src/parse/index.js";
import { loadDefaultTables } from "../src/parse/default-tables.js";
import { looksLikeMorphLine } from "../src/parse/morph-gloss-blocks.js";
import { REPO_ROOT } from "../src/repo-paths.js";
import { changedFiles } from "./lib/git-diff.ts";
import { gitRaw, type GitRun } from "./lib/git-run.ts";
import { lineNumberAt } from "../src/retie/tokens.js";

const cli = defineCli({
  summary: "Diff guard for the free English page review: fail when a changed line of a grammar page is out of scope.",
  flags: { base: { type: "string", value: "REV", default: "HEAD", help: "The revision to compare against." } },
  args: [{ name: "PAGE", help: "A grammar page to check (default: every changed page).", optional: true, variadic: true, path: true }],
  exits: { 1: "a changed line is out of scope, or a page is deleted or moved" },
});
const { flags, args } = cli.parse(process.argv.slice(2));
const base = flags.base;
const pages = args.PAGE.map((page) => relative(REPO_ROOT, page));

/** The stdout of one git command in the repository; throws git's message when it fails. */
function gitOut(run: GitRun, ...a: string[]): string {
  const r = run(REPO_ROOT, ...a);
  if (!r.ok) throw new Error(`git ${a.join(" ")} failed: ${r.out}`);
  return r.out;
}
const grammarDir = join("docs", "grammar");
const isGrammarPage = (file: string) => {
  const dir = dirname(file).replaceAll("\\", "/");
  return (
    file.endsWith(".md") &&
    (dir === grammarDir ||
      dir === `${grammarDir}/beginner` ||
      dir === `${grammarDir}/intermediate` ||
      dir === `${grammarDir}/advanced`)
  );
};
const changed = changedFiles(REPO_ROOT, gitRaw, base, grammarDir);
const outside = changedFiles(REPO_ROOT, gitRaw, base).filter((file) => !isGrammarPage(file));
const files = (pages.length ? pages : changed).filter((file) => isGrammarPage(file) && changed.includes(file));

const tables = loadDefaultTables();
const constructionCache = new Map<string, string[] | null>();
function constructions(ageben: string): string[] | null {
  if (!constructionCache.has(ageben)) {
    const parsed = tryParse(fillSelf(ageben), tables, { constructions: true });
    constructionCache.set(ageben, parsed ? (parsed.constructions ?? []) : null);
  }
  return constructionCache.get(ageben)!;
}

/** Construction IDs of the Ageben spans (spans that do not parse are skipped). */
function spanConstructions(spans: string[]): Set<string> {
  const out = new Set<string>();
  for (const span of spans) for (const id of constructions(span) ?? []) out.add(id);
  return out;
}

const codeSpans = (line: string) => [...line.matchAll(/`([^`]+)`/g)].map((m) => m[1]!);

/** An example's Ageben row: a block row, checkpoint prompt, or spoiler line that starts with a code span. */
const isAgebenRow = (line: string) => /^\s*(?:>\s*)?(?:\*\*\d+\.\*\*\s*)?`/.test(line);

type Hunk = { oldStart: number; oldLines: string[]; newStart: number; newLines: string[] };
function hunks(file: string, run: GitRun = gitRaw): Hunk[] {
  const out: Hunk[] = [];
  let hunk: Hunk | null = null;
  for (const line of gitOut(run, "diff", "-U0", base, "--", file).split("\n")) {
    const m = /^@@ -(\d+)(?:,\d+)? \+(\d+)(?:,\d+)? @@/.exec(line);
    if (m) {
      hunk = { oldStart: Number(m[1]), oldLines: [], newStart: Number(m[2]), newLines: [] };
      out.push(hunk);
    } else if (hunk && line.startsWith("-") && !line.startsWith("---")) hunk.oldLines.push(line.slice(1));
    else if (hunk && line.startsWith("+") && !line.startsWith("+++")) hunk.newLines.push(line.slice(1));
  }
  return out;
}

const isQuote = (line: string) => /^\s*>/.test(line);
const isTable = (line: string) => /^\s*\|/.test(line);

/** True when the table holding line `at` (0-based) is a word bank: its header starts `| English | Ageben`. */
function inWordBank(lines: string[], at: number): boolean {
  let i = at;
  while (i > 0 && isTable(lines[i - 1]!)) i -= 1;
  return /^\s*\|\s*English\s*\|\s*Ageben\s*\|/.test(lines[i]!);
}

/** True when line `at` is prose directly under an example block (blank or other new prose lines between). */
function underBlock(lines: string[], at: number, added: Set<number>): boolean {
  let i = at - 1;
  while (i >= 0 && (lines[i]!.trim() === "" || (added.has(i) && !isQuote(lines[i]!) && !isTable(lines[i]!)))) i -= 1;
  return i >= 0 && isQuote(lines[i]!);
}

let errors = 0;
let review = 0;
for (const file of files) {
  if (!existsSync(join(REPO_ROOT, file))) {
    errors += 1;
    console.log(`${file}\n  ERROR page deleted or moved`);
    continue;
  }
  const source = readFileSync(join(REPO_ROOT, file), "utf8");
  const lines = source.split("\n");
  const freeLines = new Set(extractFreeEnglish(source).map((free) => lineNumberAt(source, free.index) - 1));
  const report: string[] = [];
  for (const hunk of hunks(file)) {
    const added = new Set(hunk.newLines.map((_, k) => hunk.newStart - 1 + k));
    const oldCode = hunk.oldLines.filter(isAgebenRow).flatMap(codeSpans);
    const newCode = hunk.newLines.filter(isAgebenRow).flatMap(codeSpans);
    if (oldCode.join("\u0000") !== newCode.join("\u0000")) {
      const before = spanConstructions(oldCode);
      const after = spanConstructions(newCode);
      const lost = [...before].filter((id) => !after.has(id));
      const gained = [...after].filter((id) => !before.has(id));
      const rewrite = `${oldCode.join(" · ") || "(none)"} → ${newCode.join(" · ") || "(none)"}`;
      if (lost.length) {
        errors += 1;
        report.push(`  ERROR ${hunk.newStart}: Ageben rewrite drops constructions (-${lost.join(" -")}${gained.length ? ` +${gained.join(" +")}` : ""}): ${rewrite}`);
      } else if (gained.length) {
        review += 1;
        report.push(`  review ${hunk.newStart}: Ageben rewrite adds constructions (+${gained.join(" +")}): ${rewrite}`);
      } else report.push(`  ageben ${hunk.newStart}: ${rewrite}`);
    }
    for (const at of added) {
      const line = lines[at]!;
      const n = at + 1;
      if (freeLines.has(at) || line.trim() === "") continue;
      if (/^#{1,6}\s/.test(line)) {
        errors += 1;
        report.push(`  ERROR ${n}: heading changed: ${line}`);
      } else if (isTable(line)) {
        if (inWordBank(lines, at)) report.push(`  bank ${n}: ${line.trim()}`);
        else {
          errors += 1;
          report.push(`  ERROR ${n}: table row changed: ${line.trim()}`);
        }
      } else if (isQuote(line)) {
        // Ageben and morph rows inside a block: covered by the construction check above.
        if (!isAgebenRow(line) && !looksLikeMorphLine(line.replace(/^\s*>\s*/, ""))) {
          review += 1;
          report.push(`  review ${n}: block line: ${line.trim()}`);
        }
      } else if (isAgebenRow(line) || looksLikeMorphLine(line.trim())) continue;
      else if (underBlock(lines, at, added)) report.push(`  prose ${n}: ${line.trim()}`);
      else {
        review += 1;
        report.push(`  review ${n}: ${line.trim()}`);
      }
    }
  }
  if (report.length) console.log(`${file}\n${report.join("\n")}`);
}

if (outside.length) console.log(`\nChanged outside top-level grammar pages (main-session follow-ups only):\n  ${outside.join("\n  ")}`);
console.log(`\n${files.length} pages, ${errors} errors, ${review} lines to review`);
process.exit(errors ? 1 : 0);
