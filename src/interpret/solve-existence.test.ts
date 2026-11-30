/** Solver tests: existence with `vuzuvem` (predication.md#existence; docs/meta/solver.md row 14, row 9). */
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { describe, it } from "node:test";

import { createClassifyTables } from "../parse/classify.js";
import { buildLog } from "./log.js";
import { readText } from "./read.js";
import { clashes, follows, type SolveOptions } from "./solve.js";
import { translate } from "./translate.js";
import type { Reading } from "./types.js";

const here = dirname(fileURLToPath(import.meta.url));
const rootDir = join(here, "..", "..");
const tables = createClassifyTables(
  readFileSync(join(rootDir, "data", "lexicon-published.csv"), "utf8"),
  readFileSync(join(rootDir, "data", "lexicon-overlays.csv"), "utf8"),
  readFileSync(join(rootDir, "data", "lexicon-compounds.csv"), "utf8"),
  readFileSync(join(rootDir, "data", "word-slots.csv"), "utf8"),
);
const q = (text: string): Reading => readText(text, tables)[0]!;
const base: SolveOptions = { lexicon: tables };
const named = (text: string, at: number) => ({ speaker: "a", at, text });
describe("solve: existence with vuzuvem (predication.md#existence)", () => {
  const said = (texts: string[]) => buildLog(texts.map((text, at) => named(text, at)), tables);
  const asked = "yel zodozel vuzuvem.";

  it("a new noun in any claim brings its thing in: there is a dog", async () => {
    for (const text of ["zodozel vuzuvem.", "zodozel gelazem."]) {
      const a = await follows(said([text]), q(asked), base);
      assert.deepEqual([a.verdict, a.because], ["yes", ["t:0.0"]], text);
    }
    assert.equal((await follows(said(["zogozel vuzuvem."]), q(asked), base)).verdict, "unknown");
    assert.equal((await follows(said([]), q(asked), base)).verdict, "unknown");
  });

  it("the no K fence denies it, as row 9's none(Id)", async () => {
    const a = await follows(said(["zul godozel vuzuvem."]), q(asked), base);
    assert.deepEqual([a.verdict, a.because], ["no", ["t:0.0"]]);
    assert.match(translate(said(["zul godozel vuzuvem."]), { lexicon: tables }).program, /^clash\(none\("t:0\.0"\)\) :- holds\(isa\(X,odoze\)\), on\("t:0\.0"\)\.$/m);
    for (const text of ["zodozel vuzuvem.", "zodozel gelazem."]) {
      assert.deepEqual((await clashes(said(["zul godozel vuzuvem.", text]), base)).clashes.map((c) => c.readings), [["t:0.0", "t:0.1"]], text);
    }
  });
});
