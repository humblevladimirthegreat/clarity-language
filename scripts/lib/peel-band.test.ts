import assert from "node:assert/strict";
import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { after, before, describe, it } from "node:test";

import { allowlistRow } from "../../src/lint/allowlist.js";
import { loadHashRows, movedFromOf } from "../../src/lint/moved-from.js";
import {
  addCheckpointEntry,
  addSittingToUnit,
  firstTaughtId,
  formatSidebar,
  pageKeyOf,
  peelBand,
  resolveLinkPage,
  rewriteAnchorRefs,
  rewriteMarkdownLinks,
  setBandFrontMatter,
  sidebarPath,
  UNIT_EXPORT,
  writeSitting,
} from "./peel-band.ts";

const PARENT = `# Word endings

Lead.

## Beginner {#beginner}

### Citation {#citation-forms}

Cite [names](#proper-names).

### Practice {#beginner-practice}

Drill.

## Intermediate {#intermediate}

### Proper names {#proper-names}

Names of [citation](#citation-forms).

### Practice {#intermediate-practice}

Drill.

## See also

### More
`;

describe("peelBand, last remaining sitting", () => {
  const result = peelBand({
    parentPage: "word-endings.md",
    parentMarkdown: PARENT,
    band: "intermediate",
    newPage: "proper-names.md",
    title: "Names and titles",
  });

  it("copies the slice into a banded sitting and drops both band H2s", () => {
    assert.match(result.sitting, /^---\nband: intermediate\n---\n/);
    assert.match(result.sitting, /# Names and titles \{#names-and-titles\}/);
    assert.match(result.sitting, /### Proper names \{#proper-names\}/);
    assert.match(result.sitting, /### Practice \{#intermediate-practice\}/);
    assert.doesNotMatch(result.sitting, /## Intermediate/);
    assert.match(result.parent, /^---\nband: beginner\n---\n/);
    assert.doesNotMatch(result.parent, /## Beginner/);
    assert.doesNotMatch(result.parent, /## Intermediate/);
    assert.match(result.parent, /### Citation \{#citation-forms\}/);
    assert.match(result.parent, /## See also/);
  });

  it("rewrites same-page links that now cross files", () => {
    assert.match(result.parent, /Cite \[names\]\(proper-names.md#proper-names\)/);
    assert.match(result.sitting, /Names of \[citation\]\(word-endings.md#citation-forms\)/);
  });

  it("maps hashes and construction homes", () => {
    assert.deepEqual(result.hashRedirects, [
      { page: "word-endings.md", hash: "intermediate", to: "proper-names.md" },
      { page: "word-endings.md", hash: "beginner", to: "word-endings.md" },
    ]);
    assert.equal(result.linkMap.get("word-endings.md#proper-names"), "proper-names.md#proper-names");
    assert.equal(result.linkMap.get("word-endings.md#intermediate"), "proper-names.md");
    assert.equal(result.linkMap.get("word-endings.md#beginner"), "word-endings.md");
    assert.equal(result.homeMap.get("word-endings.md#intermediate"), "proper-names.md#proper-names");
    assert.equal(result.homeMap.get("word-endings.md#beginner"), "word-endings.md#citation-forms");
    assert.deepEqual(result.holding, {
      parent: "word-endings.md",
      page: "proper-names.md",
      band: "intermediate",
      title: "Names and titles",
    });
  });
});

describe("peelBand, middle band on a three-band page", () => {
  const md = `# Clause

## Beginner {#beginner}

### Roles {#role-letters}

## Intermediate {#intermediate}

### Left-bound {#left-bound-adjectives}

## Advanced {#advanced}

### Emphasis {#emphasis}
`;
  const result = peelBand({
    parentPage: "clause.md",
    parentMarkdown: md,
    band: "intermediate",
    newPage: "longer-chains.md",
    title: "Left-bound adjectives",
  });

  it("leaves the parent unsplit and only maps the peeled band", () => {
    assert.doesNotMatch(result.parent, /^---/);
    assert.match(result.parent, /## Beginner \{#beginner\}/);
    assert.match(result.parent, /## Advanced \{#advanced\}/);
    assert.doesNotMatch(result.parent, /## Intermediate/);
    assert.deepEqual(result.hashRedirects, [{ page: "clause.md", hash: "intermediate", to: "longer-chains.md" }]);
    assert.equal(result.linkMap.get("clause.md#beginner"), undefined);
    assert.equal(result.homeMap.get("clause.md#intermediate"), "longer-chains.md#left-bound-adjectives");
  });
});

describe("rewriteAnchorRefs", () => {
  it("keeps directory prefixes and drops a retired band hash", () => {
    const map = new Map([
      ["joins.md#intermediate", "rank-joins.md"],
      ["joins.md#clause-joins", "rank-joins.md#clause-joins"],
    ]);
    const { text } = rewriteAnchorRefs(
      "See [x](../grammar/joins.md#intermediate) and joins.md#clause-joins.",
      map,
    );
    assert.equal(text, "See [x](../grammar/rank-joins.md) and rank-joins.md#clause-joins.");
  });
});

describe("firstTaughtId", () => {
  it("names the first taught h3, else the h1", () => {
    assert.equal(firstTaughtId("# Joins\n\n### Practice\n\n### And\n"), "and");
    assert.equal(firstTaughtId("# Joins\n\nText.\n"), "joins");
  });

  it("throws on a page with no taught h3 and no h1", () => {
    assert.throws(() => firstTaughtId("## Only an h2\n\n### Practice\n"), /no taught h3 and no h1/);
  });
});

describe("rewriteMarkdownLinks", () => {
  it("retargets extensionless and html hrefs", () => {
    const map = new Map([["joins.md#intermediate", "rank-joins.md"]]);
    assert.equal(
      rewriteMarkdownLinks("See [x](./joins#intermediate) and [y](joins.html#intermediate).", "other.md", map),
      "See [x](./rank-joins) and [y](rank-joins.html).",
    );
  });
});

describe("resolveLinkPage", () => {
  it("reads claritish/ paths as lessons and bare names from the file's folder", () => {
    const lesson = "docs/grammar/claritish/labels.md";
    const cases: [string, string, string | undefined][] = [
      [lesson, "feelings.md#x", "claritish/feelings.md"],
      [lesson, "./feelings", "claritish/feelings.md"],
      [lesson, "../feelings.md", "feelings.md"],
      [lesson, "/feelings#x", "feelings.md"],
      [lesson, "#x", "claritish/labels.md"],
      ["docs/grammar/beginner/joins.md", "feelings.md", "feelings.md"],
      ["docs/grammar/purpose.md", "claritish/feelings.md", "claritish/feelings.md"],
      ["docs/grammar/purpose.md", "../claritish/feelings.md", "claritish/feelings.md"],
      ["docs/meta/x.md", "../grammar/claritish/feelings.md", "claritish/feelings.md"],
      ["claritish/labels.md", "feelings.html", "claritish/feelings.md"],
      ["joins.md", "https://example.com/feelings.md", undefined],
      ["docs/grammar/cheat-sheets/to-english.md", "joins-hooks.md#x", "cheat-sheets/joins-hooks.md"],
      ["cheat-sheets/to-english.md", "./joins-hooks", "cheat-sheets/joins-hooks.md"],
      ["docs/grammar/cheat-sheets/to-english.md", "/joins#x", "joins.md"],
      ["docs/grammar/cheat-sheets/to-english.md", "../beginner/joins.md", "joins.md"],
    ];
    for (const [from, target, key] of cases) assert.equal(resolveLinkPage(from, target), key, `${from} → ${target}`);
    assert.equal(pageKeyOf("/repo/docs/grammar/claritish/feelings.md"), "claritish/feelings.md");
    assert.equal(pageKeyOf("/repo/docs/grammar/beginner/feelings.md"), "feelings.md");
  });

  it("rewrites a link that moves between a stage page and a lesson in the file's own terms", () => {
    const into = new Map([["feelings.md#x", "claritish/feelings.md#y"]]);
    assert.equal(rewriteMarkdownLinks("[a](feelings.md#x)", "docs/grammar/purpose.md", into), "[a](claritish/feelings.md#y)");
    assert.equal(rewriteMarkdownLinks("[a](../feelings.md#x)", "claritish/labels.md", into), "[a](feelings.md#y)");
    const out = new Map([["claritish/feelings.md#y", "feelings.md#x"]]);
    assert.equal(rewriteMarkdownLinks("[a](claritish/feelings.md#y)", "purpose.md", out), "[a](feelings.md#x)");
    assert.equal(rewriteMarkdownLinks("[a](feelings.md#y)", "claritish/labels.md", out), "[a](../feelings.md#x)");
    assert.equal(rewriteAnchorRefs("docs/grammar/claritish/feelings.md#y", out).text, "docs/grammar/feelings.md#x");
  });
});

describe("setBandFrontMatter", () => {
  it("inserts or replaces band", () => {
    assert.equal(setBandFrontMatter("# Title\n", "beginner"), "---\nband: beginner\n---\n\n# Title\n");
    assert.match(setBandFrontMatter("---\noutline: false\n---\n\n# T\n", "advanced"), /band: advanced/);
  });
});

describe("addSittingToUnit", () => {
  const source = formatSidebar({
    orientation: [{ text: "Why Ageben", link: "/" }],
    beginnerUnits: [
      {
        text: "Sounds",
        items: [
          { text: "Phonology", link: "/phonology" },
          { text: "Word endings", link: "/word-endings" },
        ],
      },
      {
        text: "Speaker's view",
        items: [
          { text: "Clause", link: "/clause" },
          { text: "Joins", link: "/joins" },
        ],
      },
    ],
    intermediateUnits: [
      { text: "Sounds", items: [{ text: "Word shape", link: "/phonotactics" }] },
      { text: "Empty", items: [] },
    ],
  });
  const item = { text: "Names and titles", link: "/proper-names" };
  /** Each unit of a list as its title and its items' links. */
  const units = (text: string, exportName: string) =>
    (JSON.parse(text)[exportName] as { text: string; items: { link: string }[] }[]).map(
      (u): [string, string[]] => [u.text, u.items.map((it) => it.link)],
    );

  it("puts the row directly after the parent, in the parent's unit, in the file's JSON form", () => {
    const next = addSittingToUnit(source, { exportName: "beginnerUnits", item, parentLink: "/phonology" });
    assert.deepEqual(units(next, "beginnerUnits"), [
      ["Sounds", ["/phonology", "/proper-names", "/word-endings"]],
      ["Speaker's view", ["/clause", "/joins"]],
    ]);
    assert.ok(next.includes('\n          "link": "/phonology"\n        },\n        {\n          "text": "Names and titles",\n          "link": "/proper-names"\n        },\n'));
    assert.equal(next, formatSidebar(JSON.parse(next)));
    assert.equal(next.split("\n").length, source.split("\n").length + 4);
  });

  it("puts the row after a parent that ends its unit", () => {
    const next = addSittingToUnit(source, { exportName: "beginnerUnits", item, parentLink: "/joins" });
    assert.deepEqual(units(next, "beginnerUnits")[1], ["Speaker's view", ["/clause", "/joins", "/proper-names"]]);
  });

  it("with a unit title, puts the row at the end of that unit of the band", () => {
    const next = addSittingToUnit(source, { exportName: "intermediateUnits", item, parentLink: "/word-endings", unit: "Sounds" });
    assert.deepEqual(units(next, "intermediateUnits"), [
      ["Sounds", ["/phonotactics", "/proper-names"]],
      ["Empty", []],
    ]);
    assert.deepEqual(units(next, "beginnerUnits"), units(source, "beginnerUnits"));
  });

  it("fills an empty unit and finds a title with a quote, leaving the other lists as they are", () => {
    const empty = addSittingToUnit(source, { exportName: "intermediateUnits", item, unit: "Empty" });
    assert.deepEqual(units(empty, "intermediateUnits")[1], ["Empty", ["/proper-names"]]);
    assert.deepEqual(JSON.parse(empty).orientation, JSON.parse(source).orientation);
    const quoted = addSittingToUnit(source, { exportName: "beginnerUnits", item, unit: "Speaker's view" });
    assert.deepEqual(units(quoted, "beginnerUnits")[1], ["Speaker's view", ["/clause", "/joins", "/proper-names"]]);
  });

  it("rejects a parent in another band, an unknown unit, and a repeated sitting", () => {
    assert.throws(
      () => addSittingToUnit(source, { exportName: "intermediateUnits", item, parentLink: "/word-endings" }),
      /pass --unit/,
    );
    assert.throws(
      () => addSittingToUnit(source, { exportName: "beginnerUnits", item, parentLink: "/clause", unit: "Nope" }),
      /no unit titled "Nope"/,
    );
    assert.throws(
      () =>
        addSittingToUnit(source, {
          exportName: "beginnerUnits",
          item: { text: "Clause", link: "/clause" },
          parentLink: "/phonology",
        }),
      /already in beginnerUnits/,
    );
    assert.throws(() => addSittingToUnit(source, { exportName: "advancedUnits", item, unit: "Sounds" }), /missing/);
  });

  it("edits the real reading-order.json, which is in the form it writes", () => {
    const real = readFileSync(sidebarPath(), "utf8");
    assert.equal(real, formatSidebar(JSON.parse(real)));
    for (const exportName of Object.values(UNIT_EXPORT)) assert.ok(Array.isArray(JSON.parse(real)[exportName]), exportName);
    const fresh = { text: "A new sitting", link: "/a-new-sitting-for-the-test" };
    const next = addSittingToUnit(real, { exportName: UNIT_EXPORT.beginner, item: fresh, parentLink: "/joins" });
    const unit = units(next, UNIT_EXPORT.beginner).find(([, links]) => links.includes("/joins"))![1];
    assert.equal(unit[unit.indexOf("/joins") + 1], fresh.link);
    assert.equal(next.split("\n").length, real.split("\n").length + 4);
  });
});

describe("addCheckpointEntry", () => {
  const page = "---\nband: intermediate\n---\n\n# Names and titles {#names-and-titles}\n";

  it("adds a generate entry after band, its notes naming the parent, as the allowlist reads it", () => {
    const out = addCheckpointEntry(page, { parent: "word-endings.md" });
    assert.match(out, /^---\nband: intermediate\ncheckpoint:\n {2}status: generate\n {2}notes: /);
    assert.ok(out.endsWith("---\n\n# Names and titles {#names-and-titles}\n"));
    assert.deepEqual(allowlistRow("proper-names.md", out), {
      file: "proper-names.md",
      band: "intermediate",
      status: "generate",
      setting: "",
      introduces: "",
      path: "",
      notes: "Split off `word-endings.md`: fill in what to test, then write the checkpoint (or mark **skip** with a reason)",
    });
  });

  it("leaves a page that already has an entry", () => {
    const has = "---\nband: intermediate\ncheckpoint:\n  status: skip\n---\n\n# T {#t}\n";
    assert.equal(addCheckpointEntry(has, { parent: "word-endings.md" }), has);
  });
});

describe("peel-band --write (writeSitting)", () => {
  const SIDEBAR = formatSidebar({
    beginnerUnits: [{ text: "Endings", items: [{ text: "Word endings", link: "/word-endings" }] }],
    intermediateUnits: [{ text: "Names", items: [{ text: "Spelling", link: "/spelling" }] }],
  });
  const SPELLING = "---\nband: intermediate\nmovedFrom:\n  - from: /names.html#spelling\n    to: spelling\n---\n\n# Spelling {#spelling}\n";
  const decoys = new Map([
    ["docs/grammar/.vitepress/lib/hash-redirect.ts", "export const hashRedirects = []\n"],
    ["docs/meta/procedures/drill-generation.md", "# Drill generation\n"],
  ]);
  let root = "";
  before(() => {
    root = mkdtempSync(join(tmpdir(), "peel-band-"));
    const files = new Map([
      ...decoys,
      ["docs/grammar/.vitepress/lib/reading-order.json", SIDEBAR],
      ["docs/grammar/word-endings.md", PARENT],
      ["docs/grammar/intermediate/spelling.md", SPELLING],
    ]);
    for (const [file, text] of files) {
      mkdirSync(dirname(join(root, file)), { recursive: true });
      writeFileSync(join(root, file), text);
    }
  });
  after(() => rmSync(root, { recursive: true, force: true }));

  it("writes the sitting with a checkpoint entry, the sidebar row, and the hash rows as movedFrom", () => {
    const dir = join(root, "docs", "grammar");
    const result = peelBand({
      parentPage: "word-endings.md",
      parentMarkdown: PARENT,
      band: "intermediate",
      newPage: "proper-names.md",
      title: "Names and titles",
    });
    const sidebar = addSittingToUnit(readFileSync(sidebarPath(dir), "utf8"), {
      exportName: UNIT_EXPORT.intermediate,
      item: { text: "Names and titles", link: "/proper-names" },
      unit: "Names",
    });
    const files = writeSitting({
      grammarDir: dir,
      parentFile: "word-endings.md",
      parent: result.parent,
      sittingFile: "intermediate/proper-names.md",
      sitting: result.sitting,
      sidebar,
      hashRows: [...loadHashRows(dir), ...result.hashRedirects],
    });
    assert.deepEqual(files, [".vitepress/lib/reading-order.json", "intermediate/proper-names.md", "word-endings.md"]);
    const read = (file: string) => readFileSync(join(dir, file), "utf8");
    const sitting = read("intermediate/proper-names.md");
    assert.equal(allowlistRow("proper-names.md", sitting)?.status, "generate");
    assert.deepEqual(movedFromOf(sitting), [{ from: "/word-endings.html#intermediate" }]);
    assert.match(sitting, /^---\nband: intermediate\ncheckpoint:\n[\s\S]*\nmovedFrom:\n {2}- from: \/word-endings\.html#intermediate\n---\n\n# Names and titles/);
    const parent = read("word-endings.md");
    assert.deepEqual(movedFromOf(parent), [{ from: "/word-endings.html#beginner" }]);
    assert.equal(allowlistRow("word-endings.md", parent), undefined);
    assert.equal(read("intermediate/spelling.md"), SPELLING);
    assert.equal(read(".vitepress/lib/reading-order.json"), sidebar);
    for (const [file, text] of decoys) assert.equal(readFileSync(join(root, file), "utf8"), text, file);
  });
});
