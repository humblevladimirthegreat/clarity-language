import assert from "node:assert/strict";
import { before, describe, it } from "node:test";

import { buildLog } from "./log.js";
import { consequences } from "./solve-clingo.js";
import { translate } from "./translate.js";
import { loadDefaultTables } from "../parse/default-tables.js";
import { warmSolver } from "./solve-warm.js";
import { ab } from "../ageben-marks.js";

// The solver's start, once per shard: setup, not the first test's time (solve-warm.ts).
before(warmSolver);

const tables = loadDefaultTables();
const tr = (...texts: string[]) => translate(buildLog(texts.map((text, at) => ({ speaker: "a", at, text })), tables), { lexicon: tables });

/** The limits the program derives, in every world. */
async function limits(...texts: string[]): Promise<string[]> {
  const run = await consequences(tr(...texts).program, "cautious");
  assert.ok(run.ok, run.ok ? "" : run.why);
  return run.atoms.filter((a) => a.startsWith("holds(limit(")).sort();
}

describe("translate: bids and the conversation's limit (rows 80 and 81, conversation-length.md#conversation-length)", () => {
  it("a bid is its greeter's offer, on the size series", () => {
    const t = tr(ab("azozoxan."), ab("uwexun."));
    assert.deepEqual(t.left, []);
    assert.match(t.program, /^holds\(bid\(azozo,open,4\)\) :- on\("t:0\.0"\)\.$/m);
    assert.match(t.program, /^holds\(bid\(sp\("a"\),close,1\)\) :- on\("t:1\.0"\)\.$/m);
    // A plain hello offers no time and stays left; a call with a vowel is its call's.
    assert.deepEqual(tr(ab("azozon.")).left.map((l) => `${l.reason} ${l.key}`), ["noRow reading:greeting"]);
    assert.doesNotMatch(tr(ab("yalazuxon.")).program, /bid\(/);
  });

  it("the lesser of two parties' bids sets the shared limit", async () => {
    assert.deepEqual(await limits(ab("azozoxan."), ab("alazuxen.")), ["holds(limit(front))"]);
    assert.deepEqual(await limits(ab("azozoxen."), ab("alazuxan.")), ["holds(limit(front))"]);
    assert.deepEqual(await limits(ab("azozoxon.")), ["holds(limit(back))"]);
  });

  it("a later, lower bid narrows the limit, and a departure is a bid on the same scale", async () => {
    assert.deepEqual(await limits(ab("azozoxan."), ab("alazuxan."), ab("zazozon vowurol."), ab("azozoxon.")), ["holds(limit(back))"]);
    assert.deepEqual(await limits(ab("azozoxan."), ab("alazuxon."), ab("azozoxun.")), ["holds(limit(close))"]);
    assert.deepEqual(await limits(ab("azozoxen."), ab("alazuxen."), ab("azozoxan.")), ["holds(limit(front))"]);
  });
});
