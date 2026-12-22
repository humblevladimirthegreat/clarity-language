/** Solver tests: a place claim denied by a `u` join on its landmark (row 75), and a verb's landmark list (row 11, hooks.md#extra-noun). */
import assert from "node:assert/strict";
import { before, describe, it } from "node:test";

import { buildLog } from "./log.js";
import { readText } from "./read.js";
import { clashes, type SolveOptions } from "./solve.js";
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

describe("solve: a denied place claim (hooks.md#extra-noun)", () => {
  it("blul on the landmark denies the place claim and says nothing about where the thing is", async () => {
    const stated = ["zazozon el blohahal blul."];
    assert.equal(await verdict(stated, "zazozon el blohahal."), "no");
    assert.equal(await verdict(stated, "zazozon el blohahal blul."), "yes");
    assert.equal(await verdict(stated, "zazozon el blezahol."), "unknown");
  });

  it("two landmarks before blul are neither … nor", async () => {
    const stated = ["zazozon el blohahal blezahol blul."];
    assert.equal(await verdict(stated, "zazozon el blezahol."), "no");
    assert.equal(await verdict(stated, "zazozon el blohahal blezahol blul."), "yes");
  });

  it("blul after a landmark list's join is not both: neither landmark alone is denied", async () => {
    const stated = ["zazozon el blohahal blezahol blal blul."];
    assert.equal(await verdict(stated, "zazozon el blohahal."), "unknown");
    assert.equal(await verdict(stated, "zazozon el blohahal blezahol blal blul."), "yes");
  });

  it("a place claim and its denial clash", async () => {
    assert.equal((await clashes(said("zazozon el blohahal.", "zazozon el blohahal blul."), base)).clashes.length, 1);
  });
});

describe("solve: a verb's landmark list (hooks.md#extra-noun, row 11)", () => {
  const both = "zazozon vowurol el blohahal blezahol blal.";

  it("holds of each landmark; an or list, a route and a between do not", async () => {
    assert.equal(await verdict([both], "zazozon vowurol el blezahol."), "yes");
    assert.equal(await verdict([both], both), "yes");
    assert.equal(await verdict(["zazozon vowurol el blohahal blezahol blel."], "zazozon vowurol el blezahol."), "unknown");
    assert.equal(await verdict(["zazozon vowurol el blohahal blezahol blaol."], "zazozon vowurol el blezahol."), "unknown");
    assert.equal(await verdict(["zalazun vehohel hedam bledavol blezahol bal."], "zalazun vehohel hedam bledavol."), "unknown");
  });

  it("a denial and because keep the list whole; beside a joined doer, only the doers are taken one by one", async () => {
    const denied = "zazozon vowurol vul el blohahal blezahol blal.";
    assert.equal(await verdict([denied], both), "no");
    assert.equal(await verdict([denied], "zazozon vowurol el blohahal."), "unknown");
    assert.equal(await verdict(["zazozon vowurol el blohahal blezahol blal thahum blarl zahelan vozuyel."], both), "yes");
    const two = "zazozon zahelan zal vowurol el blohahal blezahol blal.";
    assert.equal(await verdict([two], "zahelan vowurol."), "yes");
    assert.equal(await verdict([two], "zazozon vowurol el blezahol."), "unknown");
  });
});
