// Hooks between two phrases (translate-phrase-hooks.ts), an exception that only names someone, and a restrictor's listed times.
import assert from "node:assert/strict";
import { before, describe, it } from "node:test";

import { loadDefaultTables } from "../parse/default-tables.js";
import { buildLog } from "./log.js";
import { readText } from "./read.js";
import { follows } from "./solve-questions.js";
import { warmSolver } from "./solve-warm.js";
import { translate } from "./translate.js";

// The solver's start, once per shard: setup, not the first test's time (solve-warm.ts).
before(warmSolver);

const tables = loadDefaultTables();
const read = (said: string) => buildLog([{ speaker: "a", at: 0, text: said }], tables);
const check = async (said: string, answers: Record<string, string>): Promise<void> => {
  const log = read(said);
  for (const [asked, right] of Object.entries(answers)) assert.equal((await follows(log, readText(asked, tables)[0]!)).verdict, right, `${said} ? ${asked}`);
};
const dropped = (said: string): string[] => translate(read(said)).left.map((l) => `${l.reason} ${l.key}`);

describe("a hook between two phrases", () => {
  it("`el` denies the first and claims the second (hooks.md#instead-el)", async () => {
    await check("zazozon el zalazun vowurol.", { "zazozon vowurol.": "no", "zalazun vowurol.": "yes", "zazozon el zalazun vowurol.": "yes" });
    await check("zazozon vowurol el vozuyel.", { "zazozon vowurol.": "no", "zazozon vozuyel.": "yes" });
    // What measures the second act says nothing of the first.
    await check("zazozon vowurol el vozuyel hruwul.", { "zazozon vowurol.": "no", "zazozon vozuyel.": "no" });
    await check("zazozon gadamul el guzemel.", { "zazozon gadamul.": "no", "zazozon guzemel.": "yes" });
    await check("zazozon vowurol.", { "zazozon el zalazun vowurol.": "no", "zazozon vowurol el vozuyel.": "no" });
  });

  it("`el` in two roles, and in place of a list, denies what each phrase replaces", async () => {
    await check("zazozon el zalazun dodozel el dogozel vayebel.", { "zalazun dogozel vayebel.": "yes", "zazozon dogozel vayebel.": "no", "zalazun dodozel vayebel.": "no", "zazozon dodozel vayebel.": "unknown" });
    await check("zazozon zalazun zal el zahelan vowurol.", { "zazozon vowurol.": "no", "zahelan vowurol.": "yes" });
  });

  it("`al` and `ol` claim both, and `ul` leaves the second open (hooks.md#closed-open)", async () => {
    await check("zuvayal al zazozon vowurol.", { "zazozon vowurol.": "yes", "zuvayal vowurol.": "yes", "zalazun vowurol.": "unknown" });
    await check("zazozon gadamul ol guzemel.", { "zazozon gadamul.": "yes", "zazozon guzemel.": "yes" });
    await check("zuvayal al zazozon vowurol vul.", { "zuvayal al zazozon vowurol.": "no", "zazozon vowurol.": "no", "zalazun vowurol.": "unknown" });
    await check("zahelan dedal ol dugedel vuguyol.", { "zahelan dedal vuguyol.": "yes", "zahelan dugedel vuguyol.": "yes", "zahelan dedal ol dugedel vuguyol.": "yes" });
    await check("zuvayal am zazozon ul zalazun vowurol.", { "zazozon vowurol.": "yes", "zalazun vowurol.": "unknown", "zuvayal vowurol.": "unknown" });
    await check("zazozonx ul zazozor vowurol.", { "zazozon vowurol.": "unknown" });
  });

  it("says with its ending whether the second is the whole of it (hooks.md#closed-open)", async () => {
    await check("zuvayal al zazozon vowurol.", { "zuvayal am zazozon vowurol.": "yes", "zuvayal ol zazozon vowurol.": "unknown" });
    await check("zuvayal am zazozon vowurol.", { "zuvayal al zazozon vowurol.": "unknown" });
    await check("zazozon el zalazun vowurol.", { "zazozon em zalazun vowurol.": "unknown" });
    await check("zazozon em zalazun vowurol.", { "zazozon vowurol.": "no", "zazozon el zalazun vowurol.": "unknown", "zazozon em zalazun vowurol.": "yes" });
    await check("zuvayal em zazozon vowurol.", { "zuvayal el zazozon vowurol.": "unknown", "zuvayal vowurol.": "no" });
  });

  it("goes with the first phrase, so a later hook says nothing of the one before it (in-clause-hooks.md#parallel-chains)", async () => {
    await check("zuvayal am zazozon al zalazun vowurol.", { "zazozon al zalazun vowurol.": "unknown", "zazozon am zalazun vowurol.": "unknown", "zuvayal al zalazun vowurol.": "yes", "zuvayal am zazozon vowurol.": "yes", "zuvayal am zazozon al zalazun vowurol.": "yes" });
    await check("zuvayal am zazozon ol zalazun vowurol.", { "zazozon ol zalazun vowurol.": "unknown", "zuvayal ol zalazun vowurol.": "yes" });
    // Nor does a range or a same-role word after it (same-role-words.md#same-role-words).
    await check("zuvayal am zazozon uel zalazun vowurol.", { "zazozon uel zalazun vowurol.": "unknown", "zuvayal uel zalazun vowurol.": "yes", "zazozon vowurol.": "yes" });
    await check("zuvayal am zazozon alam zalazun vowurol.", { "zazozon alam zalazun vowurol.": "unknown", "zuvayal alam zalazun vowurol.": "yes" });
    await check("zuvayal el zazozon al zalazun vowurol.", { "zazozon al zalazun vowurol.": "unknown", "zuvayal el zazozon vowurol.": "yes", "zuvayal el zalazun vowurol.": "unknown" });
    // So after *instead*: who is left out is left out of the family, and nothing is left out of Azozon.
    await check("zuvayal el zazozon ul zalazun vowurol.", { "zazozon vowurol.": "yes", "zazozon ul zalazun vowurol.": "unknown", "zalazun vowurol.": "unknown", "zuvayal ul zalazun vowurol.": "no", "zuvayal el zazozon ul zalazun vowurol.": "yes" });
    await check("zazozon vowurol el vozuyel ul vezuvel.", { "zazozon vozuyel.": "yes" });
    // Two sentences that say the same of each say nothing of the hook, and more said of either still says it.
    await check("zuvayal vowurol. zazozon vowurol.", { "zuvayal am zazozon vowurol.": "unknown", "zazozon vowurol.": "yes" });
    await check("zodozel am zogozel gadamul vowurol el blohahal.", { "zodozel am zogozel vowurol.": "yes", "zogozel am zodozel vowurol.": "unknown", "zuvayal am zar vowurol.": "unknown" });
    // The noun a phrase replaces is no thing the sentence brings in, in a mark as in the denial.
    await check("zazozon el zalazun dodozel el dogozel vayebel.", { "zazozon el zalazun dodozel el dogozel vayebel.": "yes", "zalazun dodozel el dogozel vayebel.": "yes" });
  });

  it("is reported where its denial has no row", () => {
    for (const said of ["zazozon el zalazun vowurol vul.", "zazozon el zalazun vowurol thomam.", "zazozon el zalazun vowurol xal zahelan vozuyel."]) assert.deepEqual(dropped(said), ["dropped hookJob:clause"], said);
    assert.deepEqual(dropped("zazozon el zalazun vowurol."), []);
  });
});

