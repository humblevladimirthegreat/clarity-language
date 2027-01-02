import assert from "node:assert/strict";
import { before, describe, it } from "node:test";

import { buildLog, readQuestion } from "./log.js";
import { consequences } from "./solve-clingo.js";
import { follows } from "./solve-questions.js";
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

  it("a bid that opens a sentence is the offer, and the sentence is read as after a period", async () => {
    const offers = (...texts: string[]) => tr(...texts).program.match(/^holds\(bid\(.*?\)\)(?= :-)/gm) ?? [];
    const asked = async (text: string, question: string) => {
      const log = buildLog([{ speaker: "a", at: 0, text }], tables);
      return (await follows(log, readQuestion(log, question, tables)[0]!, { lexicon: tables })).verdict;
    };
    const close = ["holds(bid(azozo,close,1))"];
    const sleeps = ab("yel zalazun vezuvel.");
    const cases: [string, string[], string, string][] = [
      [ab("azozoxun. zalazun vezuvel."), close, sleeps, "yes"],
      [ab("azozoxun zalazun vezuvel."), close, sleeps, "yes"],
      [ab("azozoxun zalazun vezuvel."), close, ab("yel zalazun vowurol."), "unknown"],
      [ab("azozoxon zalazun vezuvel vul."), ["holds(bid(azozo,back,3))"], sleeps, "no"],
      [ab("uwexun zalazun vezuvel."), ['holds(bid(sp("a"),close,1))'], sleeps, "yes"],
      [ab("zalazun vezuvel."), [], ab("azozoxun yel zalazun vezuvel."), "yes"],
    ];
    for (const [text, offer, question, right] of cases) assert.deepEqual([offers(text), tr(text).left, await asked(text, question)], [offer, [], right], `${text} ${question}`);
    // The offer stands where the sentence has no row, and a reply that carries the sentence makes no offer of its own.
    for (const text of [ab("azozoxun yel zalazun vezuvel."), ab("azozoxun yol vowurol.")]) assert.deepEqual([offers(text), tr(text).left.map((l) => `${l.reading} ${l.key}`)], [close, ["t:0.0 edge:force"]], text);
    assert.deepEqual(offers(ab("azozoxun yel zalazun vezuvel."), ab("yuol zahelan.")), close);
    // So does that of a sentence that a stand-in before a period stands for, which claims nothing itself.
    assert.deepEqual(offers(ab("zazozon vezuyol darl. alazuxun zalazun vowurol.")), ["holds(bid(alazu,close,1))"]);
    assert.deepEqual(await limits(ab("azozoxan zalazun vezuvel."), ab("alazuxen zahelan vowurol.")), ["holds(limit(front))"]);
  });

  it("a later, lower bid narrows the limit, and a departure is a bid on the same scale", async () => {
    assert.deepEqual(await limits(ab("azozoxan."), ab("alazuxan."), ab("zazozon vowurol."), ab("azozoxon.")), ["holds(limit(back))"]);
    assert.deepEqual(await limits(ab("azozoxan."), ab("alazuxon."), ab("azozoxun.")), ["holds(limit(close))"]);
    assert.deepEqual(await limits(ab("azozoxen."), ab("alazuxen."), ab("azozoxan.")), ["holds(limit(front))"]);
  });
});
