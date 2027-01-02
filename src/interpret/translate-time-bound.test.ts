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
import { ab } from "../ageben-marks.js";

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
    await check(ab("zazozon vozuyel haxal blozulul."), { [ab("zazozon vozuyel.")]: "unknown", [ab("zazozon vozuyel hal.")]: "unknown", [ab("zazozon vozuyel hual.")]: "no", [ab("zazozon vozuyel al blozulul.")]: "no", [ab("zazozon vozuyel haxual blozulul.")]: "no", [ab("zazozon vozuyel haxal blozulul.")]: "yes" });
    assert.equal(await clashed(ab("zazozon vozuyel haxal blozulul. zazozon vozuyel.")), false);
    assert.equal(await clashed(ab("zazozon vozuyel haxal blozulul. zazozon vozuyel hual.")), true);
  });

  it("*always during the storm* says he did then, and is no plain *always*", async () => {
    await check(ab("zazozon vozuyel haxual blozulul."), { [ab("zazozon vozuyel.")]: "yes", [ab("zazozon vozuyel hual.")]: "unknown", [ab("zazozon vozuyel hal.")]: "no", [ab("zazozon vozuyel hamxual blozulul.")]: "unknown", [ab("zazozon vozuyel haxual blozulul.")]: "yes" });
    await check(ab("zazozon vozuyel haxuam blozulul."), { [ab("zazozon vozuyel huam.")]: "unknown", [ab("zazozon vozuyel haxuam blozulul.")]: "yes" });
  });

  it("a plain *always* or *never* holds in any stretch", async () => {
    await check(ab("zazozon vozuyel hual."), { [ab("zazozon vozuyel haxual blozulul.")]: "yes", [ab("zazozon vozuyel haxal blozulul.")]: "no" });
    await check(ab("zazozon vozuyel hal."), { [ab("zazozon vozuyel haxal blozulul.")]: "yes", [ab("zazozon vozuyel haxual blozulul.")]: "no" });
  });

  it("a clause or a time in play is a landmark as a noun is (hooked-joins.md#hooked-joins-clause)", async () => {
    await check(ab("zazozon vozuyel huxal blarl zalazun vezuvel."), { [ab("zazozon vozuyel.")]: "unknown", [ab("zalazun vezuvel.")]: "unknown", [ab("zazozon vozuyel huxal blarl zalazun vezuvel.")]: "yes" });
    assert.equal(await clashed(ab("zazozon vozuyel hal. zazozon vozuyel huxal blarl zalazun vezuvel.")), false);
    const back = ab("zazozon vehohel huexual blozulul. zalazun vozuyel harxual.");
    assert.deepEqual(left(back), []);
    await check(back, { [ab("zalazun vozuyel.")]: "yes", [ab("zalazun vozuyel hual.")]: "unknown", [ab("zalazun vozuyel haxual blozulul.")]: "yes" });
  });

  it("the bound keeps where the claim happens, and under *because* it has no row", async () => {
    await check(ab("zazozon vehohel el blohahal. zalazun vozuyel er haxual blozulul."), { [ab("zalazun vozuyel el blohahal.")]: "yes", [ab("zalazun vozuyel el bluzahal.")]: "unknown" });
    assert.deepEqual(left(ab("zazozon vozuyel haxual blozulul thahum blarl zalazun vezuvel.")), ["noRow overlay:clause_hinge:stance"]);
    assert.deepEqual(left(ab("zazozon vozuyel hual blazozon.")), ["noRow lexReading:restrictor"]);
  });
});

