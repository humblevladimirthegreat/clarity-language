// What a stretch of time bounds: *always* or *never* on a hook (row 38), *before that*, whose now, and a hooked join's bound on a noun.
import assert from "node:assert/strict";
import { before, describe, it } from "node:test";

import { loadDefaultTables } from "../parse/default-tables.js";
import { buildLog } from "./log.js";
import { readText } from "./read.js";
import { clashes } from "./solve.js";
import { follows } from "./solve-questions.js";
import { warmSolver } from "./solve-warm.js";
import { translate } from "./translate.js";

// The solver's start, once per shard: setup, not the first test's time (solve-warm.ts).
before(warmSolver);

const tables = loadDefaultTables();
const read = (said: string) => buildLog([{ speaker: "a", at: 0, text: said }], tables);
const check = async (said: string, answers: Record<string, string>): Promise<void> => {
  const log = read(said);
  for (const [asked, right] of Object.entries(answers)) assert.equal((await follows(log, readText(asked, tables)[0]!, { lexicon: tables, asker: { turn: 0 } })).verdict, right, `${said} ? ${asked}`);
};
const clashed = async (said: string): Promise<boolean> => (await clashes(read(said), { lexicon: tables })).clashes.length > 0;
const left = (said: string): string[] => translate(read(said), { lexicon: tables }).left.map((l) => `${l.reason} ${l.key}`);

describe("translate: a restrictor bounded by a time (row 38, hooked-joins.md#hooked-joins-time)", () => {
  it("*never during the storm* denies the storm alone", async () => {
    await check("zazozon vozuyel haxal blozulul.", { "zazozon vozuyel.": "unknown", "zazozon vozuyel hal.": "unknown", "zazozon vozuyel hual.": "no", "zazozon vozuyel al blozulul.": "no", "zazozon vozuyel haxual blozulul.": "no", "zazozon vozuyel haxal blozulul.": "yes" });
    assert.equal(await clashed("zazozon vozuyel haxal blozulul. zazozon vozuyel."), false);
    assert.equal(await clashed("zazozon vozuyel haxal blozulul. zazozon vozuyel hual."), true);
  });

  it("*always during the storm* says he did then, and is no plain *always*", async () => {
    await check("zazozon vozuyel haxual blozulul.", { "zazozon vozuyel.": "yes", "zazozon vozuyel hual.": "unknown", "zazozon vozuyel hal.": "no", "zazozon vozuyel hamxual blozulul.": "unknown", "zazozon vozuyel haxual blozulul.": "yes" });
    await check("zazozon vozuyel haxuam blozulul.", { "zazozon vozuyel huam.": "unknown", "zazozon vozuyel haxuam blozulul.": "yes" });
  });

  it("a plain *always* or *never* holds in any stretch", async () => {
    await check("zazozon vozuyel hual.", { "zazozon vozuyel haxual blozulul.": "yes", "zazozon vozuyel haxal blozulul.": "no" });
    await check("zazozon vozuyel hal.", { "zazozon vozuyel haxal blozulul.": "yes", "zazozon vozuyel haxual blozulul.": "no" });
  });

  it("a clause or a time in play is a landmark as a noun is (hooked-joins.md#hooked-joins-clause)", async () => {
    await check("zazozon vozuyel huxal blarl zalazun vezuvel.", { "zazozon vozuyel.": "unknown", "zalazun vezuvel.": "unknown", "zazozon vozuyel huxal blarl zalazun vezuvel.": "yes" });
    assert.equal(await clashed("zazozon vozuyel hal. zazozon vozuyel huxal blarl zalazun vezuvel."), false);
    const back = "zazozon vehohel huexual blozulul. zalazun vozuyel harxual.";
    assert.deepEqual(left(back), []);
    await check(back, { "zalazun vozuyel.": "yes", "zalazun vozuyel hual.": "unknown", "zalazun vozuyel haxual blozulul.": "yes" });
  });

  it("the bound keeps where the claim happens, and under *because* it has no row", async () => {
    await check("zazozon vehohel el blohahal. zalazun vozuyel er haxual blozulul.", { "zalazun vozuyel el blohahal.": "yes", "zalazun vozuyel el bluzahal.": "unknown" });
    assert.deepEqual(left("zazozon vozuyel haxual blozulul thahum blarl zalazun vezuvel."), ["noRow overlay:clause_hinge:stance"]);
    assert.deepEqual(left("zazozon vozuyel hual blazozon."), ["noRow lexReading:restrictor"]);
  });
});

