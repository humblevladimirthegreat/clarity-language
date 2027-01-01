// The engine runs a record is made of, in a file of their own: they build engines in child processes and read no
// repository, so the git tests of engine-diff.test.ts stay apart from their cost (docs/meta/testing.md#lean-tests).
import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { loadDefaultTables } from "../src/parse/default-tables.js";
import { project } from "../src/realize/meaning.js";
import { readTurn } from "../src/round-trip/corpus.js";
import { runEngines } from "./engine-diff.js";
import { sentenceKey } from "./lib/engine-diff-record.js";
import { ab } from "../src/ageben-marks.js";

describe("engine-diff run", { concurrency: false }, () => {
  it("records accept with the gloss, reject with the rejection id, and the reading", async () => {
    const ok = ab("zazozon vehohel el bledohel.");
    const bad = ab("zazozon vehohel el bledohel?");
    const run = await runEngines(["parse", "read"], [ok, bad]);
    assert.deepEqual(
      run.records.parse,
      new Map([
        [sentenceKey(ok), ab("accept z-Azozon | v-sit | [at | bl-table]", "Azozon")],
        [sentenceKey(bad), "reject sentenceEndMark"],
      ]),
    );
    assert.match(run.records.read!.get(sentenceKey(ok))!, /^#[0-9a-f]{12}$/);
    assert.match(run.records.read!.get(sentenceKey(bad))!, /^error #[0-9a-f]{12}$/);
    assert.equal(run.texts.get(sentenceKey(ok)), ok);
  });

  it("records a round-trip text's realized spelling and gloss", async () => {
    const text = ab("zazozon vehohel el bledohel.");
    const tables = loadDefaultTables();
    const meanings = project(readTurn(text, tables), tables);
    // Both at once: the two child processes of the run with 2 jobs build their engines while this one realizes.
    const runs = await Promise.all([2, 1].map((jobs) => runEngines(["realize"], [], jobs, () => [{ ageben: text, meanings }])));
    for (const run of runs) {
      assert.deepEqual(run.records.realize, new Map([[sentenceKey(text), ab(`realized ${text} = z-Azozon | v-sit | [at | bl-table]`, "Azozon")]]));
      assert.equal(run.texts.get(sentenceKey(text)), text);
    }
  });
});
