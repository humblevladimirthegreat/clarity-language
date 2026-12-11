import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { tokensOf } from "../outline.ts";
import { type ProcedurePage, type Selection, isSelectionError, joinSelections, leftOut, matchSections, pageLoads, parsePage, selectIds, selectTasks } from "./procedure-sections.ts";

const PAGE = [
  "# Page",
  "",
  "Lead words.",
  "",
  "| Task | When |",
  "|------|------|",
  "| `write` | You write a thing. |",
  "| `sort` | You sort things. |",
  "",
  "## Steps",
  "",
  "Always do this.",
  "",
  "### Extra",
  "<!-- when: task=sort -->",
  "",
  "Sorting detail of the steps.",
  "",
  "## Writing",
  '<a id="write-it"></a>',
  "<!-- when: task=write; edits=docs/things/**; runs=things -->",
  "",
  "How to write.",
  "",
  "```sh",
  "## not a heading",
  "<!-- when: task=nothing -->",
  "```",
  "",
  "### Fields",
  "",
  "Field rules.",
  "",
  "### Order",
  "<!-- when: task=sort, write -->",
  "",
  "Order rules.",
  "",
  "## Tools",
  "<!-- when: runs=sorter -->",
  "",
  "Tool notes.",
  "",
].join("\n");

const page = parsePage("docs/meta/procedures/things.md", PAGE);
const section = (heading: string, of: ProcedurePage = page) => of.sections.find((s) => s.heading === heading)!;
const lineOf = (text: string): number => PAGE.split("\n").indexOf(text) + 1;
const sound = (result: ReturnType<typeof selectTasks>): Selection => {
  assert.ok(!isSelectionError(result), "error" in result ? result.error : "");
  return result as Selection;
};
/** A page with one section whose heading carries `tagLine`. */
const tagged = (tagLine: string) => parsePage("p.md", ["# P", "", "## One", tagLine, "", "Text.", ""].join("\n"));

describe("parsePage", () => {
  it("reads the task table's rows from the lead", () => {
    assert.deepEqual(page.tasks, [
      { name: "write", words: "You write a thing.", line: lineOf("| `write` | You write a thing. |") },
      { name: "sort", words: "You sort things.", line: lineOf("| `sort` | You sort things. |") },
    ]);
    assert.deepEqual(page.taskTable, { start: 5, end: 8 });
    assert.equal(page.leadEnd, 9);
    assert.equal(page.tagged, true);
    assert.equal(page.tokens, tokensOf(PAGE));
  });

  it("lists each section with its heading, level, id and own line range", () => {
    assert.deepEqual(
      page.sections.map((s) => [s.heading, s.level, s.id, s.start, s.end]),
      [
        ["Steps", 2, "steps", 10, 13],
        ["Extra", 3, "extra", 14, 18],
        ["Writing", 2, "write-it", 19, 29],
        ["Fields", 3, "fields", 30, 33],
        ["Order", 3, "order", 34, 38],
        ["Tools", 2, "tools", 39, 43],
      ],
    );
  });

  it("takes a heading's pinned `{#id}` as its id, and the left-out list names it", () => {
    const pinned = parsePage("p.md", ["# P", "", "## Translating to English {#translating}", "", "Text.", "", "## Other", "", "More.", ""].join("\n"));
    assert.deepEqual(
      pinned.sections.map((s) => [s.heading, s.id]),
      [
        ["Translating to English", "translating"],
        ["Other", "other"],
      ],
    );
    assert.deepEqual(
      leftOut(pinned, sound(selectIds(pinned, ["other"]))).map((entry) => entry.id),
      ["translating"],
    );
  });

  it("reads a tag under an `<a id>` line and one directly under a heading", () => {
    assert.deepEqual(section("Writing").tag, { line: 21, task: ["write"], edits: ["docs/things/**"], runs: ["things"] });
    assert.deepEqual(section("Tools").tag, { line: 40, task: [], edits: [], runs: ["sorter"] });
    assert.deepEqual(page.problems, []);
  });

  it("gives a subsection its parent's tag unless it has its own", () => {
    assert.equal(section("Fields").tag, null);
    assert.deepEqual(section("Fields").effective, section("Writing").tag);
    assert.deepEqual(section("Order").effective?.task, ["sort", "write"]);
  });

  it("keeps a tagged subsection of a core section out of the core", () => {
    assert.equal(section("Steps").effective, null);
    assert.deepEqual(section("Extra").effective?.task, ["sort"]);
    assert.equal(section("Extra").parent, page.sections.indexOf(section("Steps")));
  });

  it("reads no heading and no tag inside a fence", () => {
    assert.equal(page.sections.some((s) => s.heading === "not a heading"), false);
    assert.equal(section("Writing").end, lineOf("### Fields") - 1);
  });

  it("sizes a section by its own lines without the tag line", () => {
    assert.equal(section("Extra").tokens, tokensOf(["### Extra", "", "Sorting detail of the steps.", ""].join("\n")));
  });

  it("calls a page with no task table and no tag untagged, and a tag inside inline code no tag", () => {
    const plain = parsePage("p.md", "# P\n\nWrite `<!-- when: task=a -->` under a heading.\n\n## One\n\nText.\n");
    assert.equal(plain.tagged, false);
    assert.deepEqual(plain.problems, []);
    assert.deepEqual(plain.tasks, []);
  });
});

