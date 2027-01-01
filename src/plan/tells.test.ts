/** Which query can tell what isn't known (docs/meta/plan-planner.md#unknown), over the two queries of the wizard's world. */
import assert from "node:assert/strict";
import { before, describe, it } from "node:test";

import { SANDBOX } from "../game/scene.js";
import { LEAVE, planned } from "../game/test-planned.js";
import { valueKey } from "../generic-ui/values.js";
import { warmSolver } from "../interpret/solve-warm.js";
import { loadDefaultTables } from "../parse/default-tables.js";
import { tellsOf } from "./tells.js";
import { rulesOf } from "./trial-copy.js";
import type { When } from "./unknowns.js";
import { ab } from "../ageben-marks.js";

before(warmSolver);

const tables = loadDefaultTables();
const HOLDS = "z-tag.A | d-tag.O | v-hold";
const AT = "z-tag.A | [at | bl-tag.O]";
const IN = "z-tag.A | [in | bl-tag.O]";
const KNOWS = "z-tag.A | d-tag.O | v-knowledge";
const BANS = LEAVE.map((line) => line.replace(ab("hwuval."), ab("hwuvul.")));

/** When a query can tell that something is so of some things, or that it isn't, by the gate's rules. `unseen`: what no application finds yet. */
async function when(gloss: string, ids: readonly string[], policy: readonly string[], { so = true, unseen }: { so?: boolean; unseen?: string } = {}): Promise<When> {
  const at = await planned(SANDBOX.things, (records) => rulesOf(records, tables), ...policy);
  const out = await tellsOf({ functions: at.asking.tools, session: at.asking.session, things: at.asking.things, isUnseen: (v) => unseen !== undefined && valueKey(v).endsWith(`:${unseen}`) })(at.wanted(gloss, ids, so));
  assert.deepEqual(at.calls, [], "no query is called to know that it could be");
  return out;
}

describe("when a query can tell", () => {
  it("is now where nobody gave leave yet, later where it was asked already, and never where it is banned", async () => {
    const of = ["guard", "magnifier"];
    assert.deepEqual([await when(HOLDS, of, []), await when(HOLDS, of, LEAVE), await when(HOLDS, of, BANS)], ["now", "later", undefined]);
    assert.equal(await when(HOLDS, of, [], { so: false }), "now", "a list that leaves a thing out denies it");
  });

  it("is later for a thing that no application finds yet", async () => {
    assert.equal(await when(HOLDS, ["guard", "magnifier"], [], { unseen: "magnifier" }), "later");
  });

  it("is never for what no query speaks of, nor for a place that a thing is not in", async () => {
    assert.equal(await when(KNOWS, ["guard", "magnifier"], []), undefined);
    assert.deepEqual([await when(AT, ["magnifier", "hall"], []), await when(AT, ["magnifier", "hall"], [], { so: false }), await when(IN, ["magnifier", "hall"], [])], ["now", undefined, undefined]);
  });
});
