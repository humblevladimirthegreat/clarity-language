import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { describe, it } from "node:test";

import { createClassifyTables } from "../parse/classify.js";
import { mapPassage, printMap, splitPassages } from "./cli.js";

const rootDir = join(dirname(fileURLToPath(import.meta.url)), "..", "..");
const tables = createClassifyTables(
  readFileSync(join(rootDir, "data", "lexicon-published.csv"), "utf8"),
  readFileSync(join(rootDir, "data", "lexicon-overlays.csv"), "utf8"),
  readFileSync(join(rootDir, "data", "lexicon-compounds.csv"), "utf8"),
);

/** Tables whose every read throws a `TypeError`: a parse that fails through a bug, not a rejection. */
const brokenTables = new Proxy(tables, {
  get() {
    throw new TypeError("broken tables");
  },
});

describe("mapPassage", () => {
  it("maps a passage that does not parse with each failing sentence as an unparsed leaf", () => {
    const map = mapPassage("zodozel zwal vowurol. zodozel zodozel zodozel.", tables);
    assert.deepEqual(
      map.children.map((c) => c.kind),
      ["clause", "unparsed"],
    );
  });

  it("throws when the parse fails through a bug, never mapping the passage as unparsed", () => {
    assert.throws(() => mapPassage("zodozel zwal vowurol.", brokenTables), TypeError);
  });
});

describe("printMap", () => {
  const map = mapPassage("xodozel zalen vowurol. zodozel zwal dugedel dwol vayebel. zwar vowurol.", tables);

  it("prints the collapsed view at depth 1: each clause folded with its count", () => {
    assert.deepEqual(printMap(map, { depth: 1 }), [
      "topic 🐕 xodozel (dog)",
      "  clause vowurol (walk) +1",
      "  clause vayebel (see) [new member] [new member] +2",
      "  clause vowurol (walk) +1",
    ]);
  });

  it("prints every node with --all: role letters, badges and cross-link markers", () => {
    assert.deepEqual(printMap(map, { all: true }), [
      "topic 🐕 xodozel (dog)",
      "  clause vowurol (walk)",
      "    role z xodozel (dog) -> anaphor xodozel",
      "  clause vayebel (see) [new member] [new member]",
      "    role z zodozel (dog)",
      "    role d dugedel (cookie)",
      "  clause vowurol (walk)",
      "    role z zodozel (dog) -> anaphor zodozel",
    ]);
  });

  it("prints a bracket with its badges and shared item before its first member", () => {
    assert.deepEqual(printMap(mapPassage("zodozel zogozel zal garolemx.", tables), { all: true }).slice(2, 4), [
      "    bracket zal [set] [collective]: zodozel, zogozel",
      "      shared detail garolemx (heavy-x)",
    ]);
  });

  it("prints a frame held by another frame bracketed inside its badge", () => {
    assert.deepEqual(printMap(mapPassage("zazozon vowurol uom thagom.", tables), { all: true }), [
      "root passage",
      "  clause vowurol (walk) [contrary to [plan]]",
      "    role z zazozon (Azozon)",
    ]);
  });

  it("keeps a shared node's `shared` prefix off its children's indent", () => {
    const lines = printMap(mapPassage("zodozel zogozel zal om blahelan vowurol.", tables), { all: true });
    assert.ok(!lines.some((l) => /^ *shared {3}/.test(l)), lines.join("\n"));
    const shared = lines.findIndex((l) => l.startsWith("      shared detail om "));
    assert.ok(shared >= 0, lines.join("\n"));
    assert.ok(lines[shared + 1]?.startsWith("        role b blahelan "), lines.join("\n"));
  });

  it("splits a file's passages on --- lines", () => {
    assert.deepEqual(splitPassages("a b.\n---\n\nc d.\n---\n"), ["a b.", "c d."]);
  });
});
