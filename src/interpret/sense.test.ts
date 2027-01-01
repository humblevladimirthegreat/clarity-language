// The two senses of a root (sense.ts): a word on `-m` says another thing than on `-l`.
import assert from "node:assert/strict";
import { before, describe, it } from "node:test";

import { loadDefaultTables } from "../parse/default-tables.js";
import { buildLog } from "./log.js";
import { readText } from "./read.js";
import { follows } from "./solve-questions.js";
import { warmSolver } from "./solve-warm.js";
import { clashes } from "./solve.js";
import { translate } from "./translate.js";
import { ab } from "../ageben-marks.js";

// The solver's start, once per shard: setup, not the first test's time (solve-warm.ts).
before(warmSolver);

const tables = loadDefaultTables();
const logOf = (text: string) => buildLog([{ speaker: "a", at: 0, text }], tables);
const answers = async (cases: readonly (readonly [string, string, string])[]): Promise<void> => {
  const got = [];
  for (const [said, asked] of cases) got.push([said, asked, (await follows(logOf(said), readText(asked, tables)[0]!, { lexicon: tables })).verdict]);
  assert.deepEqual(got, cases);
};

describe("the ending picks the sense of a verb (predication.md#in-progress)", () => {
  it("struggles does not say fights, nor the other way round, for every root with two senses", async () => {
    await answers([
      [ab("zazozon vuvuvum."), ab("zazozon vuvuvul."), "unknown"],
      [ab("zazozon vuvuvul."), ab("zazozon vuvuvum."), "unknown"],
      [ab("zazozon vadurom."), ab("zazozon vadurol."), "unknown"],
      [ab("zazozon vadurol."), ab("zazozon vadurom."), "unknown"],
      [ab("zazozon voyobam."), ab("zazozon voyobal."), "unknown"],
      [ab("zazozon voyobal."), ab("zazozon voyobam."), "unknown"],
      [ab("zazozon zalazun zal vuvuvum."), ab("zalazun vuvuvul."), "unknown"],
      [ab("zual vuvuvum."), ab("zazozon vuvuvul."), "unknown"],
    ]);
  });

  it("a denial of one leaves the other open, and the two never clash", async () => {
    await answers([[ab("zazozon vuvuvum vul."), ab("zazozon vuvuvul."), "unknown"]]);
    assert.deepEqual((await clashes(logOf(ab("zazozon vuvuvum. zazozon vuvuvul vul.")), { lexicon: tables })).clashes, []);
  });

  it("a closed list of one sense shuts out the other, as any other act", async () => {
    await answers([
      [ab("zazozon vuvuvum val."), ab("zazozon vuvuvul."), "no"],
      [ab("zazozon vuvuvum val."), ab("zazozon vuvuvum."), "yes"],
      [ab("zazozon vuvuvul vuvuvum val."), ab("zazozon vuvuvul."), "yes"],
      [ab("zazozon vowurol val."), ab("zazozon vozuyel."), "no"],
    ]);
  });

  it("is struggling gives struggles alone", async () => {
    await answers([
      [ab("zazozon guvuvum."), ab("zazozon vuvuvul."), "unknown"],
      [ab("zazozon guvuvum."), ab("zazozon vuvuvum."), "yes"],
      [ab("zazozon guvuvum."), ab("zazozon guvuvul."), "unknown"],
    ]);
  });

  it("a resume has the sense of the word it resumes (resume-sense.md#resume-sense)", async () => {
    await answers([
      [ab("zazozon vuvuvum. zalazun vuvuvur."), ab("zalazun vuvuvul."), "unknown"],
      [ab("zazozon vuvuvum. zalazun vuvuvur."), ab("zalazun vuvuvum."), "yes"],
      [ab("zazozon guvuvum. zalazun guvuvur."), ab("zalazun vuvuvum."), "yes"],
      [ab("zazozon guvuvum. zalazun guvuvur."), ab("zalazun vuvuvul."), "unknown"],
      [ab("zazozon guvuvum. zalazun dodozel guvuvur vayebel."), ab("zalazun dodozel guvuvum vayebel."), "yes"],
      [ab("zazozon guvuvum. zalazun dodozel guvuvur vayebel."), ab("zalazun dodozel guvuvul vayebel."), "unknown"],
    ]);
  });

  it("the abstract sense of a root is named `R_m`, also in a role word's event", () => {
    const acts = (text: string) => [...translate(logOf(text), { lexicon: tables }).program.matchAll(/^holds\(([a-z_]+)\(z.*:- on/gm)].map((m) => m[1]);
    assert.deepEqual(acts(ab("zazozon vuvuvum. zazozon vuvuvul. zazozon vuvuvuthum.")), ["uvuvu_m", "uvuvu"]);
  });
});

describe("the ending picks the sense of a noun and of an adjective (word-endings.md#abstract-m)", () => {
  it("toward a catastrophe is not toward a bomb, in any role (extra-noun-hooks.md#abstract-landmarks)", async () => {
    await answers([
      [ab("zalazun vavobol oel blabowul."), ab("zalazun vavobol oel blabowum."), "unknown"],
      [ab("zalazun vavobol oel blabowum."), ab("zalazun vavobol oel blabowul."), "unknown"],
      [ab("zalazun vavobol oel blabowum."), ab("zalazun vavobol oel blabowum."), "yes"],
      [ab("zazozon dodozel vayebel."), ab("zazozon dodozem vayebel."), "unknown"],
      [ab("zazozon dodozel vayebel vul."), ab("zazozon dodozem vayebel."), "unknown"],
      [ab("zodozem vezuvel."), ab("zodozel vezuvel."), "unknown"],
      [ab("zuan gebayol guyazum."), ab("zuan gebayom guyazum."), "unknown"],
      [ab("zuan gebayom guyazum."), ab("zuan gebayom guyazum."), "yes"],
    ]);
  });

  it("whoever struggles is not whoever fights (roles.md#role-compounds)", async () => {
    await answers([
      [ab("zwuzuvuvul vezuvel."), ab("zwuzuvuvum vezuvel."), "unknown"],
      [ab("zwuzuvuvum vezuvel."), ab("zwuzuvuvul vezuvel."), "unknown"],
      [ab("zwuzuvuvum vezuvel."), ab("zwuzuvuvum vezuvel."), "yes"],
    ]);
  });

  it("a resume after both senses is the later one, or the one it pins (resume-sense.md#resume-sense)", async () => {
    const both = ab("zazozon dodozel vayebel. zalazun dodozem vayebel.");
    await answers([
      [ab(`${both} zahelan dodozer vayebel.`), ab("zahelan dodozem vayebel."), "yes"],
      [ab(`${both} zahelan dodozer vayebel.`), ab("zahelan dodozel vayebel."), "unknown"],
      [ab(`${both} zahelan dodozerl vayebel.`), ab("zahelan dodozel vayebel."), "yes"],
      [ab(`${both} zahelan dodozerl vayebel.`), ab("zahelan dodozem vayebel."), "unknown"],
      [ab(`${both} zahelan dodozerl vayebel. zazozon dodozerm vezuvel.`), ab("zazozon dodozem vezuvel."), "yes"],
      [ab(`${both} zahelan dodozerl vayebel. zazozon dodozerm vezuvel.`), ab("zazozon dodozel vezuvel."), "unknown"],
    ]);
  });

  it(ab("a word on -r with nothing before it says one of the two senses, and not which", "-r"), async () => {
    await answers([
      [ab("zazozon vuvuvur."), ab("zazozon vuvuvul."), "unknown"],
      [ab("zazozon vuvuvur."), ab("zazozon vuvuvum."), "unknown"],
      [ab("zazozon vuvuvur."), ab("zazozon vuvuvur."), "yes"],
      [ab("zazozon gebayor."), ab("zazozon gebayol."), "unknown"],
      [ab("zazozon gebayor."), ab("zazozon gebayom."), "unknown"],
      [ab("zazozon vuvuvur vul."), ab("zazozon vuvuvul."), "unknown"],
      [ab("zalazun gebayol. zazozon gebayor."), ab("zazozon gebayol."), "yes"],
    ]);
  });

  it("a verb fused with a hook keeps its left word's sense, whatever the hook's ending (hook-compounds.md#hook-compounds)", async () => {
    await answers([
      [ab("zazozon vezuyolul dohahal."), ab("zazozon vezuyomul dohahal."), "unknown"],
      [ab("zazozon vezuyolul dohahal."), ab("zazozon vezuyolum dohahal."), "yes"],
      [ab("zazozon vezuyomul dohahal."), ab("zazozon vezuyomul dohahal."), "yes"],
    ]);
  });

  it("a set and a condition take in the sense they name alone", async () => {
    await answers([
      [ab("zual godozel vezuvel. zazozon godozem."), ab("zazozon vezuvel."), "unknown"],
      [ab("zual godozem vezuvel. zazozon godozem."), ab("zazozon vezuvel."), "yes"],
      [ab("thohem blebayom zazozon vowurol. zalazun debayom vayebel."), ab("zazozon vowurol."), "yes"],
      [ab("thohem blebayol zazozon vowurol. zalazun debayom vayebel."), ab("zazozon vowurol."), "unknown"],
    ]);
  });

  it("a denied adjective leaves the other sense open, and the two never clash", async () => {
    await answers([
      [ab("zazozon gazozom gul."), ab("zazozon gazozol."), "unknown"],
      [ab("zazozon gazozom gul."), ab("zazozon gazozom."), "no"],
      [ab("zazozon gazozom."), ab("zazozon gazozol."), "unknown"],
    ]);
    assert.deepEqual((await clashes(logOf(ab("zazozon gazozom gul. zazozon gazozol.")), { lexicon: tables })).clashes, []);
  });
});
