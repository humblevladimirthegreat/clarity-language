/** Solver tests: what a named thing's words claim (row 14), a graded adjective (relations.md#likeness), always-except (restrictors.md#always-hual) and verdicts on a negative question (row 34). */
import assert from "node:assert/strict";
import { before, describe, it } from "node:test";

import { buildLog, readQuestion } from "./log.js";
import { readText } from "./read.js";
import { clashes, fill, type SolveOptions } from "./solve.js";
import { follows } from "./solve-questions.js";
import type { Reading } from "./types.js";
import { loadDefaultTables } from "../parse/default-tables.js";
import { warmSolver } from "./solve-warm.js";

// The solver's start, once per shard: setup, not the first test's time (solve-warm.ts).
before(warmSolver);

const tables = loadDefaultTables();
const q = (text: string): Reading => readText(text, tables)[0]!;
const base: SolveOptions = { lexicon: tables };
const said = (...texts: string[]) => buildLog(texts.map((text, at) => ({ speaker: "a", at, text })), tables);
const verdict = async (texts: string[], asked: string) => (await follows(said(...texts), q(asked), base)).verdict;

describe("solve: what a named thing's words claim", () => {
  it("an -ln noun is one the name applies to, not the named one (proper-names.md#name-instance--ln)", async () => {
    assert.equal(await verdict(["zalazun dazozoln vayebel."], "zalazun dazozon vayebel."), "unknown");
    assert.equal(await verdict(["zalazun dazozoln vayebel."], "zalazun dazozoln vayebel."), "yes");
  });

  it("whoever did it is neither the event nor whoever did the next one (pronouns.md#whoever-it-was)", async () => {
    const log = said("dugedel vayebel.", "zwuzur veruvol.", "zwuzer vowurol.");
    const ask = async (from: typeof log, text: string) => (await follows(from, readQuestion(from, text, tables)[0]!, base)).verdict;
    assert.equal(await ask(log, "zayeber veruvol."), "unknown");
    assert.equal(await ask(log, "zwuzur veruvol."), "yes");
    assert.equal(await ask(log, "zwuzer vowurol."), "yes");
    // Another cookie seen, in the same words: the question asks about whoever saw that one.
    assert.equal(await ask(said("dugedel vayebel.", "zwuzur veruvol.", "dugedel vayebel."), "zwuzur veruvol."), "unknown");
    assert.deepEqual((await fill(log, readQuestion(log, "yel zar veruvol.", tables)[0]!, base)).fillers.map((f) => f.term), [["zwuzur"]]);
  });

  it("a state someone is left in is not that person (role-parts.md#content-of-the-event)", async () => {
    assert.equal(await verdict(["zazozon veruvol.", "zahelan dwuger vayebel."], "zahelan dazozon vayebel."), "unknown");
    assert.equal(await verdict(["zazozon veruvol.", "zahelan dwuzer vayebel."], "zahelan dazozon vayebel."), "yes");
  });

  it("a pointer adjective answers as the adjective it points back to (pronouns.md#resume-r)", async () => {
    const log = ["zazozon gugowul.", "zalazun gugowur."];
    assert.equal(await verdict(log, "zalazun gugowul."), "yes");
    // A question's own `-r` resumes the log's word, and read alone it says neither sense of its root.
    assert.equal((await follows(said(...log), readQuestion(said(...log), "zalazun gugowur.", tables)[0]!, base)).verdict, "yes");
    assert.equal(await verdict(log, "zalazun gugowur."), "unknown");
  });

  it("a /ɡ/ word on a named subject is its property: tired Azozon sleeps like a dog (longer-chains.md)", async () => {
    assert.equal(await verdict(["zazozon gadamul vezuvel hewem blodozel."], "zazozon gadamul."), "yes");
    // The dog is tired, not Azozon.
    assert.equal(await verdict(["zazozon vezuvel hewem blodozel gadamul."], "zazozon gadamul."), "unknown");
  });

  it("an adjective after wewem, graded by wuhuram or not, claims only the match, not the quality (relations.md#likeness)", async () => {
    assert.equal(await verdict(["zazozon wewem bladozal gelazem vowurol."], "zazozon gelazem."), "unknown");
    assert.equal(await verdict(["zazozon wewem bladozal gelazem."], "zazozon gelazem."), "unknown");
    assert.equal(await verdict(["zazozon wuhuram wewem bladozal gelazem."], "zazozon gelazem."), "unknown");
    assert.equal(await verdict(["zazozon wewem bladozal gelazem."], "zazozon wewem bladozal gelazem."), "yes");
    assert.equal(await verdict(["zazozon gelazem vowurol."], "zazozon gelazem."), "yes");
  });

  it("an identity predicate keeps its bl- word (predication.md#identity)", async () => {
    assert.equal(await verdict(["yel zalazun gorel blazozon.", "vul."], "zalazun gorel blazozon gul."), "yes");
    assert.equal(await verdict(["zalazun gorel blazozon."], "zalazun gorel blalazun."), "unknown");
    // An identity with one landmark and a denied identity with another do not clash.
    assert.deepEqual((await clashes(said("zalazun gorel blazozon.", "zalazun gorel blalazun gul."), base)).clashes, []);
  });

  it("a lone vul after a place claim denies its landmark, as blul does (fill-ask-jobs.md#short-replies)", async () => {
    // After a statement the reply denies it, so the log holds both, as `zazozon vowurol. vul.` does.
    assert.equal(await verdict(["zazozon el blohahal.", "vul."], "zazozon el blohahal blul."), "both");
    assert.equal(await verdict(["yel zazozon el blohahal.", "vul."], "zazozon el blohahal blul."), "yes");
  });
});

describe("solve: always except, and verdicts on a negative question", () => {
  it("always except when it rains claims nothing about the rainy times (restrictors.md#always-hual)", async () => {
    const said1 = ["zazozon vowurol herulal hual."];
    assert.equal(await verdict(said1, "zazozon vowurol herulal."), "unknown");
    assert.equal(await verdict(said1, "herulal zazozon vowurol vul."), "unknown");
    assert.equal(await verdict(said1, "zazozon vowurol."), "unknown");
    // Neither walking in the rain nor not walking then clashes with it.
    assert.deepEqual((await clashes(said("zazozon vowurol herulal hual.", "zazozon vowurol herulal."), base)).clashes, []);
    assert.deepEqual((await clashes(said("zazozon vowurol herulal hual.", "herulal zazozon vowurol vul."), base)).clashes, []);
  });

  it("yaol on a negative question asserts its body, yuol denies it (polar-inventory.md#polar-endings)", async () => {
    assert.equal(await verdict(["yel zazozon veruvol vul. yaol."], "zazozon veruvol vul."), "yes");
    assert.equal(await verdict(["yel zazozon veruvol vul. yaol."], "zazozon veruvol."), "no");
    assert.equal(await verdict(["yel zazozon veruvol vul. yuol."], "zazozon veruvol."), "yes");
    assert.equal(await verdict(["yel zazozon veruvol vul. yuol."], "zazozon veruvol vul."), "no");
    // A plain question keeps its verdicts.
    assert.equal(await verdict(["yel zazozon veruvol. yuol."], "zazozon veruvol vul."), "yes");
  });
});