describe("tag problems", () => {
  const kinds = (p: ProcedurePage) => p.problems.map((problem) => [problem.line, problem.kind]);

  it("reports a tag that is not directly under a heading or its `<a id>` line", () => {
    const apart = parsePage("p.md", ["# P", "<!-- when: task=a -->", "", "## One", "", "<!-- when: task=a -->", "", "Text.", "<!-- when: task=a -->", ""].join("\n"));
    assert.deepEqual(kinds(apart), [[2, "place"], [6, "place"], [9, "place"]]);
    assert.equal(apart.sections[0]!.tag, null);
    assert.equal(apart.tagged, true);
  });

  it("reports a tag under a second `<a id>` line, and one that shares its line", () => {
    const two = parsePage("p.md", ["## One", '<a id="a"></a>', '<a id="b"></a>', "<!-- when: task=a -->", ""].join("\n"));
    assert.deepEqual(kinds(two), [[4, "place"]]);
    assert.deepEqual(kinds(tagged("<!-- when: task=a --> and more")), [[4, "place"]]);
  });

  it("reports an unknown key and keeps the sound ones", () => {
    const p = tagged("<!-- when: task=a; reads=b -->");
    assert.deepEqual(kinds(p), [[4, "key"]]);
    assert.match(p.problems[0]!.message, /`reads`.*task, edits, runs/);
    assert.deepEqual(p.sections[0]!.tag, { line: 4, task: ["a"], edits: [], runs: [] });
  });

  it("reports a repeated key and keeps its first values", () => {
    const p = tagged("<!-- when: task=a; task=b -->");
    assert.deepEqual(kinds(p), [[4, "repeat"]]);
    assert.deepEqual(p.sections[0]!.tag?.task, ["a"]);
  });

  it("reports an empty value, a key with no value and an empty part", () => {
    assert.deepEqual(kinds(tagged("<!-- when: task=a, ,b -->")), [[4, "empty"]]);
    assert.deepEqual(tagged("<!-- when: task=a, ,b -->").sections[0]!.tag?.task, ["a", "b"]);
    assert.deepEqual(kinds(tagged("<!-- when: runs= -->")), [[4, "empty"]]);
    assert.deepEqual(kinds(tagged("<!-- when: runs -->")), [[4, "empty"]]);
    assert.deepEqual(kinds(tagged("<!-- when: task=a; -->")), [[4, "empty"]]);
  });

  it("still counts a section whose tag has only problems as tagged, not core", () => {
    const p = tagged("<!-- when: reads=b -->");
    assert.notEqual(p.sections[0]!.effective, null);
    assert.deepEqual(sound(selectTasks(p, [])).lines, ["# P"]);
  });
});

