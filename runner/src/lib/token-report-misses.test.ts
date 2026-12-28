// Tests token-report-misses.ts on tool calls written here, over pages in a temporary root.
import assert from "node:assert/strict";
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { after, before, describe, it } from "node:test";

import { runProcedure } from "../procedure.ts";
import { type ProcedurePage, parsePage } from "./procedure-sections.ts";
import { transcriptMisses } from "./token-report-misses.ts";
import type { Miss } from "./token-report-misses.ts";
import type { ToolCallRow } from "./token-report-parse.ts";

/** A tagged page with a task table. Its sections' lines: Steps 8-11, Writing 12-16, Fields 17-20, Sorting 21-25, Filing 26-29. */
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
  "<!-- when: task=write -->",
  "",
  "How to write a thing, at some length.",
  "",
  "### Fields",
  "",
  "Field rules.",
  "",
  "## Sorting",
  "<!-- when: task=sort -->",
  "",
  "How to sort.",
  "",
  "## Filing",
  "<!-- when: task=sort -->",
  "",
  "How to file.",
  "",
].join("\n");

/** Tagged, with no task table. */
const OTHER = ["# Other", "", "## Notes", "", "Core notes.", "", "## Tools", "<!-- when: runs=sorter -->", "", "Tool notes.", ""].join("\n");

const PLAIN = ["# Plain", "", "## One", "", "Text.", ""].join("\n");

/** A page whose `long` section is 100 lines, 11 to 110. */
const BIG = [
  "# Big",
  "",
  "| Task | When |",
  "|------|------|",
  "| `write` | You write a thing. |",
  "| `sort` | You sort things. |",
  "",
  "## Core",
  "",
  "Core.",
  "## Long",
  "<!-- when: task=write -->",
  ...Array.from({ length: 98 }, (_, i) => `Line ${i + 3} of the long section, with some words in it.`),
  "## After",
  "",
  "Last.",
  "",
].join("\n");

const META = ["docs", "meta"].join("/");
const THINGS_FILE = ["runner", "docs", "things.md"].join("/");
const OTHER_FILE = `${META}/other.md`;
const PLAIN_FILE = `${META}/plain.md`;
const BIG_FILE = ["runner", "docs", "big.md"].join("/");

type Call = { name: string; input: Record<string, unknown>; error?: boolean };
const read = (file_path: string, input: Record<string, unknown> = {}): Call => ({ name: "Read", input: { file_path, ...input } });
const bash = (command: string): Call => ({ name: "Bash", input: { command } });
const procedure = (args: string): Call => bash(`npm run -s procedure -- ${args}`);
/** The calls as a transcript's rows, numbered from 1. */
const rows = (calls: Call[]): ToolCallRow[] => calls.map((c, i) => ({ n: i + 1, ...c }) as unknown as ToolCallRow);

