import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { keywordCell, keywordFileProblems, keywordFor, keywordStem, lessonTableProblems, parseClaritishKeywords, respellKeywordForms, SOUNDS_LIKE } from "./claritish-keywords.js";
import type { ClaritishLessonPage } from "./flashcards-claritish.js";
import { ab } from "./ageben-marks.js";

const CSV = ab(`forms,keyword,scene
thomam,"oh, Mom","oh, Mom, it could be, I'm only guessing"
hwuvam hwuvum hwuvom,who've,"who've got the say over this: they allow it, forbid it or require it"
una,"ooh, nah","you turn it down, because the choice is yours"
`, "thomam", "hwuvam hwuvum hwuvom");
const rows = parseClaritishKeywords(CSV);

// Fixtures only, so the real pages' own Sounds like columns never reach these tests.
const sheet = ab("| Drop-in | Form |\n|---|---|\n| could be | `thomam` |\n| live | `thugem` |\n| allowed | `hwuvam` `hwuvum` `hwuvom` |\n| sakes | `una` `uda` `uwa` |\n");
const lesson = (page: string, markdown: string): ClaritishLessonPage => ({ title: page, slug: page.replace(/\.md$/, ""), page, markdown });
const fixtureLessons: ClaritishLessonPage[] = [
  lesson("could-be.md", ab("# How sure are you?\n\n| Drop-in | Meaning |\n|---|---|\n| `thomal` | could be, and I'll find out |\n| `thomam` | could be (the default) |\n| `thomar` | could be, who knows |\n\n| Letter | Sounds like |\n|---|---|\n| `o` | *no*, without the glide |\n")),
  lesson("how-you-know.md", ab("# How do you know?\n\n| Drop-in | Channel |\n|---|---|\n| `thugem` | live |\n| `thevum` | memory |\n")),
  lesson("thanks-and-sorry.md", "# Thanks and sorry\n\n| Sake | Need |\n|---|---|\n| `una` | autonomy |\n| `uda` | relatedness |\n"),
  lesson("allowed-required-agreed.md", ab("# Allowed and required\n\n| Drop-in | What was said |\n|---|---|\n| `hwuvam` | someone allows the act |\n| `hwuvum` | someone forbids the act |\n| `hwuvom` | someone requires the act |\n| `hwudam` | the person it's done to agreed |\n")),
];
/** Each flashcard note's form and its lesson page, as `noteLessons` reads them off the sheet. */
const lessonOf = new Map(
  Object.entries({
    "could-be.md": [ab("thomal"), ab("thomam"), ab("thomar")],
    "how-you-know.md": [ab("thugem"), ab("thevum")],
    "thanks-and-sorry.md": ["una", "uda"],
    "allowed-required-agreed.md": [ab("hwuvam"), ab("hwuvum"), ab("hwuvom"), ab("hwudam")],
  }).flatMap(([page, forms]) => forms.map((form) => [form, page] as const)),
);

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