describe("selectTasks", () => {
  it("prints the core and the tasks' sections in page order, without the task table and the tag lines", () => {
    assert.deepEqual(sound(selectTasks(page, ["write"])).lines, [
      "# Page",
      "",
      "Lead words.",
      "",
      "## Steps",
      "",
      "Always do this.",
      "",
      "## Writing",
      '<a id="write-it"></a>',
      "",
      "How to write.",
      "",
      "```sh",
      "## not a heading",
      "<!-- when: task=nothing -->",
      "```",
      "",
      "### Fields",
      "",
      "Field rules.",
      "",
      "### Order",
      "",
      "Order rules.",
    ]);
  });

  it("prints a tagged subsection without its untagged-for-the-task parent", () => {
    const sort = sound(selectTasks(page, ["sort"]));
    assert.deepEqual(sort.lines.filter((line) => line.startsWith("#")), ["# Page", "## Steps", "### Extra", "### Order"]);
    assert.deepEqual(sort.printed.map((k) => page.sections[k]!.heading), ["Steps", "Extra", "Order"]);
  });

  it("prints the core alone for no task, and the union for two", () => {
    assert.deepEqual(sound(selectTasks(page, [])).printed.map((k) => page.sections[k]!.heading), ["Steps"]);
    assert.deepEqual(sound(selectTasks(page, ["sort", "write"])).printed.map((k) => page.sections[k]!.heading), ["Steps", "Extra", "Writing", "Fields", "Order"]);
  });

  it("with `core: false` leaves out the lead and the untagged sections, which the left-out list then names", () => {
    const sort = sound(selectTasks(page, ["sort"], { core: false }));
    assert.deepEqual(sort.lines.filter((line) => line.startsWith("#")), ["### Extra", "### Order"]);
    assert.equal(sort.lines.includes("Lead words."), false);
    assert.deepEqual(sort.printed.map((k) => page.sections[k]!.heading), ["Extra", "Order"]);
    assert.deepEqual(
      leftOut(page, sort).map((entry) => entry.id),
      ["steps", "write-it", "fields", "tools"],
    );
  });

  it("fails on an unknown task with the declared names", () => {
    const result = selectTasks(page, ["write", "wash"]);
    assert.ok(isSelectionError(result));
    assert.deepEqual(result.valid, ["write", "sort"]);
    assert.match(result.error, /things\.md: unknown task wash; its tasks are write, sort/);
  });
});

