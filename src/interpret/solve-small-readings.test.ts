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
import { ab } from "../ageben-marks.js";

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
      [ab("h_9 zazozon vowurol."), ab("h_#9 zazozon vowurol."), "unknown"],
      [ab("h_#9 zazozon vowurol."), ab("h_9 zazozon vowurol."), "unknown"],
      [ab("h_#9 zazozon vowurol."), ab("h_#9 zazozon vowurol."), "yes"],
      [ab("h_#9 zazozon vowurol."), ab("zazozon vowurol."), "yes"],
      [ab("h_#09,07 zazozon vowurol."), ab("h_#9,7 zazozon vowurol."), "yes"],
      [ab("zubuval g_#22,7 vuzuvem."), ab("zubuval g_22,7 vuzuvem."), "unknown"],
    ]);
  });

  it("doing the same with someone says more than doing it too (resume-sense.md#resuming-in-a-different-role)", async () => {
    await answers([
      [ab("zazozon vehohel. zalazun vehoher."), ab("zalazun vazozor."), "unknown"],
      [ab("zazozon vehohel. zalazun vazozor."), ab("zalazun vazozor."), "yes"],
      [ab("zazozon vehohel. zalazun vazozor."), ab("zalazun vehoher."), "yes"],
      [ab("zodozel vehohel. zalazun vodozer."), ab("zalazun vodozer."), "yes"],
      [ab("zodozel gelazem vehohel. zalazun vodozer."), ab("zalazun vodozer."), "yes"],
      [ab("zazozon vowurol vozuyel vam. zalazun vowurol vozuyel vam."), ab("zalazun vazozor."), "unknown"],
      [ab("zazozoln vehohel. zalazun vazozor."), ab("zalazun vazozor."), "yes"],
      [ab("zazozon dahelan vayebel. zalazun vahelar."), ab("zalazun vazozor."), "unknown"],
      [ab("zazozon vowurol vozuyel vam. zalazun vazozor."), ab("zalazun vazozor."), "yes"],
      [ab("zazozon vehohel. zalazun vehohel vul."), ab("zalazun vazozor."), "no"],
    ]);
  });

  it("one thing a title names is not the title (spans-as-words.md#one-of-a-title)", async () => {
    await answers([
      [ab("zalazun d@<iPhone> vayebel."), ab("zalazun d^@<iPhone> vayebel."), "unknown"],
      [ab("zalazun d^@<iPhone> vayebel."), ab("zalazun d@<iPhone> vayebel."), "unknown"],
      [ab("zalazun d^@<iPhone> vayebel."), ab("zalazun d^@<iPhone> vayebel."), "yes"],
      [ab("zalazun d^@<iPhone> vayebel."), ab("zalazun d^@<Walkman> vayebel."), "unknown"],
      [ab("zalazun d^@<iPhone> vayebel vul."), ab("zalazun d^@<iPhone> vayebel."), "no"],
      [ab("zalazun d^@<iPhone> vayebel vul."), ab("zalazun d@<iPhone> vayebel."), "unknown"],
      // It brings a new thing in, which a later pointer reaches.
      [ab("zalazun d^@<iPhone> vayebel. zazozon dwuder vayebel."), ab("zazozon d^@<iPhone> vayebel."), "yes"],
    ]);
    assert.equal(await clashed(ab("zalazun d^@<iPhone> vayebel vul. zalazun d@<iPhone> vayebel.")), false);
    assert.equal(await clashed(ab("zalazun d^@<iPhone> vayebel vul. zalazun d^@<iPhone> vayebel.")), true);
  });

  it("a foreign name is not the foreign word spelled alike (spans.md#pos)", async () => {
    await answers([
      [ab("zazozon d<koala> vayebel."), ab("zazozon d@<koala> vayebel."), "unknown"],
      [ab("zazozon d@<koala> vayebel."), ab("zazozon d<koala> vayebel."), "unknown"],
      [ab("zazozon d<koala> vayebel."), ab("zazozon d<koala> vayebel."), "yes"],
      [ab("zazozon d@<koala> vayebel."), ab("zazozon d@<koala> vayebel."), "yes"],
      [ab("zazozon d<koala> vayebel vul."), ab("zazozon d@<koala> vayebel."), "unknown"],
    ]);
    assert.equal(await clashed(ab("zazozon d<koala> vayebel vul. zazozon d@<koala> vayebel.")), false);
    assert.equal(await clashed(ab("zazozon d@<koala> vayebel vul. zazozon d@<koala> vayebel.")), true);
  });

  it("one of a name is not the named one, denied either (proper-names.md#name-instance--ln)", async () => {
    await answers([
      [ab("zalazun dazozoln vayebel."), ab("zalazun dazozoln vayebel."), "yes"],
      [ab("zalazun dazozoln vayebel vul."), ab("zalazun dazozoln vayebel."), "no"],
      [ab("zalazun dazozoln vayebel vul."), ab("zalazun dazozon vayebel."), "unknown"],
      [ab("zalazun dazozon vayebel vul."), ab("zalazun dazozoln vayebel."), "unknown"],
    ]);
    assert.equal(await clashed(ab("zalazun dazozoln vayebel vul. zalazun dazozon vayebel.")), false);
    assert.equal(await clashed(ab("zalazun dazozoln vayebel vul. zalazun dazozoln vayebel.")), true);
  });

  it("*from X to Y* says one thing before the verb and around it (digit-strings.md#time)", async () => {
    await answers([
      [ab("zazozon ul bl_9 oel bl_17 vowurol.", "zazozon ul", "oel", "vowurol"), ab("zazozon ul bl_9 vowurol oel bl_17.", "zazozon ul", "vowurol oel"), "yes"],
      [ab("zazozon ul bl_9 vowurol oel bl_17.", "zazozon ul", "vowurol oel"), ab("zazozon ul bl_9 oel bl_17 vowurol.", "zazozon ul", "oel", "vowurol"), "yes"],
      [ab("zazozon ul bl_9 vowurol oel bl_17.", "zazozon ul", "vowurol oel"), ab("zazozon ul bl_9 oel bl_18 vowurol.", "zazozon ul", "oel", "vowurol"), "unknown"],
      [ab("zazozon ul bl_9 oel bl_17 vowurol.", "zazozon ul", "oel", "vowurol"), ab("zazozon ul bl_8 vowurol oel bl_17.", "zazozon ul", "vowurol oel"), "unknown"],
    ]);
  });

  it("the ending of a sake word says how long, and resumes nothing (sakes.md#time-horizon-endings-on-met)", async () => {
    await answers([
      [ab("zanal guwathal."), ab("zanal guwathar."), "unknown"],
      [ab("zanal guwathar."), ab("zanal guwathal."), "unknown"],
      [ab("zanal guwathar."), ab("zanal guwathar."), "yes"],
      [ab("zanal guwathul."), ab("zanal guwathur."), "unknown"],
      [ab("zanal guwathur."), ab("zanal guwathul."), "unknown"],
      // A plain adjective on **-r** still says the word it resumes.
      [ab("zazozon gugowul. zalazun gugowur."), ab("zalazun gugowul."), "yes"],
    ]);
  });
});
