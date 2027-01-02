// How two conditionals are matched (translate-facts.ts, R4e-2), and the general claim a definition gives (translate-conditions.ts).
import assert from "node:assert/strict";
import { before, describe, it } from "node:test";

import { loadDefaultTables } from "../parse/default-tables.js";
import { buildLog } from "./log.js";
import { readText } from "./read.js";
import { translate } from "./translate.js";
import { follows } from "./solve-questions.js";
import { warmSolver } from "./solve-warm.js";
import { ab } from "../ageben-marks.js";

// The solver's start, once per shard: setup, not the first test's time (solve-warm.ts).
before(warmSolver);

const tables = loadDefaultTables();
const read = (said: string) => buildLog([{ speaker: "a", at: 0, text: said }], tables);
const check = async (said: string, answers: Record<string, string>): Promise<void> => {
  const log = read(said);
  for (const [asked, right] of Object.entries(answers)) assert.equal((await follows(log, readText(asked, tables)[0]!, { lexicon: tables, asker: { turn: 0 } })).verdict, right, `${said} ? ${asked}`);
};

describe("translate: a conditional answers the same one said the other way round (causation.md#only-if)", () => {
  it("*P if Q* is *Q only if P*, and neither is its converse", async () => {
    await check(ab("zazozon vowurol thohem blarl zalazun vozuyel."), {
      [ab("zalazun vozuyel thebem blarl zazozon vowurol.")]: "yes",
      [ab("zalazun vozuyel thohem blarl zazozon vowurol.")]: "unknown",
      [ab("zazozon vowurol thebem blarl zalazun vozuyel.")]: "unknown",
      [ab("zalazun vozuyel thewum blarl zazozon vowurol.")]: "unknown",
    });
    await check(ab("zazozon vowurol thebem blarl zalazun vozuyel."), {
      [ab("zalazun vozuyel thohem blarl zazozon vowurol.")]: "yes",
      [ab("zalazun vozuyel thebem blarl zazozon vowurol.")]: "unknown",
    });
    await check(ab("zazozon vowurol thewom thohem blarl zalazun vozuyel."), { [ab("zalazun vozuyel thebem blarl zazozon vowurol.")]: "yes" });
  });

  it("*if and only if* is the same with its sides swapped, and gives both", async () => {
    await check(ab("zazozon vowurol thewum blarl zalazun vozuyel."), {
      [ab("zalazun vozuyel thewum blarl zazozon vowurol.")]: "yes",
      [ab("zalazun vozuyel thohem blarl zazozon vowurol.")]: "yes",
      [ab("zalazun vozuyel thebem blarl zazozon vowurol.")]: "yes",
    });
  });

  it("a denied side is the step back: *P unless Q* is *Q unless P*, and not *P if Q*", async () => {
    await check(ab("zazozon vowurol thohem blurl zalazun vozuyel."), {
      [ab("zalazun vozuyel thohem blurl zazozon vowurol.")]: "yes",
      [ab("zazozon vowurol thohem blarl zalazun vozuyel.")]: "unknown",
    });
  });

  it("a hinge over a whole kind turns round too", async () => {
    await check(ab("zual geyel vowurol thohem blarl zeyer vozuyel."), {
      [ab("zual geyel vozuyel thebem blarl zeyer vowurol.")]: "yes",
      [ab("zual geyel vozuyel thohem blarl zeyer vowurol.")]: "unknown",
    });
  });
});

