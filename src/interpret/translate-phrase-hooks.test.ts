// Hooks between two phrases (translate-phrase-hooks.ts), an exception that only names someone, and a restrictor's listed times.
import assert from "node:assert/strict";
import { before, describe, it } from "node:test";

import { loadDefaultTables } from "../parse/default-tables.js";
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
  for (const [asked, right] of Object.entries(answers)) assert.equal((await follows(log, readText(asked, tables)[0]!)).verdict, right, `${said} ? ${asked}`);
};
const holds = (said: string): string[] => [...translate(read(said)).program.matchAll(/^\s*holds\((.*)\) :- on\("t:0\.0"\)\.$/gm)].map((m) => m[1]!);
const dropped = (said: string): string[] => translate(read(said)).left.map((l) => `${l.reason} ${l.key}`);

describe("a hook between two phrases", () => {
  it(ab("`el` denies the first and claims the second (hooks.md#instead-el)"), async () => {
    await check(ab("zazozon el zalazun vowurol."), { [ab("zazozon vowurol.")]: "no", [ab("zalazun vowurol.")]: "yes", [ab("zazozon el zalazun vowurol.")]: "yes" });
    await check(ab("zazozon vowurol el vozuyel."), { [ab("zazozon vowurol.")]: "no", [ab("zazozon vozuyel.")]: "yes" });
    // What measures the second act says nothing of the first.
    await check(ab("zazozon vowurol el vozuyel hruwul."), { [ab("zazozon vowurol.")]: "no", [ab("zazozon vozuyel.")]: "no" });
    await check(ab("zazozon gadamul el guzemel."), { [ab("zazozon gadamul.")]: "no", [ab("zazozon guzemel.")]: "yes" });
    await check(ab("zazozon vowurol."), { [ab("zazozon el zalazun vowurol.")]: "no", [ab("zazozon vowurol el vozuyel.")]: "no" });
  });

  it(ab("`el` in two roles, and in place of a list, denies what each phrase replaces"), async () => {
    await check(ab("zazozon el zalazun dodozel el dogozel vayebel."), { [ab("zalazun dogozel vayebel.")]: "yes", [ab("zazozon dogozel vayebel.")]: "no", [ab("zalazun dodozel vayebel.")]: "no", [ab("zazozon dodozel vayebel.")]: "unknown" });
    await check(ab("zazozon zalazun zal el zahelan vowurol."), { [ab("zazozon vowurol.")]: "no", [ab("zahelan vowurol.")]: "yes" });
  });

  it(ab("`al` and `ol` claim both, and `ul` leaves the second open (hooks.md#closed-open)"), async () => {
    await check(ab("zuvayal al zazozon vowurol."), { [ab("zazozon vowurol.")]: "yes", [ab("zuvayal vowurol.")]: "yes", [ab("zalazun vowurol.")]: "unknown" });
    await check(ab("zazozon gadamul ol guzemel."), { [ab("zazozon gadamul.")]: "yes", [ab("zazozon guzemel.")]: "yes" });
    await check(ab("zuvayal al zazozon vowurol vul."), { [ab("zuvayal al zazozon vowurol.")]: "no", [ab("zazozon vowurol.")]: "no", [ab("zalazun vowurol.")]: "unknown" });
    await check(ab("zahelan dedal ol dugedel vuguyol."), { [ab("zahelan dedal vuguyol.")]: "yes", [ab("zahelan dugedel vuguyol.")]: "yes", [ab("zahelan dedal ol dugedel vuguyol.")]: "yes" });
    await check(ab("zuvayal am zazozon ul zalazun vowurol."), { [ab("zazozon vowurol.")]: "yes", [ab("zalazun vowurol.")]: "unknown", [ab("zuvayal vowurol.")]: "unknown" });
    await check(ab("zazozonx ul zazozor vowurol."), { [ab("zazozon vowurol.")]: "unknown" });
  });

  it("says with its ending whether the second is the whole of it (hooks.md#closed-open)", async () => {
    await check(ab("zuvayal al zazozon vowurol."), { [ab("zuvayal am zazozon vowurol.")]: "yes", [ab("zuvayal ol zazozon vowurol.")]: "unknown" });
    await check(ab("zuvayal am zazozon vowurol."), { [ab("zuvayal al zazozon vowurol.")]: "unknown" });
    await check(ab("zazozon el zalazun vowurol."), { [ab("zazozon em zalazun vowurol.")]: "unknown" });
    await check(ab("zazozon em zalazun vowurol."), { [ab("zazozon vowurol.")]: "no", [ab("zazozon el zalazun vowurol.")]: "unknown", [ab("zazozon em zalazun vowurol.")]: "yes" });
    await check(ab("zuvayal em zazozon vowurol."), { [ab("zuvayal el zazozon vowurol.")]: "unknown", [ab("zuvayal vowurol.")]: "no" });
  });

  it("goes with the first phrase, so a later hook says nothing of the one before it (in-clause-hooks.md#parallel-chains)", async () => {
    await check(ab("zuvayal am zazozon al zalazun vowurol."), { [ab("zazozon al zalazun vowurol.")]: "unknown", [ab("zazozon am zalazun vowurol.")]: "unknown", [ab("zuvayal al zalazun vowurol.")]: "yes", [ab("zuvayal am zazozon vowurol.")]: "yes", [ab("zuvayal am zazozon al zalazun vowurol.")]: "yes" });
    await check(ab("zuvayal am zazozon ol zalazun vowurol."), { [ab("zazozon ol zalazun vowurol.")]: "unknown", [ab("zuvayal ol zalazun vowurol.")]: "yes" });
    // Nor does a range or a same-role word after it (same-role-words.md#same-role-words).
    await check(ab("zuvayal am zazozon uel zalazun vowurol."), { [ab("zazozon uel zalazun vowurol.")]: "unknown", [ab("zuvayal uel zalazun vowurol.")]: "yes", [ab("zazozon vowurol.")]: "yes" });
    await check(ab("zuvayal am zazozon alam zalazun vowurol."), { [ab("zazozon alam zalazun vowurol.")]: "unknown", [ab("zuvayal alam zalazun vowurol.")]: "yes" });
    await check(ab("zuvayal el zazozon al zalazun vowurol."), { [ab("zazozon al zalazun vowurol.")]: "unknown", [ab("zuvayal el zazozon vowurol.")]: "yes", [ab("zuvayal el zalazun vowurol.")]: "unknown" });
    // So after *instead*: who is left out is left out of the family, and nothing is left out of Azozon.
    await check(ab("zuvayal el zazozon ul zalazun vowurol."), { [ab("zazozon vowurol.")]: "yes", [ab("zazozon ul zalazun vowurol.")]: "unknown", [ab("zalazun vowurol.")]: "unknown", [ab("zuvayal ul zalazun vowurol.")]: "no", [ab("zuvayal el zazozon ul zalazun vowurol.")]: "yes" });
    await check(ab("zazozon vowurol el vozuyel ul vezuvel."), { [ab("zazozon vozuyel.")]: "yes" });
    // Two sentences that say the same of each say nothing of the hook, and more said of either still says it.
    await check(ab("zuvayal vowurol. zazozon vowurol."), { [ab("zuvayal am zazozon vowurol.")]: "unknown", [ab("zazozon vowurol.")]: "yes" });
    await check(ab("zodozel am zogozel gadamul vowurol el blohahal."), { [ab("zodozel am zogozel vowurol.")]: "yes", [ab("zogozel am zodozel vowurol.")]: "unknown", [ab("zuvayal am zar vowurol.")]: "unknown" });
    // The noun a phrase replaces is no thing the sentence brings in, in a mark as in the denial.
    await check(ab("zazozon el zalazun dodozel el dogozel vayebel."), { [ab("zazozon el zalazun dodozel el dogozel vayebel.")]: "yes", [ab("zalazun dodozel el dogozel vayebel.")]: "yes" });
  });

  it("*instead* is answered by any two sentences that say that B does it and A does not (hooks.md#instead-el)", async () => {
    const cases: [said: string, answers: Record<string, string>][] = [
      // A closed list, one half at a time, and both halves in either order.
      [ab("zazozon zal vowurol."), { [ab("zalazun el zazozon vowurol.")]: "yes", [ab("zazozon el zalazun vowurol.")]: "no", [ab("zalazun em zazozon vowurol.")]: "unknown" }],
      [ab("zazozon zalazun zal vowurol."), { [ab("zahelan el zazozon vowurol.")]: "yes", [ab("zazozon el zalazun vowurol.")]: "no" }],
      [ab("zazozon vowurol."), { [ab("zalazun el zazozon vowurol.")]: "unknown" }],
      [ab("zalazun vowurol vul."), { [ab("zalazun el zazozon vowurol.")]: "unknown" }],
      [ab("zazozon vowurol. zalazun vowurol vul."), { [ab("zalazun el zazozon vowurol.")]: "yes", [ab("zazozon el zalazun vowurol.")]: "no", [ab("zalazun em zazozon vowurol.")]: "unknown", [ab("zahelan el zazozon vowurol.")]: "unknown", [ab("zalazun el zazozon vozuyel.")]: "unknown" }],
      [ab("zalazun vowurol vul. zazozon vowurol el blohahal."), { [ab("zalazun el zazozon vowurol.")]: "yes", [ab("zalazun el zazozon vowurol el blohahal.")]: "yes", [ab("zalazun el zazozon vowurol el blezahol.")]: "unknown" }],
      // Every role A and B can play, and a list in the place of either.
      [ab("zahelan dazozon vayebel. zahelan dalazun vayebel vul."), { [ab("zahelan dalazun el dazozon vayebel.")]: "yes", [ab("zahelan dazozon el dalazun vayebel.")]: "no" }],
      [ab("zazozon vowurol val."), { [ab("zazozon vozuyel el vowurol.")]: "yes", [ab("zazozon vowurol el vozuyel.")]: "no" }],
      [ab("zazozon gadamul gul. zazozon guzemel."), { [ab("zazozon gadamul el guzemel.")]: "yes", [ab("zazozon guzemel el gadamul.")]: "no" }],
      [ab("zazozon zalazun zul vowurol. zahelan vowurol."), { [ab("zazozon zalazun zal el zahelan vowurol.")]: "yes", [ab("zazozon el zahelan vowurol.")]: "yes" }],
      [ab("zazozon vowurol vul. zalazun zahelan zal vowurol."), { [ab("zazozon el zalazun zahelan zal vowurol.")]: "yes", [ab("zazozon el zalazun vowurol.")]: "yes" }],
      // A hook between the two says itself how they go together; one between two others says nothing of them.
      [ab("zazozon em zalazun vowurol. zahelan vowurol."), { [ab("zazozon el zalazun vowurol.")]: "unknown", [ab("zazozon el zahelan vowurol.")]: "yes" }],
    ];
    for (const [said, answers] of cases) await check(said, answers);
  });

  it("*instead* speaks of one new thing in both its halves, and what is said of no cat is said of that one", async () => {
    await check(ab("zazozon dogozel vayebel vul. zalazun dogozel vayebel."), { [ab("zazozon el zalazun dogozel vayebel.")]: "yes", [ab("zalazun el zazozon dogozel vayebel.")]: "no", [ab("zazozon el zalazun dodozel vayebel.")]: "unknown" });
    // The dog that sits is another than the one that does not walk.
    await check(ab("zodozel vowurol. zodozel vezuvel. zodozer vozuyel vul."), { [ab("zodozel vozuyel el vezuvel.")]: "yes", [ab("zodozel vozuyel el vowurol.")]: "unknown" });
    // Of a new dog, B is said of it and A denied of it, and of no other.
    assert.deepEqual(holds(ab("zodozel gadamul el guzemel.")), ['isa(nm("t:0.0",z),odoze)', 'isa(nm("t:0.0",z),uzeme)', 'instead(isa(nm("t:0.0",z),adamu),isa(nm("t:0.0",z),uzeme))', 'neg(isa(nm("t:0.0",z),adamu))']);
    await check(ab("zazozon gelazem gadamul el guzemel."), { [ab("zazozon gelazem.")]: "yes", [ab("zazozon gadamul el guzemel.")]: "yes", [ab("zazozon gelazem gadamul el guzemel.")]: "yes", [ab("zazozon gelazem el guzemel.")]: "no" });
  });

  it("is reported where its denial has no row", () => {
    for (const said of [ab("zazozon el zalazun vowurol vul."), ab("zazozon el zalazun vowurol thomam."), ab("zazozon el zalazun vowurol xal zahelan vozuyel.")]) assert.deepEqual(dropped(said), ["dropped hookJob:clause"], said);
    assert.deepEqual(dropped(ab("zazozon el zalazun vowurol.")), []);
  });
});

