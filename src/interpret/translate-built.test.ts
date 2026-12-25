// A word that says more than its root (row 101): a label's reach, a role word's part and reach, a hook prefix; and a count per unit.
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

describe("translate: a label's reach (row 101, label-seams.md#reach-vowels)", () => {
  it("a denied reach leaves the others and the plain label open", async () => {
    await check("zalazun gonumuthal gul.", { "zalazun gonumuthal.": "no", "zalazun gonumuthul.": "unknown", "zalazun gonumul.": "unknown" });
    await check("zalazun venumuthal vul.", { "zalazun venumuthal.": "no", "zalazun venumuthul.": "unknown" });
    assert.equal(await clashed("zalazun gonumuthal gul. zalazun gonumuthul."), false);
  });

  it("\"a label on `/ɡ/` is still *is ADJ*, and a verb is still the verb\", and the plain one says nothing about reach", async () => {
    await check("zalazun gonumuthul. zazozon venumuthal.", { "zalazun gonumul.": "yes", "zalazun gonumuthal.": "unknown", "zazozon venumul.": "yes", "zazozon venumuthul.": "unknown" });
    await check("zalazun gonumul. zazozon venumul.", { "zalazun gonumuthul.": "unknown", "zazozon venumuthal.": "unknown" });
    await check("zazozon venumul vul.", { "zazozon venumuthul.": "no" });
  });

  it("a type \"can still have exceptions\", a pair of vowels sets the label aside, and a noun only acts as one", async () => {
    await check("zalazun gonumuthal. zazozon gonumuthael. zahelan dodozethul vayebel.", { "zalazun gonumul.": "unknown", "zazozon gonumul.": "unknown", "zahelan dodozel vayebel.": "unknown", "zahelan dodozethul vayebel.": "yes" });
    assert.equal(await clashed("zalazun gonumuthal. zalazun gonumul gul."), false);
  });
});

describe("translate: a role word's part and reach (row 101, roles.md#role-compounds)", () => {
  it("whom someone fought, who fought, and the fight are three", async () => {
    await check("zahelan dwuduvuvul vayebel.", { "zahelan dwuduvuvul vayebel.": "yes", "zahelan dwuzuvuvul vayebel.": "unknown", "zahelan duvuvul vayebel.": "unknown" });
  });

  it("one act is enough for `u`, so a practice answers it and not the other way round (role-parts.md#reach)", async () => {
    await check("zalazun gwozeduyol. zahelan dwozuvuvul vayebel.", { "zalazun gwuzeduyol.": "yes", "zahelan dwuzuvuvul vayebel.": "yes" });
    await check("zalazun gwuzeduyol. zahelan dwuzuvuvul vayebel.", { "zalazun gwozeduyol.": "unknown", "zahelan dwozuvuvul vayebel.": "unknown" });
    await check("zalazun gwozeduyol gul.", { "zalazun gwozeduyol.": "no", "zalazun gwuzeduyol.": "unknown" });
  });

  it("a hook prefix makes a kind of its own (hook-compounds.md#hook-prefixes)", async () => {
    await check("zazozon duoxuvuvul vayebel.", { "zazozon duoxuvuvul vayebel.": "yes", "zazozon duvuvul vayebel.": "unknown" });
  });
});

describe("translate: a word beside a claim that changes what it says", () => {
  it("a count per unit is not the count (say-amounts.md), and one for each is (number-roles.md#number-as-adverb-by-marker)", async () => {
    await check("zahelan veruvol bunobam grazal hrubal blugorum.", { "zahelan veruvol bunobam grazal.": "unknown", "zahelan veruvol.": "yes", "zahelan veruvol bunobam grazal hrubal blugorum.": "yes" });
    await check("zahelan veruvol bunobam grazal hrubal bleyel.", { "zahelan veruvol bunobam grazal.": "yes" });
  });

  it("*always at nine* says nothing of the time of a plain denial (restrictors.md#always-hual)", async () => {
    await check("zahelan vowurol hual h_9.", { "zahelan vowurol h_9.": "yes", "zahelan vowurol h_8.": "unknown", "zahelan vowurol hual.": "unknown" });
    assert.equal(await clashed("zahelan vowurol hual h_9. zahelan vowurol vul."), false);
    assert.equal(await clashed("zahelan vowurol haxual blozulul. zahelan vowurol vul."), false);
    assert.equal(await clashed("zahelan vowurol hual h_9. zahelan vowurol hal."), true);
    assert.equal(await clashed("zahelan vowurol hual. zahelan vowurol vul."), true);
  });

  it("a *maybe* on the count a channel holds has no row (mood-on-one-adjective.md#mood-on-one-adjective)", () => {
    assert.deepEqual(left("zalazun vudurul thebam blugorum womam grugel."), ["noRow overlay:may:nextDescriber"]);
    assert.deepEqual(left("zalazun vudurul thebam blugorum grugel."), []);
  });
});
