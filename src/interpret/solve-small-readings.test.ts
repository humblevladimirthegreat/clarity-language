// Two forms a page tells apart, which the solver once wrote as one: a date and a clock time, *does the same with X* and
// *does too*, one thing a title names and the title, and how long a sake's effect lasts. Beside them, *from X to Y*, which
// a page says in two word orders with one meaning.
import assert from "node:assert/strict";
import { before, describe, it } from "node:test";

import { loadDefaultTables } from "../parse/default-tables.js";
import { buildLog, readQuestion } from "./log.js";
import { follows } from "./solve-questions.js";
import { warmSolver } from "./solve-warm.js";
import { clashes } from "./solve.js";

// The solver's start, once per shard: setup, not the first test's time (solve-warm.ts).
before(warmSolver);

const tables = loadDefaultTables();
const logOf = (text: string) => buildLog([{ speaker: "a", at: 0, text }], tables);
const answers = async (cases: readonly (readonly [string, string, string])[]): Promise<void> => {
  const got = [];
  for (const [said, asked] of cases) {
    const log = logOf(said);
    got.push([said, asked, (await follows(log, readQuestion(log, asked, tables)[0]!, { lexicon: tables })).verdict]);
  }
  assert.deepEqual(got, cases);
};
const clashed = async (said: string): Promise<boolean> => (await clashes(logOf(said), { lexicon: tables })).clashes.length > 0;

