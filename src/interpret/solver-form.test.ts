// A count of zero, which the solver reads as *no K*, zero times as *never*, a list inside a list, and a `/w/` restrictor on the one adjective a sentence says (solver-form.ts).
import assert from "node:assert/strict";
import { before, describe, it } from "node:test";

import { loadDefaultTables } from "../parse/default-tables.js";
import { sameReadings } from "./equal.js";
import { buildLog } from "./log.js";
import { readText } from "./read.js";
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
  for (const [asked, right] of Object.entries(answers)) assert.equal((await follows(log, readText(asked, tables)[0]!, { lexicon: tables })).verdict, right, `${said} ? ${asked}`);
};
const left = (said: string): string[] => translate(read(said), { lexicon: tables }).left.map((l) => `${l.reason} ${l.key}`);

describe("solver form: a count of zero", () => {
  it("zero cats and absolutely no cats are no cat (special-values.md#zero-exponent)", async () => {
    for (const none of [ab("gramol"), ab("gramowal"), ab("gramowul")]) {
      await check(ab(`zogozelx ${none} vuzuvem.`), { [ab("zogozelx vuzuvem.")]: "no", [ab("zogozel vuzuvem.")]: "no", [ab("zul gogozel vuzuvem.")]: "yes", [ab("zogozelx gramol vuzuvem.")]: "yes" });
      await check(ab(`zazozon dogozelx ${none} vayebel.`), { [ab("zazozon vayebel dogozel.")]: "no", [ab("zalazun vayebel dogozel.")]: "unknown" });
    }
    await check(ab("zogozelx gramol vowurol. zazozon gogozel."), { [ab("zazozon vowurol.")]: "no" });
    await check(ab("zogozel vuzuvem."), { [ab("zogozelx gramol vuzuvem.")]: "no" });
    // A residue is something left.
    await check(ab("zogozelx grumowal vuzuvem."), { [ab("zogozelx vuzuvem.")]: "yes" });
  });

  it("a count that may be zero brings nothing in unasked", async () => {
    for (const count of [ab("gruwal oel grazal"), ab("gramol oel gragel")]) await check(ab(`zogozelx ${count} vuzuvem.`), { [ab("zogozelx vuzuvem.")]: "unknown", [ab(`zogozelx ${count} vuzuvem.`)]: "yes" });
    await check(ab("zogozelx gragel oel grazal vuzuvem."), { [ab("zogozelx vuzuvem.")]: "yes" });
  });

  it("a list with a count of zero in it has no row", () => {
    assert.deepEqual(left(ab("zazozon zogozelx gramol zal vowurol.")), ["noRow lexReading:number"]);
  });
});

it("absolutely no cats is not one sentence with no cat for equal, since the page sets them apart", () => {
  assert.equal(sameReadings(ab("zogozelx gramowal vuzuvem."), ab("zul gogozel vuzuvem."), tables).verdict, "different");
});