describe("a sentence that only names an exception", () => {
  it("takes them out and claims nothing of them (hooks.md#discourse-hooks)", async () => {
    await check(ab("zual vowurol. ul zazozon."), { [ab("zazozon vowurol.")]: "unknown", [ab("zalazun vowurol.")]: "yes", [ab("zual vowurol.")]: "unknown" });
    await check(ab("zuvayal vowurol. ul zalazun."), { [ab("zalazun vowurol.")]: "unknown" });
    await check(ab("zazozon vowurol. al zalazun."), { [ab("zalazun vowurol.")]: "yes" });
  });
});

describe("a restrictor's listed times", () => {
  it("*only when* rules out *always* and *never* (restrictors.md#only-when-never-hal)", async () => {
    await check(ab("zazozon vowurol herulal hal."), { [ab("zazozon vowurol hal.")]: "no", [ab("zazozon vowurol hual.")]: "no", [ab("zazozon vowurol herulal hual.")]: "no", [ab("zazozon vowurol herulal hal.")]: "yes", [ab("zazozon vowurol.")]: "unknown" });
    await check(ab("zazozon vowurol hal."), { [ab("zazozon vowurol herulal hal.")]: "no", [ab("zazozon vowurol herulal hual.")]: "no" });
  });

  it("*always except* follows from *always* and rules out *never* (restrictors.md#always-hual)", async () => {
    await check(ab("zazozon vowurol herulal hual."), { [ab("zazozon vowurol hal.")]: "no", [ab("zazozon vowurol hual.")]: "unknown", [ab("zazozon vowurol.")]: "unknown" });
    await check(ab("zazozon vowurol hual."), { [ab("zazozon vowurol herulal hual.")]: "yes", [ab("zazozon vowurol herulal hal.")]: "no" });
  });

  it(ab("an exception after `hual` is one before it (hooks.md#except-ul)"), async () => {
    await check(ab("zazozon vowurol hual ul hanurul."), { [ab("zazozon hanurul vowurol.")]: "unknown", [ab("zazozon vowurol hanurul hual.")]: "yes", [ab("zazozon vowurol hal.")]: "no" });
  });
});
