import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, it } from "node:test";

import { claritishLessons } from "../docs/grammar/.vitepress/lib/reading-order.js";
import { keywordCell, keywordFileProblems, keywordFor, keywordStem, lessonTableProblems, parseClaritishKeywords, respellKeywordForms, SOUNDS_LIKE } from "./claritish-keywords.js";
import { claritishLessonList, type ClaritishLessonPage } from "./flashcards-claritish.js";
import { REPO_ROOT } from "./repo-paths.js";

const CSV = `forms,keyword,scene
thomam,"oh, Mom","oh, Mom, it could be, I'm only guessing"
hwuvam hwuvum hwuvom,who've,"who've got the say over this: they allow it, forbid it or require it"
una,"ooh, nah","you turn it down, because the choice is yours"
`;
const rows = parseClaritishKeywords(CSV);

const dir = join(REPO_ROOT, "docs", "grammar", "claritish");
const sheet = readFileSync(join(dir, "cheat-sheet.md"), "utf8");
const realLessons: ClaritishLessonPage[] = claritishLessonList(claritishLessons).map((l) => ({ ...l, markdown: readFileSync(join(dir, l.page), "utf8") }));

/** The first table whose header starts with `header`, with a last column whose cell comes from the row's first cell. */
function addColumn(markdown: string, header: string, cell: (first: string) => string, title = SOUNDS_LIKE): string {
  const lines = markdown.split("\n");
  const start = lines.findIndex((l) => l.startsWith(header));
  assert.ok(start >= 0, `no table ${header}`);
  lines[start] = `${lines[start]} ${title} |`;
  lines[start + 1] = `${lines[start + 1]}---|`;
  for (let i = start + 2; lines[i]?.startsWith("|"); i++) lines[i] = `${lines[i]} ${cell(lines[i]!.split("|")[1]!.trim())} |`;
  return lines.join("\n");
}

/** Lessons with only `rows`' tables in play: could-be, allowed-required-agreed and thanks-and-sorry get `edit`. */
function lessonsWith(edit: Partial<Record<string, (md: string) => string>>): ClaritishLessonPage[] {
  return realLessons.map((l) => ({ ...l, markdown: (edit[l.page] ?? ((md: string) => md))(l.markdown) }));
}

const cellOf = (first: string) => {
  const row = keywordFor(rows, first.replaceAll("`", ""));
  return row && rows.some((r) => r.forms.includes(first.replaceAll("`", ""))) ? keywordCell(row) : "";
};
const good = {
  "could-be.md": (md: string) => addColumn(md, "| Drop-in | Meaning |", cellOf),
  "allowed-required-agreed.md": (md: string) => addColumn(md, "| Drop-in | What was said |", cellOf),
  "thanks-and-sorry.md": (md: string) => addColumn(md, "| Sake | Need |", cellOf),
};

describe("Claritish keyword file", () => {
  it("parses quoted cells and space-separated forms", () => {
    assert.deepEqual(rows[0], { forms: ["thomam"], keyword: "oh, Mom", scene: "oh, Mom, it could be, I'm only guessing", line: 2 });
    assert.deepEqual(rows[1]!.forms, ["hwuvam", "hwuvum", "hwuvom"]);
    assert.throws(() => parseClaritishKeywords("form,keyword,scene\n"), /header/);
  });

  it("keys a form in a row and its ending variants, and nothing else", () => {
    assert.equal(keywordFor(rows, "thomam"), rows[0]);
    assert.equal(keywordFor(rows, "thomal"), rows[0]);
    assert.equal(keywordFor(rows, "hwuvur"), rows[1]);
    assert.equal(keywordFor(rows, "thogem"), undefined);
    assert.equal(keywordCell(rows[0]!), "*oh, Mom*: oh, Mom, it could be, I'm only guessing");
  });

  it("reads a stem between the frame and the vowel + ending, and a sake whole", () => {
    assert.deepEqual(["hwuvam", "hwuvum", "thevum", "howam", "una"].map(keywordStem), ["uv", "uv", "ev", "ow", "una"]);
  });

  it("passes the real sheet, and flags an off-sheet form, a mixed stem, a repeat and an empty cell", () => {
    assert.deepEqual(keywordFileProblems(rows, sheet), []);
    const bad = parseClaritishKeywords(`${CSV}thomazz,zz,zz scene
thogem thugem,"Oh, MOM!",a scene
uwa,,"Oh mom, it could be; I'm only guessing"
`);
    const problems = keywordFileProblems(bad, sheet).join("\n");
    assert.match(problems, /:5: `thomazz` is not on the cheat sheet/);
    assert.match(problems, /:6: forms differ in stem/);
    assert.match(problems, /:6: keyword "Oh, MOM!" repeats line 2/);
    assert.match(problems, /:7: empty keyword cell/);
    assert.match(problems, /:7: scene .* repeats line 2/);
  });
});

describe("Claritish keyword lesson tables", () => {
  it("passes when each keyed lesson's forms table has the column with the exact cells", () => {
    assert.deepEqual(lessonTableProblems(rows, sheet, lessonsWith(good)), []);
  });

  it("asks for the column where a keyed form's flashcard is filed", () => {
    const problems = lessonTableProblems(rows, sheet, realLessons);
    assert.equal(problems.length, 3);
    assert.match(problems.join("\n"), /could-be\.md table .*needs a last column `Sounds like`/);
  });

  it("flags a wrong cell, a cell on an unkeyed row, and the column on another lesson's table", () => {
    const edited = lessonsWith({
      ...good,
      "could-be.md": (md) => addColumn(md, "| Drop-in | Meaning |", (f) => (f === "`thomam`" ? "*oh, Mom*: a guess" : f === "`thomal`" ? keywordCell(rows[0]!) : "")),
      "thanks-and-sorry.md": (md) => addColumn(md, "| Sake | Need |", (f) => (f === "`uda`" ? "*ooh, nah*: no" : cellOf(f))),
      "how-you-know.md": (md) => addColumn(md, "| Drop-in | Channel |", () => ""),
    });
    const problems = lessonTableProblems(rows, sheet, edited).join("\n");
    assert.match(problems, /could-be\.md .* row `thomam`: Sounds like cell is "\*oh, Mom\*: a guess"/);
    assert.doesNotMatch(problems, /row `thomal`/, "an ending variant's row may carry its stem's cell");
    assert.match(problems, /thanks-and-sorry\.md .* row `uda`: Sounds like cell should be empty/);
    assert.match(problems, /how-you-know\.md .*has a Sounds like column, but no keyed form/);
    assert.equal(problems.split("\n").length, 3);
  });

  it("leaves a letters table's own Sounds like column alone", () => {
    const md = realLessons.find((l) => l.page === "could-be.md")!.markdown;
    assert.match(md, /\| Letter \| Sounds like \|/);
    assert.doesNotMatch(lessonTableProblems(rows, sheet, lessonsWith(good)).join("\n"), /Letter/);
  });
});

describe("Claritish keyword retie", () => {
  it("respells the forms column only, keeping every other byte", () => {
    const { text, changes } = respellKeywordForms(CSV, (form) => form.replace(/^hwuv/, "hwiv"));
    assert.equal(text, CSV.replace("hwuvam hwuvum hwuvom", "hwivam hwivum hwivom"));
    assert.deepEqual(changes.map((c) => [c.line, c.from, c.to]), [[3, "hwuvam", "hwivam"], [3, "hwuvum", "hwivum"], [3, "hwuvom", "hwivom"]]);
    assert.equal(respellKeywordForms(CSV, (f) => f).text, CSV);
  });
});
