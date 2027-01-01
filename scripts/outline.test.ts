import assert from "node:assert/strict";
import { spawn } from "node:child_process";
import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join, resolve } from "node:path";
import { after, describe, it, mock } from "node:test";
import { fileURLToPath } from "node:url";

import { beginnerLessons, pageRelPath, pathPages } from "../docs/grammar/.vitepress/lib/reading-order.js";
import { ROW_BLOCK_END, ROW_BLOCK_START } from "../src/lint/section-rules.ts";
import { bandPages, cli, deliverDump, dirPages, exportLines, orderPages, outlineCode, outlineExports, outlineMarkdown, proseDump, summariesDump, summariesMain, throughPages } from "./outline.ts";
import { ab } from "../src/ageben-marks.js";

/** Outline lines without the token estimates. */
const lines = (opts: { depth: number; summaries?: boolean }, text = md) => outlineMarkdown("p.md", text, opts).slice(1).map((l) => l.replace(/  ~\d+t  /, "  "));

const md = ["# Page", "", "## Forms {#forms}", ab("<!-- Agent summary: `thomam` = could be. -->"), "", "Text.", "## Practice", ""].join("\n");

/** A page whose summarized section has a row block: one `form` line, one `family` line with an indented fact. */
const blockMd = [
  "# Page",
  "## Forms {#forms}",
  ab("<!-- Agent summary: `thomam` = could be. -->"),
  ROW_BLOCK_START,
  "form may = could be | modal",
  "family holder | seat body",
  "  covers: may",
  ROW_BLOCK_END,
  "Text.",
  "## Bare",
  "Text.",
  "",
].join("\n");

const fixture = mkdtempSync(join(tmpdir(), "outline-summaries-"));
after(() => rmSync(fixture, { recursive: true, force: true }));
const page = (rel: string, text = md): string => {
  const path = join(fixture, rel);
  mkdirSync(join(path, ".."), { recursive: true });
  writeFileSync(path, text);
  return path;
};

const [first, second, third] = pathPages(beginnerLessons) as [string, string, string];

describe("outlineMarkdown", () => {
  it("prints headings only without --summaries", () => {
    assert.deepEqual(lines({ depth: 6 }), ["  1-8  # Page", "    3-6  ## Forms", "    7-8  ## Practice"]);
  });
  it("prints each heading's summary indented under it with --summaries", () => {
    assert.deepEqual(lines({ depth: 6, summaries: true }), [
      "  1-8  # Page",
      "    3-6  ## Forms",
      ab("        `thomam` = could be."),
      "    7-8  ## Practice",
    ]);
  });
  it("prints the row block's form and family lines after the summary, not its indented facts", () => {
    assert.deepEqual(lines({ depth: 6, summaries: true }, blockMd), [
      "  1-12  # Page",
      "    2-9  ## Forms",
      ab("        `thomam` = could be."),
      "        form may = could be | modal",
      "        family holder | seat body",
      "    10-12  ## Bare",
    ]);
  });
  it("prints no block lines without --summaries", () => {
    assert.deepEqual(lines({ depth: 6 }, blockMd), ["  1-12  # Page", "    2-9  ## Forms", "    10-12  ## Bare"]);
  });
});