describe("translate: *always* beside a time (restrictors.md#always-hual, restrictors.md#only-when-never-hal)", () => {
  it("*only at night* leaves open an *always* said of the night or of an hour, and rules out a plain one", async () => {
    await check(ab("zahelan vazuvol hanurul hal."), { [ab("zahelan vazuvol hual h_23.")]: "unknown", [ab("zahelan vazuvol hual hanurul.")]: "unknown", [ab("zahelan vazuvol hual.")]: "no", [ab("zahelan gelazem vazuvol hual.")]: "no" });
    await check(ab("zahelan vazuvol hanurul herulal hal."), { [ab("zahelan vazuvol hual hanurul.")]: "unknown", [ab("zahelan vazuvol hual herulal.")]: "unknown", [ab("zahelan vazuvol hual.")]: "no" });
  });

  it("a clock time bounds *always* and *never* as a stretch does (row 38)", async () => {
    await check(ab("zahelan vazuvol hual."), { [ab("zahelan vazuvol hual h_23.")]: "yes", [ab("zahelan vazuvol hal h_23.")]: "no" });
    await check(ab("zahelan vazuvol hual h_23."), { [ab("zahelan vazuvol h_23.")]: "yes", [ab("zahelan vazuvol hual.")]: "unknown", [ab("zahelan vazuvol hal.")]: "no", [ab("zahelan vazuvol hual h_23.")]: "yes" });
    await check(ab("zahelan vazuvol hal h_23."), { [ab("zahelan vazuvol h_23.")]: "no", [ab("zahelan vazuvol hual.")]: "no", [ab("zahelan vazuvol hal.")]: "unknown", [ab("zahelan vazuvol.")]: "unknown" });
  });

  it("what may be so at any time need not be so now, and can't never be so", async () => {
    const mayAnyTime = ab("hual zazozon vowurol thomam.");
    for (const asked of [mayAnyTime, ab(`yel ${mayAnyTime}`)]) {
      for (const [said, right] of [[ab("zazozon vowurol vul."), "unknown"], [ab("zazozon vowurol hal."), "no"], [ab("zazozon vowurol hual."), "yes"], [mayAnyTime, "yes"], [ab("zazozon vowurol."), "unknown"]] as const) await check(said, { [asked]: right });
    }
  });
});

describe("translate: *always* and *never* over a denial (joins.md#negation-u, clause.md#which-covers-which)", () => {
  const [walks, runs, always, never] = [ab("zahelan vowurol."), ab("zahelan veruvol."), ab("zahelan hual vowurol."), ab("zahelan vowurol hal.")];

  it("*always doesn't walk* is *never walks*, and *never doesn't walk* is *always walks*", async () => {
    const said = ab("zahelan hual vowurol vul.");
    await check(said, { [walks]: "no", [always]: "no", [never]: "yes", [said]: "yes", [ab("zazozon vowurol.")]: "unknown" });
    await check(ab("hual zahelan vowurol vul."), { [walks]: "no", [never]: "yes" });
    await check(ab("zahelan zul vowurol hual."), { [walks]: "no", [never]: "yes", [ab("zazozon vowurol.")]: "unknown" });
    await check(never, { [said]: "yes" });
    await check(ab("zahelan vowurol vul."), { [said]: "unknown", [never]: "unknown" });
    await check(ab("zahelan hal vowurol vul."), { [walks]: "yes", [always]: "yes", [never]: "no" });
    assert.equal(await clashed(`${always} ${said}`), true);
  });

  it("each item of a denied list is never so, and a time beside it bounds it", async () => {
    await check(ab("hual zahelan vowurol veruvol vul."), { [walks]: "no", [runs]: "no", [never]: "yes", [ab("zahelan vozuyel.")]: "unknown" });
    await check(ab("zahelan h_9 hual vowurol vul."), { [walks]: "unknown", [ab("zahelan vowurol h_9.")]: "no" });
    await check(ab("zahelan hual vowurol vul herom blarl zazozon vehohel."), { [walks]: "unknown", [ab("zazozon vehohel.")]: "unknown" });
  });

  it("MAY between the two, listed occasions, *usually*, a new noun and *never neither* leave it out", () => {
    for (const text of [ab("zahelan hual vowurol vul thomam."), ab("zahelan herulal hual vowurol vul."), ab("zahelan huam vowurol vul."), ab("hual zodozel vowurol vul."), ab("hal zahelan vowurol veruvol vul.")])
      assert.deepEqual(left(text), ["noRow lexReading:restrictor"], text);
  });
});