describe("translate: *always* beside a time (restrictors.md#always-hual, restrictors.md#only-when-never-hal)", () => {
  it("*only at night* leaves open an *always* said of the night or of an hour, and rules out a plain one", async () => {
    await check("zahelan vazuvol hanurul hal.", { "zahelan vazuvol hual h_23.": "unknown", "zahelan vazuvol hual hanurul.": "unknown", "zahelan vazuvol hual.": "no", "zahelan vazuvol hual gelazem.": "no" });
    await check("zahelan vazuvol hanurul herulal hal.", { "zahelan vazuvol hual hanurul.": "unknown", "zahelan vazuvol hual herulal.": "unknown", "zahelan vazuvol hual.": "no" });
  });

  it("a clock time bounds *always* and *never* as a stretch does (row 38)", async () => {
    await check("zahelan vazuvol hual.", { "zahelan vazuvol hual h_23.": "yes", "zahelan vazuvol hal h_23.": "no" });
    await check("zahelan vazuvol hual h_23.", { "zahelan vazuvol h_23.": "yes", "zahelan vazuvol hual.": "unknown", "zahelan vazuvol hal.": "no", "zahelan vazuvol hual h_23.": "yes" });
    await check("zahelan vazuvol hal h_23.", { "zahelan vazuvol h_23.": "no", "zahelan vazuvol hual.": "no", "zahelan vazuvol hal.": "unknown", "zahelan vazuvol.": "unknown" });
  });

  it("what may be so at any time need not be so now, and can't never be so", async () => {
    const mayAnyTime = "hual zazozon vowurol thomam.";
    for (const asked of [mayAnyTime, `yel ${mayAnyTime}`]) {
      for (const [said, right] of [["zazozon vowurol vul.", "unknown"], ["zazozon vowurol hal.", "no"], ["zazozon vowurol hual.", "yes"], [mayAnyTime, "yes"], ["zazozon vowurol.", "unknown"]] as const) await check(said, { [asked]: right });
    }
  });
});

describe("translate: a sentence at another time than now", () => {
  it("*before that* bounds what its sentence says (verb-and-stance-joins.md#combining-verb-clause-and-stance-joins)", async () => {
    await check("zazozon vozuyel. xuon hal zazozor vozuyel.", { "zazozon vozuyel.": "yes", "zazozon vozuyel hal.": "no" });
    assert.equal(await clashed("zazozon vozuyel. xuon hal zazozor vozuyel."), false);
    assert.equal(await clashed("zazozon vozuyel. xuon zazozor vozuyel vul."), false);
    await check("zazozon vehohel. xuon hual zazozor vowurol.", { "zazozon vowurol.": "yes", "zazozon vowurol hual.": "unknown" });
    // *And then not* leaves the later act as things stand (clause-sequence.md#clause-sequence).
    await check("zazozon vehohel. xezem xun zazozor vowurol.", { "zazozon vowurol.": "no", "zazozon vehohel.": "yes" });
  });

  it("a word measured from a snapshot says nothing of now (as-of.md#as-of)", async () => {
    await check("zalazun haram henam bl_#22,7 vudurul.", { "zalazun haram vudurul.": "unknown", "zalazun vudurul.": "yes", "zalazun haram henam bl_#22,7 vudurul.": "yes", "zalazun haram henam bl_#20 vudurul.": "unknown" });
    await check("zalazun haram henam bl_#22,7 vudurul. zazozon haram henar vowurol.", { "zazozon haram vowurol.": "unknown", "zazozon vowurol.": "yes" });
    await check("zazozon huvul henam bl_#22,7 vowurol.", { "zazozon huvul vowurol.": "unknown" });
    await check("zuwen thenam bl_#22,7 thalom vudurul.", { "zuwen thalom vudurul.": "unknown", "zuwen thenam bl_#22,7 thalom vudurul.": "yes" });
  });

  it("a snapshot nobody claims claims nothing, and a real one does (as-of.md#as-of)", async () => {
    await check("zazozon hunom bl_#22,7 vehohel.", { "zazozon vehohel.": "unknown", "zazozon hunom bl_#22,7 vehohel.": "yes" });
    await check("zazozon hunom bl_#22,7 vehohel vul.", { "zazozon vehohel.": "unknown" });
    await check("zazozon henam bl_#22,7 vehohel.", { "zazozon vehohel.": "yes" });
  });
});

describe("a clause that replaces the one before it (hooks.md#discourse-hooks)", () => {
  it("is asked with what it replaces", async () => {
    await check("zazozon varuyol xam al zalazun vehohel.", { "zazozon varuyol xam el zalazun vehohel.": "unknown", "zazozon varuyol xam zalazun vehohel.": "yes", "zazozon varuyol xam al zalazun vehohel.": "yes" });
    await check("zazozon varuyol xam el zalazun vehohel.", { "zazozon varuyol xam el zalazun vehohel.": "yes", "zazozon varuyol xam al zalazun vehohel.": "unknown", "zalazun vehohel.": "yes" });
  });
});

describe("a hooked join's bound on a noun (hooked-joins.md#hooked-joins)", () => {
  it("someone in the bound is someone, and only in that bound", async () => {
    await check("doxar bluwen vuzuvem.", { "duxar bluwen vuzuvem.": "unknown", "doxar blalazun vuzuvem.": "unknown", "doxar bluwen vuzuvem.": "yes", "dar vuzuvem.": "yes" });
    await check("zar vowurol.", { "zexar blohahal vowurol.": "unknown" });
    await check("zazozon vezuyol bexar blohahal.", { "zazozon vezuyol bexar bluzahal.": "unknown", "zazozon vezuyol.": "yes" });
  });

  it("nobody in the bound says nothing of nobody at all, and its join is reported", async () => {
    await check("zexal blohahal vowurol.", { "zal vowurol.": "unknown", "zexal bluzahal vowurol.": "unknown", "zazozon vowurol.": "unknown" });
    assert.deepEqual(left("zexal blohahal vowurol."), ["dropped joinSeries:and"]);
  });
});
