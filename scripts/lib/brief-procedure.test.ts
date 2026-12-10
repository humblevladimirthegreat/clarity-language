import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { after, describe, it } from "node:test";

import { tokensOf } from "../outline.ts";
import { NO_PROCEDURE, PROCEDURE_OPENER, PROCEDURE_WARN_TOKENS, type UnitMatch, agentCites, procedurePart, procedureWarning } from "./brief-procedure.ts";

const THINGS = [
  "# Things",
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
  "## Writing",
  '<a id="write-it"></a>',
  "<!-- when: task=write; edits=docs/things/** -->",
  "",
  "How to write.",
  "",
  "### Fields",
  "",
  "Field rules.",
  "",
  "## Sorting",
  "<!-- when: task=sort; runs=sorter -->",
  "",
  "How to sort.",
  "",
].join("\n");

/** No task table and no tag; its first section holds a fence with a line that looks like a heading. */
const PLAIN = ["# Plain", "", "## One", "", "Text.", "", "```sh", "## not a heading", "```", "", "###### Deep", "", "Deep text.", "", "## Two", "", "More.", ""].join("\n");

const THINGS_FILE = "docs/meta/procedures/things.md";
const PLAIN_FILE = "docs/meta/plain.md";
const GUIDE_FILE = "docs/guide/else.md";

const root = mkdtempSync(join(tmpdir(), "brief-procedure-"));
after(() => rmSync(root, { recursive: true, force: true }));
const pages: Record<string, string> = {
  [THINGS_FILE]: THINGS,
  [PLAIN_FILE]: PLAIN,
  "docs/meta/a/twice.md": "# Twice\n",
  "docs/meta/b/twice.md": "# Twice\n",
  [GUIDE_FILE]: "# Else\n\n## Part\n\nWords.\n",
  "docs/things/deep/a.md": "A thing.\n",
};
for (const [file, text] of Object.entries(pages)) {
  mkdirSync(dirname(join(root, file)), { recursive: true });
  writeFileSync(join(root, file), text);
}
// A checkout that tracks the pages, which the matched sections are read from; `docs/empty/` holds no tracked file.
mkdirSync(join(root, "docs/empty"));
spawnSync("git", ["init", "--quiet", "-b", "main"], { cwd: root });
spawnSync("git", ["add", "--all"], { cwd: root });
writeFileSync(join(root, "docs/empty/untracked.md"), "Not tracked.\n");

const PLAN_DIR = "docs/plans/active";
const agent = (rest: string): string => `Agent \`worker\`, \`model: opus\`, effort \`high\`. ${rest}`;
const cites = (rest: string) => agentCites(agent(rest), PLAN_DIR, root);
const part = (rest: string, wt: string | null = null, unit?: UnitMatch) => procedurePart(agent(rest), PLAN_DIR, wt, root, unit);
const NO_MATCH: UnitMatch = { edits: [], runs: [] };
const size = (...lines: string[]): number => tokensOf(lines.join("\n"));

const STEPS = ["## Steps", "", "Always do this."];
const WRITING = ["## Writing", '<a id="write-it"></a>', "", "How to write.", "", "### Fields", "", "Field rules."];
const SORTING = ["## Sorting", "", "How to sort."];
const SORTING_SIZE = size(...SORTING, "");
const WRITING_SIZE = size("## Writing", '<a id="write-it"></a>', "", "How to write.", "") + size("### Fields", "", "Field rules.", "");
const pull = (page: string): string => `read one with \`npm run -s procedure -- ${page}#ID\``;
/** A block's first line. */
const head = (file: string, what: string, lines: string[], text: string): string => `${file}: ${what}, ~${size(...lines)}t of ~${tokensOf(text)}t`;

