import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { expandFiles } from "../grammar/expand.js";
import { GRAMMAR_FILES } from "../grammar/index.js";
import { constructionRegistry } from "../grammar/registry.js";
import { loadDefaultTables } from "../parse/default-tables.js";
import { FRAME_KEYS, pairRow, type FrameFamily } from "../parse/scope.js";
import { frameKeyRows } from "../parse/scope-rows.js";
import { CLASSES, classOf, constructionKey, rowOf } from "./classes.js";
import { MEMBER_JOBS, rowClasses, rowIdKeys } from "./read-rows.js";

const overlays = [...loadDefaultTables().overlays.values()];
const constructionRows = expandFiles(GRAMMAR_FILES, MEMBER_JOBS).flatMap((file) => file.constructions ?? []);

describe("classification table (docs/meta/grammar-tables.md#rows)", () => {
  it("takes every key from a construction row's reads or a family row's form, none by hand", () => {
    assert.ok(Object.keys(CLASSES).length > 170, `CLASSES holds only ${Object.keys(CLASSES).length} keys`);
    const forms = frameKeyRows();
    const reads = rowClasses();
    const wrong: string[] = [];
    for (const [key, row] of Object.entries(CLASSES)) {
      const stated = FRAME_KEYS[key]
        ? (forms.get(key) ?? []).map((f) => ({ cls: `frame:${f.family}`, anchor: f.anchor, reach: f.reach }))
        : (reads.get(key) ?? []);
      if (stated.length === 0) wrong.push(`${key}: no grammar row states it`);
      for (const entry of stated) if (JSON.stringify(entry) !== JSON.stringify(row)) wrong.push(`${key}: ${JSON.stringify(row)} ≠ row ${JSON.stringify(entry)}`);
    }
    assert.deepEqual(wrong, []);
  });

  it("takes every frame row from scope.ts, and every frame key a row states is one of FRAME_KEYS", () => {
    for (const [key, row] of Object.entries(FRAME_KEYS)) assert.equal(CLASSES[key]?.cls, `frame:${row.family}`, key);
    const frames = Object.entries(CLASSES).filter(([, row]) => row.cls.startsWith("frame:")).map(([key]) => key);
    assert.deepEqual(frames.filter((key) => !FRAME_KEYS[key]), []);
    const stated = constructionRows.flatMap((row) => (row.reads?.classKey && row.reads.class.startsWith("frame:") ? [`${row.reads.classKey} ${row.reads.class}`] : []));
    stated.push(...[...frameKeyRows()].flatMap(([key, rows]) => rows.map((f) => `${key} frame:${f.family}`)));
    assert.deepEqual(
      stated.filter((line) => {
        const [key, cls] = line.split(" ");
        return CLASSES[key!]?.cls !== cls || !FRAME_KEYS[key!];
      }),
      [],
    );
  });

  it("maps every construction id to a row (interpreter.md#classification-table)", () => {
    const unmapped = [...constructionRegistry(overlays).keys()].filter((id) => {
      const key = constructionKey(id, overlays);
      return !key || !CLASSES[key];
    });
    assert.deepEqual(unmapped, [], "give each new construction row a `reads.classKey` or an `idKey` that CLASSES holds (src/grammar/)");
  });

  it("maps each registry id to the key on its row, which CLASSES holds", () => {
    const ids = rowIdKeys();
    const registry = [...constructionRegistry(overlays).keys()];
    assert.ok(registry.length > 300, `the registry holds only ${registry.length} ids`);
    const differ = registry.flatMap((id) => {
      const key = ids.get(id);
      if (key === undefined) return [`${id}: its row states no reads.classKey or idKey`];
      if (!CLASSES[key]) return [`${id}: ${key} is not a key of CLASSES`];
      const mapped = constructionKey(id, overlays);
      return mapped === key ? [] : [`${id}: constructionKey ${mapped} ≠ row ${key}`];
    });
    assert.deepEqual(differ, []);
  });

  it("maps a hook id to its row's class key, where the rows and the old mapping differed (the rows win)", () => {
    assert.equal(constructionKey("sentence.hookUnit.Hook", overlays), "hookJob:discourse");
    assert.equal(constructionKey("sentence.hookUnit.W", overlays), "unit:hook");
    assert.equal(constructionKey("hook.el", overlays), "edge:hook");
    assert.equal(constructionKey("hook.al", overlays), "edge:hook");
    assert.equal(constructionKey("hook.uem", overlays), "wordFamily:hook");
  });

  it("reads the unpicked marker `wohevem` as a detail (knowing.md#when-unsure)", () => {
    assert.equal(CLASSES["overlay:unpicked:w"]?.cls, "detail:unpicked");
    assert.equal(constructionKey("overlay.ohevem.w", overlays), "overlay:unpicked:w");
    assert.equal(CLASSES["overlay:unpicked:g"]?.cls, "detail:unpicked");
    assert.equal(constructionKey("overlay.ohevem.g", overlays), "overlay:unpicked:g");
  });
});

describe("pair table coverage (interpreter.md#pair-table)", () => {
  it("has a row for every two families that can share a clause", () => {
    const families = [...new Set(Object.values(FRAME_KEYS).filter((row) => row.reach === "clause").map((row) => row.family))].filter(
      (family) => !["bar", "quote", "unknown"].includes(family),
    ) as FrameFamily[];
    const missing: string[] = [];
    for (let i = 0; i < families.length; i++) {
      for (let j = i + 1; j < families.length; j++) if (!pairRow(families[i]!, families[j]!)) missing.push(`${families[i]} × ${families[j]}`);
    }
    // Same-family pairs: stance has a row; binder and intention are the scope statements' rows.
    for (const family of ["stance", "binder", "intention"] as const) if (!pairRow(family, family)) missing.push(`${family} × ${family}`);
    assert.deepEqual(missing, []);
  });
});

describe("rowOf", () => {
  it("returns the row for a key the table has", () => {
    assert.equal(rowOf("unit:h"), CLASSES["unit:h"]);
  });

  it("throws naming a key the table lacks, where classOf gives undefined", () => {
    assert.equal(classOf("unit:nosuch"), undefined);
    assert.throws(() => rowOf("unit:nosuch"), /^Error: no classification row for unit:nosuch$/);
  });
});
