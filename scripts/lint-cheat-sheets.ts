// Keep cheat sheets in step with the pages they summarize
// (docs/meta/procedures/cheat-sheets.md#cheat-sheets: hand-written rows and opted-in tables). Generated blocks
// (layer 1) are skipped here: scripts/cheat-sheet-blocks.ts holds them to the data.
//
// Grammar sheets:
// - Every table row links to an owning section: in the row itself, the table's
//   header row, or the prose between the nearest heading and the table.
// - Every Ageben word, phrase, or sentence in a row appears in one of those
//   linked sections (heading to the end of its subtree), verbatim or, for one
//   word, with its -l / -m / -r ending swapped. Templates and English are skipped.
// - A table on a grammar page marked `<!-- cheat-sheet: ID -->` is opted in:
//   every Ageben form in it must be on sheet ID.
//
// Claritish sheet: every drop-in in a lesson table appears on the sheet, and
// every drop-in on the sheet comes from a lesson (verbatim, or with its ending
// swapped). The two feelings lessons are exempt from the first check: the
// sheet teaches the feeling-word pattern with one worked example, not the
// lessons' vocabulary.
import { existsSync, readdirSync, readFileSync } from "node:fs";
import { basename, join, posix, relative } from "node:path";

import { classifyAgebenSpan } from "../src/lint/ageben-docs.js";
import { spans, swapEnding, tables } from "../src/lint/cheat-sheet-tables.js";
import { pageSections, type PageSections } from "../src/lint/learning-order.js";
import { lineNumberAt } from "../src/retie/tokens.js";
import { listMarkdown } from "../src/markdown-files.js";
import { cheatSheetSidebar, cheatSheetSlug } from "../docs/grammar/.vitepress/lib/reading-order.js";
import { grammarFile, REPO_ROOT } from "../src/repo-paths.js";
import { CLARITISH_FOLDER, cheatSheetMarker, claritishSheetTables, coversPage, isLessonPage, lessonTables, onlyPage } from "../src/page-contracts.js";

const grammarDir = join(REPO_ROOT, "docs", "grammar");
const sheetsDir = "cheat-sheets";
const claritishDir = join(grammarDir, CLARITISH_FOLDER);

/** Grammar sheets in docs/grammar/cheat-sheets/, by the ID owning pages use in `<!-- cheat-sheet: ID -->`. */
const SHEETS: Record<string, string> = {
  "sounds-spelling": "sounds-spelling.md",
  vowels: "vowels.md",
  consonants: "consonants.md",
  "word-shape-clause": "word-shape-clause.md",
  "people-pointing": "people-pointing.md",
  talking: "talking.md",
  "knowing-intending": "knowing-intending.md",
  "why-allowed": "why-allowed.md",
  "restrictors-spans": "restrictors-spans.md",
  "linking-clauses": "linking-clauses.md",
  roles: "roles.md",
  comparing: "comparing.md",
  numbers: "numbers.md",
  "joins-hooks": "joins-hooks.md",
  "word-reach": "word-reach.md",
  "to-english": "to-english.md",
};

const CLARITISH_SHEET = onlyPage(claritishSheetTables).slice(CLARITISH_FOLDER.length + 1);

const MARKER_RE = cheatSheetMarker.pattern!;

const problems: string[] = [];

/** Spans the lint holds to a source: words, phrases, and sentences, not templates or English. */
function formSpans(text: string): string[] {
  return spans(text).filter((s) => ["word", "phrase", "sentence"].includes(classifyAgebenSpan(s)));
}

const escape = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

const ONE_RUN = /^[\p{L}\p{N}]+$/u;

/** Each text's maximal runs of letters and digits, filled the first time a text is asked about. */
const textRuns = new Map<string, Set<string>>();

function runsOf(text: string): Set<string> {
  let runs = textRuns.get(text);
  if (!runs) textRuns.set(text, (runs = new Set(text.match(/[\p{L}\p{N}]+/gu) ?? [])));
  return runs;
}

/**
 * `form` occurs in `text` as whole words (whitespace-insensitive). A form of letters and digits only is looked up in
 * the text's runs: the regex bars a letter or digit on either side of the form, so it matches exactly when a maximal
 * run equals the form.
 */
