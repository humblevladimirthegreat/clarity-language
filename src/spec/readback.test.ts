import assert from "node:assert/strict";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { before, describe, it } from "node:test";

import { loadDefaultTables } from "../parse/default-tables.js";
import { readSpec } from "./file.js";
import { readback, type Readback } from "./readback.js";
import type { SpecFile } from "./types.js";
import { warmSolver } from "../interpret/solve-warm.js";

// The solver's start, once per shard: setup, not the first test's time (solve-warm.ts).
before(warmSolver);

const here = dirname(fileURLToPath(import.meta.url));
const tables = loadDefaultTables();
const read = (name: string): SpecFile => readSpec(join(here, "fixtures", `readback-${name}.spec.ab`), tables);
const spec = read("spec");

/** The pairs as `spec id~summary id verdict`. */
const pairsOf = (r: Readback): string[] => r.pairs.map((p) => `${p.spec.id}~${p.summary.id} ${p.diff.verdict}`);

describe("readback", () => {
  it("pairs every claim of a faithful summary, in any order, with nothing to report", async () => {
    const r = await readback(spec, read("faithful"));
    assert.deepEqual(pairsOf(r), ["b1~s3 same", "c1~s2 same", "f1~s1 same"]);
    assert.deepEqual([r.missing, r.extra, r.conflicts, r.clashes], [[], [], [], []]);
  });

  it("keeps a rule that lost its condition as one pair whose diff misses the condition's frame", async () => {
    const r = await readback(spec, read("dropped"));
    assert.deepEqual(pairsOf(r), ["b1~s1 same", "c1~s2 different", "f1~s3 same"]);
    const diff = r.pairs[1]!.diff;
    assert.deepEqual(
      diff.missing.map((f) => [f.family, f.values["gloss"]]),
      [["hinge", "if"]],
    );
    assert.deepEqual([diff.extra, diff.changed], [[], []]);
    assert.deepEqual([r.missing, r.extra, r.conflicts], [[], [], []]);
  });

  it("keeps a ban turned permission as one pair with a changed say frame, and a conflict naming both sides", async () => {
    const r = await readback(spec, read("allowed"));
    assert.deepEqual(pairsOf(r), ["b1~s1 different", "c1~s2 same", "f1~s3 same"]);
    const changed = r.pairs[0]!.diff.changed;
    assert.deepEqual(
      changed.map((c) => [c.family, c.fields, c.a.values["answer"], c.b.values["answer"]]),
      [["say", ["values"], "close", "open"]],
    );
    assert.deepEqual(
      r.conflicts.map((c) => [c.spec.map((s) => s.id), c.summary.map((s) => `${s.id}@${s.line}`)]),
      [[["b1"], ["s1@4"]]],
    );
    assert.deepEqual(r.clashes, []);
  });

  it("names a summary claim the spec does not make as extra", async () => {
    const r = await readback(spec, read("extra"));
    assert.deepEqual(pairsOf(r), ["b1~s1 same", "c1~s2 same", "f1~s3 same"]);
    assert.deepEqual(
      r.extra.map((s) => s.id),
      ["s4"],
    );
    assert.deepEqual([r.missing, r.conflicts], [[], []]);
  });

  it("names a spec claim the summary leaves out as missing", async () => {
    const r = await readback(read("extra"), spec);
    assert.deepEqual(
      r.missing.map((s) => s.id),
      ["s4"],
    );
    assert.deepEqual(r.extra, []);
  });

  it("pairs a spec sentence with its word-for-word copy, though an earlier spec sentence's claim matches the copy too", async () => {
    const r = await readback(read("twin-spec"), read("twin"));
    assert.deepEqual(pairsOf(r), ["x1~s2 different", "x2~s1 same"]);
    assert.deepEqual([r.missing, r.extra], [[], []]);
  });
});
