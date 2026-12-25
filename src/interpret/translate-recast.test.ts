import assert from "node:assert/strict";
import { before, describe, it } from "node:test";

import { buildLog } from "./log.js";
import { readText } from "./read.js";
import { follows } from "./solve-questions.js";
import { translate } from "./translate.js";
import { loadDefaultTables } from "../parse/default-tables.js";
import { warmSolver } from "./solve-warm.js";

// The solver's start, once per shard: setup, not the first test's time (solve-warm.ts).
before(warmSolver);

const tables = loadDefaultTables();
const logOf = (...texts: string[]) => buildLog(texts.map((text, at) => ({ speaker: "a", at, text })), tables);
const tr = (...texts: string[]) => translate(logOf(...texts), { lexicon: tables });
const ask = async (texts: string[], question: string) => (await follows(logOf(...texts), readText(question, tables)[0]!, { lexicon: tables })).verdict;
/** The program's `holds` lines of one predicate, by name, without their bodies. */
const heads = (program: string, name: string) => [...program.matchAll(new RegExp(`^holds\\((${name}\\(.*\\))\\) :- `, "gm"))].map((m) => m[1]);

describe("translate: a recast resume (rows 82 and 83, resume-sense.md#resuming-in-a-different-role)", () => {
  it("row 82: a noun on `/v/` is the same action again, now involving that entity, in no role", async () => {
    const t = tr("zazozon vehohel. zalazun vazozor.");
    assert.deepEqual(t.left, []);
    assert.deepEqual(heads(t.program, "involving"), ["involving(ehohe(z(alazu)),azozo)"]);
    assert.match(t.program, /^holds\(ehohe\(z\(alazu\)\)\) :- on\("t:0\.1"\)\.$/m);
    assert.equal(await ask(["zazozon vehohel. zalazun vazozor."], "zalazun vehohel."), "yes");
  });

  it("row 82: a first mention is involved as its own constant", () => {
    const t = tr("zodozel vehohel. zalazun vodozer.");
    assert.deepEqual(heads(t.program, "involving"), ['involving(ehohe(z(alazu)),nm("t:0.0",z))']);
  });

  it("row 82: an antecedent sentence with no verb has no action to take again", () => {
    const t = tr("zazozon gugowul. zalazun vazozor.");
    assert.deepEqual(t.left.map((l) => [l.reading, l.reason]), [["t:0.1", "noRow"]]);
  });

  it("row 83: a verb on `/ɡ/` is the event root's `isa`, in that same event", () => {
    const t = tr("zalazun vowurol. zazozon gowuror.");
    assert.deepEqual(t.left, []);
    assert.deepEqual(heads(t.program, "sameevent"), ["sameevent(isa(azozo,owuro),owuro(z(alazu)))"]);
  });

  it("row 83: *is walking* gives *walks*, and *walks* does not give *is walking*", async () => {
    const said = ["zazozon vowurol. zalazun gowuror."];
    assert.equal(await ask(said, "zalazun vowurol."), "yes");
    assert.equal(await ask(said, "zalazun vowurol vul."), "no");
    assert.equal(await ask(said, "zazozon gowurol."), "unknown");
    assert.equal(await ask(said, "zahelan vowurol."), "unknown");
  });

  it("a same-role resume is neither", () => {
    const t = tr("zazozon vehohel. zalazun vehoher.");
    assert.deepEqual([...heads(t.program, "involving"), ...heads(t.program, "sameevent")], []);
  });
});

describe("translate: a claim with no head term beside the recast rows", () => {
  it("writes `zazozon dur vayebel.` as before", () => {
    assert.doesNotThrow(() => tr("zazozon dur vayebel."));
  });
});