describe("agentCites", () => {
  it("reads a page with its tasks, and sections by id on one page or more", () => {
    assert.deepEqual(cites("Procedure: `things write sort`; `things#steps plain#one`; `docs/meta/plain.md#two`."), [
      { kind: "tasks", span: "things write sort", file: THINGS_FILE, tasks: ["write", "sort"] },
      {
        kind: "ids",
        span: "things#steps plain#one",
        ids: [
          { word: "things#steps", file: THINGS_FILE, id: "steps" },
          { word: "plain#one", file: PLAIN_FILE, id: "one" },
        ],
      },
      { kind: "ids", span: "docs/meta/plain.md#two", ids: [{ word: "docs/meta/plain.md#two", file: PLAIN_FILE, id: "two" }] },
    ]);
  });

  it("leaves alone a span whose first word names no meta page, and every span before the effort sentence", () => {
    const rest = "Procedure: *no procedure*; for a big item, `npm run -s procedure -- things write`; `src/a.ts`, `nowhere.md`, `twice.md`, `nowhere#steps` and `docs/guide/else.md`.";
    assert.deepEqual(cites(rest), []);
    assert.deepEqual(agentCites("Agent `things write`, `model: opus`, effort `high`.", PLAN_DIR, root), []);
  });

  it("reads the old shape: a link with an anchor is an id cite, and a page alone is a bare page with the words after it", () => {
    const rest = "Procedure: [things](../../meta/procedures/things.md#write-it) (*Writing*), `plain.md` (*One*, *Two*) and [the page](../../meta/procedures/things.md), *Steps*; `things`.";
    assert.deepEqual(cites(rest), [
      { kind: "ids", span: "../../meta/procedures/things.md#write-it", ids: [{ word: "../../meta/procedures/things.md#write-it", file: THINGS_FILE, id: "write-it" }] },
      { kind: "bare", span: "plain.md", file: PLAIN_FILE, what: "*One*, *Two*" },
      { kind: "bare", span: "../../meta/procedures/things.md", file: THINGS_FILE, what: "*Steps*" },
      { kind: "bare", span: "things", file: THINGS_FILE, what: "" },
    ]);
  });

  it("reads a link to a page that is no meta page as a bare page, its anchor kept as the words after it", () => {
    assert.deepEqual(cites("Procedure: [else](../../guide/else.md#part) and [else](../../guide/else.md#part), step 2."), [
      { kind: "bare", span: "../../guide/else.md#part", file: GUIDE_FILE, what: "`#part`" },
      { kind: "bare", span: "../../guide/else.md#part", file: GUIDE_FILE, what: "step 2" },
    ]);
  });

  it("reads a file name with tasks or an id as it reads a bare name, and no span inside a link", () => {
    assert.deepEqual(cites("Procedure: `things.md sort`; `plain.md#one`; [`things write`](../../meta/plain.md#two)."), [
      { kind: "tasks", span: "things.md sort", file: THINGS_FILE, tasks: ["sort"] },
      { kind: "ids", span: "plain.md#one", ids: [{ word: "plain.md#one", file: PLAIN_FILE, id: "one" }] },
      { kind: "ids", span: "../../meta/plain.md#two", ids: [{ word: "../../meta/plain.md#two", file: PLAIN_FILE, id: "two" }] },
    ]);
  });

  it("keeps a cite whose page path is missing, and an id cite's word that is no PAGE#ID", () => {
    assert.deepEqual(cites("Procedure: `docs/meta/gone.md write`; `things#steps sorting gone#x #y`."), [
      { kind: "tasks", span: "docs/meta/gone.md write", file: "docs/meta/gone.md", tasks: ["write"] },
      {
        kind: "ids",
        span: "things#steps sorting gone#x #y",
        ids: [
          { word: "things#steps", file: THINGS_FILE, id: "steps" },
          { word: "sorting", file: "", id: "" },
          { word: "gone#x", file: "docs/meta/gone.md", id: "x" },
          { word: "#y", file: "", id: "" },
        ],
      },
    ]);
  });
});

