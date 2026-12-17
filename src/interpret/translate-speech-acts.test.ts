import assert from "node:assert/strict";
import { before, describe, it } from "node:test";

import { buildLog } from "./log.js";
import { readText } from "./read.js";
import { clashes } from "./solve.js";
import { follows } from "./solve-questions.js";
import { ownProgram, translate } from "./translate.js";
import { loadDefaultTables } from "../parse/default-tables.js";
import { warmSolver } from "./solve-warm.js";

// The solver's start, once per shard: setup, not the first test's time (solve-warm.ts).
before(warmSolver);

const tables = loadDefaultTables();
const logOf = (...texts: string[]) => buildLog(texts.map((text, at) => ({ speaker: "a", at, text })), tables);
const tr = (...texts: string[]) => translate(logOf(...texts), { lexicon: tables });
const ask = async (texts: string[], question: string) => (await follows(logOf(...texts), readText(question, tables)[0]!, { lexicon: tables })).verdict;
const clashed = async (...texts: string[]) => (await clashes(logOf(...texts), { lexicon: tables })).clashes.map((c) => c.readings);
/** The `holds` lines of a program that are not the speech-act verb's own term. */
const besideVerb = (...texts: string[]) => ownProgram(tr(...texts).program).split("\n").filter((l) => l.startsWith("holds(") && !/^holds\(v[a-z]+rn\(/.test(l));

describe("translate: the speaker's own speech act (row 74, stand-in-roles.md#speech-act-verbs)", () => {
  it("your own statement and confirmation claim the sentence, beside the verb's term", async () => {
    const t = tr("zuwen varn zalazun vehohel.", "zuwen vaorn zazozon vowurol.");
    assert.deepEqual(t.left, []);
    assert.match(t.program, /^holds\(varn\(z\(sp\("a"\)\),d\(cl\(ehohe\(z\(alazu\)\)\)\)\)\) :- on\("t:0\.0"\)\.$/m);
    assert.match(t.program, /^holds\(ehohe\(z\(alazu\)\)\) :- on\("t:0\.0"\)\.$/m);
    assert.match(t.program, /^holds\(owuro\(z\(azozo\)\)\) :- on\("t:0\.1"\)\.$/m);
    // The fixture's questions of sa1 and sa2.
    assert.equal(await ask(["zuwen varn zalazun vehohel."], "yel zalazun vehohel."), "yes");
    assert.equal(await ask(["zuwen vaorn zazozon vowurol."], "yel zazozon vowurol."), "yes");
  });

  it("your own denial claims the sentence's denial, and clashes with a claim of the sentence", async () => {
    assert.deepEqual(besideVerb("zuwen vuorn zalazun veruvol."), ['holds(neg(eruvo(z(alazu)))) :- on("t:0.0").']);
    assert.equal(await ask(["zuwen vuorn zalazun veruvol."], "yel zalazun veruvol."), "no");
    assert.deepEqual(await clashed("zuwen varn zalazun vehohel.", "zuwen vuorn zalazun vehohel."), [["t:0.0", "t:0.1"]]);
    assert.deepEqual(await clashed("zuwen vuorn zalazun veruvol.", "zalazun veruvol."), [["t:0.0", "t:0.1"]]);
  });

  it("a reported act claims nothing of its sentence, with another subject or with none", async () => {
    assert.deepEqual(besideVerb("zazozon vaorn zalazun vezuvel.", "varn zazozon vozuyel.", "zazozon vuorn zalazun vehohel."), []);
    assert.equal(await ask(["zazozon vaorn zalazun vezuvel."], "yel zalazun vezuvel."), "unknown");
    assert.deepEqual(await clashed("varn zalazun vehohel.", "zazozon vaorn zalazun vehohel.", "zuwen vuorn zalazun vehohel."), []);
  });

  it("the other six verbs claim nothing of their sentence, your own too", () => {
    assert.deepEqual(besideVerb(...["vorn", "vern", "vurn", "vaern", "vuern", "vuarn"].map((verb) => `zuwen ${verb} zalazun vudurul.`)), []);
  });

  it("reads a plain statement of the one speaker only", async () => {
    // Several speakers, a denied verb, and the act asked as a question.
    assert.deepEqual(besideVerb("zuwenx varn zalazun vehohel.", "zuwen thul varn zalazun vehohel."), []);
    assert.equal(await ask(["zalazun vehohel."], "yel zuwen vuorn zalazun vehohel."), "unknown");
    // The person told goes before the verb, and the act is still yours.
    assert.deepEqual(besideVerb("zuwen balazun varn zalazun vehohel."), ['holds(ehohe(z(alazu))) :- on("t:0.0").']);
  });
});
