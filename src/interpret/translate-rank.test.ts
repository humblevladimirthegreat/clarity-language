/** Solver tests for the `om` after a ranking's join word, which is each item's (`ownedItems`, translate-rank.ts). */
import assert from "node:assert/strict";
import { before, describe, it } from "node:test";

import { loadDefaultTables } from "../parse/default-tables.js";
import { buildLog } from "./log.js";
import { readText } from "./read.js";
import type { SolveVerdict } from "./solve-browser.js";
import { follows } from "./solve-questions.js";
import { warmSolver } from "./solve-warm.js";
import { translate } from "./translate.js";
import { ab } from "../ageben-marks.js";

// The solver's start, once per shard: setup, not the first test's time (solve-warm.ts).
before(warmSolver);

const tables = loadDefaultTables();

/** A log of one sentence, what its translation leaves out (`reason key`), and the answer to each question about it. */
type Case = [said: string, left: string[], questions: Readonly<Record<string, SolveVerdict>>];

async function hold(cases: readonly Case[]): Promise<void> {
  for (const [said, left, questions] of cases) {
    const log = buildLog([{ speaker: "a", at: 0, text: said }], tables);
    assert.deepEqual(translate(log, { lexicon: tables }).left.map((l) => `${l.reason} ${l.key}`), left, said);
    const got = await Promise.all(Object.keys(questions).map(async (q) => [q, (await follows(log, readText(q, tables)[0]!, { lexicon: tables })).verdict]));
    assert.deepEqual(Object.fromEntries(got), questions, said);
  }
}

describe(ab("solve: an `om` after a ranking's join word is each item's (social-ties.md#genitive)"), () => {
  it("with a verb and a manner, each item is the owner's and does the verb (comparative-arity.md#manner-scale)", async () => {
    const each: Readonly<Record<string, SolveVerdict>> = { [ab("zodozel om blahelan vowurol.")]: "yes", [ab("zogozel om blahelan vowurol.")]: "yes", [ab("zodozel vowurol.")]: "yes", [ab("zodozel om blazozon vowurol.")]: "unknown", [ab("zodozel om blahelan vezuvel.")]: "unknown" };
    await hold([
      [ab("zodozel zogozel zol hagamum om blahelan vowurol."), [], { ...each, [ab("zodozel zogozel zol hagamum om blahelan vowurol.")]: "yes", [ab("zodozel zogozel zol hagamum vowurol.")]: "yes", [ab("zogozel zodozel zol hagamum om blahelan vowurol.")]: "no" }],
      [ab("zodozel zogozel zanal zol hagamum om blahelan vowurol."), [], { ...each, [ab("zanal om blahelan vowurol.")]: "yes", [ab("zodozel zanal zol hagamum om blahelan vowurol.")]: "yes" }],
      [ab("zodozel zogozel zuol hagamum om blahelan vowurol."), [], { ...each, [ab("zogozel zodozel zol hagamum om blahelan vowurol.")]: "yes" }],
      [ab("zodozel zogozel zoel hagamum om blahelan vowurol."), [], { ...each, [ab("zogozel zodozel zoel hagamum om blahelan vowurol.")]: "yes" }],
      [ab("zodozel zogozel zom hagamum om blahelan vowurol."), ["dropped joinSeries:rankMore"], each],
      [ab("zazozon zalazun zol hagamum om blahelan vowurol."), [], { [ab("zazozon om blahelan vowurol.")]: "yes", [ab("zalazun vowurol.")]: "yes" }],
      // With no `om` no item is Ahelan's, and with one right before the join only the last is.
      [ab("zodozel zogozel zol hagamum vowurol."), [], { [ab("zodozel vowurol.")]: "yes", [ab("zodozel om blahelan vowurol.")]: "unknown", [ab("zodozel zogozel zol hagamum om blahelan vowurol.")]: "unknown" }],
      [ab("zodozel zogozel om blahelan zol hagamum vowurol."), [], { [ab("zogozel om blahelan vowurol.")]: "yes", [ab("zodozel om blahelan vowurol.")]: "unknown" }],
    ]);
  });

  it(ab("with a verb and no manner, the ranking answers itself and says of no item that it does the verb, as with no `om`"), async () => {
    const none: Readonly<Record<string, SolveVerdict>> = { [ab("zodozel om blahelan vowurol.")]: "unknown", [ab("zogozel om blahelan vowurol.")]: "unknown", [ab("zodozel vowurol.")]: "unknown" };
    await hold([
      [ab("zodozel zogozel zol vowurol."), ["dropped joinSeries:rankMore"], { ...none, [ab("zodozel zogozel zol vowurol.")]: "yes", [ab("zodozel zogozel zol om blahelan vowurol.")]: "unknown" }],
      [ab("zodozel zogozel zol om blahelan vowurol."), ["dropped joinSeries:rankMore"], { ...none, [ab("zodozel zogozel zol om blahelan vowurol.")]: "yes", [ab("zodozel zogozel zol vowurol.")]: "yes", [ab("zodozel zogozel om blahelan zol vowurol.")]: "yes", [ab("zodozel zogozel zol om blazozon vowurol.")]: "unknown" }],
      [ab("zodozel zogozel zom om blahelan vowurol."), ["dropped joinSeries:rankMore"], none],
      [ab("zodozel zogozel zaol om blahelan vowurol."), ["dropped joinSeries:inOrder"], none],
      [ab("zazozon dodozel dogozel dol om blahelan vayebel."), ["dropped joinSeries:rankMore"], { [ab("zazozon dodozel dogozel dol om blahelan vayebel.")]: "yes", [ab("zazozon dodozel dogozel dol vayebel.")]: "yes", [ab("zazozon dodozel om blahelan vayebel.")]: "unknown" }],
    ]);
  });

  it(ab("with *I* in the ranking and a verb, no row puts the `om` on it, so the sentence is left out"), async () => {
    await hold([[ab("zuwen zalazun zol hagamum om blahelan vowurol."), ["unused shared:scale"], { [ab("zalazun vowurol.")]: "unknown" }]]);
  });
});
