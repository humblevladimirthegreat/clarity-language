import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { createClassifyTablesFromRows } from "./classify.js";
import { parse } from "./index.js";
import { loadDefaultTables } from "./default-tables.js";
import { collectAmbiguity, morphConflictMemo } from "./ambiguity.js";
import type { AmbiguityConflict } from "./types.js";
import { asSpelling } from "../forms/spelling.js";

const tables = loadDefaultTables();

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
    const sense = [...tables.overlays.values()].find((o) => o.pos === "th" && /live evidential/i.test(o.definition))!;
    const result = parse(`th${sense.senseForm}`, tables, { checkAmbiguity: true });
    assert.deepEqual(result.ambiguity, []);
  });

  it("flags overlay vs restrictor when both apply with no grammar winner", () => {
    const planted = createClassifyTablesFromRows(
      [],
      [
        {
          job: "clues",
          senseForm: asSpelling("al"),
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
    assert.deepEqual(parse("hal", planted, { checkAmbiguity: true }).ambiguity, [
      { surface: "hal", stage: "classify", sources: ["overlay", "restrictor"], detail: "overlay:overlay vs restrictor:restrictor" },
    ]);
  });
});

describe("morphConflicts memo", () => {
  it("returns a fresh copy that a caller's mutation does not reach", () => {
    const planted: AmbiguityConflict = { surface: "zazozon", stage: "morph", sources: ["a", "b"], detail: "planted" };
    try {
      morphConflictMemo.set("zazozon", [{ ...planted, sources: [...planted.sources] }]);
      const first = collectAmbiguity("zazozon", tables);
      assert.deepEqual(first, [planted]);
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