describe("translate: *always* after a denied verb, *not always* (verb-and-stance-joins.md#vp-clause-forms)", () => {
  const [walks, runs, always, never, said] = [ab("zahelan vowurol."), ab("zahelan veruvol."), ab("zahelan hual vowurol."), ab("zahelan vowurol hal."), ab("zahelan vowurol vul hual.")];

  it("the verb takes it, so the denial is of *always* alone", async () => {
    assert.deepEqual(left(said), []);
    await check(said, { [walks]: "unknown", [ab("zahelan vowurol vul.")]: "unknown", [always]: "no", [ab("zahelan vowurol hual.")]: "no", [never]: "unknown", [said]: "yes", [ab("zahelan vowurol wruwul hual.")]: "unknown", [ab("zazozon vowurol hual.")]: "unknown", [ab("zazozon vowurol vul hual.")]: "unknown" });
    await check(`${walks} ${said}`, { [walks]: "yes", [always]: "no" });
    assert.equal(await clashed(`${walks} ${said}`), false);
    assert.equal(await clashed(`${always} ${said}`), true);
  });

  it("whatever rules out *always* says it, and a plain claim leaves it open", async () => {
    for (const text of [ab("zahelan vowurol vul."), never, ab("zahelan hual vowurol vul."), ab("zahelan vowurol wruwul hual."), ab("zahelan vowurol herulal hal."), ab("zahelan vowurol veruvol vul.")]) await check(text, { [said]: "yes" });
    for (const text of [walks, ab("zahelan vowurol herulal hual."), ab("zahelan hadurom vowurol vul."), ab("zahelan hadurom vowurol vul hual.")]) await check(text, { [said]: "unknown" });
    await check(always, { [said]: "no" });
    await check(said, { [ab("zahelan hadurom vowurol vul hual.")]: "yes", [ab("zahelan hadurom vowurol hual.")]: "no" });
  });

  it("each denied verb, and each person, has one of its own, and a view keeps it", async () => {
    await check(ab("zahelan vowurol veruvol vul hual."), { [ab("zahelan veruvol hual.")]: "no", [runs]: "unknown", [said]: "yes" });
    // Whoever a closed list leaves out has the claim the others are denied, and always.
    for (const text of [ab("zazozon zal vowurol vul hual."), ab("zazozon zal hual vowurol vul.")]) await check(text, { [ab("zazozon vowurol hual.")]: "no", [walks]: "yes", [never]: "no" });
    await check(ab("zazozon zal hual vowurol vul."), { [ab("zazozon vowurol.")]: "no" });
    await check(ab("zahelan zazozon zal vowurol vul hual."), { [always]: "no", [ab("zazozon vowurol hual.")]: "no", [walks]: "unknown", [said]: "yes" });
    await check(ab("theyomalazun zahelan vowurol vul hual."), { [always]: "unknown", [ab("theyomalazun zahelan vowurol hual.")]: "no", [ab("theyomalazun zahelan vowurol vul hual.")]: "yes" });
  });

  it("MAY, a second *always*, a margin word, another restrictor and a denial of both verbs leave it out", () => {
    // A second frame word after the join is under the denial too, and what the two leave is not said.
    for (const text of [ab("zahelan vowurol vul herulal hal."), ab("zahelan vowurol vul havem hal."), ab("zahelan vowurol vul havem hual."), ab("zazozon zal hal vowurol vul.")]) assert.deepEqual(left(text), ["noRow lexReading:restrictor"], text);
    assert.deepEqual(left(ab("zahelan vowurol vul havem hawum.")), ["noRow overlay:phasal:adverb"]);
    for (const text of [ab("zahelan vowurol vul hual thomam."), ab("zahelan hual vowurol vul hual."), ab("zul hual vowurol."), ab("zul vowurol hual."), ab("zazozon zal hual gul.")]) assert.deepEqual(left(text), ["noRow lexReading:restrictor"], text);
    for (const text of [ab("zahelan vowurol vul wruwul hual."), ab("zahelan vowurol vul hal."), ab("zahelan vowurol vul huam."), ab("zahelan vowurol veruvol val vul hual.")]) assert.deepEqual(left(text), ["unused shared:ordinary"], text);
  });
});