describe("summaries dump selection", () => {
  it("orders pages on the reading path by their place on it, then the rest by path, each once", () => {
    const a = page(pageRelPath(third));
    const b = page(pageRelPath(first));
    const stray = page(`zeta/${first}`); // the name is on the path, but not where pageRelPath puts it
    const other = page("alpha.md");
    assert.deepEqual(orderPages([other, a, stray, b, a], fixture), [b, a, other, stray]);
  });
  it("a directory gives its Markdown pages, dot folders and other files left out", () => {
    const dir = join(fixture, "band");
    const want = [page(`band/${second}`), page("band/sub/inner.md")];
    page("band/.vitepress/hidden.md");
    page("band/notes.txt");
    assert.deepEqual(dirPages(dir).sort(), want.sort());
  });
  it("--band gives the band's sittings in path order, under the band's folder", () => {
    const pages = bandPages("beginner", fixture).map((p) => resolve(p));
    assert.deepEqual(pages, pathPages(beginnerLessons).map((name) => join(fixture, "beginner", name)));
    assert.equal(pages[0], join(fixture, pageRelPath(first)));
  });
  it("--through gives the reading path up to and including the page, named by file or by path", () => {
    const through = throughPages(second, fixture).map((p) => resolve(p));
    const path = pathPages();
    assert.deepEqual(through, path.slice(0, path.indexOf(second) + 1).map((name) => join(fixture, pageRelPath(name))));
    assert.equal(through.at(-1), join(fixture, pageRelPath(second)));
    assert.deepEqual(throughPages(`docs/grammar/${pageRelPath(second)}`, fixture), throughPages(second, fixture));
    assert.throws(() => throughPages("no-such-page.md", fixture), /not on the reading path/);
  });
});

describe("summaries dump output", () => {
  it("prints each page's outline with summaries and form lines, in the order given, a blank line between pages", () => {
    const one = page("dump/one.md", blockMd);
    const two = page("dump/two.md");
    const out = summariesDump([two, one], 6).map((l) => l.replace(/  ~\d+t  /, "  "));
    const headers = out.filter((l) => l.startsWith(fixture));
    assert.deepEqual(headers.map((l) => l.split(":")[0]), [two, one]);
    assert.equal(out[out.indexOf(headers[1]!) - 1], "");
    assert.ok(out.includes("        form may = could be | modal"));
  });
  it("with a pattern, prints only the headings whose summary matches, and leaves out a page with none", () => {
    const one = page("dump/one.md", ab(`${blockMd}\n## Forms again\n<!-- Agent summary: \`gonam\` = must be. -->\n`));
    const two = page("dump/two.md");
    const plain = (pattern: RegExp): string[] => summariesDump([two, one], 6, pattern).map((l) => l.replace(/  ~\d+t  /, "  "));
    assert.deepEqual(plain(/must/).slice(1), ["    13-15  ## Forms again", ab("        `gonam` = must be.")]);
    assert.ok(plain(/must/)[0]!.startsWith(one));
    assert.deepEqual(plain(/could/).filter((l) => l.startsWith(fixture)).length, 2);
    assert.deepEqual(plain(/nowhere/), ["(no summary matches /nowhere/)"]);
  });
  it("returns a short dump as is", () => {
    const file = join(fixture, "logs", "short.txt");
    assert.deepEqual(deliverDump(["a", "b"], 1, 100, file), ["a", "b"]);
  });
  it("writes a long dump to the file and names it with its page and token counts", () => {
    const file = join(fixture, "logs", "long.txt");
    const dump = ["x".repeat(400), "y".repeat(400)];
    const [line, ...rest] = deliverDump(dump, 2, 100, file);
    assert.deepEqual(rest, []);
    assert.match(line!, /^Summaries of 2 pages, ~201 tokens, past ~100: written to .*long\.txt$/);
    assert.equal(readFileSync(file, "utf8"), `${dump.join("\n")}\n`);
  });
});

describe("outline path arguments", () => {
  it("resolves a relative path against the folder npm was run from, a --cluster range suffix and all", () => {
    const io = { env: { INIT_CWD: "/repo/src/parse" }, cwd: "/repo" };
    assert.deepEqual(cli.parse(["tokens.ts", "../lint", "x.ts:3-9", "/abs/y.ts"], io).args.FILE, ["/repo/src/parse/tokens.ts", "/repo/src/lint", "/repo/src/parse/x.ts:3-9", "/abs/y.ts"]);
  });

  it("outlines a bare file name given in src/parse when INIT_CWD names that folder", async () => {
    const root = dirname(dirname(fileURLToPath(import.meta.url)));
    const env = { ...process.env, INIT_CWD: join(root, "src", "parse") };
    // tsx itself, not npx: npx would set INIT_CWD to its own working directory.
    const child = spawn(join(root, "node_modules", ".bin", "tsx"), ["scripts/outline.ts", "tokens.ts"], { cwd: root, env, stdio: ["ignore", "pipe", "pipe"] });
    let out = "";
    let stderr = "";
    child.stdout.on("data", (d) => (out += d));
    child.stderr.on("data", (d) => (stderr += d));
    const code = await new Promise((done) => child.on("close", done));
    assert.equal(code, 0, stderr);
    assert.match(out, /src\/parse\/tokens\.ts/);
  });
});