describe("solver form: zero times (number-roles.md#number-as-adverb-by-marker)", () => {
  it("is *never*, wherever it stands and however exact the zero is", async () => {
    for (const none of [ab("hramol"), ab("hramowal"), ab("hramowul"), ab("hrawubayamol"), ab("h+0e0")]) {
      for (const said of [ab(`zazozon ${none} vowurol.`), ab(`zazozon vowurol ${none}.`)]) {
        await check(said, { [ab("zazozon vowurol.")]: "no", [ab("zazozon vowurol hal.")]: "yes", [ab("zazozon hramol vowurol.")]: "yes", [ab("zazozon hragel vowurol.")]: "no", [ab("zalazun vowurol.")]: "unknown", [ab("zazozon vehohel.")]: "unknown" });
      }
    }
    await check(ab("zazozon hramol guzemel."), { [ab("zazozon guzemel.")]: "no" });
  });

  it("asked about, it is *yes* after *never* and *no* after any time", async () => {
    const asked = ab("zazozon hramol vowurol.");
    await check(ab("zazozon vowurol hal."), { [asked]: "yes" });
    for (const said of [ab("zazozon vowurol."), ab("zazozon hragel vowurol."), ab("zazozon hrabal vowurol.")]) await check(said, { [asked]: "no", [ab("zazozon vowurol.")]: "yes" });
    await check(ab("zalazun vowurol hal."), { [asked]: "unknown" });
  });

  it("a residue is some times, and a factor of zero is no count of them", async () => {
    for (const some of [ab("hrumowal"), ab("h-0e-1")]) await check(ab(`zazozon ${some} vowurol.`), { [ab("zazozon vowurol.")]: "yes", [ab("zazozon vowurol hal.")]: "no" });
    await check(ab("zazozon drodol vemural hramol."), { [ab("zazozon drodol vemural.")]: "yes" });
  });

  it("the other words on the clause keep what they say, and a day's zero is every day's", async () => {
    await check(ab("zazozon hadurom hramol vowurol."), { [ab("zazozon hadurom vowurol.")]: "no", [ab("zazozon vowurol.")]: "unknown" });
    await check(ab("zazozon hramol herom blanurul vowurol."), { [ab("zazozon herom blanurul vowurol.")]: "no", [ab("zazozon vowurol.")]: "unknown" });
    await check(ab("hramol zodozel vowurol."), { [ab("zodozel vowurol hal.")]: "yes", [ab("zul godozel vowurol.")]: "unknown" });
    await check(ab("thomam zazozon hramol vowurol."), { [ab("zazozon vowurol.")]: "unknown", [ab("zazozon vowurol hal.")]: "unknown" });
    await check(ab("zazozon hramol hrubal blazurom vowurol."), { [ab("zazozon vowurol.")]: "no", [ab("zazozon vowurol hrubal blazurom.")]: "no" });
  });

  it("with a denial or another restrictor, or a count that may be none, it has no row", () => {
    const clauses = [ab("hramol vowurol vul"), ab("vowurol vul hramol"), ab("hual hramol vowurol"), ab("har hramol vowurol"), ab("hramom vowurol"), ab("hrumol vowurol"), ab("hramol oel hragel vowurol"), ab("hragel oel hramol vowurol"), ab("vowurol vehohel vam hramol")];
    for (const clause of clauses) assert.deepEqual(left(ab(`zazozon ${clause}.`)), ["noRow lexReading:number"], clause);
    assert.deepEqual(left(ab("zul gogozel hramol vowurol.")), ["noRow lexReading:number"]);
  });
});

