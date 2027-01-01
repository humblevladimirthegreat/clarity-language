import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { describe, it } from "node:test";

import { createClassifyTables } from "../parse/classify.js";
import { mapPassage, printMap, splitPassages } from "./cli.js";
import { ab } from "../ageben-marks.js";

const rootDir = join(dirname(fileURLToPath(import.meta.url)), "..", "..");
const tables = createClassifyTables(
  readFileSync(join(rootDir, "data", "lexicon-published.csv"), "utf8"),
  readFileSync(join(rootDir, "data", "lexicon-overlays.csv"), "utf8"),
  readFileSync(join(rootDir, "data", "lexicon-compounds.csv"), "utf8"),
);

describe("printMap", () => {
  const map = mapPassage(ab("xodozel zalen vowurol. zodozel zwal dugedel dwol vayebel. zwar vowurol."), tables);

  it("prints the collapsed view at depth 1: each clause folded with its count", () => {
    assert.deepEqual(printMap(map, { depth: 1 }), [
      ab("topic 🐕 xodozel (dog)", "xodozel"),
      ab("  clause vowurol (walk) +1", "vowurol"),
      ab("  clause vayebel (see) [new member] [new member] +2", "vayebel"),
      ab("  clause vowurol (walk) +1", "vowurol"),
    ]);
  });

  it("prints every node with --all: role letters, badges and cross-link markers", () => {
    assert.deepEqual(printMap(map, { all: true }), [
      ab("topic 🐕 xodozel (dog)", "xodozel"),
      ab("  clause vowurol (walk)", "vowurol"),
      ab("    role z xodozel (dog) -> anaphor xodozel", "xodozel"),
      ab("  clause vayebel (see) [new member] [new member]", "vayebel"),
      ab("    role z zodozel (dog)", "zodozel"),
      ab("    role d dugedel (cookie)", "dugedel"),
      ab("  clause vowurol (walk)", "vowurol"),
      ab("    role z zodozel (dog) -> anaphor zodozel", "zodozel"),
    ]);
  });

  it("prints a frame held by another frame bracketed inside its badge", () => {
    assert.deepEqual(printMap(mapPassage(ab("zazozon vowurol uom thagom."), tables), { all: true }), [
      "root passage",
      ab("  clause vowurol (walk) [contrary to [plan]]", "vowurol"),
      ab("    role z zazozon (Azozon)", "zazozon", "Azozon"),
    ]);
  });

  it("prints a bracket with its badges and shared item before its first member, the `shared` prefix off its children's indent", () => {
    assert.deepEqual(printMap(mapPassage(ab("zodozel zogozel zal om blahelan vowurol."), tables), { all: true }).slice(2, 5), [
      ab("    bracket zal [set] [distribute]: zodozel, zogozel", "zal", "zodozel, zogozel"),
      ab("      shared detail om (used-by)", "om"),
      ab("        role b blahelan (Ahelan)", "blahelan", "Ahelan"),
    ]);
  });

  it("splits a file's passages on --- lines", () => {
    assert.deepEqual(splitPassages("a b.\n---\n\nc d.\n---\n"), ["a b.", "c d."]);
  });
});