describe("translate: *already* beside a denial (already-still-yet.md#stage-of-change, verb-and-stance-joins.md#vp-clause-forms)", () => {
  const [walks, denied, already, notAlready] = [ab("zahelan vowurol."), ab("zahelan vowurol vul."), ab("zahelan havem vowurol."), ab("zahelan vowurol vul havem.")];

  it("after the verb the denial reaches it, so *hasn't already walked* is the plain denial", async () => {
    assert.deepEqual(left(notAlready), []);
    await check(notAlready, { [walks]: "no", [denied]: "yes", [already]: "no", [notAlready]: "yes", [ab("zahelan thelom vowurol.")]: "unknown", [ab("zahelan vowurol hal.")]: "unknown", [ab("zazozon vowurol.")]: "unknown" });
    await check(denied, { [notAlready]: "yes" });
    await check(walks, { [notAlready]: "no" });
    await check(ab("zahelan vowurol veruvol vul havem."), { [walks]: "no", [ab("zahelan veruvol.")]: "no" });
    await check(ab("zahelan vowurol veruvol val vul havem."), { [walks]: "unknown", [ab("zahelan vowurol veruvol val.")]: "no" });
    assert.equal(await clashed(`${walks} ${notAlready}`), true);
  });

  it("before the verb it is of the denial, *already doesn't walk*, and so is *still*", async () => {
    const [alreadyNot, still, stillNot] = [ab("zahelan havem vowurol vul."), ab("zahelan hawum vowurol."), ab("zahelan hawum vowurol vul.")];
    await check(alreadyNot, { [walks]: "no", [denied]: "yes", [already]: "no", [alreadyNot]: "yes", [stillNot]: "unknown", [ab("zahelan huvum vowurol.")]: "unknown", [ab("zazozon vowurol.")]: "unknown" });
    await check(stillNot, { [walks]: "no", [still]: "no", [stillNot]: "yes", [alreadyNot]: "yes" });
    await check(denied, { [alreadyNot]: "yes", [stillNot]: "unknown" });
    await check(walks, { [alreadyNot]: "no", [stillNot]: "no" });
    await check(ab("zahelan vowurol hal."), { [stillNot]: "yes", [still]: "no" });
    await check(ab("zahelan vowurol hual."), { [stillNot]: "no", [still]: "yes" });
    await check(ab("hawum zahelan vowurol veruvol vul."), { [walks]: "no", [stillNot]: "yes", [ab("zahelan hawum veruvol vul.")]: "yes" });
  });

  it("*no longer* and *not yet* over a denial, a denial of both verbs, and two people leave it out", () => {
    for (const text of [ab("zahelan huvum vowurol vul."), ab("havem zahelan vowurol veruvol val vul."), ab("zahelan zazozon zal hawum vowurol vul.")]) assert.deepEqual(left(text), ["noRow overlay:phasal:adverb"], text);
    assert.deepEqual(left(ab("zahelan thelom vowurol vul.")), ["noRow overlay:phasal:stance"]);
  });

  it("how settled it is, *still* and *no longer* after the verb leave it out", () => {
    for (const text of [ab("zahelan vowurol vul havel."), ab("zahelan vowurol vul haver."), ab("zahelan vowurol vul hawum."), ab("zahelan vowurol vul huvum.")]) assert.deepEqual(left(text), ["unused shared:ordinary"], text);
  });
});

describe("translate: a sentence at another time than now", () => {
  it("*before that* bounds what its sentence says (verb-and-stance-joins.md#combining-verb-clause-and-stance-joins)", async () => {
    await check(ab("zazozon vozuyel. xuon hal zazozor vozuyel."), { [ab("zazozon vozuyel.")]: "yes", [ab("zazozon vozuyel hal.")]: "no" });
    assert.equal(await clashed(ab("zazozon vozuyel. xuon hal zazozor vozuyel.")), false);
    assert.equal(await clashed(ab("zazozon vozuyel. xuon zazozor vozuyel vul.")), false);
    await check(ab("zazozon vehohel. xuon hual zazozor vowurol."), { [ab("zazozon vowurol.")]: "yes", [ab("zazozon vowurol hual.")]: "unknown" });
    // *And then not* leaves the later act as things stand (clause-sequence.md#clause-sequence).
    await check(ab("zazozon vehohel. xezem xun zazozor vowurol."), { [ab("zazozon vowurol.")]: "no", [ab("zazozon vehohel.")]: "yes" });
  });

  it("a word measured from a snapshot says nothing of now (as-of.md#as-of)", async () => {
    await check(ab("zalazun haram henam bl_#22,7 vudurul.", "zalazun haram henam", "vudurul"), { [ab("zalazun haram vudurul.")]: "unknown", [ab("zalazun vudurul.")]: "yes", [ab("zalazun haram henam bl_#22,7 vudurul.", "zalazun haram henam", "vudurul")]: "yes", [ab("zalazun haram henam bl_#20 vudurul.", "zalazun haram henam", "vudurul")]: "unknown" });
    await check(ab("zalazun haram henam bl_#22,7 vudurul. zazozon haram henar vowurol.", "zalazun haram henam", "vudurul. zazozon haram henar vowurol"), { [ab("zazozon haram vowurol.")]: "unknown", [ab("zazozon vowurol.")]: "yes" });
    await check(ab("zazozon huvul henam bl_#22,7 vowurol.", "zazozon huvul henam", "vowurol"), { [ab("zazozon huvul vowurol.")]: "unknown" });
    await check(ab("zuwen thenam bl_#22,7 thalom vudurul.", "zuwen thenam", "thalom vudurul"), { [ab("zuwen thalom vudurul.")]: "unknown", [ab("zuwen thenam bl_#22,7 thalom vudurul.", "zuwen thenam", "thalom vudurul")]: "yes" });
  });

  it("a snapshot nobody claims claims nothing, and a real one does (as-of.md#as-of)", async () => {
    await check(ab("zazozon hunom bl_#22,7 vehohel.", "zazozon hunom", "vehohel"), { [ab("zazozon vehohel.")]: "unknown", [ab("zazozon hunom bl_#22,7 vehohel.", "zazozon hunom", "vehohel")]: "yes" });
    await check(ab("zazozon hunom bl_#22,7 vehohel vul.", "zazozon hunom", "vehohel vul"), { [ab("zazozon vehohel.")]: "unknown" });
    await check(ab("zazozon henam bl_#22,7 vehohel.", "zazozon henam", "vehohel"), { [ab("zazozon vehohel.")]: "yes" });
  });
});