describe("solver form: a list inside a list", () => {
  it("an island in a verb list is an item of it, and only the outer join closes the list (scope-islands.md#scope-islands)", async () => {
    const both = { [ab("zazozon vowurol.")]: "yes", [ab("zazozon vehohel.")]: "yes" };
    for (const list of [ab("vowurol { vehohel val }"), ab("{ vehohel val } vowurol"), ab("vehohel val vowurol")]) {
      await check(ab(`zazozon ${list} vam.`), { ...both, [ab("zazozon veruvol.")]: "unknown" });
      await check(ab(`zazozon ${list} val.`), { ...both, [ab("zazozon veruvol.")]: "no" });
      assert.deepEqual(left(ab(`zazozon ${list} vam.`)), [], list);
    }
    await check(ab("zazozon vowurol { vehohel veruvol val } vam."), { ...both, [ab("zazozon veruvol.")]: "yes", [ab("zazozon vezuvel.")]: "unknown" });
    await check(ab("zazozon vowurol { vehohel vul } vam."), { [ab("zazozon vowurol.")]: "yes", [ab("zazozon vehohel.")]: "no", [ab("zazozon veruvol.")]: "unknown" });
    await check(ab("zazozon vowurol vul { vehohel val } val."), { [ab("zazozon vowurol.")]: "no", [ab("zazozon vehohel.")]: "yes", [ab("zazozon veruvol.")]: "no" });
    await check(ab("zazozon zalazun zal vowurol { vehohel val } vam hadurom."), { [ab("zalazun hadurom vehohel.")]: "yes", [ab("zahelan hadurom vowurol.")]: "no" });
    await check(ab("zazozon { zalazun zal } zam vowurol."), { [ab("zazozon vowurol.")]: "yes", [ab("zalazun vowurol.")]: "yes", [ab("zahelan vowurol.")]: "unknown" });
    // An open join around the closed group alone has no row.
    for (const said of [ab("zazozon zal zam vowurol."), ab("{ zazozon zal } zam vowurol.")]) assert.deepEqual(left(said), ["dropped joinSeries:and"], said);
  });

  it("an *or* inside the island or around it says no verb by itself", async () => {
    await check(ab("zazozon vowurol { vehohel veruvol vel } val."), { [ab("zazozon vowurol.")]: "yes", [ab("zazozon vehohel.")]: "unknown", [ab("zazozon veruvol.")]: "unknown", [ab("zazozon vezuvel.")]: "no" });
    const either = ab("zazozon vowurol { vehohel veruvol val } vel.");
    await check(either, { [ab("zazozon vowurol.")]: "unknown", [ab("zazozon vehohel.")]: "unknown", [ab("zazozon veruvol.")]: "unknown" });
    await check(ab(`${either} zazozon vowurol vul.`), { [ab("zazozon vehohel.")]: "yes", [ab("zazozon veruvol.")]: "yes" });
    // *Just sits* as one of the options has no row yet.
    assert.deepEqual(left(ab("zazozon vowurol { vehohel val } vel.")), ["noRow joinSeries:orExactlyOne"]);
  });

  it("a question with the island in it asks each verb", async () => {
    await check(ab("zazozon vowurol. zazozon vehohel."), { [ab("zazozon vowurol { vehohel val } vam.")]: "yes", [ab("zazozon vowurol { vehohel val } val.")]: "unknown" });
    await check(ab("zazozon vowurol. zazozon vehohel vul."), { [ab("zazozon vowurol { vehohel val } vam.")]: "no", [ab("zazozon vowurol { vehohel vul } vam.")]: "yes" });
    await check(ab("zazozon vowurol."), { [ab("zazozon vowurol { vehohel val } vam.")]: "unknown" });
  });

  it("someone told a verb list with an island is told each verb, and a told list alone is no island", async () => {
    const told = (what: string) => ab(`zazozon vezuyol balazun darl zalazun ${what}.`);
    await check(told(ab("vowurol { vehohel val } vam")), { [told(ab("vowurol"))]: "yes", [told(ab("vehohel"))]: "yes", [told(ab("veruvol"))]: "unknown" });
    await check(told(ab("vowurol { hogugem vehohel } vam")), { [told(ab("vowurol"))]: "yes", [told(ab("vehohel"))]: "unknown" });
    await check(ab("zazozon vezuyol balazun darl zalazun zal."), { [ab("zazozon vezuyol balazun darl zalazun zal.")]: "yes" });
  });

  it("a verb that *possibly* covers in the list only may be so (scope-islands.md#scope-islands)", async () => {
    for (const said of [ab("zazozon vowurol { hogugem vehohel } val."), ab("zazozon vowurol hogugem vehohel val.")]) await check(said, { [ab("zazozon vowurol.")]: "yes", [ab("zazozon vehohel.")]: "unknown", [ab("zazozon veruvol.")]: "no", [said]: "yes" });
    await check(ab("zazozon vowurol { hogugem vehohel veruvol val } val."), { [ab("zazozon vehohel.")]: "unknown", [ab("zazozon veruvol.")]: "yes" });
    await check(ab("zazozon vowurol. zazozon vehohel."), { [ab("zazozon vowurol { hogugem vehohel } vam.")]: "unknown" });
    // Beside a list of names no row holds one verb so.
    await check(ab("zazozon zalazun zal vowurol { hogugem vehohel } vam."), { [ab("zalazun vehohel.")]: "unknown" });
  });
});

