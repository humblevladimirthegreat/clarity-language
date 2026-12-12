import assert from "node:assert/strict";
import { existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { after, describe, it } from "node:test";

import { gitCalls, mockGit } from "./lib/git-mock.ts";
import { tokensOf } from "./outline.ts";
import { deliver, runProcedure } from "./procedure.ts";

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

/** Tagged with no task table; its last comment is a tag problem on line 13. */
const OTHER = ["# Other", "", "## Notes", "", "Core notes.", "", "## Tools", "<!-- when: runs=sorter -->", "", "Tool notes.", "", "## Broken", "<!-- when: reads=x -->", "", "Text.", ""].join("\n");

const PLAIN = ["# Plain", "", "## One", "", "Text.", ""].join("\n");

const root = mkdtempSync(join(tmpdir(), "procedure-"));
after(() => rmSync(root, { recursive: true, force: true }));
const pages: Record<string, string> = {
  "docs/meta/procedures/things.md": THINGS,
  "docs/meta/other.md": OTHER,
  "docs/meta/plain.md": PLAIN,
  // Not a meta page: `--edits` and `--runs` never read it.
  "docs/guide/stray.md": "# Stray\n\n## Tools\n<!-- when: runs=sorter -->\n\nStray notes.\n",
};
for (const [file, text] of Object.entries(pages)) {
  mkdirSync(dirname(join(root, file)), { recursive: true });
  writeFileSync(join(root, file), text);
}
// `--edits` and `--runs` list the meta pages git tracks (`loadMetaPages`): a mocked git lists them, the stray page too.
const LISTED = `${Object.keys(pages).sort().join("\0")}\0`;
const lsFiles = () => mockGit({ "ls-files": LISTED });

const run = (...args: string[]) => runProcedure(args, root, lsFiles());
const THINGS_FILE = "docs/meta/procedures/things.md";
const SORTING = tokensOf(["## Sorting", "", "How to sort.", ""].join("\n"));
const WRITING = tokensOf(["## Writing", '<a id="write-it"></a>', "", "How to write.", ""].join("\n")) + tokensOf(["### Fields", "", "Field rules.", ""].join("\n"));
const STEPS = tokensOf(["## Steps", "", "Always do this.", ""].join("\n"));
const CORE = ["# Things", "", "## Steps", "", "Always do this."];
const WRITE_LINES = [...CORE, "", "## Writing", '<a id="write-it"></a>', "", "How to write.", "", "### Fields", "", "Field rules."];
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

  it("finds a bare name under docs/meta when docs/meta/procedures has none, and says a page is not tagged", () => {
    const plain = run("plain");
    assert.equal(plain.code, 0);
    assert.equal(plain.lines.length, 1);
    assert.match(plain.lines[0]!, new RegExp(`^docs/meta/plain\\.md: not tagged, ~${tokensOf(PLAIN)}t`));
  });

  it("sends tag problems to stderr as file:line: message and goes on", () => {
    const other = run("other");
    assert.equal(other.code, 0);
    assert.match(other.lines[0]!, /^docs\/meta\/other\.md: ~\d+t, core ~\d+t, 0 tasks$/);
    assert.equal(other.errors.length, 1);
    assert.match(other.errors[0]!, /^docs\/meta\/other\.md:13: unknown tag key `reads`/);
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
  it("prints the sections alone with their subsections, then the left-out list", () => {
    assert.deepEqual(run("things#write-it").lines, [
      `${THINGS_FILE}: #write-it, ~${tokensOf(WRITE_LINES.slice(CORE.length + 1).join("\n"))}t of ~${tokensOf(THINGS)}t`,
      "",
      ...WRITE_LINES.slice(CORE.length + 1),
      "",
      `${THINGS_FILE}: 2 sections left out, ~${STEPS + SORTING}t; ${pull("things")}`,
      `  Steps  #steps  ~${STEPS}t`,
      `  Sorting  #sorting  ~${SORTING}t`,
    ]);
  });

  it("lists a section whose subsection alone was named by its own lines", () => {
    const fields = run("things#fields").lines;
    assert.deepEqual(fields.slice(2, 5), ["### Fields", "", "Field rules."]);
    assert.deepEqual(fields.slice(-3).map((line) => line.replace(/  ~\d+t$/, "")), ["  Steps  #steps", "  Writing  #write-it", "  Sorting  #sorting"]);
  });

  it("takes ids on more than one page, each page ending with its own left-out list", () => {
    const { lines, errors, code } = run("things#steps", "docs/meta/other.md#tools", "things#sorting");
    assert.equal(code, 0);
    assert.equal(errors.length, 1);
    const other = lines.findIndex((line) => line.startsWith("docs/meta/other.md: #tools, "));
    assert.match(lines[0]!, /^docs\/meta\/procedures\/things\.md: #steps, #sorting, ~\d+t of ~\d+t$/);
    assert.deepEqual(lines.slice(other - 3, other), [`${THINGS_FILE}: 1 section left out, ~${WRITING}t; ${pull("things")}`, `  Writing  #write-it  ~${WRITING}t`, ""]);
    assert.deepEqual(lines.slice(other + 2, other + 5), ["## Tools", "", "Tool notes."]);
    assert.match(lines.at(-3)!, /^docs\/meta\/other\.md: 2 sections left out, ~\d+t; read one with `npm run -s procedure -- other#ID`$/);
    assert.deepEqual(lines.slice(-2).map((line) => line.replace(/  ~\d+t$/, "")), ["  Notes  #notes", "  Broken  #broken"]);
  });
});

describe("procedure --edits FILE… --runs SCRIPT…", () => {
  it("prints the matched sections of every tagged meta page, each under a line naming it and before its left-out list", () => {
    const { lines, code } = run("--edits", "src/a.ts", "docs/things/a.md", "--runs", "sorter");
    assert.equal(code, 0);
    const heads = lines.filter((line) => /^docs\/\S+\.md: \d+ sections? for these files and scripts, /.test(line));
    assert.deepEqual(heads.map((line) => line.split(":")[0]), ["docs/meta/other.md", THINGS_FILE]);
    assert.equal(lines.includes("Stray notes."), false);
    assert.equal(lines.includes("Always do this."), false);
    assert.equal(lines.includes("Core notes."), false);
    const things = lines.indexOf(heads[1]!);
    assert.match(lines[things - 4]!, /^docs\/meta\/other\.md: 2 sections left out, /);
    assert.deepEqual(lines.slice(things + 2, things + 5), ["## Writing", '<a id="write-it"></a>', ""]);
    assert.deepEqual(lines.slice(-2), [`${THINGS_FILE}: 1 section left out, ~${STEPS}t; ${pull("things")}`, `  Steps  #steps  ~${STEPS}t`]);
  });

  it("matches by a script alone, and reports the scanned pages' tag problems", () => {
    const { lines, errors } = run("--runs", "sorter");
    assert.equal(lines.includes("How to sort."), true);
    assert.equal(lines.includes("How to write."), false);
    assert.equal(errors.length, 1);
    assert.match(errors[0]!, /^docs\/meta\/other\.md:13: /);
  });

  it("lists the tracked meta pages through git", () => {
    const listing = lsFiles();
    runProcedure(["--runs", "sorter"], root, listing);
    assert.deepEqual(gitCalls(listing), ["ls-files -z -- AGENTS.md :(glob).claude/agents/*.md :(glob)docs/meta/*.md :(glob)docs/meta/procedures/*.md"]);
  });

  it("reads the pages git tracks, not an untracked one beside them", () => {
    const repo = mkdtempSync(join(tmpdir(), "procedure-repo-"));
    try {
      for (const file of [THINGS_FILE, "docs/meta/untracked.md"]) {
        mkdirSync(dirname(join(repo, file)), { recursive: true });
        writeFileSync(join(repo, file), file === THINGS_FILE ? THINGS : OTHER);
      }
      // What git lists with things.md added and untracked.md not; lint-meta-docs.test parses the repo's own real listing.
      const { lines, errors } = runProcedure(["--runs", "sorter"], repo, mockGit({ "ls-files": `${THINGS_FILE}\0` }));
      assert.deepEqual(errors, []);
      assert.equal(lines[0]!.startsWith(`${THINGS_FILE}: 1 section for these files and scripts, `), true);
    } finally {
      rmSync(repo, { recursive: true, force: true });
    }
  });

  it("prints one line when nothing matches", () => {
    assert.deepEqual(run("--edits", "src/a.ts").lines, ["No tagged section's `edits` or `runs` matches these files and scripts"]);
  });
});

describe("procedure: calls it refuses", () => {
  it("exits 2 on an unknown page with the page names", () => {
    const { lines, errors, code } = run("nowhere");
    assert.equal(code, 2);
    assert.deepEqual(lines, []);
    assert.deepEqual(errors, ["No page nowhere (docs/meta/nowhere.md); the pages are other, plain, things"]);
    assert.equal(run("docs/meta/gone.md#one").code, 2);
  });

  it("exits 2 on an unknown task with the declared tasks", () => {
    const { lines, errors, code } = run("things", "write", "wash");
    assert.equal(code, 2);
    assert.deepEqual(lines, []);
    assert.deepEqual(errors, [`${THINGS_FILE}: unknown task wash; its tasks are write, sort`]);
  });

  it("exits 2 on an unknown id with the page's ids", () => {
    const { lines, errors, code } = run("things#steps", "things#nowhere");
    assert.equal(code, 2);
    assert.deepEqual(lines, []);
    assert.deepEqual(errors, [`${THINGS_FILE}: no section #nowhere; its sections are #steps, #write-it, #fields, #sorting`]);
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
    const summary = deliver(long, 10, file);
    assert.equal(summary.length, 1);
    assert.match(summary[0]!, /^procedure: ~21 tokens of sections, past ~10: written to .*logs\/procedure\.txt$/);
    assert.equal(readFileSync(file, "utf8"), `${long.join("\n")}\n`);
  });
});
