// Claritish sounds-like keywords (docs/meta/claritish-style.md#sounds-like-keywords): the file's rows
// (forms on the cheat sheet, one stem per row, no repeats, no empty cell) and the lesson tables that show them.
// The checks live in src/claritish-keywords.ts.
import { readFileSync } from "node:fs";
import { join } from "node:path";

import { claritishLessons } from "../docs/grammar/.vitepress/lib/reading-order.js";
import { CLARITISH_KEYWORDS_FILE, SOUNDS_LIKE, keywordFileProblems, lessonTableProblems, loadClaritishKeywords, noteLessons } from "../src/claritish-keywords.js";
import { claritishLessonList } from "../src/flashcards-claritish.js";
import { CLARITISH_FOLDER, claritishSheetTables, onlyPage } from "../src/page-contracts.js";
import { GRAMMAR_DIR } from "../src/repo-paths.js";

const rows = loadClaritishKeywords();
const sheet = readFileSync(join(GRAMMAR_DIR, onlyPage(claritishSheetTables)), "utf8");
const lessons = claritishLessonList(claritishLessons).map((l) => ({ ...l, markdown: readFileSync(join(GRAMMAR_DIR, CLARITISH_FOLDER, l.page), "utf8") }));

const problems = [...keywordFileProblems(rows, sheet), ...lessonTableProblems(rows, noteLessons(sheet, lessons), lessons)];
if (problems.length) {
  console.error(`Claritish keywords have ${problems.length} problem(s):`);
  for (const p of problems) console.error(`  ${p}`);
  console.error("Policy: docs/meta/claritish-style.md#sounds-like-keywords");
  process.exitCode = 1;
} else {
  console.log(`OK: ${rows.length} keyword row(s) in data/${CLARITISH_KEYWORDS_FILE}, each on the cheat sheet and in its lesson's ${SOUNDS_LIKE} column.`);
}
