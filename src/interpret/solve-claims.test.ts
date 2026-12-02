/** Solver tests: what a named thing's words claim (docs/meta/solver.md row 14), a graded adjective (relations.md#likeness), always-except (restrictors.md#always-hual) and verdicts on a negative question (row 34). */
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { describe, it } from "node:test";

import { createClassifyTables } from "../parse/classify.js";
import { buildLog } from "./log.js";
import { readText } from "./read.js";
import { clashes, follows, type SolveOptions } from "./solve.js";
import type { Reading } from "./types.js";

const here = dirname(fileURLToPath(import.meta.url));
const rootDir = join(here, "..", "..");
const tables = createClassifyTables(
  readFileSync(join(rootDir, "data", "lexicon-published.csv"), "utf8"),
  readFileSync(join(rootDir, "data", "lexicon-overlays.csv"), "utf8"),
  readFileSync(join(rootDir, "data", "lexicon-compounds.csv"), "utf8"),
  readFileSync(join(rootDir, "data", "word-slots.csv"), "utf8"),
);
const q = (text: string): Reading => readText(text, tables)[0]!;
const base: SolveOptions = { lexicon: tables };
const said = (...texts: string[]) => buildLog(texts.map((text, at) => ({ speaker: "a", at, text })), tables);
const verdict = async (texts: string[], asked: string) => (await follows(said(...texts), q(asked), base)).verdict;

describe("solve: what a named thing's words claim", () => {
  it("an -ln noun is one the name applies to, not the named one (proper-names.md#name-instance--ln)", async () => {
    assert.equal(await verdict(["zalazun dazozoln vayebel."], "zalazun dazozon vayebel."), "unknown");
    assert.equal(await verdict(["zalazun dazozoln vayebel."], "zalazun dazozoln vayebel."), "yes");
  });

  it("a /ɡ/ word on a named subject is its property: tired Azozon sleeps like a dog (longer-chains.md)", async () => {
    assert.equal(await verdict(["zazozon gadamul vezuvel hewem blodozel."], "zazozon gadamul."), "yes");
    // The dog is tired, not Azozon.
    assert.equal(await verdict(["zazozon vezuvel hewem blodozel gadamul."], "zazozon gadamul."), "unknown");
  });

  it("an adjective after wewem / wewel claims only the match, not the quality (relations.md#likeness)", async () => {
    assert.equal(await verdict(["zazozon wewem badozal gelazem vowurol."], "zazozon gelazem."), "unknown");
    assert.equal(await verdict(["zazozon wewem badozal gelazem."], "zazozon gelazem."), "unknown");
    assert.equal(await verdict(["zazozon wewel badozal gelazem."], "zazozon gelazem."), "unknown");
    assert.equal(await verdict(["zazozon wewem badozal gelazem."], "zazozon wewem badozal gelazem."), "yes");
    assert.equal(await verdict(["zazozon gelazem vowurol."], "zazozon gelazem."), "yes");
  });

  it("an identity predicate keeps its bl- word (predication.md#identity)", async () => {
    assert.equal(await verdict(["yel zalazun gorel blazozon.", "vul."], "zalazun gorel blazozon gul."), "yes");
    assert.equal(await verdict(["zalazun gorel blazozon."], "zalazun gorel blalazun."), "unknown");
    // An identity with one landmark and a denied identity with another do not clash.
    assert.deepEqual((await clashes(said("zalazun gorel blazozon.", "zalazun gorel blalazun gul."), base)).clashes, []);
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