describe("a sentence that only names an exception", () => {
  it("takes them out and claims nothing of them (hooks.md#discourse-hooks)", async () => {
    await check("zual vowurol. ul zazozon.", { "zazozon vowurol.": "unknown", "zalazun vowurol.": "yes", "zual vowurol.": "unknown" });
    await check("zuvayal vowurol. ul zalazun.", { "zalazun vowurol.": "unknown" });
    await check("zazozon vowurol. al zalazun.", { "zalazun vowurol.": "yes" });
  });
});

describe("a restrictor's listed times", () => {
  it("*only when* rules out *always* and *never* (restrictors.md#only-when-never-hal)", async () => {
    await check("zazozon vowurol herulal hal.", { "zazozon vowurol hal.": "no", "zazozon vowurol hual.": "no", "zazozon vowurol herulal hual.": "no", "zazozon vowurol herulal hal.": "yes", "zazozon vowurol.": "unknown" });
    await check("zazozon vowurol hal.", { "zazozon vowurol herulal hal.": "no", "zazozon vowurol herulal hual.": "no" });
  });

  it("*always except* follows from *always* and rules out *never* (restrictors.md#always-hual)", async () => {
    await check("zazozon vowurol herulal hual.", { "zazozon vowurol hal.": "no", "zazozon vowurol hual.": "unknown", "zazozon vowurol.": "unknown" });
    await check("zazozon vowurol hual.", { "zazozon vowurol herulal hual.": "yes", "zazozon vowurol herulal hal.": "no" });
  });

  it("an exception after `hual` is one before it (hooks.md#except-ul)", async () => {
    await check("zazozon vowurol hual ul hanurul.", { "zazozon hanurul vowurol.": "unknown", "zazozon vowurol hanurul hual.": "yes", "zazozon vowurol hal.": "no" });
  });
});
