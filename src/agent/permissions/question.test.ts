/** The question an ask verdict carries (docs/meta/agent-permissions.md#the-question): written by the realizer, a gap named. */
import assert from "node:assert/strict";
import { before, describe, it } from "node:test";

import { readText } from "../../interpret/read.js";
import { warmSolver } from "../../interpret/solve-warm.js";
import { loadDefaultTables } from "../../parse/default-tables.js";
import { project } from "../../realize/meaning.js";
import { checkPermission } from "./check.js";
import { type ActionClass, type ToolCall } from "./act.js";
import { questionFor } from "./question.js";
import { ab } from "../../ageben-marks.js";

// The solver's start, once per shard: setup, not the first test's time (solve-warm.ts).
before(warmSolver);

const tables = loadDefaultTables();
const write: ToolCall = { action: "write", payload: "src/a.ts", agent: ab("azozon") };

describe("the question", () => {
  it("an ask verdict carries the act under ask in the agent's voice, with the listener's leave for this act", async () => {
    const r = await checkPermission([], write, { tables, silence: "ask" });
    assert.deepEqual([r.verdict, r.question], ["ask", { gloss: 'y-soft-question | z-speaker | v-write | d-OPAQUE["src/a.ts"] | h-episode-event-ALLOW-said', ageben: ab("yem zuwen varuyol d<src/a.ts> hwuvam.") }]);
  });
  it("each action class asks with its own verb", async () => {
    const verbs: [ActionClass, string][] = [["read", ab("vanalayebel")], ["run", ab("vebuyoluyugol")], ["send", ab("vobohal")]];
    for (const [action, verb] of verbs) {
      const r = await checkPermission([], { ...write, action, payload: "ls -a" }, { tables, silence: "ask" });
      assert.equal(r.question && "ageben" in r.question ? r.question.ageben : r.question, ab(`yem zuwen ${verb} d<ls -a> hwuvam.`, "yem zuwen", "hwuvam"));
    }
  });
  it("no other verdict carries one", async () => {
    for (const silence of ["deny", undefined] as const) assert.equal((await checkPermission([], write, { tables, ...(silence ? { silence } : {}) })).question, undefined);
    const granted = [{ speaker: "policy", at: 0, text: ab("zazozon d<src/a.ts> varuyol hwuval.") }];
    assert.equal((await checkPermission(granted, write, { tables, silence: "ask" })).question, undefined);
  });
  it("a form the realizer cannot write comes back as its gap, named", () => {
    const view = project([readText(ab("zazozon d<src/a.ts> varuyol."), tables)[0]!], tables)[0]!;
    view.claim.details.push({ kind: "adverb", key: "no:such-row", values: {} });
    const q = questionFor(view, tables);
    assert.ok("gap" in q, JSON.stringify(q));
    assert.match(q.gap.detail, /no:such-row/);
  });
});
