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
import { ab } from "../ageben-marks.js";

// The solver's start, once per shard: setup, not the first test's time (solve-warm.ts).
before(warmSolver);

const tables = loadDefaultTables();
const q = (text: string): Reading => readText(text, tables)[0]!;
const base: SolveOptions = { lexicon: tables };
const said = (...texts: string[]) => buildLog(texts.map((text, at) => ({ speaker: "a", at, text })), tables);
const verdict = async (texts: string[], asked: string) => (await follows(said(...texts), q(asked), base)).verdict;

describe("solve: what a named thing's words claim", () => {
  it(ab("an -ln noun is one the name applies to, not the named one (proper-names.md#name-instance--ln)", "-ln"), async () => {
    assert.equal(await verdict([ab("zalazun dazozoln vayebel.")], ab("zalazun dazozon vayebel.")), "unknown");
    assert.equal(await verdict([ab("zalazun dazozoln vayebel.")], ab("zalazun dazozoln vayebel.")), "yes");
  });

  it("whoever did it is neither the event nor whoever did the next one (pronouns.md#whoever-it-was)", async () => {
    const log = said(ab("dugedel vayebel."), ab("zwuzur veruvol."), ab("zwuzer vowurol."));
    const ask = async (from: typeof log, text: string) => (await follows(from, readQuestion(from, text, tables)[0]!, base)).verdict;
    assert.equal(await ask(log, ab("zayeber veruvol.")), "unknown");
    assert.equal(await ask(log, ab("zwuzur veruvol.")), "yes");
    assert.equal(await ask(log, ab("zwuzer vowurol.")), "yes");
    // Another cookie seen, in the same words: the question asks about whoever saw that one.
    assert.equal(await ask(said(ab("dugedel vayebel."), ab("zwuzur veruvol."), ab("dugedel vayebel.")), ab("zwuzur veruvol.")), "unknown");
    assert.deepEqual((await fill(log, readQuestion(log, ab("yel zar veruvol."), tables)[0]!, base)).fillers.map((f) => f.term), [[ab("zwuzur")]]);
  });

  it("a state someone is left in is not that person (role-parts.md#content-of-the-event)", async () => {
    assert.equal(await verdict([ab("zazozon veruvol."), ab("zahelan dwuger vayebel.")], ab("zahelan dazozon vayebel.")), "unknown");
    assert.equal(await verdict([ab("zazozon veruvol."), ab("zahelan dwuzer vayebel.")], ab("zahelan dazozon vayebel.")), "yes");
  });

  it("a pointer adjective answers as the adjective it points back to (pronouns.md#resume-r)", async () => {
    const log = [ab("zazozon gugowul."), ab("zalazun gugowur.")];
    assert.equal(await verdict(log, ab("zalazun gugowul.")), "yes");
    // A question's own `-r` resumes the log's word, and read alone it says neither sense of its root.
    assert.equal((await follows(said(...log), readQuestion(said(...log), ab("zalazun gugowur."), tables)[0]!, base)).verdict, "yes");
    assert.equal(await verdict(log, ab("zalazun gugowur.")), "unknown");
  });

  it(ab("a /ɡ/ word on a named subject is its property: tired Azozon sleeps like a dog (longer-chains.md)", "Azozon"), async () => {
    assert.equal(await verdict([ab("zazozon gadamul vezuvel hewem blodozel.")], ab("zazozon gadamul.")), "yes");
    // The dog is tired, not Azozon.
    assert.equal(await verdict([ab("zazozon vezuvel hewem blodozel gadamul.")], ab("zazozon gadamul.")), "unknown");
  });

  it(ab("an adjective after wewem, graded by wuhuram or not, claims only the match, not the quality (relations.md#likeness)", "wewem", "wuhuram"), async () => {
    assert.equal(await verdict([ab("zazozon wewem bladozal gelazem vowurol.")], ab("zazozon gelazem.")), "unknown");
    assert.equal(await verdict([ab("zazozon wewem bladozal gelazem.")], ab("zazozon gelazem.")), "unknown");
    assert.equal(await verdict([ab("zazozon wuhuram wewem bladozal gelazem.")], ab("zazozon gelazem.")), "unknown");
    assert.equal(await verdict([ab("zazozon wewem bladozal gelazem.")], ab("zazozon wewem bladozal gelazem.")), "yes");
    assert.equal(await verdict([ab("zazozon gelazem vowurol.")], ab("zazozon gelazem.")), "yes");
  });

  it("an identity predicate keeps its bl- word (predication.md#identity)", async () => {
    assert.equal(await verdict([ab("yel zalazun gorel blazozon."), ab("vul.")], ab("zalazun gorel blazozon gul.")), "yes");
    assert.equal(await verdict([ab("zalazun gorel blazozon.")], ab("zalazun gorel blalazun.")), "unknown");
    // An identity with one landmark and a denied identity with another do not clash.
    assert.deepEqual((await clashes(said(ab("zalazun gorel blazozon."), ab("zalazun gorel blalazun gul.")), base)).clashes, []);
  });

  it(ab("a lone vul after a place claim denies its landmark, as blul does (fill-ask-jobs.md#short-replies)", "vul", "blul"), async () => {
    // After a statement the reply denies it, so the log holds both, as `zazozon vowurol. vul.` does.
    assert.equal(await verdict([ab("zazozon el blohahal."), ab("vul.")], ab("zazozon el blohahal blul.")), "both");
    assert.equal(await verdict([ab("yel zazozon el blohahal."), ab("vul.")], ab("zazozon el blohahal blul.")), "yes");
  });
});

describe("solve: always except, and verdicts on a negative question", () => {
  it("always except when it rains claims nothing about the rainy times (restrictors.md#always-hual)", async () => {
    const said1 = [ab("zazozon vowurol herulal hual.")];
    assert.equal(await verdict(said1, ab("zazozon vowurol herulal.")), "unknown");
    assert.equal(await verdict(said1, ab("herulal zazozon vowurol vul.")), "unknown");
    assert.equal(await verdict(said1, ab("zazozon vowurol.")), "unknown");
    // Neither walking in the rain nor not walking then clashes with it.
    assert.deepEqual((await clashes(said(ab("zazozon vowurol herulal hual."), ab("zazozon vowurol herulal.")), base)).clashes, []);
    assert.deepEqual((await clashes(said(ab("zazozon vowurol herulal hual."), ab("herulal zazozon vowurol vul.")), base)).clashes, []);
  });

  it(ab("yaol on a negative question asserts its body, yuol denies it (polar-inventory.md#polar-endings)", "yaol", "yuol"), async () => {
    assert.equal(await verdict([ab("yel zazozon veruvol vul. yaol.")], ab("zazozon veruvol vul.")), "yes");
    assert.equal(await verdict([ab("yel zazozon veruvol vul. yaol.")], ab("zazozon veruvol.")), "no");
    assert.equal(await verdict([ab("yel zazozon veruvol vul. yuol.")], ab("zazozon veruvol.")), "yes");
    assert.equal(await verdict([ab("yel zazozon veruvol vul. yuol.")], ab("zazozon veruvol vul.")), "no");
    // A plain question keeps its verdicts.
    assert.equal(await verdict([ab("yel zazozon veruvol. yuol.")], ab("zazozon veruvol vul.")), "yes");
  });
});
