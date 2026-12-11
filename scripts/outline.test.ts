import assert from "node:assert/strict";
import { spawn } from "node:child_process";
import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join, resolve } from "node:path";
import { after, describe, it } from "node:test";
import { fileURLToPath } from "node:url";

import { beginnerLessons, pageRelPath, pathPages } from "../docs/grammar/.vitepress/lib/reading-order.js";
import { ROW_BLOCK_END, ROW_BLOCK_START } from "../src/lint/section-rules.ts";
import { HELP, bandPages, fromCallerDir,deliverDump, dirPages, exportLines, orderPages, outlineCode, outlineMarkdown, summariesDump, throughPages } from "./outline.ts";

/** Outline lines without the token estimates. */
const lines = (opts: { depth: number; summaries?: boolean }, text = md) => outlineMarkdown("p.md", text, opts).slice(1).map((l) => l.replace(/  ~\d+t  /, "  "));

const md = ["# Page", "", "## Forms {#forms}", "<!-- Agent summary: `thomam` = could be. -->", "", "Text.", "## Practice", ""].join("\n");

/** A page whose summarized section has a row block: one `form` line, one `family` line with an indented fact. */
const blockMd = [
  "# Page",
  "## Forms {#forms}",
  "<!-- Agent summary: `thomam` = could be. -->",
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
      "        `thomam` = could be.",
      "    7-8  ## Practice",
    ]);
  });
  it("prints the row block's form and family lines after the summary, not its indented facts", () => {
    assert.deepEqual(lines({ depth: 6, summaries: true }, blockMd), [
      "  1-12  # Page",
      "    2-9  ## Forms",
      "        `thomam` = could be.",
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

describe("outline --help", () => {
  it("names every flag and directory mode, one line each", () => {
    const lines = HELP.split("\n").slice(1);
    const flags = ["--depth", "--min-tokens", "--no-collapse", "--top", "--summaries", "--band", "--through", "--exports", "--tests", "--help", "DIR"];
    for (const flag of flags) {
      const owners = lines.filter((line) => line.trimStart().split(/\s+/)[0]!.replace(/,$/, "") === flag || line.includes(`-h, ${flag} `));
      assert.equal(owners.length, 1, `${flag}: ${owners.length} lines`);
    }
    assert.match(HELP, /directory mode/);
  });

  it("prints the help and exits 0", async () => {
    const root = dirname(dirname(fileURLToPath(import.meta.url)));
    const child = spawn("npx", ["--no-install", "tsx", "scripts/outline.ts", "--help"], { cwd: root, stdio: ["ignore", "pipe", "pipe"] });
    let out = "";
    child.stdout.on("data", (d) => (out += d));
    const code = await new Promise((done) => child.on("close", done));
    assert.equal(code, 0);
    assert.equal(out, `${HELP}\n`);
  });
});

describe("outline path arguments", () => {
  it("resolves a relative path against the folder npm was run from, and keeps the rest as given", () => {
    assert.equal(fromCallerDir("tokens.ts", "/repo/src/parse", "/repo"), "src/parse/tokens.ts");
    assert.equal(fromCallerDir("../lint", "/repo/src/parse", "/repo"), "src/lint");
    assert.equal(fromCallerDir(".", "/repo/src", "/repo"), "src");
    assert.equal(fromCallerDir("docs/grammar/clause.md", "/repo", "/repo"), "docs/grammar/clause.md");
    assert.equal(fromCallerDir("docs/grammar/clause.md", "", "/repo"), "docs/grammar/clause.md");
    assert.equal(fromCallerDir("/abs/x.ts", "/repo/src", "/repo"), "/abs/x.ts");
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

describe("outline on a closed pipe", () => {
  // The unhandled EPIPE depends on timing (whether a write fails after the reader closes, outside console.log's own
  // error guard), so this run guards the handler's path rather than reproducing the crash every time.
  it("exits 0 with nothing on stderr when the reader closes stdout after one chunk", async () => {
    const root = dirname(dirname(fileURLToPath(import.meta.url)));
    const child = spawn("npx", ["--no-install", "tsx", "scripts/outline.ts", "docs/grammar/terminology.md"], { cwd: root, stdio: ["ignore", "pipe", "pipe"] });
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
  it("ends each declaration's line with its doc comment's first sentence, class members included", () => {
    const out = codeLines(true);
    assert.ok(out.includes("    1-6  export function readThing — Read a thing."), out.join("\n"));
    assert.ok(out.includes("    12-19  class Box — A box of parts."), out.join("\n"));
    assert.ok(out.includes("      14-15  property parts — The parts, in order."), out.join("\n"));
  });

  it("prints a declaration with no doc comment as before, with no marker", () => {
    const out = codeLines(true);
    assert.ok(out.includes("    8-10  function bare"), out.join("\n"));
    assert.ok(out.includes("      16-18  method size"), out.join("\n"));
    assert.ok(out.includes("    25-27  export type Plain"), out.join("\n"));
  });

  it("keeps a run of short entries collapsed, with no sentence", () => {
    assert.ok(codeLines(true).includes("    21-24  3 short: const a … const c"), codeLines(true).join("\n"));
    assert.ok(codeLines(false).includes("    21-22  const a — One."), codeLines(false).join("\n"));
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

  it("prints nothing for a file with no gap and exits 0 when there are gaps", async () => {
    const root = dirname(dirname(fileURLToPath(import.meta.url)));
    const dir = join(fixture, "code");
    mkdirSync(dir, { recursive: true });
    writeFileSync(join(dir, "gap.ts"), "export const x = 1;\n");
    writeFileSync(join(dir, "full.ts"), "// Header.\n\n/** Doc. */\nexport const y = 2;\n");
    const child = spawn("npx", ["--no-install", "tsx", "scripts/outline.ts", "--exports", "--undocumented", dir], { cwd: root, stdio: ["ignore", "pipe", "pipe"] });
    let out = "";
    child.stdout.on("data", (d) => (out += d));
    const status = await new Promise((done) => child.on("close", done));
    assert.equal(status, 0);
    assert.equal(out, `${join(dir, "gap.ts")} — (no header comment)\n  1-1 const x\n`);
  });
});