describe("procedurePart", () => {
  it("is one line when the agent line cites nothing", () => {
    assert.deepEqual(part("Procedure: *no procedure*."), { lines: [NO_PROCEDURE], tokens: 0, blocks: [], missing: [] });
    assert.deepEqual(part(""), { lines: [NO_PROCEDURE], tokens: 0, blocks: [], missing: [] });
    assert.deepEqual(part("Procedure: `nowhere.md`, *Steps*."), { lines: [NO_PROCEDURE], tokens: 0, blocks: [], missing: [] });
  });

  it("prints a task cite as the resolver does, headings one level down, closed by the left-out list", () => {
    const lines = ["# Things", "", ...STEPS, "", ...WRITING];
    assert.deepEqual(part("Procedure: `things write`."), {
      lines: [
        PROCEDURE_OPENER,
        "",
        head(THINGS_FILE, "the core and write", lines, THINGS),
        "",
        "### Things",
        "",
        "### Steps",
        "",
        "Always do this.",
        "",
        "### Writing",
        '<a id="write-it"></a>',
        "",
        "How to write.",
        "",
        "#### Fields",
        "",
        "Field rules.",
        "",
        `${THINGS_FILE}: 1 section left out, ~${SORTING_SIZE}t; ${pull("things")}`,
        `  Sorting  #sorting  ~${SORTING_SIZE}t`,
      ],
      tokens: size(...lines),
      blocks: [{ file: THINGS_FILE, tokens: size(...lines), cited: true, matched: false }],
      missing: [],
    });
  });

  it("prints an id cite of a page with no task table, and shifts no line of a fence and no heading past level 6", () => {
    const one = ["## One", "", "Text.", "", "```sh", "## not a heading", "```", "", "###### Deep", "", "Deep text."];
    const two = size("## Two", "", "More.", "");
    assert.deepEqual(part("Procedure: `plain#one`.").lines.slice(2), [
      head(PLAIN_FILE, "#one", one, PLAIN),
      "",
      "### One",
      "",
      "Text.",
      "",
      "```sh",
      "## not a heading",
      "```",
      "",
      "###### Deep",
      "",
      "Deep text.",
      "",
      `${PLAIN_FILE}: 1 section left out, ~${two}t; ${pull("plain")}`,
      `  Two  #two  ~${two}t`,
    ]);
  });

  it("gives a page cited by task and by id one block that holds each section once", () => {
    const lines = ["# Things", "", ...STEPS, "", ...WRITING, "", ...SORTING];
    const got = part("Procedure: `things sort`; `things#fields things#steps`; [writing](../../meta/procedures/things.md#write-it); `things sort`.");
    assert.equal(got.lines[2], head(THINGS_FILE, "the core and sort, #fields, #steps, #write-it", lines, THINGS));
    assert.deepEqual(got.lines.filter((line) => line.startsWith("#")), ["### Things", "### Steps", "### Writing", "#### Fields", "### Sorting"]);
    assert.equal(got.lines.at(-1), `${THINGS_FILE}: no section left out`);
    assert.equal(got.lines.filter((line) => line.startsWith(`${THINGS_FILE}: `)).length, 2);
    assert.equal(got.tokens, size(...lines));
    assert.deepEqual(got.missing, []);
  });

  it("gives each page a block, in the order the pages are first cited, and sums their sizes", () => {
    const got = part("Procedure: `plain#two things#sorting`; `plain#one`.");
    const heads = got.lines.filter((line) => / of ~\d+t$/.test(line));
    assert.deepEqual(heads.map((line) => line.split(":")[0]), [PLAIN_FILE, THINGS_FILE]);
    assert.match(heads[0]!, /: #two, #one, ~/);
    assert.equal(got.lines[got.lines.indexOf(heads[1]!) - 1], "");
    assert.equal(got.lines[got.lines.indexOf(heads[1]!) - 2], `${PLAIN_FILE}: no section left out`);
    assert.equal(got.tokens, size(...PLAIN.split("\n").slice(2, -1)) + size(...SORTING));
    assert.deepEqual(got.lines.slice(-3), [`${THINGS_FILE}: 2 sections left out, ~${size(...STEPS, "") + WRITING_SIZE}t; ${pull("things")}`, `  Steps  #steps  ~${size(...STEPS, "")}t`, `  Writing  #write-it  ~${WRITING_SIZE}t`]);
  });

  it("gives a bare page one line: the task table's call, or the outline line for a page without one", () => {
    const got = part("Procedure: `things.md` (*Steps*); `plain.md`, *One*; [else](../../guide/else.md#part); [gone](../gone.md).", "/wt/A1");
    assert.deepEqual(got, {
      lines: [
        `- \`${THINGS_FILE}\`, *Steps*: print its task table with \`npm run -s procedure -- things\`, then your task's sections, when the item that needs it starts.`,
        `- \`${PLAIN_FILE}\`, *One*: list its headings with \`npm run -s outline -- <wt>/${PLAIN_FILE}\`, then read only the ranges you need, when the item that needs it starts.`,
        `- \`${GUIDE_FILE}\`, \`#part\`: list its headings with \`npm run -s outline -- <wt>/${GUIDE_FILE}\`, then read only the ranges you need, when the item that needs it starts.`,
        "- `docs/plans/gone.md`: list its headings with `npm run -s outline -- <wt>/docs/plans/gone.md`, then read only the ranges you need, when the item that needs it starts.",
      ],
      tokens: 0,
      blocks: [],
      missing: [],
    });
    assert.match(part("Procedure: `plain.md`.").lines[0]!, /`npm run -s outline -- docs\/meta\/plain\.md`/);
  });

  it("puts the bare pages' lines before the blocks, one line a page, and none for a page that has a block", () => {
    const got = part("Procedure: `things.md`; `plain.md`; `docs/meta/plain.md` (*Two*); `things sort`.");
    assert.equal(got.lines[0], PROCEDURE_OPENER);
    assert.deepEqual(got.lines.slice(1, 4), ["", `- \`${PLAIN_FILE}\`: list its headings with \`npm run -s outline -- ${PLAIN_FILE}\`, then read only the ranges you need, when the item that needs it starts.`, ""]);
    assert.match(got.lines[4]!, /things\.md: the core and sort, ~/);
    assert.equal(got.lines.filter((line) => line.startsWith("- ")).length, 1);
  });

  it("names each cite whose page, task or id does not resolve, and still prints what does", () => {
    const got = part("Procedure: `things write wash dry`; `things#sorting things#nowhere gone#x sorting`; `docs/meta/gone.md`; [gone](../../meta/gone.md#x); `things wash`.");
    assert.deepEqual(got.missing, [
      "things write wash dry: no such task wash, dry",
      "things#sorting things#nowhere gone#x sorting: no such section #nowhere",
      "things#sorting things#nowhere gone#x sorting: no such page docs/meta/gone.md",
      "things#sorting things#nowhere gone#x sorting: sorting is no PAGE#ID",
      "docs/meta/gone.md: no such page docs/meta/gone.md",
      "../../meta/gone.md#x: no such page docs/meta/gone.md",
      "things wash: no such task wash",
    ]);
    assert.match(got.lines[2]!, /things\.md: the core and write, #sorting, ~/);
    assert.equal(got.lines.at(-1), `${THINGS_FILE}: no section left out`);
    assert.deepEqual(part("Procedure: `plain one`.").missing, ["plain one: no such task one"]);
    assert.deepEqual(part("Procedure: `plain one`.").lines, [NO_PROCEDURE]);
  });

  it("sizes the part by its sections, which the warning limit is compared with", () => {
    assert.equal(PROCEDURE_WARN_TOKENS, 4000);
    assert.equal(part("Procedure: `things#sorting`.").tokens, size(...SORTING));
  });

  it("warns procedure with each block's size and how it got in, and says to leave a small overrun", () => {
    const block = (file: string, tokens: number, cited: boolean, matched: boolean) => ({ file, tokens, cited, matched });
    const at = (blocks: ReturnType<typeof block>[]) => procedureWarning({ lines: [], tokens: blocks.reduce((n, b) => n + b.tokens, 0), blocks, missing: [] });
    assert.equal(at([block("docs/meta/a.md", 4000, true, false)]), null);
    assert.equal(
      at([block("docs/meta/grammar-docs.md", 1900, true, false), block("docs/meta/cheat-sheets.md", 1436, false, true), block("docs/meta/runs.md", 800, true, true)]),
      "procedure ~4136t, 3% over (grammar-docs ~1900t cited, cheat-sheets ~1436t matched, runs ~800t cited and matched): leave it unless a cite is unneeded",
    );
    assert.equal(at([block("docs/meta/a.md", 4400, true, false)]), "procedure ~4400t, 10% over (a ~4400t cited)");
  });

  it("adds a section matched by edits to its page's block, named after the cited ones, and counts it", () => {
    const lines = [...STEPS, "", ...WRITING];
    const got = part("Procedure: `things#steps`.", null, { edits: ["docs/things/new.md"], runs: ["verify"] });
    assert.equal(got.lines[2], head(THINGS_FILE, "#steps; matched #write-it", lines, THINGS));
    assert.deepEqual(got.lines.filter((line) => line.startsWith("#")), ["### Steps", "### Writing", "#### Fields"]);
    assert.equal(got.tokens, size(...lines));
    assert.deepEqual(got.missing, []);
  });

  it("opens a block for a page only a match names, after the cited pages' blocks", () => {
    const got = part("Procedure: `plain#two`.", null, { edits: [], runs: ["verify", "sorter"] });
    const heads = got.lines.filter((line) => / of ~\d+t$/.test(line));
    assert.deepEqual(heads, [head(PLAIN_FILE, "#two", ["## Two", "", "More."], PLAIN), head(THINGS_FILE, "matched #sorting", SORTING, THINGS)]);
    assert.equal(got.tokens, size("## Two", "", "More.") + size(...SORTING));
    const alone = part("No procedure.", null, { edits: [], runs: ["sorter"] });
    assert.deepEqual(alone.lines.slice(0, 3), [PROCEDURE_OPENER, "", heads[1]]);
    assert.equal(alone.tokens, size(...SORTING));
  });

  it("prints a section both cited and matched once, and names it both ways", () => {
    const lines = ["# Things", "", ...STEPS, "", ...WRITING, "", ...SORTING];
    const got = part("Procedure: `things write`; `things#sorting`.", null, { edits: ["docs/things/a.md"], runs: ["sorter"] });
    assert.equal(got.lines[2], head(THINGS_FILE, "the core and write, #sorting; matched #write-it, #sorting", lines, THINGS));
    assert.equal(got.lines.filter((line) => line === "How to write.").length, 1);
    assert.equal(got.lines.filter((line) => line === "How to sort.").length, 1);
    assert.equal(got.tokens, size(...lines));
  });

  it("matches a folder through the files git tracks under it", () => {
    const matched = (edits: string[]): string[] => part("No procedure.", null, { edits, runs: [] }).lines;
    assert.equal(matched(["docs/things/"])[2], head(THINGS_FILE, "matched #write-it", WRITING, THINGS));
    assert.equal(matched(["docs/things"])[2], matched(["docs/things/"])[2]);
    assert.deepEqual(matched(["docs/empty/"]), [NO_PROCEDURE]);
    assert.deepEqual(matched(["docs/nowhere/"]), [NO_PROCEDURE]);
  });

  it("gives a bare page that has a matched block no line", () => {
    const got = part("Procedure: `things.md` (*Steps*).", null, { edits: ["docs/things/a.md"], runs: [] });
    assert.equal(got.lines.filter((line) => line.startsWith("- ")).length, 0);
    assert.equal(got.lines[2], head(THINGS_FILE, "matched #write-it", WRITING, THINGS));
  });

  it("matches nothing for a unit no tag names, and nothing when no unit is given", () => {
    assert.deepEqual(part("No procedure.", null, NO_MATCH), { lines: [NO_PROCEDURE], tokens: 0, blocks: [], missing: [] });
    assert.deepEqual(part("No procedure.", null, { edits: ["docs/other/a.md", "docs/meta"], runs: ["sort", "verify"] }).lines, [NO_PROCEDURE]);
    assert.deepEqual(part("Procedure: `things sort`.", null, NO_MATCH), part("Procedure: `things sort`."));
    assert.deepEqual(part("No procedure."), { lines: [NO_PROCEDURE], tokens: 0, blocks: [], missing: [] });
  });
});
