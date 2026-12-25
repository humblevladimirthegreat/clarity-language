/**
 * Claritish sounds-like keywords (docs/meta/claritish-style.md#sounds-like-keywords): the rows of
 * data/claritish-keywords.csv, the checks on the file, and the check on the lesson tables that show them.
 * Pure at import time: the checks take text, `loadClaritishKeywords` reads the file.
 * The lesson check files each keyed form under the lesson its flashcard note is filed under.
 */
import { parseCsv } from "./csv.js";
import { buildClaritishPack, endingVariants, type ClaritishLessonPage } from "./flashcards-claritish.js";
import { endingPattern, SENSE_FORM_ENDINGS } from "./forms/word-endings.js";
import { cells, spans, swapEnding, tables, type Table } from "./lint/cheat-sheet-tables.js";
import { readData } from "./repo-paths.js";

/** The keyword file under data/. */
export const CLARITISH_KEYWORDS_FILE = "claritish-keywords.csv";
const COLUMNS = ["forms", "keyword", "scene"] as const;
/** The lesson column header. */
export const SOUNDS_LIKE = "Sounds like";

/** One row: forms with one stem, the English sound-alike, and the clause that joins it to the meaning. */
export type ClaritishKeyword = { forms: string[]; keyword: string; scene: string; line: number };

export function parseClaritishKeywords(csv: string): ClaritishKeyword[] {
  const { headers, rows } = parseCsv(csv, "data/claritish-keywords.csv");
  if (headers.join(",") !== COLUMNS.join(",")) throw new Error(`${CLARITISH_KEYWORDS_FILE}: header is ${headers.join(",")}, expected ${COLUMNS.join(",")}`);
  return rows.map((row, i) => ({ forms: row["forms"]!.split(/\s+/).filter(Boolean), keyword: row["keyword"]!.trim(), scene: row["scene"]!.trim(), line: i + 2 }));
}

export function loadClaritishKeywords(): ClaritishKeyword[] {
  return parseClaritishKeywords(readData(CLARITISH_KEYWORDS_FILE));
}

/** The row a form is keyed by: it is in the row, or is an ending variant of a form in it. */
export function keywordFor(rows: readonly ClaritishKeyword[], form: string): ClaritishKeyword | undefined {
  return rows.find((r) => r.forms.some((f) => f === form || endingVariants(f).includes(form)));
}

/** The lesson cell: `*keyword*: scene`. */
export const keywordCell = (row: Pick<ClaritishKeyword, "keyword" | "scene">): string => `*${row.keyword}*: ${row.scene}`;

/**
 * A drop-in's stem for the shared-stem check: the form without its `th` / `hw` / `h` frame and its
 * vowel + ending (`hwuvam`, `hwuvum` → `uv`). A sake (no frame, or no `-l` / `-m` / `-r` ending) is its whole self.
 */
export function keywordStem(form: string): string {
  const m = new RegExp(`^(?:th|hw|h)([a-z]+)[aeiou]${endingPattern(SENSE_FORM_ENDINGS)}$`).exec(form);
  return m ? m[1]! : form;
}

/** Case and punctuation ignored. */
const normalize = (s: string) =>
  s
    .toLowerCase()
    .replace(/[^\p{L}\p{N}\s]/gu, "")
    .replace(/\s+/g, " ")
    .trim();

/** The file checks: every cell filled, every form on the cheat sheet, one stem per row, no keyword or scene twice. */
export function keywordFileProblems(rows: readonly ClaritishKeyword[], sheetMarkdown: string): string[] {
  const problems: string[] = [];
  const onSheet = new Set(spans(sheetMarkdown));
  const seen = { keyword: new Map<string, number>(), scene: new Map<string, number>() };
  for (const row of rows) {
    const at = `${CLARITISH_KEYWORDS_FILE}:${row.line}`;
    if (row.forms.length === 0) problems.push(`${at}: empty forms cell`);
    if (!row.keyword) problems.push(`${at}: empty keyword cell`);
    if (!row.scene) problems.push(`${at}: empty scene cell`);
    for (const form of row.forms) if (!onSheet.has(form)) problems.push(`${at}: \`${form}\` is not on the cheat sheet`);
    const stems = new Set(row.forms.map(keywordStem));
    if (stems.size > 1) problems.push(`${at}: forms differ in stem (${[...stems].join(", ")}); one row is one stem`);
    for (const key of ["keyword", "scene"] as const) {
      const text = normalize(row[key]);
      if (!text) continue;
      const before = seen[key].get(text);
      if (before !== undefined) problems.push(`${at}: ${key} "${row[key]}" repeats line ${before}`);
      else seen[key].set(text, row.line);
    }
  }
  return problems;
}

