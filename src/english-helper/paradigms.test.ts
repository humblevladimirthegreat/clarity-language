import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { loadParadigmBlocks } from "./load.js";
import { paradigmLines, parseParadigmBlocks, siteLink, tableCells } from "./paradigms.js";

const SHEET = [
  "# Sheet",
  "",
  "## Ranks {#ranks}",
  "",
  "| Ageben | Use | English | Stage |",
  "|--------|-----|---------|-------|",
  "| [Rank `o` (`zol`)](/comparatives#comparatives) | rank | *more … than* | B |",
  "| [Tie `oe` (`zoel`)](/comparatives#old-equatives) | tie | *as … as* | B |",
  "",
  "| Job | Example | Stage |",
  "|-----|---------|-------|",
  "| [Amount](/comparative-arity#amount-scale) | `zogozelx zodozelx zol gral.` | I |",
  "",
  "## Other {#other}",
  "",
  "| Form | Meaning |",
  "|------|---------|",
  "| `a|b` | [pipe](/hooks#hooks) |",
].join("\n");
const canonical = (link: string) => (link === "comparatives.md#old-equatives" ? "comparatives.md#equatives" : link);
const blocks = parseParadigmBlocks("cheat-sheets/test.md", SHEET, canonical);

describe("paradigm blocks", () => {
  it("splits cells on pipes outside code spans", () => {
    assert.deepEqual(tableCells("| `a|b` | x \\| y |"), ["`a|b`", "x | y"]);
  });

  it("reads site links as grammar pages", () => {
    assert.deepEqual(
      ["/comparatives#equatives", "/hooks", "/cheat-sheets/numbers#x", "https://example.com"].map(siteLink),
      ["comparatives.md#equatives", "hooks.md", undefined, undefined],
    );
  });

  it("reads one block per table, links resolved, the Stage column read as each row's band", () => {
    const sheet = "cheat-sheets/test.md";
    assert.deepEqual(blocks, [
      {
        sheet,
        heading: "Ranks",
        rows: [
          { links: ["comparatives.md#comparatives"], line: "- Rank `o` (`zol`) — rank — more … than", lean: "- `o` / `zol` — more … than", band: "beginner" },
          { links: ["comparatives.md#equatives"], line: "- Tie `oe` (`zoel`) — tie — as … as", lean: "- `oe` / `zoel` — as … as", band: "beginner" },
        ],
      },
      {
        sheet,
        heading: "Ranks",
        rows: [{ links: ["comparative-arity.md#amount-scale"], line: "- Amount — `zogozelx zodozelx zol gral.`", lean: "- `zogozelx zodozelx zol gral.`", band: "intermediate" }],
      },
      { sheet, heading: "Other", rows: [{ links: ["hooks.md#hooks"], line: "- `a|b` — pipe", lean: "- `a|b`" }] },
    ]);
  });

  it("leaves notation out of the lean line, and a row with no form left out of the section", () => {
    const formsOnly = parseParadigmBlocks("cheat-sheets/test.md", SHEET, canonical, (span) => span.startsWith("z"));
    assert.deepEqual(formsOnly.map((b) => b.rows.map((r) => r.lean)), [["- `zol` — more … than", "- `zoel` — as … as"], ["- `zogozelx zodozelx zol gral.`"], [""]]);
    assert.deepEqual(paradigmLines(formsOnly, ["hooks.md#hooks"], "rows", "lean"), []);
  });

  it("widens with the reach", () => {
    const ranks = ["### Ranks", "- `o` / `zol` — more … than", "- `oe` / `zoel` — as … as"];
    assert.deepEqual(
      (["rows", "table", "page", "sheet"] as const).map((reach) => paradigmLines(blocks, ["comparatives.md#equatives"], reach, "lean")),
      [["### Ranks", "- `oe` / `zoel` — as … as"], ranks, ranks, [...ranks, "### Ranks", "- `zogozelx zodozelx zol gral.`", "### Other", "- `a|b`"]],
    );
    assert.deepEqual(paradigmLines(blocks, [], "sheet"), []);
  });

  it("fills a cap nearest first", () => {
    assert.deepEqual(paradigmLines(blocks, ["comparatives.md#equatives"], "sheet", "lean", 80, "nearest"), [
      "### Ranks",
      "- `o` / `zol` — more … than",
      "- `oe` / `zoel` — as … as",
    ]);
  });

  it("indexes every cheat sheet", () => {
    const all = loadParadigmBlocks();
    assert.ok(all.length > 100);
    assert.ok(all.every((b) => b.sheet.startsWith("cheat-sheets/")));
    // Rows link canonical sections: a pinned old id resolves to its heading's id.
    assert.ok(all.some((b) => b.rows.some((r) => r.links.includes("comparatives.md#comparatives"))));
    // Notation spans are left out of the lean lines: a bare vowel, a slashed letter.
    const leanSpans = new Set(all.flatMap((b) => b.rows.flatMap((r) => [...r.lean.matchAll(/`([^`]+)`/g)].map((m) => m[1]!))));
    assert.ok(leanSpans.has("zol") && !leanSpans.has("o") && !leanSpans.has("/h/"));
  });
});

describe("fragment tags", () => {
  it("tableCells reads a tagged span as the untagged one", () => {
    assert.deepEqual(tableCells("| `a|b`{data-form=a.b} | x |"), ["`a|b`", "x"]);
  });
});
