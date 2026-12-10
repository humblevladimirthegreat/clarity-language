// `token-report --unit-sizes`: which workers count as a unit's, and the bucketed summary of the rows.
import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { namesUnit, unitSizeLines, unitWorkers, type Launched, type UnitRow } from "./token-report-unit-sizes.ts";

const launched = (session: string, desc: string, ctxMax: number, parent: string | null = null): Launched => ({ session, desc, ctxMax, parent });

const row = (id: string, tokens: number, files: number, workers: number, peakCtx: number): UnitRow => ({
  story: "s",
  phase: "P1",
  id,
  tail: false,
  size: { items: 2, files, reproductions: 0 },
  edit: { tokens, added: 0, dirs: 0 },
  procedureTokens: 0,
  tags: [],
  workers,
  peakCtx,
});

describe("unit sizes", () => {
  it("names a unit by its whole id, a continuation's suffix included", () => {
    assert.ok(namesUnit("Unit X2 the lifecycle", "X2"));
    assert.ok(namesUnit("Continuation X2-B tests", "X2"));
    assert.ok(namesUnit("C5-B launch check continuation", "C5"));
    assert.ok(!namesUnit("Unit X21", "X2"));
    assert.ok(!namesUnit("Unit AX2", "X2"));
  });

  it("counts the workers the phase's sessions launched for the unit, and their largest context", () => {
    const all = [
      launched("p1", "Unit C1 store", 80_000),
      launched("p1", "C1-B store, the rest", 120_000),
      launched("p1", "Unit C10 other", 190_000),
      launched("p1", "Explore for C1", 200_000, "a-worker"),
      launched("p2", "Unit C1 of another phase", 300_000),
    ];
    assert.deepEqual(unitWorkers(all, new Set(["p1"]), "C1"), { workers: 2, peakCtx: 120_000 });
    assert.deepEqual(unitWorkers(all, new Set(["p3"]), "C1"), { workers: 0, peakCtx: 0 });
  });

  it("prints a row per unit, then buckets the units with a worker by tokens and by files", () => {
    const lines = unitSizeLines({ rows: [row("A1", 5_000, 2, 1, 50_000), row("A2", 120_000, 13, 3, 160_000), row("A3", 30_000, 4, 0, 0)], skipped: ["gone: no story"] });
    assert.match(lines[0]!, /^## Unit sizes: 3 units of 1 stories, 2 with a worker found$/);
    assert.equal(lines[3], "s | P1 | A2 | 2 | 13 | 120000 | 0 | 0 | 3 | 160000");
    const bucket = (prefix: string) => lines.find((l) => l.trimStart().startsWith(prefix))!;
    assert.match(bucket("May edit 0–10k"), /units {3}1 {2}continued {3}0 {2}peak context 150k\+ {3}0$/);
    assert.match(bucket("May edit 25k–50k"), /units {3}0 /);
    assert.match(bucket("May edit 100k+"), /units {3}1 {2}continued {3}1 {2}peak context 150k\+ {3}1$/);
    assert.match(bucket("files    12+"), /units {3}1 {2}continued {3}1/);
    assert.deepEqual(lines.slice(-2), ["## Stories not read (1)", "  gone: no story"]);
  });
});
