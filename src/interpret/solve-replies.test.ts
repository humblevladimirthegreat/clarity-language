/** Solver tests: a short reply's carried person terms keep the people of their own turn (fill-ask-jobs.md#short-replies). */
import assert from "node:assert/strict";
import { before, describe, it } from "node:test";

import { buildLog } from "./log.js";
import { clashes, type SolveOptions } from "./solve.js";
import { loadDefaultTables } from "../parse/default-tables.js";
import { warmSolver } from "./solve-warm.js";
import { ab } from "../ageben-marks.js";

// The solver's start, once per shard: setup, not the first test's time (solve-warm.ts).
before(warmSolver);

const tables = loadDefaultTables();
const base: SolveOptions = { lexicon: tables };
const turns = (...pairs: [string, string][]) => buildLog(pairs.map(([speaker, text], at) => ({ speaker, at, text })), tables);
const clashSets = async (l: ReturnType<typeof turns>) => (await clashes(l, base)).clashes.map((c) => c.readings);

describe("solve: person pointers in a short reply (fill-ask-jobs.md#short-replies)", () => {
  it(ab("a carried uwen is the earlier turn's speaker: A's I walk, B's never clash", "uwen"), async () => {
    assert.deepEqual(await clashSets(turns(["a", ab("zuwen vowurol.")], ["b", ab("hal.")])), [["t:0.0", "t:0.1"]]);
  });

  it(ab("the reply's own uwen is its own turn's speaker: A's I walk, B's never I do not clash", "uwen"), async () => {
    assert.deepEqual(await clashSets(turns(["a", ab("zuwen vowurol.")], ["b", ab("hal zuwen.")])), []);
  });

  it("one speaker for both turns: the pointer's person is the same, and the reply clashes as before", async () => {
    assert.deepEqual(await clashSets(turns(["a", ab("zuwen vowurol.")], ["a", ab("hal.")])), [["t:0.0", "t:0.1"]]);
  });
});