describe("solver form: a restrictor on the one adjective a sentence says (restrictors.md#on-the-following-adjective-w)", () => {
  // Each pair says the same on either letter, and each side answers a question with the other.
  const cases: [onW: string, onH: string, answers: Record<string, string>][] = [
    [ab("zazozon werulal wal guzemel."), ab("zazozon guzemel herulal hal."), { [ab("zazozon guzemel.")]: "unknown", [ab("zazozon wual guzemel.")]: "no", [ab("zazozon wal guzemel.")]: "no", [ab("zazozon wanurul wal guzemel.")]: "unknown", [ab("zalazun guzemel.")]: "unknown" }],
    [ab("zalazun w[azozon] wal guzemel."), ab("zalazun h[azozon] hal guzemel."), { [ab("zalazun guzemel.")]: "unknown", [ab("zalazun guzemel hal.")]: "no" }],
    [ab("zazozon wal guzemel."), ab("zazozon guzemel hal."), { [ab("zazozon guzemel.")]: "no", [ab("zazozon wual guzemel.")]: "no", [ab("zazozon vowurol.")]: "unknown" }],
    [ab("zalazun wual guzemel."), ab("zalazun guzemel hual."), { [ab("zalazun guzemel.")]: "yes", [ab("zalazun werulal wual guzemel.")]: "yes", [ab("zahelan guzemel.")]: "unknown" }],
    [ab("zalazun werulal wual guzemel."), ab("zalazun guzemel herulal hual."), { [ab("zalazun guzemel.")]: "unknown", [ab("zalazun wual guzemel.")]: "unknown", [ab("zalazun wal guzemel.")]: "no" }],
    [ab("zazozon werulal wanurul wal guzemel."), ab("zazozon guzemel hanurul herulal hal."), { [ab("zazozon werulal wal guzemel.")]: "unknown" }],
    [ab("zalazun wanurul wal gwozeduyol."), ab("zalazun gwozeduyol hanurul hal."), { [ab("zalazun gwozeduyol.")]: "unknown" }],
    [ab("zazozon wamezem wal guzemel."), ab("zazozon guzemel wamezem hal."), { [ab("zazozon guzemel.")]: "no", [ab("zazozon wal guzemel.")]: "yes" }],
    [ab("zodozel wal guzemel."), ab("zodozel guzemel hal."), { [ab("zodozel guzemel.")]: "no" }],
  ];
  for (const [onW, onH, answers] of cases) {
    it(`${onW} is ${onH}`, async () => {
      for (const said of [onW, onH]) {
        assert.deepEqual(left(said), [], said);
        await check(said, { [onW]: "yes", [onH]: "yes", ...answers });
      }
    });
  }

  for (const [onW, onClause, plain] of [
    [ab("zazozon wavem guzemel."), ab("zazozon havem guzemel."), "yes"],
    [ab("zazozon wawum guzemel."), ab("zazozon hawum guzemel."), "yes"],
    [ab("zazozon wuvum guzemel."), ab("zazozon huvum guzemel."), "no"],
    [ab("zazozon welom guzemel."), ab("zazozon thelom guzemel."), "no"],
    [ab("zazozon wevum guzemel."), ab("zazozon thevum guzemel."), "yes"],
    [ab("zazozon webal guzemel."), ab("zazozon thebal guzemel."), "yes"],
    [ab("zazozon waram guzemel."), ab("zazozon haram guzemel."), "yes"],
    [ab("zazozon welam guzemel."), ab("zazozon helam guzemel."), "unknown"],
  ] as const) {
    it(`${onW} is ${onClause} (mood-on-one-adjective.md#mood-on-adjective)`, async () => {
      for (const said of [onW, onClause]) {
        assert.deepEqual(left(said), [], said);
        await check(said, { [onW]: "yes", [onClause]: "yes", [ab("zazozon guzemel.")]: plain });
      }
    });
  }

  it("MAY on the one adjective claims nothing of it, and a word with no twin on the clause stays on the adjective", async () => {
    for (const said of [ab("zazozon womam guzemel."), ab("zazozon wewom guzemel."), ab("zazozon weyum guzemel.")]) assert.deepEqual(left(said), [], said);
    await check(ab("zazozon womam guzemel."), { [ab("zazozon guzemel.")]: "unknown" });
    await check(ab("zazozon wewom guzemel."), { [ab("zazozon wewom guzemel.")]: "yes", [ab("zazozon guzemel.")]: "yes" });
    await check(ab("zazozon weyum guzemel."), { [ab("zazozon weyum guzemel.")]: "yes", [ab("zazozon guzemel.")]: "unknown" });
  });

  it("beside a word on the clause, a verb or a second adjective it limits less than the sentence, and stays on the adjective", async () => {
    for (const said of [ab("zazozon wal guzemel hanurul."), ab("zodozel wal guzemel veruvol."), ab("zazozon wal guzemel vowurol."), ab("zazozon wal guzemel gadamul.")]) assert.deepEqual(left(said), [], said);
    await check(ab("zazozon wal guzemel hanurul."), { [ab("zazozon guzemel hanurul.")]: "no", [ab("zazozon guzemel.")]: "unknown" });
  });

  it("one under MAY claims nothing of the quality", async () => {
    await check(ab("zazozon thomam wual guzemel."), { [ab("zazozon guzemel.")]: "unknown", [ab("zazozon wual guzemel.")]: "unknown" });
  });
});