describe("two forms answer apart where a page tells them apart", () => {
  it("a date is no clock time, and its zeros say nothing (digit-strings.md#time)", async () => {
    await answers([
      ["h_9 zazozon vowurol.", "h_#9 zazozon vowurol.", "unknown"],
      ["h_#9 zazozon vowurol.", "h_9 zazozon vowurol.", "unknown"],
      ["h_#9 zazozon vowurol.", "h_#9 zazozon vowurol.", "yes"],
      ["h_#9 zazozon vowurol.", "zazozon vowurol.", "yes"],
      ["h_#09,07 zazozon vowurol.", "h_#9,7 zazozon vowurol.", "yes"],
      ["zubuval g_#22,7 vuzuvem.", "zubuval g_22,7 vuzuvem.", "unknown"],
    ]);
  });

  it("doing the same with someone says more than doing it too (resume-sense.md#resuming-in-a-different-role)", async () => {
    await answers([
      ["zazozon vehohel. zalazun vehoher.", "zalazun vazozor.", "unknown"],
      ["zazozon vehohel. zalazun vazozor.", "zalazun vazozor.", "yes"],
      ["zazozon vehohel. zalazun vazozor.", "zalazun vehoher.", "yes"],
      ["zodozel vehohel. zalazun vodozer.", "zalazun vodozer.", "yes"],
      ["zodozel gelazem vehohel. zalazun vodozer.", "zalazun vodozer.", "yes"],
      ["zazozon vowurol vozuyel vam. zalazun vowurol vozuyel vam.", "zalazun vazozor.", "unknown"],
      ["zazozoln vehohel. zalazun vazozor.", "zalazun vazozor.", "yes"],
      ["zazozon dahelan vayebel. zalazun vahelar.", "zalazun vazozor.", "unknown"],
      ["zazozon vowurol vozuyel vam. zalazun vazozor.", "zalazun vazozor.", "yes"],
      ["zazozon vehohel. zalazun vehohel vul.", "zalazun vazozor.", "no"],
    ]);
  });

  it("one thing a title names is not the title (spans-as-words.md#one-of-a-title)", async () => {
    await answers([
      ["zalazun d@<iPhone> vayebel.", "zalazun d^@<iPhone> vayebel.", "unknown"],
      ["zalazun d^@<iPhone> vayebel.", "zalazun d@<iPhone> vayebel.", "unknown"],
      ["zalazun d^@<iPhone> vayebel.", "zalazun d^@<iPhone> vayebel.", "yes"],
      ["zalazun d^@<iPhone> vayebel.", "zalazun d^@<Walkman> vayebel.", "unknown"],
      ["zalazun d^@<iPhone> vayebel vul.", "zalazun d^@<iPhone> vayebel.", "no"],
      ["zalazun d^@<iPhone> vayebel vul.", "zalazun d@<iPhone> vayebel.", "unknown"],
      // It brings a new thing in, which a later pointer reaches.
      ["zalazun d^@<iPhone> vayebel. zazozon dwuder vayebel.", "zazozon d^@<iPhone> vayebel.", "yes"],
    ]);
    assert.equal(await clashed("zalazun d^@<iPhone> vayebel vul. zalazun d@<iPhone> vayebel."), false);
    assert.equal(await clashed("zalazun d^@<iPhone> vayebel vul. zalazun d^@<iPhone> vayebel."), true);
  });

  it("a foreign name is not the foreign word spelled alike (spans.md#pos)", async () => {
    await answers([
      ["zazozon d<koala> vayebel.", "zazozon d@<koala> vayebel.", "unknown"],
      ["zazozon d@<koala> vayebel.", "zazozon d<koala> vayebel.", "unknown"],
      ["zazozon d<koala> vayebel.", "zazozon d<koala> vayebel.", "yes"],
      ["zazozon d@<koala> vayebel.", "zazozon d@<koala> vayebel.", "yes"],
      ["zazozon d<koala> vayebel vul.", "zazozon d@<koala> vayebel.", "unknown"],
    ]);
    assert.equal(await clashed("zazozon d<koala> vayebel vul. zazozon d@<koala> vayebel."), false);
    assert.equal(await clashed("zazozon d@<koala> vayebel vul. zazozon d@<koala> vayebel."), true);
  });

  it("one of a name is not the named one, denied either (proper-names.md#name-instance--ln)", async () => {
    await answers([
      ["zalazun dazozoln vayebel.", "zalazun dazozoln vayebel.", "yes"],
      ["zalazun dazozoln vayebel vul.", "zalazun dazozoln vayebel.", "no"],
      ["zalazun dazozoln vayebel vul.", "zalazun dazozon vayebel.", "unknown"],
      ["zalazun dazozon vayebel vul.", "zalazun dazozoln vayebel.", "unknown"],
    ]);
    assert.equal(await clashed("zalazun dazozoln vayebel vul. zalazun dazozon vayebel."), false);
    assert.equal(await clashed("zalazun dazozoln vayebel vul. zalazun dazozoln vayebel."), true);
  });

  it("*from X to Y* says one thing before the verb and around it (digit-strings.md#time)", async () => {
    await answers([
      ["zazozon ul bl_9 oel bl_17 vowurol.", "zazozon ul bl_9 vowurol oel bl_17.", "yes"],
      ["zazozon ul bl_9 vowurol oel bl_17.", "zazozon ul bl_9 oel bl_17 vowurol.", "yes"],
      ["zazozon ul bl_9 vowurol oel bl_17.", "zazozon ul bl_9 oel bl_18 vowurol.", "unknown"],
      ["zazozon ul bl_9 oel bl_17 vowurol.", "zazozon ul bl_8 vowurol oel bl_17.", "unknown"],
    ]);
  });

  it("the ending of a sake word says how long, and resumes nothing (sakes.md#time-horizon-endings-on-met)", async () => {
    await answers([
      ["zanal guwathal.", "zanal guwathar.", "unknown"],
      ["zanal guwathar.", "zanal guwathal.", "unknown"],
      ["zanal guwathar.", "zanal guwathar.", "yes"],
      ["zanal guwathul.", "zanal guwathur.", "unknown"],
      ["zanal guwathur.", "zanal guwathul.", "unknown"],
      // A plain adjective on **-r** still says the word it resumes.
      ["zazozon gugowul. zalazun gugowur.", "zalazun gugowul.", "yes"],
    ]);
  });
});
