import assert from "node:assert/strict";
import { existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join, relative } from "node:path";
import { after, describe, it } from "node:test";

import type { GitRun } from "./lib/git-run.ts";
import { replay } from "./lib/git-replay.ts";
import { PAGES, PLAIN, SCENES, THINGS, THINGS_FILE } from "./lib/git-scenes/procedure.ts";
import { tokensOf } from "./lib/token-estimate.ts";
import { deliver, runProcedure } from "./procedure.ts";

const root = mkdtempSync(join(tmpdir(), "procedure-"));
after(() => rmSync(root, { recursive: true, force: true }));
for (const [file, text] of Object.entries(PAGES)) {
  mkdirSync(dirname(join(root, file)), { recursive: true });
  writeFileSync(join(root, file), text);
}
/** A call that names a page asks git nothing; `--edits` and `--runs` are replayed (`git-scenes/procedure.ts`). */
const noGit: GitRun = () => assert.fail("a call that names a page asks git nothing");
const run = (...args: string[]) => runProcedure(args, root, noGit);
const SORTING = tokensOf(["## Sorting", "", "How to sort.", ""].join("\n"));
const WRITING = tokensOf(["## Writing", '<a id="write-it"></a>', "", "How to write.", ""].join("\n")) + tokensOf(["### Fields", "", "Field rules.", ""].join("\n"));
const STEPS = tokensOf(["## Steps", "", "Always do this.", ""].join("\n"));
const CORE = ["# Things", "", "## Steps", "", "Always do this."];
const WRITE_LINES = [...CORE, "", "## Writing", '<a id="write-it"></a>', "", "How to write.", "", "### Fields", "", "Field rules."];
const TAG_PROBLEM = "docs/meta/other.md:13: unknown tag key `reads`: the keys are task, edits, runs, replaces, adds";
const pull = (page: string): string => `read one with \`npm run -s procedure -- ${page}#ID\``;

describe("procedure PAGE", () => {
  it("prints the page's size, its core's and each task with its load", () => {
    const sort = [...CORE, "", "## Sorting", "", "How to sort."];
    assert.deepEqual(run("things"), {
      lines: [
        `${THINGS_FILE}: ~${tokensOf(THINGS)}t, core ~${tokensOf(CORE.join("\n"))}t, 2 tasks`,
        `  write  ~${tokensOf(WRITE_LINES.join("\n"))}t  You write a thing.`,
        `  sort   ~${tokensOf(sort.join("\n"))}t  You sort things.`,
        "Read a task's sections with `npm run -s procedure -- things TASK…`",
      ],
      errors: [],
      code: 0,
    });
  });

  it("takes a path from the repo root as it takes the bare name", () => {
    assert.deepEqual(run(THINGS_FILE), run("things"));
    assert.deepEqual(run(`./${THINGS_FILE}`), run("things"));
  });

  it("finds a bare name under docs/meta when runner/docs has none, and says a page is not tagged", () => {
    assert.deepEqual(run("plain"), { lines: [`docs/meta/plain.md: not tagged, ~${tokensOf(PLAIN)}t; read it whole, or a section with \`npm run -s procedure -- plain#ID\``], errors: [], code: 0 });
  });

  it("sends tag problems to stderr as file:line: message and goes on", () => {
    const other = run("other");
    assert.deepEqual([other.code, other.lines[0]!.replace(/~\d+t/g, "~Nt"), other.errors], [0, "docs/meta/other.md: ~Nt, core ~Nt, 0 tasks", [TAG_PROBLEM]]);
  });
});

describe("procedure PAGE TASK…", () => {
  it("prints the core and the tasks' sections under a line naming the page, then the left-out list", () => {
    assert.deepEqual(run("things", "write"), {
      lines: [
        `${THINGS_FILE}: the core and write, ~${tokensOf(WRITE_LINES.join("\n"))}t of ~${tokensOf(THINGS)}t`,
        "",
        ...WRITE_LINES,
        "",
        `${THINGS_FILE}: 1 section left out, ~${SORTING}t; ${pull("things")}`,
        `  Sorting  #sorting  ~${SORTING}t`,
      ],
      errors: [],
      code: 0,
    });
  });

  it("says so when the tasks leave no section out", () => {
    const both = run(THINGS_FILE, "write", "sort");
    assert.equal(both.lines.at(-1), `${THINGS_FILE}: no section left out`);
    assert.equal(both.lines.includes("How to sort."), true);
    assert.equal(both.lines.some((line) => line.includes("when:") || line.startsWith("|")), false);
  });

  it("with --no-core prints the tasks' sections alone and lists the core's sections as left out", () => {
    const sort = ["## Sorting", "", "How to sort."];
    assert.deepEqual(run("things", "sort", "--no-core"), {
      lines: [
        `${THINGS_FILE}: sort, ~${tokensOf(sort.join("\n"))}t of ~${tokensOf(THINGS)}t`,
        "",
        ...sort,
        "",
        `${THINGS_FILE}: 2 sections left out, ~${STEPS + WRITING}t; ${pull("things")}`,
        `  Steps  #steps  ~${STEPS}t`,
        `  Writing  #write-it  ~${WRITING}t`,
      ],
      errors: [],
      code: 0,
    });
  });
});

