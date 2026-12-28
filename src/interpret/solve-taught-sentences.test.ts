/** Solver tests from sentences a page teaches: each case is a log, then the questions a reader of the page could answer from it. */
import assert from "node:assert/strict";
import { before, describe, it } from "node:test";

import { loadDefaultTables } from "../parse/default-tables.js";
import { buildLog } from "./log.js";
import { readText } from "./read.js";
import type { SolveVerdict } from "./solve-browser.js";
import { follows } from "./solve-questions.js";
import { warmSolver } from "./solve-warm.js";
import { translate } from "./translate.js";

// The solver's start, once per shard: setup, not the first test's time (solve-warm.ts).
before(warmSolver);

const tables = loadDefaultTables();
const logOf = (texts: readonly string[]) => buildLog(texts.map((text, at) => ({ speaker: "a", at, text })), tables);

/** Holds a log to be read whole, and each question about it to its answer. */
async function answers(texts: readonly string[], questions: Readonly<Record<string, SolveVerdict>>): Promise<void> {
  const log = logOf(texts);
  assert.deepEqual(translate(log, { lexicon: tables }).left, [], texts.join(" "));
  const got = await Promise.all(Object.keys(questions).map(async (q) => [q, (await follows(log, readText(q, tables)[0]!, { lexicon: tables })).verdict]));
  assert.deepEqual(Object.fromEntries(got), questions, texts.join(" "));
}

describe("solve: what a list word reaches (list-structure.md#a-word-for-the-whole-list)", () => {
  it("an adjective after the join is each name's, and leaves what the list does", async () => {
    await answers(["zazozon zalazun zal gelazem vowurol."], { "zalazun vowurol.": "yes", "zalazun gelazem.": "yes", "zazozon gelazem vowurol.": "yes", "zahelan gelazem.": "unknown" });
    await answers(["zazozon zodozel zal gelazem vowurol."], { "zazozon gelazem.": "yes", "zodozel gelazem vowurol.": "yes" });
    await answers(["zazozon zalazun zal vowurol."], { "zazozon zalazun zal gelazem vowurol.": "unknown" });
  });

  it("an adjective on *one of these* says it of no one member", () => {
    assert.deepEqual(translate(logOf(["zazozon zalazun zar gelazem vowurol."]), { lexicon: tables }).left.map((l) => l.key), ["shared:distribute"]);
  });

  it("a hook after the last item is that item's alone", async () => {
    await answers(["zazozon zodozel om blalazun zal vowurol."], { "zodozel om blalazun vowurol.": "yes", "zodozel vowurol.": "yes", "zazozon om blalazun vowurol.": "unknown", "zodozel om blahelan vowurol.": "unknown" });
    await answers(["zazozon zodozel om blohahal zal vowurol."], { "zodozel om blohahal vowurol.": "yes" });
  });

  it("an `om` after a rank's scale is each item's, and the scale still ranks them", async () => {
    await answers(["zodozel zogozel zol garolem om blahelan."], { "zodozel zogozel zol garolem om blahelan.": "yes", "zodozel zogozel zol garolem.": "yes", "zogozel zodozel zol garolem om blahelan.": "no" });
    await answers(["zodozel zogozel zol garolem."], { "zodozel zogozel zol garolem om blahelan.": "unknown" });
  });
});

describe("solve: sets and their exceptions (joins.md#everything-ua, hooks.md#except-ul)", () => {
  it("an exception inside the phrase leaves out whom an item before the join does", async () => {
    await answers(["zual ul zazozon vowurol."], { "zazozon vowurol.": "unknown", "zalazun vowurol.": "yes", "zazozon zual vowurol.": "yes", "zual vowurol.": "unknown" });
    await answers(["zazozon zual vowurol."], { "zual ul zazozon vowurol.": "yes" });
    await answers(["zual ul zazozon zalazun zal vowurol."], { "zalazun vowurol.": "unknown", "zahelan vowurol.": "yes" });
  });

  it("an open exception inside the phrase has no row, since others may be excepted too", () => {
    assert.deepEqual(translate(logOf(["zual um zazozon vowurol."]), { lexicon: tables }).left.map((l) => l.key), ["joinSeries:everythingBut"]);
  });
});

describe("solve: words that name no order, and whom a pointer means", () => {
  it("listed occasions are the same times in any order (more-occasions.md)", async () => {
    await answers(["zazozon vowurol herulal hanurul hal."], { "zazozon vowurol hanurul herulal hal.": "yes", "zazozon vowurol herulal hal.": "unknown" });
    await answers(["zazozon vowurol herulal hanurul hual."], { "zazozon vowurol hanurul herulal hual.": "yes" });
  });

  it("*exists* beside another verb is the new noun itself (predication.md#existence)", async () => {
    const log = logOf(["zodozel vuzuvem. xodozer zalen vehohel."]);
    const got = await Promise.all(["zodozel vuzuvem vehohel vam.", "zogozel vuzuvem vehohel vam."].map(async (q) => (await follows(log, readText(q, tables)[0]!, { lexicon: tables })).verdict));
    assert.deepEqual(got, ["yes", "unknown"]);
    await answers(["zodozel vuzuvem vehohel vam."], { "zodozel vuzuvem.": "yes", "zodozel vehohel.": "yes", "zogozel vuzuvem.": "unknown" });
  });

  it("a pointer means the one *instead* put in the role, not the one it replaced (hooks.md#instead-el)", async () => {
    await answers(["zazozon el zalazun vowurol.", "zwezer vozuyel."], { "zalazun vozuyel.": "yes", "zazozon vozuyel.": "unknown" });
    await answers(["zahelan dazozon el dalazun vayebel.", "zwuder vozuyel."], { "zalazun vozuyel.": "yes", "zazozon vozuyel.": "unknown" });
    await answers(["zazozon al zalazun vowurol.", "zwezer vozuyel."], { "zazozon vozuyel.": "yes", "zalazun vozuyel.": "unknown" });
  });
});
