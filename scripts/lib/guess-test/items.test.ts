import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, it } from "node:test";

import { REPO_ROOT } from "../../../src/repo-paths.ts";
import { AUDIT_ITEMS, auditIdeas, coverageProblems, formRuns, itemsFileProblems, readItems, reportIdeas, withGap, type IdeaRef, type ItemsFile } from "./items.ts";
import { ab } from "../../../src/ageben-marks.js";

const file = JSON.parse(readFileSync(join(REPO_ROOT, AUDIT_ITEMS), "utf8")) as ItemsFile;

describe("the audit's items file", () => {
  it("holds an item, or a reason for none, for each strong and possible idea of the tables", () => {
    const ideas = auditIdeas();
    assert.ok(ideas.filter((i) => i.rating === "strong").length > 300, "the reports' tables are read");
    assert.deepEqual(coverageProblems(file, ideas), []);
  });

  it("has each form in its sentence, and every field filled", () => {
    assert.deepEqual(itemsFileProblems(file), []);
  });

  it("keeps a weak idea only for the shortlist", () => {
    const weak = file.items.filter((i) => i.rating === "weak");
    assert.equal(weak.length, 12);
    assert.ok(weak.every((i) => i.shortlist));
    assert.equal(readItems(join(REPO_ROOT, AUDIT_ITEMS)).filter((i) => i.from.kind === "proposed" && i.from.shortlist).length, 36);
  });
});

describe("items", () => {
  it("finds a form as whole words and opens a gap at each", () => {
    assert.equal(formRuns(ab("zalazun vwuverx."), ab("vwuver")).length, 0);
    assert.equal(withGap({ sentence: ab("zazozon valamal. zalazun vwuver."), form: ab("vwuver") }, "____"), ab("zazozon valamal. zalazun ____."));
    assert.equal(withGap({ sentence: ab("yal yal. yel xan."), form: ab("yel xan") }, "____"), ab("yal yal. ____."));
    assert.equal(withGap({ sentence: ab("zahelan vevuyol th+110."), form: "th+110" }, "____"), ab("zahelan vevuyol ____."));
  });

  it("names what the file and the tables disagree on", () => {
    const ideas = reportIdeas("r.md", "| Form | Proposed meaning | Rating |\n|---|---|---|\n| `a` | *x* | strong |\n| `b` | *y* | weak |\n| `c` | *z* | none |\n| `d` | *w* | possible |\n");
    assert.deepEqual(ideas.map((i) => i.row), ["`a`", "`b`", "`d`"]);
    const ref = (row: string, rating: IdeaRef["rating"]): IdeaRef => ({ report: "r.md", row, rating });
    const got = coverageProblems({ items: [], none: [{ ...ref("`a`", "strong"), reason: "no sentence shows it" }, { ...ref("`e`", "strong"), reason: "?" }] }, ideas);
    assert.deepEqual(got, ["r.md `d` (possible): 0 entries for 1 row(s)", "r.md `e` (strong): no such row in the reports"]);
  });

  it("names an entry with an empty field or a form its sentence lacks", () => {
    const item = { report: "r.md", row: "`a`", rating: "strong" as const, form: ab("vwuver"), sentence: ab("zalazun vezuvel."), english: ab("Alazun sleeps.", "Alazun"), meaning: "", spellings: [] };
    assert.equal(itemsFileProblems({ items: [item], none: [{ report: "r.md", row: "`b`", rating: "possible", reason: " " }] }).length, 4);
  });

  it("names a mark with no section to it, and a section with no mark", () => {
    const item = { report: "r.md", row: "`a`", rating: "strong" as const, form: ab("yol"), sentence: ab("yol."), english: "Do it.", meaning: "do it", spellings: [ab("yol")] };
    const problems = (mark: { taughtElsewhere?: true; section?: string }) => itemsFileProblems({ items: [{ ...item, ...mark }], none: [] }).length;
    assert.deepEqual([problems({ taughtElsewhere: true, section: "x.md#one" }), problems({ taughtElsewhere: true }), problems({ taughtElsewhere: true, section: "x.md" }), problems({ section: "x.md#one" })], [0, 1, 1, 1]);
  });
});