describe("procedure PAGE#ID…", () => {
  it("takes ids on more than one page, each page ending with its own left-out list", () => {
    const { lines, errors, code } = run("things#steps", "docs/meta/other.md#tools", "things#sorting");
    assert.equal(code, 0);
    assert.equal(errors.length, 1);
    const other = lines.findIndex((line) => line.startsWith("docs/meta/other.md: #tools, "));
    assert.match(lines[0]!, /^runner\/docs\/things\.md: #steps, #sorting, ~\d+t of ~\d+t$/);
    assert.deepEqual(lines.slice(other - 3, other), [`${THINGS_FILE}: 1 section left out, ~${WRITING}t; ${pull("things")}`, `  Writing  #write-it  ~${WRITING}t`, ""]);
    assert.deepEqual(lines.slice(other + 2, other + 5), ["## Tools", "", "Tool notes."]);
    assert.match(lines.at(-3)!, /^docs\/meta\/other\.md: 2 sections left out, ~\d+t; read one with `npm run -s procedure -- other#ID`$/);
    assert.deepEqual(lines.slice(-2).map((line) => line.replace(/  ~\d+t$/, "")), ["  Notes  #notes", "  Broken  #broken"]);
  });
});

describe("procedure --edits FILE… --runs SCRIPT…", () => {
  const listed = () => replay(SCENES, "listed").result;

  it("prints the matched sections of every tagged meta page, each under a line naming it and before its left-out list", () => {
    const { lines, code } = listed().both;
    assert.equal(code, 0);
    const heads = lines.filter((line) => /^(?:runner\/)?docs\/\S+\.md: \d+ sections? for these files and scripts, /.test(line));
    assert.deepEqual(heads.map((line) => line.split(":")[0]), ["docs/meta/other.md", THINGS_FILE]);
    assert.equal(lines.includes("Stray notes."), false);
    assert.equal(lines.includes("Always do this."), false);
    assert.equal(lines.includes("Core notes."), false);
    const things = lines.indexOf(heads[1]!);
    assert.match(lines[things - 4]!, /^docs\/meta\/other\.md: 2 sections left out, /);
    assert.deepEqual(lines.slice(things + 2, things + 5), ["## Writing", '<a id="write-it"></a>', ""]);
    assert.deepEqual(lines.slice(-2), [`${THINGS_FILE}: 1 section left out, ~${STEPS}t; ${pull("things")}`, `  Steps  #steps  ~${STEPS}t`]);
  });

  it("matches by a script alone from the meta pages git lists, and reports their tag problems", () => {
    const { lines, errors } = listed().script;
    assert.deepEqual([lines.includes("How to sort."), lines.includes("How to write.")], [true, false]);
    assert.deepEqual(errors, [TAG_PROBLEM]);
  });

  it("reads an untracked meta page beside the tracked ones", () => {
    const { lines, errors } = replay(SCENES, "untracked").result;
    assert.deepEqual(errors, ["docs/meta/untracked.md:13: unknown tag key `reads`: the keys are task, edits, runs, replaces, adds"]);
    const heads = lines.filter((line) => /^(?:runner\/)?docs\/\S+\.md: \d+ sections? for these files and scripts, /.test(line));
    assert.deepEqual(heads.map((line) => line.split(":")[0]), ["docs/meta/untracked.md", THINGS_FILE]);
  });

  it("prints one line when nothing matches", () => {
    assert.deepEqual(listed().none.lines, ["No tagged section's `edits` or `runs` matches these files and scripts"]);
  });
});

describe("procedure: calls it refuses", () => {
  it("exits 2 on an unknown page, task or id, naming the known ones", () => {
    const cases: [string[], string][] = [
      [["nowhere"], "No page nowhere (docs/meta/nowhere.md); the pages are other, plain, things"],
      [["things", "write", "wash"], `${THINGS_FILE}: unknown task wash; its tasks are write, sort`],
      [["things#steps", "things#nowhere"], `${THINGS_FILE}: no section #nowhere; its sections are #steps, #write-it, #fields, #sorting`],
    ];
    assert.deepEqual(
      cases.map(([args]) => run(...args)),
      cases.map(([, error]) => ({ lines: [], errors: [error], code: 2 })),
    );
    assert.equal(run("docs/meta/gone.md#one").code, 2);
  });

  it("exits 2 with one line naming what is wrong on a call that is none", () => {
    const calls: [string[], RegExp][] = [
      [[], /name a page/],
      [["things", "--runs", "sorter"], /name no page/],
      [["things#steps", "sort"], /write PAGE#ID/],
      [["things", "--no-core"], /--no-core goes only with PAGE TASK/],
      [["things#steps", "--no-core"], /--no-core goes only with PAGE TASK/],
      [["--no-core", "--runs", "sorter"], /--no-core goes only with PAGE TASK/],
    ];
    for (const [args, message] of calls) {
      const { lines, errors, code } = run(...args);
      assert.equal(code, 2, args.join(" "));
      assert.deepEqual(lines, []);
      assert.equal(errors.length, 1, args.join(" "));
      assert.match(errors[0]!, message);
    }
  });
});

describe("deliver", () => {
  it("prints the lines under the limit, and past it writes them to a file and names it", () => {
    const file = join(root, "logs", "procedure.txt");
    assert.deepEqual(deliver(["a", "b"], 10, file), ["a", "b"]);
    assert.equal(existsSync(file), false);
    const long = ["x".repeat(80), "y"];
    assert.deepEqual(deliver(long, 10, file), [`procedure: ~21 tokens of sections, past ~10: written to ${relative(process.cwd(), file)}`]);
    assert.equal(readFileSync(file, "utf8"), `${long.join("\n")}\n`);
  });
});