describe("token-report-misses", () => {
  let root = "";
  let things = parsePage(THINGS_FILE, THINGS);
  /** The tokens of the page's sections with these ids, summed. */
  const size = (page: ProcedurePage, ...ids: string[]): number => page.sections.filter((s) => ids.includes(s.id)).reduce((sum, s) => sum + s.tokens, 0);
  const misses = (calls: Call[]): Miss[] => transcriptMisses(rows(calls), { mainRoot: root });
  /** What a miss is, without its heading. */
  const shape = (m: Miss) => [m.n, m.page, m.id, m.tokens, m.how, m.by];
  /** A section's tokens in proportion to `taken` of its `lines` lines, rounded up. */
  const part = (page: ProcedurePage, id: string, taken: number, lines: number): number => Math.ceil((size(page, id) * taken) / lines);

  before(() => {
    root = mkdtempSync(join(tmpdir(), "misses-"));
    for (const [file, text] of [[THINGS_FILE, THINGS], [OTHER_FILE, OTHER], [PLAIN_FILE, PLAIN], [BIG_FILE, BIG]] as const) {
      mkdirSync(dirname(join(root, file)), { recursive: true });
      writeFileSync(join(root, file), text);
    }
    things = parsePage(THINGS_FILE, THINGS);
  });
  after(() => rmSync(root, { recursive: true, force: true }));

  describe("after a task call", () => {
    it("lists a pull by id of a section the call left out, once", () => {
      const found = misses([procedure("things write"), procedure("things#sorting"), procedure("things#sorting"), procedure("things#writing")]);
      assert.deepEqual(found.map(shape), [[2, THINGS_FILE, "sorting", size(things, "sorting"), "procedure things#sorting", "procedure things write"]]);
      assert.equal(found[0]!.heading, "Sorting");
    });

    it("lists a read of the page's lines under each left-out section the lines overlap", () => {
      const found = misses([procedure("things write"), read(join(root, THINGS_FILE), { offset: 20, limit: 8 }), bash(`sed -n '26,29p' ${THINGS_FILE}`), bash(`sed -n '21,$p' ${THINGS_FILE}`)]);
      assert.deepEqual(found.map(shape), [
        [2, THINGS_FILE, "sorting", size(things, "sorting"), "Read lines 20-27", "procedure things write"],
        [2, THINGS_FILE, "filing", part(things, "filing", 2, 4), "Read lines 20-27", "procedure things write"],
      ]);
    });

    it("counts a section in proportion to the lines of it a read took", () => {
      const big = parsePage(BIG_FILE, BIG);
      const long = big.sections.find((s) => s.id === "long")!;
      assert.deepEqual([long.start, long.end], [11, 110]);
      const found = misses([procedure("big sort"), read(join(root, BIG_FILE), { offset: 50, limit: 5 })]);
      assert.deepEqual(found.map(shape), [[2, BIG_FILE, "long", Math.ceil((long.tokens * 5) / 100), "Read lines 50-54", "procedure big sort"]]);
      assert.ok(found[0]!.tokens < long.tokens / 10);
    });

    it("lists a head, a tail, a grep and a sed by pattern under the left-out sections their lines overlap", () => {
      const head = misses([procedure("things write"), bash(`head -n 22 ${THINGS_FILE}`), bash(`head -n 26 ${THINGS_FILE}`)]);
      assert.deepEqual(head.map(shape), [
        [2, THINGS_FILE, "sorting", part(things, "sorting", 2, 5), "head lines 1-22", "procedure things write"],
        [3, THINGS_FILE, "filing", part(things, "filing", 1, 4), "head lines 1-26", "procedure things write"],
      ]);
      const tail = misses([procedure("things write"), bash(`cd ${root} && tail -n 4 ${THINGS_FILE}`), bash(`tail ${THINGS_FILE}`)]);
      assert.deepEqual(tail.map(shape), [
        [2, THINGS_FILE, "filing", size(things, "filing"), "tail lines 26-29", "procedure things write"],
        [3, THINGS_FILE, "sorting", size(things, "sorting"), "tail lines 20-29", "procedure things write"],
      ]);
      const grep = misses([procedure("things write"), bash(`grep -n "How to" ${THINGS_FILE}`), bash(`grep -E "(" ${THINGS_FILE}`)]);
      assert.deepEqual(grep.map(shape), [
        [2, THINGS_FILE, "sorting", part(things, "sorting", 1, 5), "grep How to", "procedure things write"],
        [2, THINGS_FILE, "filing", part(things, "filing", 1, 4), "grep How to", "procedure things write"],
      ]);
      const blind = misses([procedure("things write"), bash(`grep -iF "HOW TO FILE." ${THINGS_FILE}`), bash(`grep -c sort ${THINGS_FILE}`), bash(`grep -A 1 'to sort\\|nothing' ${THINGS_FILE}`)]);
      assert.deepEqual(blind.map(shape), [
        [2, THINGS_FILE, "filing", part(things, "filing", 1, 4), "grep HOW TO FILE.", "procedure things write"],
        [4, THINGS_FILE, "sorting", part(things, "sorting", 2, 5), "grep to sort\\|nothing", "procedure things write"],
      ]);
      const sed = misses([procedure("things write"), bash(`sed -n '/^## Sorting/,/^## /p' ${THINGS_FILE}`), bash(`sed -n '/file/p' ${THINGS_FILE}`)]);
      assert.deepEqual(sed.map(shape), [
        [2, THINGS_FILE, "sorting", size(things, "sorting"), "sed -n /^## Sorting/,/^## /p", "procedure things write"],
        [2, THINGS_FILE, "filing", part(things, "filing", 1, 4), "sed -n /^## Sorting/,/^## /p", "procedure things write"],
      ]);
    });

    it("maps a read through a worktree path, and each `sed -e` script on its own", () => {
      const found = misses([procedure("things write"), read(join(root, "tmp/worktrees/run.M1", THINGS_FILE), { offset: 22, limit: 3 }), bash(`sed -n -e '1,9p' -e '28,29p' ${THINGS_FILE}`)]);
      assert.deepEqual(found.map(shape), [
        [2, THINGS_FILE, "sorting", part(things, "sorting", 3, 5), "Read lines 22-24", "procedure things write"],
        [3, THINGS_FILE, "filing", part(things, "filing", 2, 4), "sed -n 28,29p", "procedure things write"],
      ]);
    });

    it("lists a whole read of the page as one miss that names the page", () => {
      const found = misses([procedure("things sort"), bash(`cd ${root} && cat ${THINGS_FILE} | head -50`), read(join(root, THINGS_FILE))]);
      assert.deepEqual(found.map(shape), [[2, THINGS_FILE, null, things.tokens, "cat", "procedure things sort"]]);
      const all = misses([procedure("things write sort"), read(join(root, THINGS_FILE))]);
      assert.deepEqual(all, [], "a call that left nothing out has no miss");
    });

    it("counts a section read with its left-out subsection as one miss of their summed size", () => {
      const found = misses([procedure("things sort"), procedure("things#writing")]);
      assert.deepEqual(found.map(shape), [[2, THINGS_FILE, "writing", size(things, "writing", "fields"), "procedure things#writing", "procedure things sort"]]);
      const under = misses([procedure("things sort"), procedure("things#fields"), procedure("things#writing")]);
      assert.deepEqual(under.map((m) => [m.n, m.id, m.tokens]), [[2, "fields", size(things, "fields")], [3, "writing", size(things, "writing")]]);
    });

    it("leaves out nothing the transcript already holds, and names the last call that left a section out", () => {
      const held = misses([procedure("things write"), procedure("things sort"), procedure("things#writing"), procedure("things#sorting")]);
      assert.deepEqual(held, []);
      const twice = misses([procedure("things"), procedure("things write"), procedure("things write"), bash(`sed -n 24p ${THINGS_FILE}`)]);
      assert.deepEqual(twice.map(shape), [[4, THINGS_FILE, "sorting", part(things, "sorting", 1, 5), "sed -n 24p", "procedure things write"]]);
    });

    it("leaves out a section a task call's print shows past a head or sed cut, and names the call and its cut", () => {
      // `things sort --no-core` prints a header, a blank line, then Sorting (print lines 3-5) and Filing (7-9).
      const print = runProcedure(["things", "sort", "--no-core"], root).lines;
      assert.deepEqual([print.slice(0, 6).includes("How to sort."), print.slice(0, 8).includes("How to file."), print[8]], [true, false, "How to file."]);
      const cut = misses([procedure("things write"), procedure("things sort --no-core 2>&1 | head -8"), procedure("things#sorting"), procedure("things#filing")]);
      assert.deepEqual(cut.map(shape), [[4, THINGS_FILE, "filing", size(things, "filing"), "procedure things#filing", "procedure things sort --no-core, cut by head -8"]]);
      assert.deepEqual(misses([procedure("things write"), procedure("things sort --no-core 2>&1 | head -60"), procedure("things#filing")]), []);
      // `things sort` prints the core first: its Steps section ends on print line 7.
      const sed = misses([procedure("things sort 2>&1 | sed -n 1,7p"), procedure("things#steps"), procedure("things#filing")]);
      assert.deepEqual(sed.map(shape), [[3, THINGS_FILE, "filing", size(things, "filing"), "procedure things#filing", "procedure things sort, cut by sed -n 1,7p"]]);
      // A cut that reads a file of its own, and a filter between, cut no print.
      assert.deepEqual(misses([procedure(`things sort --no-core; head -2 ${THINGS_FILE}`), procedure("things sort --no-core | grep -v x | head -3"), procedure("things#filing")]), []);
    });

    it("reads no call that failed, no unknown task and no page that is not there", () => {
      assert.deepEqual(misses([{ ...procedure("things write"), error: true }, procedure("things#sorting")]), []);
      assert.deepEqual(misses([procedure("things nope"), procedure("things#sorting"), procedure("gone write"), procedure("gone#one")]), []);
      assert.deepEqual(misses([procedure("things write"), { ...procedure("things#sorting"), error: true }, procedure("things#nope")]), []);
    });
  });

  describe("with no task call", () => {
    it("lists no pull by id and no read", () => {
      assert.deepEqual(misses([procedure("things"), procedure("things#sorting"), read(join(root, THINGS_FILE), { offset: 10, limit: 5 }), bash(`sed -n '1,20p' ${THINGS_FILE}; cat ${OTHER_FILE}`), procedure(`--edits ${THINGS_FILE}`)]), []);
    });

    it("shares the parsed pages between transcripts and keeps each transcript's own state", () => {
      const pages = new Map<string, ProcedurePage | null>();
      const first = transcriptMisses(rows([procedure("things write"), procedure("things#filing")]), { mainRoot: root, pages });
      const second = transcriptMisses(rows([procedure("things#filing")]), { mainRoot: root, pages });
      assert.deepEqual([first.length, second.length, [...pages.keys()]], [1, 0, [THINGS_FILE]]);
    });
  });
});