describe("selectIds", () => {
  it("prints a section named by its `<a id>` with its subsections", () => {
    const writing = sound(selectIds(page, ["write-it"]));
    assert.equal(writing.lines[0], "## Writing");
    assert.equal(writing.lines.at(-1), "Order rules.");
    assert.equal(writing.lines.includes("<!-- when: task=sort, write -->"), false);
    assert.deepEqual(writing.printed.map((k) => page.sections[k]!.heading), ["Writing", "Fields", "Order"]);
  });

  it("prints sections named by slug in page order, a blank line between two that were apart", () => {
    assert.deepEqual(sound(selectIds(page, ["tools", "extra"])).lines, ["### Extra", "", "Sorting detail of the steps.", "", "## Tools", "", "Tool notes."]);
  });

  it("takes an `<a id>` over an earlier heading whose slug spells the same id", () => {
    const twice = parsePage("p.md", ["# P", "", "## One", "", "### Tools", '<a id="one-tools"></a>', "", "The first.", "", "## Tools", '<a id="tools"></a>', "", "The second."].join("\n"));
    assert.deepEqual(sound(selectIds(twice, ["tools"])).lines, ["## Tools", '<a id="tools"></a>', "", "The second."]);
    assert.equal(sound(selectIds(twice, ["one-tools"])).lines[0], "### Tools");
  });

  it("fails on an unknown id with the page's section ids", () => {
    const result = selectIds(page, ["tools", "nowhere"]);
    assert.ok(isSelectionError(result));
    assert.deepEqual(result.valid, ["steps", "extra", "write-it", "fields", "order", "tools"]);
    assert.match(result.error, /no section #nowhere; its sections are #steps, /);
  });
});

describe("matchSections", () => {
  const headings = (selection: Selection) => selection.printed.map((k) => page.sections[k]!.heading);

  it("matches a section whose `edits` glob matches one of the files, with the subsections that take its tag", () => {
    assert.deepEqual(headings(matchSections(page, { edits: ["src/a.ts", "./docs/things/one/a.md"] })), ["Writing", "Fields"]);
    assert.deepEqual(headings(matchSections(page, { edits: ["docs/other/a.md"] })), []);
  });

  it("matches a section whose `runs` names one of the scripts", () => {
    assert.deepEqual(headings(matchSections(page, { runs: ["build", "sorter"] })), ["Tools"]);
    assert.deepEqual(headings(matchSections(page, { edits: ["docs/things/a.md"], runs: ["sorter"] })), ["Writing", "Fields", "Tools"]);
  });

  it("never matches the core", () => {
    const all = matchSections(page, { edits: ["docs/things/a.md"], runs: ["things", "sorter"] });
    assert.equal(headings(all).includes("Steps"), false);
    assert.equal(all.lines.includes("Lead words."), false);
    assert.deepEqual(matchSections(page, {}).lines, []);
  });
});

describe("joinSelections", () => {
  it("joins a task's selection and sections by id into one, in page order, a shared section once", () => {
    const sort = sound(selectTasks(page, ["sort"]));
    const joined = joinSelections(page, [sound(selectIds(page, ["tools", "order"])), sort, matchSections(page, { runs: ["sorter"] })]);
    assert.deepEqual(joined.lines, [...sort.lines, "", "## Tools", "", "Tool notes."]);
    assert.deepEqual(joined.printed.map((k) => page.sections[k]!.heading), ["Steps", "Extra", "Order", "Tools"]);
    assert.equal(joined.tokens, tokensOf(joined.lines.join("\n")));
    assert.deepEqual(joinSelections(page, [joined, sort]).lines, joined.lines);
  });

  it("gives the empty selection for none, and refuses a selection it did not make for the page", () => {
    assert.deepEqual(joinSelections(page, []), { lines: [], printed: [], tokens: 0 });
    assert.throws(() => joinSelections(page, [{ lines: ["## Tools"], printed: [5], tokens: 2 }]), /things\.md: joinSelections takes the selections this module made for the page/);
    assert.throws(() => joinSelections(page, [sound(selectTasks(tagged("<!-- when: task=a -->"), []))]), /joinSelections/);
  });
});

describe("pageLoads", () => {
  it("gives the page's size, the core's and each task's load", () => {
    const core = ["# Page", "", "Lead words.", "", "## Steps", "", "Always do this."];
    const loads = pageLoads(page);
    assert.equal(loads.page, tokensOf(PAGE));
    assert.equal(loads.core, tokensOf(core.join("\n")));
    assert.deepEqual(loads.tasks.map((task) => task.name), ["write", "sort"]);
    assert.equal(loads.tasks[0]!.tokens, sound(selectTasks(page, ["write"])).tokens);
    assert.equal(loads.tasks[1]!.tokens, tokensOf([...core, "", "### Extra", "", "Sorting detail of the steps.", "", "### Order", "", "Order rules."].join("\n")));
    assert.ok(loads.core < loads.tasks[1]!.tokens && loads.tasks[1]!.tokens < loads.tasks[0]!.tokens && loads.tasks[0]!.tokens < loads.page);
  });
});

describe("leftOut", () => {
  it("lists a section left out with all its subsections as one entry of their summed size", () => {
    const sum = section("Writing").tokens + section("Fields").tokens + section("Order").tokens;
    assert.deepEqual(leftOut(page, sound(selectIds(page, ["steps"]))), [
      { heading: "Writing", id: "write-it", tokens: sum },
      { heading: "Tools", id: "tools", tokens: section("Tools").tokens },
    ]);
  });

  it("lists a single subsection left out of a printed section", () => {
    assert.deepEqual(leftOut(page, sound(selectTasks(page, ["write"]))), [
      { heading: "Extra", id: "extra", tokens: section("Extra").tokens },
      { heading: "Tools", id: "tools", tokens: section("Tools").tokens },
    ]);
  });

  it("lists a section left out while a subsection is printed by its own lines, and its other subsections apart", () => {
    assert.deepEqual(leftOut(page, sound(selectTasks(page, ["sort"]))), [
      { heading: "Writing", id: "write-it", tokens: section("Writing").tokens },
      { heading: "Fields", id: "fields", tokens: section("Fields").tokens },
      { heading: "Tools", id: "tools", tokens: section("Tools").tokens },
    ]);
  });

  it("lists nothing when every section is printed", () => {
    assert.deepEqual(leftOut(page, sound(selectIds(page, ["page"]))), []);
  });
});