function occursIn(form: string, text: string): boolean {
  const trimmed = form.trim();
  if (ONE_RUN.test(trimmed)) return runsOf(text).has(trimmed);
  const pattern = trimmed.split(/\s+/).map(escape).join("\\s+");
  return new RegExp(`(?<![\\p{L}\\p{N}])${pattern}(?![\\p{L}\\p{N}])`, "u").test(text);
}

function variants(form: string): string[] {
  return /\s/.test(form.trim()) ? [form] : swapEnding(form);
}

// ---------------------------------------------------------------- grammar

/** Link targets (`page.md`, `page.md#id`, `#id`) in a line of the sheet, outside code. */
function linkTargets(text: string): string[] {
  const blanked = text.replace(/`[^`\n]*`/g, "");
  return [...blanked.matchAll(/\]\(([^)\s]+)\)/g)]
    .map((m) => m[1]!)
    .filter((t) => !/^(?:[a-z][a-z\d+.-]*:|\/\/)/i.test(t));
}

const pageCache = new Map<string, { markdown: string; sections: PageSections } | null>();

function loadPage(page: string) {
  if (!pageCache.has(page)) {
    let markdown: string;
    try {
      const path = existsSync(join(grammarDir, page)) ? join(grammarDir, page) : grammarFile(basename(page));
      markdown = readFileSync(path, "utf8");
    } catch (e) {
      if ((e as NodeJS.ErrnoException).code !== "ENOENT") throw e;
      // fallback: a link to a missing page is reported by the caller as landing in no section
      pageCache.set(page, null);
      return null;
    }
    pageCache.set(page, { markdown, sections: pageSections(page, markdown) });
  }
  return pageCache.get(page)!;
}

/** Text of the section a link on `sheet` lands in (the whole page when it has no anchor). */
function linkedText(target: string, sheet: string): string | undefined {
  const [file, id] = target.split("#");
  const resolved = !file
    ? sheet
    : file.startsWith("/")
      ? `${file.replace(/^\//, "").replace(/\.html?$/, "")}.md`.replace(/\.md\.md$/, ".md")
      : posix.join(posix.dirname(sheet), file);
  const page = loadPage(resolved.endsWith(".md") ? resolved : `${resolved}.md`);
  if (!page) return undefined;
  if (!id) return page.markdown;
  const section = page.sections.anchors.get(id);
  return section ? page.markdown.slice(section.offset, section.end) : undefined;
}

function lintGrammarSheet(file: string): void {
  const sheet = posix.join(sheetsDir, file);
  const markdown = readFileSync(join(grammarDir, sheet), "utf8");
  for (const table of tables(markdown)) {
    const shared = [...linkTargets(table.header), ...linkTargets(table.intro)];
    let previous: string[] = [];
    for (const row of table.rows) {
      const where = `${sheet}:${lineNumberAt(markdown, row.index)}`;
      // A row with an empty first cell continues the row above.
      const own = /^\|\s*\|/.test(row.text) ? previous : linkTargets(row.text);
      previous = own;
      const targets = [...new Set([...own, ...shared])];
      const forms = formSpans(row.text);
      if (targets.length === 0) {
        problems.push(`${where}: row links to no owning section (in the row, the header, or the prose above the table)`);
        continue;
      }
      const texts: string[] = [];
      for (const t of targets) {
        const text = linkedText(t, sheet);
        if (text === undefined) problems.push(`${where}: link \`${t}\` lands in no section`);
        else texts.push(text);
      }
      for (const form of forms) {
        if (!variants(form).some((v) => texts.some((t) => occursIn(v, t)))) {
          problems.push(`${where}: \`${form}\` is not in the linked section(s) ${targets.join(", ")}`);
        }
      }
    }
  }
}

/** A table's rows with the Cue column's cells blanked: cue letters are memory aids, not forms. */
function withoutCueColumn(table: string): string {
  const rows = table.split("\n");
  const cells = (row: string) => row.replace(/^\s*\|/, "").replace(/\|\s*$/, "").split("|");
  const cue = cells(rows[0] ?? "").findIndex((cell) => cell.trim().toLowerCase() === "cue");
  if (cue < 0) return table;
  return rows
    .map((row) => {
      if (!row.startsWith("|")) return row;
      const parts = cells(row);
      if (cue < parts.length) parts[cue] = "";
      return `|${parts.join("|")}|`;
    })
    .join("\n");
}

/** Opted-in tables on grammar pages: every form outside the Cue column must be on the named sheet. */
function lintCoverage(): void {
  const sheetText = new Map<string, string>();
  for (const [id, file] of Object.entries(SHEETS)) sheetText.set(id, readFileSync(join(grammarDir, sheetsDir, file), "utf8"));
  for (const file of listMarkdown(grammarDir)) {
    const page = relative(grammarDir, file).replaceAll("\\", "/");
    const markdown = readFileSync(file, "utf8");
    for (const m of markdown.matchAll(MARKER_RE)) {
      const where = `${page}:${lineNumberAt(markdown, m.index!)}`;
      const id = m[1]!;
      const sheet = sheetText.get(id);
      if (sheet === undefined) {
        problems.push(`${where}: unknown cheat sheet \`${id}\` (known: ${Object.keys(SHEETS).join(", ")})`);
        continue;
      }
      const after = markdown.slice(m.index! + m[0].length);
      // A table-source marker (src/lint/table-sources.ts) or a generated block's opening line
      // (scripts/cheat-sheet-blocks.ts) may sit between the marker and its table.
      const table = /^\s*\n(?:<!--\s*table-source:[^\n]*-->\n)?(?:<!--\s*generated:[^\n]*-->\n)?((?:\|.*(?:\n|$))+)/.exec(after);
      if (!table) {
        problems.push(`${where}: cheat-sheet marker is not right before a table`);
        continue;
      }
      for (const form of new Set(formSpans(withoutCueColumn(table[1]!)))) {
        if (!occursIn(form, sheet)) problems.push(`${where}: \`${form}\` is not on the ${sheetsDir}/${SHEETS[id]} cheat sheet`);
      }
    }
  }
}

// ---------------------------------------------------------------- Claritish

function tableSpans(text: string): string[] {
  return text
    .split("\n")
    .filter((line) => line.startsWith("|"))
    .flatMap(spans);
}

function lintClaritish(): number {
  const lessons = readdirSync(claritishDir).filter((f) => f.endsWith(".md") && isLessonPage(`${CLARITISH_FOLDER}/${f}`));
  const sheetSpans = new Set(spans(readFileSync(join(claritishDir, CLARITISH_SHEET), "utf8")));
  const lessonSpans = new Set<string>();
  for (const file of lessons) {
    const text = readFileSync(join(claritishDir, file), "utf8");
    for (const span of spans(text)) lessonSpans.add(span);
    if (!coversPage(lessonTables.pages, `${CLARITISH_FOLDER}/${file}`)) continue;
    for (const span of tableSpans(text)) {
      if (!sheetSpans.has(span)) problems.push(`claritish/${file}: \`${span}\` is not on the cheat sheet`);
    }
  }
  for (const span of sheetSpans) {
    if (!swapEnding(span).some((s) => lessonSpans.has(s))) {
      problems.push(`claritish/${CLARITISH_SHEET}: \`${span}\` is not taught by any lesson`);
    }
  }
  return lessons.length;
}

// ---------------------------------------------------------------- sidebar

const sidebarSlugs = cheatSheetSidebar.map((item) => cheatSheetSlug(item.link));
for (const id of Object.keys(SHEETS)) {
  if (!sidebarSlugs.includes(id)) {
    problems.push(`cheat-sheets: \`${id}\` is in SHEETS but missing from cheatSheetSidebar`);
  }
}
for (const slug of sidebarSlugs) {
  if (!SHEETS[slug]) {
    problems.push(`cheat-sheets: \`${slug}\` is in cheatSheetSidebar but missing from SHEETS`);
  }
}

// ---------------------------------------------------------------- main

for (const file of Object.values(SHEETS)) lintGrammarSheet(file);
lintCoverage();
const lessonCount = lintClaritish();

if (problems.length) {
  console.error(`Cheat sheets are out of step with their pages (${problems.length}):`);
  for (const p of [...new Set(problems)]) console.error(`  ${p}`);
  process.exitCode = 1;
} else {
  console.log(`OK: ${Object.keys(SHEETS).length} grammar cheat sheet(s) and the Claritish sheet (${lessonCount} lessons) match their pages.`);
}
