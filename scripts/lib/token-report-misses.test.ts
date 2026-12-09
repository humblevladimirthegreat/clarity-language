// Tests token-report-misses.ts on tool calls written here, over pages and briefs in a temporary root.
import assert from "node:assert/strict";
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { after, before, describe, it } from "node:test";

import { printed } from "../procedure.ts";
import { type ProcedurePage, type Selection, parsePage, selectIds, selectTasks } from "./procedure-sections.ts";
import { briefLeftOut, transcriptMisses } from "./token-report-misses.ts";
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

const META = ["docs", "meta"].join("/");
const THINGS_FILE = `${META}/procedures/things.md`;
const OTHER_FILE = `${META}/other.md`;
const PLAIN_FILE = `${META}/plain.md`;

type Call = { name: string; input: Record<string, unknown>; error?: boolean };
const read = (file_path: string, input: Record<string, unknown> = {}): Call => ({ name: "Read", input: { file_path, ...input } });
const bash = (command: string): Call => ({ name: "Bash", input: { command } });
const procedure = (args: string): Call => bash(`npm run -s procedure -- ${args}`);
/** The calls as a transcript's rows, numbered from 1. */
const rows = (calls: Call[]): ToolCallRow[] => calls.map((c, i) => ({ n: i + 1, ...c }) as unknown as ToolCallRow);