// The file's second spawn, beside the INIT_CWD wiring run: only a real process has a stdout pipe its reader can close.
describe("outline on a closed pipe", () => {
  // This run guards the handler's path; it does not reproduce the crash. With the handler out, a direct node run never
  // crashed, even on 580 kB of output (`--exports src`) far past the pipe buffer: every write goes through console.log,
  // whose write-error guard swallows the EPIPE. The first trace came through `Readable.pipe`, which outline.ts never
  // calls, so the crash lived in a relay between the script and its reader (`npx`, `tsx`), not in the script.
  it("exits 0 with nothing on stderr when the reader closes stdout after one chunk", async () => {
    const root = dirname(dirname(fileURLToPath(import.meta.url)));
    const child = spawn(process.execPath, ["--import", "tsx", "scripts/outline.ts", "docs/grammar/terminology.md"], { cwd: root, stdio: ["ignore", "pipe", "pipe"] });
    let stderr = "";
    child.stderr.on("data", (chunk: Buffer) => (stderr += chunk.toString()));
    child.stdout.once("data", () => child.stdout.destroy());
    const code = await new Promise<number | null>((done) => child.on("close", done));
    assert.equal(code, 0, stderr);
    assert.doesNotMatch(stderr, /Error|^\s+at /m);
  });
});

/** A code file with documented and undocumented declarations, a class with members, and a run of short consts. */
const code = [
  "/** What the file is for. */",
  "",
  "/** Read a thing. Second sentence. */",
  "export function readThing(): void {",
  "  return;",
  "}",
  "",
  "function bare(): void {",
  "  return;",
  "}",
  "",
  "/** A box of parts. */",
  "class Box {",
  "  /** The parts, in order. */",
  "  parts: string[] = [];",
  "  size(): number {",
  "    return this.parts.length;",
  "  }",
  "}",
  "",
  "/** One. */",
  "const a = 1;",
  "const b = 2;",
  "const c = 3;",
  "export type Plain = {",
  "  x: number;",
  "};",
  "export { readThing as again };",
  "",
].join("\n");

/** Code outline lines without the token estimates. */
const codeLines = (collapse: boolean): string[] => outlineCode("f.ts", code, { depth: 6, minTokens: 0, collapse }).slice(1).map((l) => l.replace(/  ~\d+t  /, "  "));

describe("outline on code", () => {
  it("ends each declaration's line with its doc comment's first sentence, and collapses a run of short entries", () => {
    const common = [
      "    1-6  export function readThing — Read a thing.",
      "    8-10  function bare",
      "    12-19  class Box — A box of parts.",
      "      14-15  property parts — The parts, in order.",
      "      16-18  method size",
    ];
    assert.deepEqual(codeLines(true), [...common, "    21-24  3 short: const a … const c", "    25-27  export type Plain"]);
    assert.deepEqual(codeLines(false), [...common, "    21-22  const a — One.", "    23-23  const b", "    24-24  const c", "    25-27  export type Plain"]);
  });
});

describe("outline --summaries on code", () => {
  it("prints a code file's declaration lines after the pages' dump", () => {
    const md = page("summaries-code/p.md");
    const ts = join(fixture, "summaries-code", "f.ts");
    writeFileSync(ts, "/** Read a thing. */\nexport function readThing(): void {}\n");
    const out: string[] = [];
    const log = mock.method(console, "log", (line: string) => out.push(line));
    try {
      summariesMain([md, ts], { depth: 6, minTokens: 0, collapse: true, top: 0, summaries: true });
    } finally {
      log.mock.restore();
    }
    const codeOut = outlineCode(ts, readFileSync(ts, "utf8"), { depth: 6, minTokens: 0, collapse: true });
    assert.deepEqual(out.slice(-codeOut.length), codeOut);
    assert.ok(codeOut.some((line) => line.includes("export function readThing")), codeOut.join("\n"));
  });
});

