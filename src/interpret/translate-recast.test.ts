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

  it("row 82: a recast in a list of verbs is its own action, and involves its noun there", async () => {
    const said = "zazozon vehohel. zalazun vazozor vezuvel vam.";
    assert.deepEqual(tr(said).left, []);
    assert.deepEqual(heads(tr(said).program, "involving"), ["involving(ehohe(z(alazu)),azozo)"]);
    assert.equal(await ask([said], "zalazun vehohel."), "yes");
    // An action of several verbs has no row in a list.
    assert.deepEqual(tr("zazozon vehohel vowurol vam. zalazun vazozor vezuvel vam.").left.map((l) => l.reading), ["t:0.1"]);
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

  it("row 82: the action taken again is each act of a list, and what stands after *instead*", async () => {
    for (const said of ["zazozon vowurol val. zalazun vazozor.", "zazozon vowurol vozuyel val. zalazun vazozor.", "zazozon vowurol vozuyel vam. zalazun vazozor."]) {
      assert.deepEqual(tr(said).left, []);
      assert.equal(await ask([said], "zalazun vowurol."), "yes", said);
      // What a closed list shut out is not taken again.
      assert.equal(await ask([said], "zalazun vezuvel."), "unknown", said);
      assert.equal(await ask([said], "zalazun vozuyel."), said.includes("vozuyel") ? "yes" : "unknown", said);
    }
    assert.deepEqual(heads(tr("zazozon vowurol vozuyel vam. zalazun vazozor.").program, "involving"), ["involving(owuro(z(alazu)),azozo)", "involving(ozuye(z(alazu)),azozo)"]);
    const instead = ["zazozon vowurol el vozuyel. zalazun vazozor."];
    assert.equal(await ask(instead, "zalazun vozuyel."), "yes");
    assert.equal(await ask(instead, "zalazun vowurol."), "unknown");
  });

  it("row 83: each of a list is doing so, and a closed list says nobody else is", async () => {
    assert.equal(await ask(["zazozon vowurol. zalazun zam gowuror."], "zalazun vowurol."), "yes");
    assert.equal(await ask(["zazozon vowurol. zalazun zam gowuror."], "zahelan vowurol."), "unknown");
    assert.equal(await ask(["zazozon vowurol. zalazun zahelan zam gowuror."], "zahelan vowurol."), "yes");
    assert.equal(await ask(["zazozon vowurol. zalazun zam gowuror."], "zazozon vowurol."), "yes");
    assert.equal(await ask(["zazozon vowurol. zalazun zal gowuror."], "zazozon vowurol."), "both");
    // Being under way is another claim than doing it at all, so a word that resumes nothing shuts out no act.
    assert.equal(await ask(["zazozon vowurol. zalazun zal gowurol."], "zazozon vowurol."), "yes");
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

describe("translate: a word that points back at whoever did it (pronouns.md, roles.md#role-compounds)", () => {
  it("each member of a list it names is said to do the next act, and nobody else", async () => {
    for (const said of ["zazozon zal vowurol. zwuzowuror vozuyel.", "zazozon zalazun zam vowurol. zwuzowuror vozuyel.", "zazozon zal zwal vowurol. zwar vozuyel.", "zazozon zalazun zal zwal vowurol. zwar vozuyel."]) {
      assert.equal(await ask([said], "zazozon vozuyel."), "yes", said);
      assert.equal(await ask([said], "zalazun vozuyel."), said.includes("zalazun") ? "yes" : "unknown", said);
      assert.equal(await ask([said], "zahelan vozuyel."), "unknown", said);
    }
  });

  it("after *instead* it is the one who really did it (hooks.md#instead-el)", async () => {
    const said = ["zazozon el zalazun vowurol. zwuzowuror vozuyel."];
    assert.equal(await ask(said, "zalazun vozuyel."), "yes");
    assert.equal(await ask(said, "zazozon vozuyel."), "unknown");
  });
});
