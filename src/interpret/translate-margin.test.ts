import assert from "node:assert/strict";
import { before, describe, it } from "node:test";

import { buildLog } from "./log.js";
import { readText } from "./read.js";
import { clashes } from "./solve.js";
import { follows } from "./solve-questions.js";
import { translate } from "./translate.js";
import { loadDefaultTables } from "../parse/default-tables.js";
import { warmSolver } from "./solve-warm.js";

// The solver's start, once per shard: setup, not the first test's time (solve-warm.ts).
before(warmSolver);

const tables = loadDefaultTables();
const logOf = (...texts: string[]) => buildLog(texts.map((text, at) => ({ speaker: "a", at, text })), tables);
const tr = (...texts: string[]) => translate(logOf(...texts), { lexicon: tables });
const ask = async (text: string, question: string) => (await follows(logOf(...text.split(" | ")), readText(question, tables)[0]!, { lexicon: tables })).verdict;
const clashed = async (...texts: string[]) => (await clashes(logOf(...texts), { lexicon: tables })).clashes.map((c) => c.readings);

/** Each question's answer after its log, all asked before any is checked, so a failure shows every answer. */
const answers = async (cases: [log: string, question: string, verdict: string][]) => {
  const got = await Promise.all(cases.map(async ([log, question]) => [log, question, await ask(log, question)]));
  assert.deepEqual(got, cases);
};

describe("translate: the shortfall row (row 94, special-values.md#special-number-as-verb-and-adverb)", () => {
  it("*almost* denies the claim without it, and *barely* claims it", async () => {
    assert.match(tr("zazozon hruwul vehohel.").program, /^holds\(neg\(ehohe\(z\(azozo\)\)\)\) :- holds\(ehohe\(z\(azozo\),w\(.*\)\)\), on\("t:0\.0"\)\.$/m);
    assert.match(tr("zazozon hrawul vehohel.").program, /^holds\(ehohe\(z\(azozo\)\)\) :- holds\(ehohe\(z\(azozo\),w\(.*\)\)\), on\("t:0\.0"\)\.$/m);
    await answers([
      ["zazozon hruwul vehohel.", "zazozon vehohel.", "no"],
      ["zazozon hruwul vehohel.", "zazozon h-e- vehohel.", "yes"],
      ["zazozon hruwul vehohel.", "zazozon hrawul vehohel.", "no"],
      ["zazozon hrawul vehohel.", "zazozon vehohel.", "yes"],
      ["zazozon hrawul vehohel.", "zazozon h+e- vehohel.", "yes"],
      ["zazozon vehohel.", "zazozon hruwul vehohel.", "no"],
      ["zazozon vehohel.", "zazozon hrawul vehohel.", "unknown"],
    ]);
    assert.deepEqual(await clashed("zazozon vehohel.", "zazozon hruwul vehohel."), [["t:0.0", "t:0.1"]]);
  });

  it("on `/w/` before a predicate adjective or an adverb it measures that word", async () => {
    await answers([
      ["zazozon wruwul gonumul.", "zazozon gonumul.", "no"],
      ["zazozon wruwul gonumul.", "zazozon wruwul gonumul.", "yes"],
      ["zazozon wrawul gonumul.", "zazozon gonumul.", "yes"],
      ["zazozon gonumul.", "zazozon wrawul gonumul.", "unknown"],
      ["zazozon wruwul hamahum vowurol.", "zazozon hamahum vowurol.", "no"],
      ["zazozon wruwul hamahum vowurol.", "zazozon vowurol.", "yes"],
      // Another dog may be angry, so the plain question about a dog is open.
      ["zodozel wruwul gonumul vowurol.", "zodozel gonumul vowurol.", "unknown"],
      ["zodozel wruwul gonumul vowurol.", "zodozel vowurol.", "yes"],
    ]);
  });

  it("holds wherever the claim does: a hinge, a joined subject, a holder; never from a denied claim or a say word", async () => {
    const outcome = "zazozon hruwul vehohel thohem blarl zalazun vowurol.";
    const condition = "zahelan vozuyel thohem blarl zazozon vehohel.";
    await answers([
      [outcome, "zazozon vehohel.", "unknown"],
      [`${outcome} | zalazun vowurol.`, "zazozon vehohel.", "no"],
      [`${condition} | zazozon hrawul vehohel.`, "zahelan vozuyel.", "yes"],
      [`${condition} | zazozon hruwul vehohel.`, "zahelan vozuyel.", "unknown"],
      ["zazozon zalazun zal hruwul vehohel.", "zalazun vehohel.", "no"],
      ["zazozon theyomalazun hruwul vehohel.", "zazozon theyomalazun vehohel.", "no"],
      ["zazozon theyomalazun hruwul vehohel.", "zazozon vehohel.", "unknown"],
      ["zazozon hruwul vehohel vul.", "zazozon vehohel.", "unknown"],
      ["zazozon hruwul vehohel hwuvom.", "zazozon vehohel hwuvom.", "unknown"],
    ]);
  });

  it("before a restrictor it measures the restrictor", async () => {
    await answers([
      ["zazozon vowurol wruwul hual.", "zazozon vowurol hual.", "no"],
      ["zazozon vowurol wruwul hual.", "zazozon vowurol wruwul hual.", "yes"],
      ["zazozon vowurol wruwul hual.", "zazozon vowurol wruwum hual.", "unknown"],
      ["zazozon vowurol wruwul hual.", "zazozon vowurol.", "unknown"],
      ["zazozon vowurol wruwul hual.", "zazozon vowurol el blohahal hual.", "no"],
      ["zazozon vowurol wruwul hal.", "zazozon vowurol hal.", "no"],
      ["zazozon vowurol wrawul har.", "zazozon vowurol hal.", "no"],
      ["zazozon vowurol wrawul har.", "zazozon vowurol wruwul hal.", "unknown"],
      ["zazozon vowurol wrawul hual.", "zazozon vowurol hual.", "yes"],
      ["zazozon vowurol hual.", "zazozon vowurol wrawul hual.", "unknown"],
      ["zazozon theyomalazun vowurol wruwul hual.", "zazozon theyomalazun vowurol hual.", "no"],
    ]);
    assert.deepEqual(await clashed("zazozon vowurol hual.", "zazozon vowurol wruwul hual."), [["t:0.0", "t:0.1"]]);
    assert.deepEqual(await clashed("zazozon vowurol vul.", "zazozon vowurol wruwul hual."), []);
  });

  it("a restrictor no margin is read on stays left", () => {
    const texts = ["zazozon vowurol wrawul hal.", "zazozon vowurol wruwul huam.", "zazozon vowurol wruwul har.", "zazozon vowurol herulal wruwul hual.", "zazozon vehohel wruwul hual thahum blarl zalazun vowurol."];
    assert.deepEqual(texts.map((t) => tr(t).left.map((l) => l.reason)), texts.map(() => ["noRow"]));
  });
});
