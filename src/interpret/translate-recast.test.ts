import assert from "node:assert/strict";
import { before, describe, it } from "node:test";

import { buildLog } from "./log.js";
import { readText } from "./read.js";
import { follows } from "./solve-questions.js";
import { translate } from "./translate.js";
import { loadDefaultTables } from "../parse/default-tables.js";
import { warmSolver } from "./solve-warm.js";
import { ab } from "../ageben-marks.js";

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
    const t = tr(ab("zazozon vehohel. zalazun vazozor."));
    assert.deepEqual(t.left, []);
    assert.deepEqual(heads(t.program, "involving"), ["involving(ehohe(z(alazu)),azozo)"]);
    assert.match(t.program, /^holds\(ehohe\(z\(alazu\)\)\) :- on\("t:0\.1"\)\.$/m);
    assert.equal(await ask([ab("zazozon vehohel. zalazun vazozor.")], ab("zalazun vehohel.")), "yes");
  });

  it("row 82: a recast in a list of verbs is its own action, and involves its noun there", async () => {
    const said = ab("zazozon vehohel. zalazun vazozor vezuvel vam.");
    assert.deepEqual(tr(said).left, []);
    assert.deepEqual(heads(tr(said).program, "involving"), ["involving(ehohe(z(alazu)),azozo)"]);
    assert.equal(await ask([said], ab("zalazun vehohel.")), "yes");
    // An action of several verbs has no row in a list.
    assert.deepEqual(tr(ab("zazozon vehohel vowurol vam. zalazun vazozor vezuvel vam.")).left.map((l) => l.reading), ["t:0.1"]);
  });

  it("row 82: a first mention is involved as its own constant", () => {
    const t = tr(ab("zodozel vehohel. zalazun vodozer."));
    assert.deepEqual(heads(t.program, "involving"), ['involving(ehohe(z(alazu)),nm("t:0.0",z))']);
  });

  it("row 82: an antecedent sentence with no verb has no action to take again", () => {
    const t = tr(ab("zazozon gugowul. zalazun vazozor."));
    assert.deepEqual(t.left.map((l) => [l.reading, l.reason]), [["t:0.1", "noRow"]]);
  });

  it("row 83: a verb on `/ɡ/` is the event root's `isa`, in that same event", () => {
    const t = tr(ab("zalazun vowurol. zazozon gowuror."));
    assert.deepEqual(t.left, []);
    assert.deepEqual(heads(t.program, "sameevent"), ["sameevent(isa(azozo,owuro),owuro(z(alazu)))"]);
  });

  it("row 83: *is walking* gives *walks*, and *walks* does not give *is walking*", async () => {
    const said = [ab("zazozon vowurol. zalazun gowuror.")];
    assert.equal(await ask(said, ab("zalazun vowurol.")), "yes");
    assert.equal(await ask(said, ab("zalazun vowurol vul.")), "no");
    assert.equal(await ask(said, ab("zazozon gowurol.")), "unknown");
    assert.equal(await ask(said, ab("zahelan vowurol.")), "unknown");
  });

  it("row 82: the action taken again is each act of a list, and what stands after *instead*", async () => {
    for (const said of [ab("zazozon vowurol val. zalazun vazozor."), ab("zazozon vowurol vozuyel val. zalazun vazozor."), ab("zazozon vowurol vozuyel vam. zalazun vazozor.")]) {
      assert.deepEqual(tr(said).left, []);
      assert.equal(await ask([said], ab("zalazun vowurol.")), "yes", said);
      // What a closed list shut out is not taken again.
      assert.equal(await ask([said], ab("zalazun vezuvel.")), "unknown", said);
      assert.equal(await ask([said], ab("zalazun vozuyel.")), said.includes(ab("vozuyel")) ? "yes" : "unknown", said);
    }
    assert.deepEqual(heads(tr(ab("zazozon vowurol vozuyel vam. zalazun vazozor.")).program, "involving"), ["involving(owuro(z(alazu)),azozo)", "involving(ozuye(z(alazu)),azozo)"]);
    const instead = [ab("zazozon vowurol el vozuyel. zalazun vazozor.")];
    assert.equal(await ask(instead, ab("zalazun vozuyel.")), "yes");
    assert.equal(await ask(instead, ab("zalazun vowurol.")), "unknown");
  });

  it("row 83: each of a list is doing so, and a closed list says nobody else is", async () => {
    assert.equal(await ask([ab("zazozon vowurol. zalazun zam gowuror.")], ab("zalazun vowurol.")), "yes");
    assert.equal(await ask([ab("zazozon vowurol. zalazun zam gowuror.")], ab("zahelan vowurol.")), "unknown");
    assert.equal(await ask([ab("zazozon vowurol. zalazun zahelan zam gowuror.")], ab("zahelan vowurol.")), "yes");
    assert.equal(await ask([ab("zazozon vowurol. zalazun zam gowuror.")], ab("zazozon vowurol.")), "yes");
    assert.equal(await ask([ab("zazozon vowurol. zalazun zal gowuror.")], ab("zazozon vowurol.")), "both");
    // Being under way is another claim than doing it at all, so a word that resumes nothing shuts out no act.
    assert.equal(await ask([ab("zazozon vowurol. zalazun zal gowurol.")], ab("zazozon vowurol.")), "yes");
  });

  it("row 83: of an *or* list each item's act goes with that item (joins.md#join-endings)", async () => {
    const cases: [string, Record<string, string>][] = [
      [ab("zazozon vowurol. zalazun zahelan zel gowuror."), { [ab("zazozon vowurol.")]: "both", [ab("zalazun vowurol.")]: "unknown", [ab("zalon vowurol.")]: "no" }],
      [ab("zazozon vowurol. zalazun zahelan zael gowuror."), { [ab("zazozon vowurol.")]: "both" }],
      [ab("zazozon vowurol. zalazun zahelan zaem gowuror."), { [ab("zazozon vowurol.")]: "yes", [ab("zalazun vowurol.")]: "unknown", [ab("zalon vowurol.")]: "unknown" }],
      [ab("zazozon vowurol. zalazun zahelan zaem gowuror. zahelan vowurol vul."), { [ab("zalazun vowurol.")]: "yes" }],
      // Just one of the two does it, so Alazun doesn't.
      [ab("zazozon vowurol. zazozon zalazun zel gowuror."), { [ab("zazozon vowurol.")]: "yes", [ab("zalazun vowurol.")]: "no" }],
      [ab("zazozon vowurol. zalazun vowurol. zazozon zalazun zael gowuror."), { [ab("zazozon vowurol.")]: "yes" }],
    ];
    for (const [said, answers] of cases) for (const [asked, right] of Object.entries(answers)) assert.equal(await ask([said], asked), right, `${said} ? ${asked}`);
  });

  it("a same-role resume is neither", () => {
    const t = tr(ab("zazozon vehohel. zalazun vehoher."));
    assert.deepEqual([...heads(t.program, "involving"), ...heads(t.program, "sameevent")], []);
  });
});