describe("token-report-misses", () => {
  let root = "";
  let things = parsePage(THINGS_FILE, THINGS);
  let other = parsePage(OTHER_FILE, OTHER);
  /** The tokens of the page's sections with these ids, summed. */
  const size = (page: ProcedurePage, ...ids: string[]): number => page.sections.filter((s) => ids.includes(s.id)).reduce((sum, s) => sum + s.tokens, 0);
  const misses = (calls: Call[]): Miss[] => transcriptMisses(rows(calls), { mainRoot: root });
  /** What a miss is, without its heading. */
  const brief = (m: Miss) => [m.n, m.page, m.id, m.tokens, m.how, m.by];
  /** Writes a brief whose Procedure part holds these lines, and gives its path. */
  const writeBrief = (id: string, lines: string[]): string => {
    const file = join(root, "tmp", "scratch", "briefs", `brief-${id}.md`);
    mkdirSync(dirname(file), { recursive: true });
    writeFileSync(file, ["# Brief", "", "## Procedure", "", "This part is complete.", "", ...lines, "", "## Reserved", "", "Nothing.", ""].join("\n"));
    return file;
  };
  /** One page's block of a brief, as the resolver prints the selection. */
  const block = (page: ProcedurePage, selection: Selection | { error: string }, what: string): string[] => {
    assert.ok(!("error" in selection));
    return printed(root, page, selection, what);
  };

  before(() => {
    root = mkdtempSync(join(tmpdir(), "misses-"));
    for (const [file, text] of [[THINGS_FILE, THINGS], [OTHER_FILE, OTHER], [PLAIN_FILE, PLAIN]] as const) {
      mkdirSync(dirname(join(root, file)), { recursive: true });
      writeFileSync(join(root, file), text);
    }
    things = parsePage(THINGS_FILE, THINGS);
    other = parsePage(OTHER_FILE, OTHER);
  });
  after(() => rmSync(root, { recursive: true, force: true }));

  describe("briefLeftOut", () => {
    it("reads each page's left-out list, and an empty one for a page with no section left out", () => {
      const lists = briefLeftOut(
        [
          "## Procedure",
          `${THINGS_FILE}: the core and write, ~90t of ~200t`,
          "",
          "## Steps",
          "",
          `${THINGS_FILE}: 2 sections left out, ~31t; read one with \`npm run -s procedure -- things#ID\``,
          "  Sorting  #sorting  ~15t",
          "  Filing by hand  #filing  ~16t",
          "",
          "  Not an entry  #stray  ~9t",
          `${OTHER_FILE}: no section left out`,
          `${PLAIN_FILE}: 1 section left out, ~4t; read one with \`npm run -s procedure -- plain#ID\``,
          "  One  #one  ~4t",
        ].join("\n"),
      );
      assert.deepEqual([...lists], [[THINGS_FILE, [{ id: "sorting", tokens: 15 }, { id: "filing", tokens: 16 }]], [OTHER_FILE, []], [PLAIN_FILE, [{ id: "one", tokens: 4 }]]]);
      assert.deepEqual([...briefLeftOut("FILE: N sections left out, ~Nt; read one with …\n  Heading  #id  ~Nt")], []);
    });
  });

  describe("after a task call", () => {
    it("lists a pull by id of a section the call left out, once", () => {
      const found = misses([procedure("things write"), procedure("things#sorting"), procedure("things#sorting"), procedure("things#writing")]);
      assert.deepEqual(found.map(brief), [[2, THINGS_FILE, "sorting", size(things, "sorting"), "procedure things#sorting", "procedure things write"]]);
      assert.equal(found[0]!.heading, "Sorting");
    });

    it("lists a read of the page's lines under each left-out section the lines overlap", () => {
      const found = misses([procedure("things write"), read(join(root, THINGS_FILE), { offset: 20, limit: 8 }), bash(`sed -n '26,29p' ${THINGS_FILE}`), bash(`sed -n '21,$p' ${THINGS_FILE}`)]);
      assert.deepEqual(found.map(brief), [
        [2, THINGS_FILE, "sorting", size(things, "sorting"), "Read lines 20-27", "procedure things write"],
        [2, THINGS_FILE, "filing", size(things, "filing"), "Read lines 20-27", "procedure things write"],
      ]);
    });

    it("lists a whole read of the page as one miss that names the page", () => {
      const found = misses([procedure("things sort"), bash(`cd ${root} && cat ${THINGS_FILE} | head -50`), read(join(root, THINGS_FILE))]);
      assert.deepEqual(found.map(brief), [[2, THINGS_FILE, null, things.tokens, "cat", "procedure things sort"]]);
      const all = misses([procedure("things write sort"), read(join(root, THINGS_FILE))]);
      assert.deepEqual(all, [], "a call that left nothing out has no miss");
    });

    it("counts a section read with its left-out subsection as one miss of their summed size", () => {
      const found = misses([procedure("things sort"), procedure("things#writing")]);
      assert.deepEqual(found.map(brief), [[2, THINGS_FILE, "writing", size(things, "writing", "fields"), "procedure things#writing", "procedure things sort"]]);
      const under = misses([procedure("things sort"), procedure("things#fields"), procedure("things#writing")]);
      assert.deepEqual(under.map((m) => [m.n, m.id, m.tokens]), [[2, "fields", size(things, "fields")], [3, "writing", size(things, "writing")]]);
    });

    it("leaves out nothing the transcript already holds, and names the last call that left a section out", () => {
      const held = misses([procedure("things write"), procedure("things sort"), procedure("things#writing"), procedure("things#sorting")]);
      assert.deepEqual(held, []);
      const twice = misses([procedure("things"), procedure("things write"), procedure("things write"), bash(`sed -n 24p ${THINGS_FILE}`)]);
      assert.deepEqual(twice.map(brief), [[4, THINGS_FILE, "sorting", size(things, "sorting"), "sed -n 24p", "procedure things write"]]);
    });

    it("reads no call that failed, no unknown task and no page that is not there", () => {
      assert.deepEqual(misses([{ ...procedure("things write"), error: true }, procedure("things#sorting")]), []);
      assert.deepEqual(misses([procedure("things nope"), procedure("things#sorting"), procedure("gone write"), procedure("gone#one")]), []);
      assert.deepEqual(misses([procedure("things write"), { ...procedure("things#sorting"), error: true }, procedure("things#nope")]), []);
    });
  });

  describe("after a brief", () => {
    it("lists a ranged read of a section on the brief's left-out list", () => {
      const file = writeBrief("M1", block(things, selectTasks(things, ["write"]), "the core and write"));
      const found = misses([read(file), read(join(root, "tmp/worktrees/run.M1", THINGS_FILE), { offset: 22, limit: 3 }), bash(`sed -n -e '1,9p' -e '28,29p' ${THINGS_FILE}`)]);
      assert.deepEqual(found.map(brief), [
        [2, THINGS_FILE, "sorting", size(things, "sorting"), "Read lines 22-24", "brief-M1.md"],
        [3, THINGS_FILE, "filing", size(things, "filing"), "sed -n 28,29p", "brief-M1.md"],
      ]);
    });

    it("lists no pull of a section the brief held", () => {
      const file = writeBrief("M2", block(things, selectTasks(things, ["write"]), "the core and write"));
      assert.deepEqual(misses([read(file), procedure("things#writing"), procedure("things#fields"), procedure("things#steps"), read(join(root, THINGS_FILE), { offset: 8, limit: 13 })]), []);
    });

    it("holds a subsection the brief printed under a section it left out", () => {
      const file = writeBrief("M3", block(things, selectIds(things, ["fields"]), "#fields"));
      const found = misses([read(file), procedure("things#fields"), procedure("things#writing")]);
      assert.deepEqual(found.map(brief), [[3, THINGS_FILE, "writing", size(things, "writing"), "procedure things#writing", "brief-M3.md"]]);
    });

    it("leaves out whole every other tagged page, and no page that is not tagged", () => {
      const file = writeBrief("M4", [...block(things, selectTasks(things, ["write", "sort"]), "the core and write, sort"), "", "The agent line cites no more."]);
      const found = misses([read(file), procedure("things#sorting"), procedure("other#notes"), read(join(root, PLAIN_FILE), { limit: 4 }), read(join(root, OTHER_FILE))]);
      assert.deepEqual(found.map(brief), [
        [3, OTHER_FILE, "notes", size(other, "notes"), "procedure other#notes", "brief-M4.md"],
        [5, OTHER_FILE, null, other.tokens, "Read whole", "brief-M4.md"],
      ]);
    });

    it("leaves every tagged page out whole when the brief's file is gone", () => {
      const gone = join(root, "tmp", "scratch", "briefs", "brief-G1.md");
      const found = misses([read(gone), procedure("things#writing"), procedure("other#tools"), procedure("plain#one")]);
      assert.deepEqual(found.map(brief), [
        [2, THINGS_FILE, "writing", size(things, "writing", "fields"), "procedure things#writing", "brief-G1.md (file gone)"],
        [3, OTHER_FILE, "tools", size(other, "tools"), "procedure other#tools", "brief-G1.md (file gone)"],
      ]);
    });

    it("leaves out a page the transcript met before the brief, but no section it held", () => {
      const file = writeBrief("M5", ["The agent line cites no procedure."]);
      const found = misses([procedure("things write"), read(file), procedure("things#fields"), procedure("things#filing")]);
      assert.deepEqual(found.map(brief), [[4, THINGS_FILE, "filing", size(things, "filing"), "procedure things#filing", "brief-M5.md"]]);
    });
  });

  describe("with no brief and no task call", () => {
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