describe("outline --exports --undocumented", () => {
  it("lists each export with no doc comment under its file, never a re-export", () => {
    assert.deepEqual(exportLines("f.ts", code, true), ["f.ts", "  25-27 type Plain"]);
  });

  it("names a file with no header comment", () => {
    const bare = "export const x = 1;\n";
    assert.deepEqual(exportLines("g.ts", bare, true), ["g.ts — (no header comment)", "  1-1 const x"]);
    assert.deepEqual(exportLines("h.ts", `// Header.\n\n/** Doc. */\nexport const x = 1;\nexport * from "./f.js";\n`, true), []);
  });

  it("prints nothing for a file with no gap in a directory", () => {
    const dir = join(fixture, "code");
    mkdirSync(dir, { recursive: true });
    writeFileSync(join(dir, "gap.ts"), "export const x = 1;\n");
    writeFileSync(join(dir, "full.ts"), "// Header.\n\n/** Doc. */\nexport const y = 2;\n");
    const out: string[] = [];
    const log = mock.method(console, "log", (line: string) => out.push(line));
    try {
      outlineExports(dir, { depth: 6, minTokens: 0, collapse: true, top: 0, exports: true, undocumented: true });
    } finally {
      log.mock.restore();
    }
    assert.deepEqual(out, [`${join(dir, "gap.ts")} — (no header comment)`, "  1-1 const x"]);
  });
});

describe("outline --prose", () => {
  const stage = [
    "# Can {#can}",
    "<!-- Agent summary: hidden. -->",
    "## Ability {#ability}",
    '<a id="incapability"></a>',
    "<!-- grammar-rows (generated)",
    "row hidden",
    "-->",
    "",
    "Write `x`{data-form=form.letter.x} after the root.",
    "",
    ab("> `zazozon.`"),
    ">",
    ab('> "Azozon."', "Azozon"),
    "",
    "| a | b |",
    "|---|---|",
    "",
    "### Never {#never}",
    "Use `xu`.",
    "## Next {#next}",
    "Other text.",
  ].join("\n");
  const dir = join(fixture, "prose");
  page("prose/beginner/can.md", stage);
  page("prose/cheat-sheets/can.md", "# Sheet {#sheet}\nSheet text.");

  it("prints a named section's prose with no comments, tables, examples or form marks", () => {
    const out = proseDump(["can.md#incapability"], dir);
    assert.deepEqual(out, { lines: ["== can.md#incapability", "## Ability {#ability}\n\nWrite `x` after the root.\n\n### Never {#never}\nUse `xu`."], missing: [] });
  });

  it("names the anchors no stage page has and prints the rest, a nested or repeated section once", () => {
    const out = proseDump(["can.md#sheet", "can.md#never", "can.md#ability", "can.md#incapability", "no.md#x", "can.md#next"], dir);
    assert.deepEqual(out.missing, ["can.md#sheet", "no.md#x"]);
    assert.deepEqual(out.lines.filter((l) => l.startsWith("==")), ["== can.md#ability", "== can.md#next"]);
  });

  it("with a pattern prints only the whole sentences that match, in the page's Markdown, and names a section with none", () => {
    page("prose/beginner/joins.md", ["# Joins {#joins}", "## Links {#links}", '<a id="a-link"></a>', "First one. A *link* joins `x`, e.g. two words. Last.", "", "> A link in an example.", "", "## Rest {#rest}", "Nothing here."].join("\n"));
    const out = proseDump(["joins.md#links", "joins.md#rest"], dir, /link/);
    assert.deepEqual(out.lines, ["== joins.md#links", "A *link* joins `x`, e.g. two words.", "", "== joins.md#rest", "(no sentence matches /link/)"]);
  });
});
