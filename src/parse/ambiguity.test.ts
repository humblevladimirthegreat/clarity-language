import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { describe, it } from "node:test";

import { createClassifyTables, createClassifyTablesFromRows } from "./classify.js";
import { parse } from "./index.js";
import { parseWord } from "./word.js";
import { classifyHits } from "./classify.js";
import { collectAmbiguity, morphConflictMemo } from "./ambiguity.js";
import type { AmbiguityConflict } from "./types.js";

const rootDir = join(dirname(fileURLToPath(import.meta.url)), "..", "..");
const tables = createClassifyTables(
  readFileSync(join(rootDir, "data", "lexicon-published.csv"), "utf8"),
  readFileSync(join(rootDir, "data", "lexicon-overlays.csv"), "utf8"),
  readFileSync(join(rootDir, "data", "lexicon-compounds.csv"), "utf8"),
);

describe("checkAmbiguity", () => {
  it("is off by default (no ambiguity field)", () => {
    const result = parse("zazozon vuwalal.", tables);
    assert.equal(result.ambiguity, undefined);
  });

  it("returns an empty list when the flag is on and nothing residual collides", () => {
    const result = parse("zazozon vuwalal.", tables, { checkAmbiguity: true });
    assert.deepEqual(result.ambiguity, []);
  });

  it("does not treat overlay-vs-published as unresolved (closed overlay rule)", () => {
    const sense = [...tables.overlays.values()].find(
      (o) => o.pos === "th" && /live evidential/i.test(o.definition),
    );
    assert.ok(sense);
    const result = parse(`th${sense.senseForm}`, tables, { checkAmbiguity: true });
    assert.deepEqual(result.ambiguity, []);
  });

  it("flags overlay vs restrictor when both apply with no grammar winner", () => {
    const planted = createClassifyTablesFromRows(
      [],
      [
        {
          senseForm: "al",
          pos: "h",
          emoji: "",
          kind: "evidential",
          gloss: "planted",
          definition: "planted overlay",
          mnemonic: "",
          anchor: "evidentiality.md#evidentiality",
        },
      ], [],
    );
    const hits = classifyHits(parseWord("hal"), planted);
    assert.ok(hits.some((h) => h.source === "overlay"));
    assert.ok(hits.some((h) => h.source === "restrictor"));
    const result = parse("hal", planted, { checkAmbiguity: true });
    assert.ok(result.ambiguity?.some((c) => c.stage === "classify" && c.sources.includes("overlay")));
  });
});

describe("morphConflicts memo", () => {
  it("gives the same result on a second call", () => {
    const first = collectAmbiguity("zazozon vuwalal.", tables);
    const second = collectAmbiguity("zazozon vuwalal.", tables);
    assert.deepEqual(second, first);
  });

  it("returns a fresh copy that a caller's mutation does not reach", () => {
    const planted: AmbiguityConflict = { surface: "zazozon", stage: "morph", sources: ["a", "b"], detail: "planted" };
    try {
      morphConflictMemo.set("zazozon", [{ ...planted, sources: [...planted.sources] }]);
      const first = collectAmbiguity("zazozon", tables);
      assert.ok(first.some((c) => c.stage === "morph" && c.detail === "planted"));
      first[0]!.sources.push("c");
      first[0]!.detail = "changed";
      first.push({ surface: "zazozon", stage: "morph", sources: ["x"], detail: "extra" });
      const second = collectAmbiguity("zazozon", tables);
      assert.deepEqual(second, [planted]);
      assert.deepEqual(morphConflictMemo.get("zazozon"), [planted]);
    } finally {
      morphConflictMemo.delete("zazozon");
    }
  });
});
