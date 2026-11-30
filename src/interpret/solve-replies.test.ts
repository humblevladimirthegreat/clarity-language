/** Solver tests: a short reply's carried person terms keep the people of their own turn (fill-ask-jobs.md#short-replies). */
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { describe, it } from "node:test";

import { createClassifyTables } from "../parse/classify.js";
import { buildLog } from "./log.js";
import { clashes, type SolveOptions } from "./solve.js";

const here = dirname(fileURLToPath(import.meta.url));
const rootDir = join(here, "..", "..");
const tables = createClassifyTables(
  readFileSync(join(rootDir, "data", "lexicon-published.csv"), "utf8"),
  readFileSync(join(rootDir, "data", "lexicon-overlays.csv"), "utf8"),
  readFileSync(join(rootDir, "data", "lexicon-compounds.csv"), "utf8"),
  readFileSync(join(rootDir, "data", "word-slots.csv"), "utf8"),
);
const base: SolveOptions = { lexicon: tables };
const turns = (...pairs: [string, string][]) => buildLog(pairs.map(([speaker, text], at) => ({ speaker, at, text })), tables);
const clashSets = async (l: ReturnType<typeof turns>) => (await clashes(l, base)).clashes.map((c) => c.readings);

describe("solve: person pointers in a short reply (fill-ask-jobs.md#short-replies)", () => {
  it("a carried uwen is the earlier turn's speaker: A's I walk, B's never clash", async () => {
    assert.deepEqual(await clashSets(turns(["a", "zuwen vowurol."], ["b", "hal."])), [["t:0.0", "t:0.1"]]);
  });

  it("the reply's own uwen is its own turn's speaker: A's I walk, B's never I do not clash", async () => {
    assert.deepEqual(await clashSets(turns(["a", "zuwen vowurol."], ["b", "hal zuwen."])), []);
  });

  it("one speaker for both turns: the pointer's person is the same, and the reply clashes as before", async () => {
    assert.deepEqual(await clashSets(turns(["a", "zuwen vowurol."], ["a", "hal."])), [["t:0.0", "t:0.1"]]);
  });
});