describe("translate: the two cases of an open claim are followed through other hinges (because-and-iff.md#unless-and-even-if)", () => {
  const [walks, sings, sits] = [ab("zazozon vowurol."), ab("zalazun vozuyel."), ab("zahelan vehohel.")];
  const [ifSits, sitsIfSings, unless] = [ab("zazozon vowurol thohem blarl zahelan vehohel."), ab("zahelan vehohel thohem blarl zalazun vozuyel."), ab("zazozon vowurol thohem blurl zalazun vozuyel.")];

  it("what both cases give is so, and the hinge in the middle runs only the way it says", async () => {
    await check(`${ifSits} ${sitsIfSings} ${unless}`, { [walks]: "yes", [sings]: "unknown", [sits]: "unknown" });
    await check(`${ifSits} ${sitsIfSings} ${ab("zazozon vowurol thohem blarl zahelan vezuvel. zahelan vezuvel thohem blurl zalazun vozuyel.")}`, { [walks]: "yes", [ab("zahelan vezuvel.")]: "unknown" });
    for (const [middle, right] of [
      [ab("zalazun vozuyel thebem blarl zahelan vehohel."), "yes"],
      [ab("zahelan vehohel thewum blarl zalazun vozuyel."), "yes"],
      [ab("zahelan vehohel thebem blarl zalazun vozuyel."), "unknown"],
      [ab("zalazun vozuyel thohem blarl zahelan vehohel."), "unknown"],
      [ab("zahelan vehohel thohem thul blarl zalazun vozuyel."), "unknown"],
      [ab("zahelan thomam vehohel thohem blarl zalazun vozuyel."), "unknown"],
      [ab("zahelan vehohel thohem blarl zalazun thomam vozuyel."), "unknown"],
      [ab("thomam zahelan vehohel thohem blarl zalazun vozuyel."), "unknown"],
      [ab("theyomahelan zahelan vehohel thohem blarl zalazun vozuyel."), "unknown"],
    ] as const) await check(`${ifSits} ${middle} ${unless}`, { [walks]: right });
  });

  it("a noun's hinge, a list met item by item, each member of a set and one holder's view are followed too", async () => {
    await check(ab("zazozon vowurol thohem blerulal. zerulal gohem blugalal. zazozon vowurol thohem blurl zugalal."), { [walks]: "yes" });
    await check(ab("zazozon vowurol thohem blerulal. zugalal gohem blerulal. zazozon vowurol thohem blurl zugalal."), { [walks]: "unknown" });
    const both = ab("zazozon vowurol thohem blarl zahelan zalazun zam vehohel.");
    await check(`${sitsIfSings} ${ab("zalazun vehohel thohem blarl zalazun vozuyel.")} ${both} ${unless}`, { [walks]: "yes" });
    await check(`${sitsIfSings} ${both} ${unless}`, { [walks]: "unknown" });
    await check(ab("zahelan gebayol. zual gebayol vehohel thohem blarl zalazun vozuyel. zual gebayol vowurol thohem blarl zebayor vehohel. zual gebayol vowurol thohem blurl zalazun vozuyel."), { [ab("zahelan vowurol.")]: "yes", [walks]: "unknown" });
    await check([ifSits, sitsIfSings, unless].map((s) => ab("theyomahelan ") + s).join(" "), { [ab("zazozon vowurol theyomahelan.")]: "yes", [walks]: "unknown" });
  });

  it("hinges that lead back to each other come to an end, and opposite ones give nothing", async () => {
    const round = `${ifSits} ${sitsIfSings} ${ab("zalazun vozuyel thohem blarl zazozon vowurol.")}`;
    await check(round, { [walks]: "unknown", [sings]: "unknown", [sits]: "unknown" });
    await check(`${round} ${unless}`, { [walks]: "yes", [sings]: "yes", [sits]: "yes" });
    const program = (said: string): string => translate(read(said), { lexicon: tables }).program;
    for (const said of [round, unless, ab("zazozon vowurol thohem blurl zazozon vowurol."), ab("zazozon vowurol thewum blarl zahelan vehohel. zahelan vehohel thewum blarl zalazun vozuyel. zazozon vowurol thewum blarl zalazun vozuyel vul.")]) assert.doesNotMatch(program(said), /% Cases/, said);
  });

  it("the answer names each hinge it rests on, and each of many ways is written once", async () => {
    const log = read(`${ifSits} ${sitsIfSings} ${unless} ${ab("zalazun vehohel thohem blarl zalazun vezuvel.")}`);
    assert.deepEqual((await follows(log, readText(walks, tables)[0]!, { lexicon: tables, asker: { turn: 0 } })).because, ["t:0.0", "t:0.1", "t:0.2"]);
    // Ten links with two ways each: a rule for every choice among them would be a thousand.
    const acts = [ab("vowurol"), ab("vehohel"), ab("vozuyel"), ab("vezuvel"), ab("veruvol"), ab("vezuyol"), ab("vayebel")].flatMap((verb) => [ab("zazozon"), ab("zalazun"), ab("zahelan")].map((who) => ab(`${who} ${verb}`)));
    const links = acts.slice(0, -3).flatMap((act, k) => (k % 3 ? [] : [[act, k + 1], [act, k + 2], [acts[k + 1]!, k + 3], [acts[k + 2]!, k + 3]] as const)).map(([act, k]) => `${act} ${ab("thohem blarl")} ${acts[k]!}.`);
    const program = translate(read([...links, `${acts[0]!} ${ab("thohem blurl")} ${acts[18]!}.`].join(" ")), { lexicon: tables }).program;
    assert.equal(program.match(/^cases\(/gm)?.length, 8);
  });
});

describe("translate: a definition gives the general claim (usually-vs-must.md#how-things-work)", () => {
  it("every member of the kind has the property, stated a person or not", async () => {
    await check(ab("zual geyel gebayol thewum blarl zeyer vozuyel. zazozon gebayol."), {
      [ab("zual gebayol vozuyel.")]: "yes",
      [ab("zazozon vozuyel.")]: "yes",
      [ab("zual gebayol vowurol.")]: "unknown",
      [ab("zual geyel vozuyel.")]: "unknown",
    });
  });

  it("whoever has the property is of the kind, and whoever is not of it has not, stated a person or not", async () => {
    const define = ab("zual geyel gebayol thewum blarl zeyer vozuyel.");
    const [sings, police] = [ab("zahelan vozuyel."), ab("zahelan gebayol.")];
    for (const list of [ab("zazozon zalazun zal gebayol."), ab("zazozon zalazun zael gebayol."), ab("zazozon zalazun zel gebayol.")]) for (const said of [`${list} ${define}`, `${define} ${list}`]) await check(said, { [sings]: "no", [police]: "no" });
    await check(`${sings} ${define}`, { [police]: "yes", [ab("zazozon gebayol.")]: "unknown" });
    await check(`${ab("zahelan vowurol.")} ${define}`, { [police]: "unknown" });
    // A cat called Ahelan is no person, and a dog may sing; sleepy is no kind.
    await check(`${ab("zahelan gogozel. zazozon zalazun zal gebayol.")} ${define}`, { [sings]: "unknown" });
    await check(`${ab("zodozel vozuyel.")} ${define}`, { [ab("zodozer gebayol.")]: "unknown" });
    await check(`${ab("zahelan guzemel.")} ${sings} ${define}`, { [police]: "yes" });
  });

  it("*if* alone does not, nor a quality or a kind that others than the fence's may be", async () => {
    await check(ab("zual geyel gebayol thohem blarl zeyer vozuyel."), { [ab("zual gebayol vozuyel.")]: "unknown" });
    await check(ab("zual geyel guzemel thewum blarl zeyer vozuyel."), { [ab("zual guzemel vozuyel.")]: "unknown" });
    await check(ab("zual gogozel gebayol thewum blarl zogozer vozuyel."), { [ab("zual gebayol vozuyel.")]: "unknown" });
  });
});