const lastCell = (line: string) => cells(line).at(-1) ?? "";
const firstSpans = (line: string) => spans(cells(line)[0] ?? "");

/**
 * Each flashcard note's form and the page of the lesson it is filed under: the lesson check's input.
 */
export function noteLessons(sheetMarkdown: string, lessons: readonly ClaritishLessonPage[]): Map<string, string> {
  return new Map(buildClaritishPack(sheetMarkdown, lessons).notes.map((n) => [n.form, n.lesson.page]));
}

/**
 * The lesson check: a keyed form's lesson (its flashcard note's, from `noteLessons`) has the column as the last of its
 * forms table, and the row holding the form has the exact cell; a row holding only an ending
 * variant of a keyed form has that cell or none; any other row has none. No other table whose
 * first column holds the lesson's drop-ins has the column (a letters table is not one).
 */
export function lessonTableProblems(rows: readonly ClaritishKeyword[], lessonOf: ReadonlyMap<string, string>, lessons: readonly ClaritishLessonPage[]): string[] {
  const problems: string[] = [];
  const keyedLessons = new Set<string>();
  for (const row of rows) {
    for (const form of row.forms) {
      const page = lessonOf.get(form);
      if (page) keyedLessons.add(page);
      else problems.push(`${CLARITISH_KEYWORDS_FILE}:${row.line}: \`${form}\` has no flashcard note, so no lesson`);
    }
  }
  const exact = new Map(rows.flatMap((r) => r.forms.map((f) => [f, keywordCell(r)] as const)));
  const variant = new Map(rows.flatMap((r) => r.forms.flatMap((f) => swapEnding(f).filter((v) => v !== f).map((v) => [v, keywordCell(r)] as const))));

  for (const lesson of lessons) {
    const own = new Set([...lessonOf].filter(([, page]) => page === lesson.page).flatMap(([form]) => endingVariants(form)));
    const formTables = tables(lesson.markdown).filter((t) => t.rows.some((r) => firstSpans(r.text).some((s) => own.has(s))));
    const where = (t: Table) => `${lesson.page} table "${t.header.trim()}"`;
    formTables.forEach((t, i) => {
      const hasColumn = lastCell(t.header) === SOUNDS_LIKE;
      const wanted = i === 0 && keyedLessons.has(lesson.page);
      if (!wanted) {
        if (cells(t.header).includes(SOUNDS_LIKE)) problems.push(`${where(t)}: has a ${SOUNDS_LIKE} column, but no keyed form is filed under this table`);
        return;
      }
      if (!hasColumn) {
        problems.push(`${where(t)}: needs a last column \`${SOUNDS_LIKE}\` (its lesson files a keyed form)`);
        return;
      }
      for (const r of t.rows) {
        const forms = firstSpans(r.text);
        const cell = lastCell(r.text);
        const keyed = forms.map((f) => exact.get(f)).find(Boolean);
        const loose = forms.map((f) => variant.get(f)).find(Boolean);
        const label = forms.map((f) => `\`${f}\``).join(" / ") || cells(r.text)[0];
        if (keyed !== undefined) {
          if (cell !== keyed) problems.push(`${where(t)} row ${label}: ${SOUNDS_LIKE} cell is "${cell}", expected "${keyed}"`);
        } else if (loose !== undefined) {
          if (cell && cell !== loose) problems.push(`${where(t)} row ${label}: ${SOUNDS_LIKE} cell is "${cell}", expected "${loose}" or empty`);
        } else if (cell) problems.push(`${where(t)} row ${label}: ${SOUNDS_LIKE} cell should be empty (no keyword for this form)`);
      }
    });
  }
  return problems;
}

/**
 * The forms column respelled by `respell` (what a retie applies to a backtick span); every other
 * byte kept. Forms never hold a comma or a quote, so the column is the line up to its first comma.
 */
export function respellKeywordForms(csv: string, respell: (form: string) => string): { text: string; changes: { line: number; from: string; to: string }[] } {
  const changes: { line: number; from: string; to: string }[] = [];
  const lines = csv.split("\n").map((line, i) => {
    if (i === 0 || !line) return line;
    const comma = line.indexOf(",");
    if (comma < 0 || line.startsWith('"')) throw new Error(`${CLARITISH_KEYWORDS_FILE}:${i + 1}: the forms cell is not a bare first column`);
    const forms = line
      .slice(0, comma)
      .split(" ")
      .map((form) => {
        if (!form) return form;
        const to = respell(form);
        if (to !== form) changes.push({ line: i + 1, from: form, to });
        return to;
      });
    return `${forms.join(" ")}${line.slice(comma)}`;
  });
  return { text: lines.join("\n"), changes };
}
