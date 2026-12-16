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

  it("prints a frame held by another frame bracketed inside its badge", () => {
    assert.deepEqual(printMap(mapPassage("zazozon vowurol uom thagom.", tables), { all: true }), [
      "root passage",
      "  clause vowurol (walk) [contrary to [plan]]",
      "    role z zazozon (Azozon)",
    ]);
  });

  it("prints a bracket with its badges and shared item before its first member, the `shared` prefix off its children's indent", () => {
    assert.deepEqual(printMap(mapPassage("zodozel zogozel zal om blahelan vowurol.", tables), { all: true }).slice(2, 5), [
      "    bracket zal [set] [distribute]: zodozel, zogozel",
      "      shared detail om (used-by)",
      "        role b blahelan (Ahelan)",
    ]);
  });

  it("splits a file's passages on --- lines", () => {
    assert.deepEqual(splitPassages("a b.\n---\n\nc d.\n---\n"), ["a b.", "c d."]);
  });
});
