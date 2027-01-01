import assert from "node:assert/strict";
import { before, describe, it } from "node:test";

import { buildLog } from "./log.js";
import { readText } from "./read.js";
import { clashes } from "./solve.js";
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
const ask = async (text: string, question: string) => (await follows(logOf(...text.split(" | ")), readText(question, tables)[0]!, { lexicon: tables })).verdict;
const clashed = async (...texts: string[]) => (await clashes(logOf(...texts), { lexicon: tables })).clashes.map((c) => c.readings);

/** Each question's answer after its log, all asked before any is checked, so a failure shows every answer. */
const answers = async (cases: [log: string, question: string, verdict: string][]) => {
  const got = await Promise.all(cases.map(async ([log, question]) => [log, question, await ask(log, question)]));
  assert.deepEqual(got, cases);
};

describe("translate: the shortfall row (row 94, special-values.md#special-number-as-verb-and-adverb)", () => {
  it("*almost* denies the claim without it, and *barely* claims it", async () => {
    assert.match(tr(ab("zazozon hruwul vehohel.")).program, /^holds\(neg\(ehohe\(z\(azozo\)\)\)\) :- holds\(ehohe\(z\(azozo\),w\(.*\)\)\), on\("t:0\.0"\)\.$/m);
    assert.match(tr(ab("zazozon hrawul vehohel.")).program, /^holds\(ehohe\(z\(azozo\)\)\) :- holds\(ehohe\(z\(azozo\),w\(.*\)\)\), on\("t:0\.0"\)\.$/m);
    await answers([
      [ab("zazozon hruwul vehohel."), ab("zazozon vehohel."), "no"],
      [ab("zazozon hruwul vehohel."), ab("zazozon h-e- vehohel."), "yes"],
      [ab("zazozon hruwul vehohel."), ab("zazozon hrawul vehohel."), "no"],
      [ab("zazozon hrawul vehohel."), ab("zazozon vehohel."), "yes"],
      [ab("zazozon hrawul vehohel."), ab("zazozon h+e- vehohel."), "yes"],
      [ab("zazozon vehohel."), ab("zazozon hruwul vehohel."), "no"],
      [ab("zazozon vehohel."), ab("zazozon hrawul vehohel."), "unknown"],
    ]);
    assert.deepEqual(await clashed(ab("zazozon vehohel."), ab("zazozon hruwul vehohel.")), [["t:0.0", "t:0.1"]]);
  });

  it("on `/w/` before a predicate adjective or an adverb it measures that word", async () => {
    await answers([
      [ab("zazozon wruwul gonumul."), ab("zazozon gonumul."), "no"],
      [ab("zazozon wruwul gonumul."), ab("zazozon wruwul gonumul."), "yes"],
      [ab("zazozon wrawul gonumul."), ab("zazozon gonumul."), "yes"],
      [ab("zazozon gonumul."), ab("zazozon wrawul gonumul."), "unknown"],
      [ab("zazozon wruwul hamahum vowurol."), ab("zazozon hamahum vowurol."), "no"],
      [ab("zazozon wruwul hamahum vowurol."), ab("zazozon vowurol."), "yes"],
      // Another dog may be angry, so the plain question about a dog is open.
      [ab("zodozel wruwul gonumul vowurol."), ab("zodozel gonumul vowurol."), "unknown"],
      [ab("zodozel wruwul gonumul vowurol."), ab("zodozel vowurol."), "yes"],
    ]);
  });

  it("holds wherever the claim does: a hinge, a joined subject, a holder; never from a denied claim or a say word", async () => {
    const outcome = ab("zazozon hruwul vehohel thohem blarl zalazun vowurol.");
    const condition = ab("zahelan vozuyel thohem blarl zazozon vehohel.");
    await answers([
      [outcome, ab("zazozon vehohel."), "unknown"],
      [ab(`${outcome} | zalazun vowurol.`), ab("zazozon vehohel."), "no"],
      [ab(`${condition} | zazozon hrawul vehohel.`), ab("zahelan vozuyel."), "yes"],
      [ab(`${condition} | zazozon hruwul vehohel.`), ab("zahelan vozuyel."), "unknown"],
      [ab("zazozon zalazun zal hruwul vehohel."), ab("zalazun vehohel."), "no"],
      [ab("zazozon theyomalazun hruwul vehohel."), ab("zazozon theyomalazun vehohel."), "no"],
      [ab("zazozon theyomalazun hruwul vehohel."), ab("zazozon vehohel."), "unknown"],
      [ab("zazozon hruwul vehohel vul."), ab("zazozon vehohel."), "unknown"],
      [ab("zazozon hruwul vehohel hwuvom."), ab("zazozon vehohel hwuvom."), "unknown"],
    ]);
  });

  it("holds in a hinge's second clause where that is claimed, and in a sentence you say yourself", async () => {
    const after = (hinge: string) => ab(`zazozon vowurol ${hinge} blarl zalazun vozuyel hruwul.`);
    await answers([
      ...[ab("hezem"), ab("hahom"), ab("thezem"), ab("thahum"), ab("theyom")].map((hinge): [string, string, string] => [after(hinge), ab("zalazun vozuyel."), "no"]),
      [after(ab("thohem")), ab("zalazun vozuyel."), "unknown"],
      [ab("yal zuwen varn zazozon vowurol hruwul."), ab("zazozon vowurol."), "no"],
      [ab("yal zuwen varn zazozon vowurol hrawul."), ab("zazozon vowurol."), "yes"],
    ]);
  });

  it("the act it measures is without the measuring words before it, and at the place it resumes", async () => {
    await answers([
      [ab("zazozon vowurol han hruwul."), ab("zazozon vowurol."), "no"],
      [ab("zazozon vowurol hruwul han."), ab("zazozon vowurol."), "unknown"],
      [ab("zazozon vowurol hrawul hruwul."), ab("zazozon vowurol."), "no"],
      [ab("zazozon vowurol hruwul hrawul."), ab("zazozon vowurol."), "unknown"],
      [ab("zazozon vowurol hruwul hruwul."), ab("zazozon vowurol."), "unknown"],
      [ab("zazozon vowurol hruwul hual."), ab("zazozon vowurol."), "no"],
      [ab("zazozon vowurol hrawul hual."), ab("zazozon vowurol."), "yes"],
      [ab("zazozon vowurol el blohahal. zalazun vozuyel hruwul er."), ab("zalazun vozuyel."), "unknown"],
      [ab("zazozon vowurol el blohahal. zalazun vozuyel hruwul er."), ab("zalazun vozuyel el blohahal."), "no"],
    ]);
    assert.deepEqual(await clashed(ab("zazozon vowurol hruwul hruwul.")), []);
  });

  it("before a restrictor it measures the restrictor", async () => {
    await answers([
      [ab("zazozon vowurol wruwul hual."), ab("zazozon vowurol hual."), "no"],
      [ab("zazozon vowurol wruwul hual."), ab("zazozon vowurol wruwul hual."), "yes"],
      [ab("zazozon vowurol wruwul hual."), ab("zazozon vowurol wruwum hual."), "unknown"],
      [ab("zazozon vowurol wruwul hual."), ab("zazozon vowurol."), "unknown"],
      [ab("zazozon vowurol wruwul hual."), ab("zazozon vowurol el blohahal hual."), "no"],
      [ab("zazozon vowurol wruwul hal."), ab("zazozon vowurol hal."), "no"],
      [ab("zazozon vowurol wrawul har."), ab("zazozon vowurol hal."), "no"],
      [ab("zazozon vowurol wrawul har."), ab("zazozon vowurol wruwul hal."), "unknown"],
      [ab("zazozon vowurol wrawul hual."), ab("zazozon vowurol hual."), "yes"],
      [ab("zazozon vowurol hual."), ab("zazozon vowurol wrawul hual."), "unknown"],
      [ab("zazozon theyomalazun vowurol wruwul hual."), ab("zazozon theyomalazun vowurol hual."), "no"],
    ]);
    assert.deepEqual(await clashed(ab("zazozon vowurol hual."), ab("zazozon vowurol wruwul hual.")), [["t:0.0", "t:0.1"]]);
    assert.deepEqual(await clashed(ab("zazozon vowurol vul."), ab("zazozon vowurol wruwul hual.")), []);
  });

  it("a restrictor no margin is read on stays left", () => {
    const texts = [ab("zazozon vowurol wrawul hal."), ab("zazozon vowurol wruwul huam."), ab("zazozon vowurol wruwul har."), ab("zazozon vowurol herulal wruwul hual."), ab("zazozon vehohel wruwul hual thahum blarl zalazun vowurol.")];
    assert.deepEqual(texts.map((t) => tr(t).left.map((l) => l.reason)), texts.map(() => ["noRow"]));
  });
});