describe("translate: a claim with no head term beside the recast rows", () => {
  it(ab("writes `zazozon dur vayebel.` as before"), () => {
    assert.doesNotThrow(() => tr(ab("zazozon dur vayebel.")));
  });
});

describe("translate: a word that points back at whoever did it (pronouns.md, roles.md#role-compounds)", () => {
  it("each member of a list it names is said to do the next act, and nobody else", async () => {
    for (const said of [ab("zazozon zal vowurol. zwuzowuror vozuyel."), ab("zazozon zalazun zam vowurol. zwuzowuror vozuyel."), ab("zazozon zal zwal vowurol. zwar vozuyel."), ab("zazozon zalazun zal zwal vowurol. zwar vozuyel.")]) {
      assert.equal(await ask([said], ab("zazozon vozuyel.")), "yes", said);
      assert.equal(await ask([said], ab("zalazun vozuyel.")), said.includes(ab("zalazun")) ? "yes" : "unknown", said);
      assert.equal(await ask([said], ab("zahelan vozuyel.")), "unknown", said);
    }
  });

  it("after *instead* it is the one who really did it (hooks.md#instead-el)", async () => {
    const said = [ab("zazozon el zalazun vowurol. zwuzowuror vozuyel.")];
    assert.equal(await ask(said, ab("zalazun vozuyel.")), "yes");
    assert.equal(await ask(said, ab("zazozon vozuyel.")), "unknown");
  });
});