/** The fixture lessons, each run through its `edit`. */
function lessonsWith(edit: Partial<Record<string, (md: string) => string>>): ClaritishLessonPage[] {
  return fixtureLessons.map((l) => ({ ...l, markdown: (edit[l.page] ?? ((md: string) => md))(l.markdown) }));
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
    assert.deepEqual(rows[0], { forms: [ab("thomam")], keyword: "oh, Mom", scene: "oh, Mom, it could be, I'm only guessing", line: 2 });
    assert.deepEqual(rows[1]!.forms, [ab("hwuvam"), ab("hwuvum"), ab("hwuvom")]);
    assert.throws(() => parseClaritishKeywords("form,keyword,scene\n"), /header/);
  });

  it("keys a form in a row and its ending variants, and nothing else", () => {
    assert.equal(keywordFor(rows, ab("thomam")), rows[0]);
    assert.equal(keywordFor(rows, ab("thomal")), rows[0]);
    assert.equal(keywordFor(rows, ab("hwuvur")), rows[1]);
    assert.equal(keywordFor(rows, ab("thogem")), undefined);
    assert.equal(keywordCell(rows[0]!), "*oh, Mom*: oh, Mom, it could be, I'm only guessing");
  });

  it("reads a stem between the frame and the vowel + ending, and a sake whole", () => {
    assert.deepEqual([ab("hwuvam"), ab("hwuvum"), ab("thevum"), ab("howam"), "una"].map(keywordStem), ["uv", "uv", "ev", "ow", "una"]);
  });

  it("passes forms on the sheet, and flags an off-sheet form, a mixed stem, a repeat and an empty cell", () => {
    assert.deepEqual(keywordFileProblems(rows, sheet), []);
    const bad = parseClaritishKeywords(ab(`${CSV}thomazz,zz,zz scene
thogem thugem,"Oh, MOM!",a scene
uwa,,"Oh mom, it could be; I'm only guessing"
`, "thogem thugem"));
    assert.deepEqual(keywordFileProblems(bad, sheet), [
      "claritish-keywords.csv:5: `thomazz` is not on the cheat sheet",
      ab("claritish-keywords.csv:6: `thogem` is not on the cheat sheet"),
      "claritish-keywords.csv:6: forms differ in stem (og, ug); one row is one stem",
      'claritish-keywords.csv:6: keyword "Oh, MOM!" repeats line 2',
      "claritish-keywords.csv:7: empty keyword cell",
      `claritish-keywords.csv:7: scene "Oh mom, it could be; I'm only guessing" repeats line 2`,
    ]);
  });
});

describe("Claritish keyword lesson tables", () => {
  it("passes when each keyed lesson's forms table has the column with the exact cells", () => {
    assert.deepEqual(lessonTableProblems(rows, lessonOf, lessonsWith(good)), []);
  });

  it("asks for the column where a keyed form's flashcard is filed", () => {
    const problems = lessonTableProblems(rows, lessonOf, fixtureLessons);
    assert.equal(problems.length, 3);
    assert.match(problems.join("\n"), /could-be\.md table .*needs a last column `Sounds like`/);
  });

  it("flags a wrong cell, a cell on an unkeyed row, and the column on another lesson's table", () => {
    const edited = lessonsWith({
      ...good,
      "could-be.md": (md) => addColumn(md, "| Drop-in | Meaning |", (f) => (f === ab("`thomam`") ? "*oh, Mom*: a guess" : f === ab("`thomal`") ? keywordCell(rows[0]!) : "")),
      "thanks-and-sorry.md": (md) => addColumn(md, "| Sake | Need |", (f) => (f === "`uda`" ? "*ooh, nah*: no" : cellOf(f))),
      "how-you-know.md": (md) => addColumn(md, "| Drop-in | Channel |", () => ""),
    });
    const problems = lessonTableProblems(rows, lessonOf, edited).join("\n");
    assert.match(problems, ab(/could-be\.md .* row `thomam`: Sounds like cell is "\*oh, Mom\*: a guess"/));
    assert.doesNotMatch(problems, ab(/row `thomal`/), "an ending variant's row may carry its stem's cell");
    assert.match(problems, /thanks-and-sorry\.md .* row `uda`: Sounds like cell should be empty/);
    assert.match(problems, /how-you-know\.md .*has a Sounds like column, but no keyed form/);
    assert.equal(problems.split("\n").length, 3);
  });
});

describe("Claritish keyword retie", () => {
  it("respells the forms column only, keeping every other byte", () => {
    const { text, changes } = respellKeywordForms(CSV, (form) => form.replace(/^hwuv/, "hwiv"));
    assert.equal(text, CSV.replace(ab("hwuvam hwuvum hwuvom"), "hwivam hwivum hwivom"));
    assert.deepEqual(changes.map((c) => [c.line, c.from, c.to]), [[3, ab("hwuvam"), "hwivam"], [3, ab("hwuvum"), "hwivum"], [3, ab("hwuvom"), "hwivom"]]);
    assert.equal(respellKeywordForms(CSV, (f) => f).text, CSV);
  });
});