describe("a clause that replaces the one before it (hooks.md#discourse-hooks)", () => {
  it("is asked with what it replaces", async () => {
    await check(ab("zazozon varuyol xam al zalazun vehohel."), { [ab("zazozon varuyol xam el zalazun vehohel.")]: "unknown", [ab("zazozon varuyol xam zalazun vehohel.")]: "yes", [ab("zazozon varuyol xam al zalazun vehohel.")]: "yes" });
    await check(ab("zazozon varuyol xam el zalazun vehohel."), { [ab("zazozon varuyol xam el zalazun vehohel.")]: "yes", [ab("zazozon varuyol xam al zalazun vehohel.")]: "unknown", [ab("zalazun vehohel.")]: "yes" });
  });
});

describe("a hooked join's bound on a noun (hooked-joins.md#hooked-joins)", () => {
  it("someone in the bound is someone, and only in that bound", async () => {
    await check(ab("doxar bluwen vuzuvem."), { [ab("duxar bluwen vuzuvem.")]: "unknown", [ab("doxar blalazun vuzuvem.")]: "unknown", [ab("doxar bluwen vuzuvem.")]: "yes", [ab("dar vuzuvem.")]: "yes" });
    await check(ab("zar vowurol."), { [ab("zexar blohahal vowurol.")]: "unknown" });
    await check(ab("zazozon vezuyol bexar blohahal."), { [ab("zazozon vezuyol bexar bluzahal.")]: "unknown", [ab("zazozon vezuyol.")]: "yes" });
  });

  it("nobody in the bound says nothing of nobody at all, and its join is reported", async () => {
    await check(ab("zexal blohahal vowurol."), { [ab("zal vowurol.")]: "unknown", [ab("zexal bluzahal vowurol.")]: "unknown", [ab("zazozon vowurol.")]: "unknown" });
    assert.deepEqual(left(ab("zexal blohahal vowurol.")), ["dropped joinSeries:and"]);
  });
});

describe("translate: a sentence as the time after a denied verb (verb-and-stance-joins.md#vp-clause-forms, dependents.md#time-hinges)", () => {
  const [walks, sits, runs] = [ab("zahelan vowurol."), ab("zazozon vehohel."), ab("zahelan veruvol.")];

  it("the verb takes it, so the denial is of that time alone", async () => {
    const said = ab("zahelan vowurol vul halam blarl zazozon vehohel.");
    assert.deepEqual(left(said), []);
    await check(said, { [walks]: "unknown", [sits]: "unknown", [ab("zahelan vowurol halam blarl zazozon vehohel.")]: "no", [said]: "yes", [ab("zahelan vowurol halam blarl zalazun vehohel.")]: "unknown" });
    assert.equal(await clashed(`${walks} ${said}`), false);
    await check(ab("zahelan vowurol veruvol vul halam blarl zazozon vehohel."), { [runs]: "unknown", [ab("zahelan veruvol halam blarl zazozon vehohel.")]: "no" });
    await check(ab("zahelan vowurol veruvol val halam blarl zazozon vehohel."), { [runs]: "yes", [sits]: "unknown" });
  });

  it("*while* claims its sentence only beside an act that happens, so it is left out after an *and* list", async () => {
    await check(ab("zahelan vowurol vul herom blarl zazozon vehohel."), { [walks]: "unknown", [sits]: "unknown", [ab("zahelan vowurol herom blarl zazozon vehohel.")]: "no" });
    assert.deepEqual(left(ab("zahelan vowurol veruvol val herom blarl zazozon vehohel.")), ["unused lexReading:standIn"]);
  });
});
