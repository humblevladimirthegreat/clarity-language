/** Solver tests: a place claim denied by a `u` join on its landmark (row 75), with a verb and without, and a verb's landmark list (row 11, hooks.md#extra-noun). */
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

describe("solve: a denied landmark beside a verb (hooks.md#extra-noun, row 75)", () => {
  it("blul denies the act at each landmark, and leaves the act itself and other places open", async () => {
    const stated = ["zazozon vowurol el blohahal blezahol blul."];
    for (const [asked, answer] of [
      ["zazozon vowurol el blohahal.", "no"],
      ["zazozon vowurol el blezahol.", "no"],
      ["zazozon vowurol el blohahal blezahol blul.", "yes"],
      ["zazozon vowurol el bledavol.", "unknown"],
      ["zazozon vowurol.", "unknown"],
    ] as const) assert.equal(await verdict(stated, asked), answer, asked);
    assert.equal(await verdict(["zazozon vowurol el blohahal blul."], "zazozon vowurol el blohahal."), "no");
  });

  it("blur denies where someone is, and beside a verb leaves the act at the landmark open", async () => {
    for (const [stated, asked, answer] of [
      ["zazozon el blohahal blur.", "zazozon el blohahal.", "no"],
      ["zazozon el blohahal blur.", "zazozon el blohahal blul.", "yes"],
      ["zazozon el blohahal blur.", "zazozon el blohahal blur.", "yes"],
      ["zazozon el blohahal blul.", "zazozon el blohahal blur.", "unknown"],
      ["zazozon vowurol el blohahal blur.", "zazozon vowurol el blohahal.", "unknown"],
    ] as const) assert.equal(await verdict([stated], asked), answer, `${stated} ? ${asked}`);
  });

  it("another hook denies its landmark too, and a join before blul is not both", async () => {
    assert.equal(await verdict(["zazozon vowurol ol blalazun blul."], "zazozon vowurol ol blalazun."), "no");
    const both = ["zazozon vowurol el blohahal blezahol blal blul."];
    assert.equal(await verdict(both, "zazozon vowurol el blohahal."), "unknown");
    assert.equal(await verdict(both, "zazozon vowurol el blohahal blezahol blal."), "no");
  });

  it("the place said and denied clash; a set and a say word keep the denial, and a joined doer is read whole", async () => {
    assert.equal((await clashes(said("zazozon vowurol el blohahal.", "zazozon vowurol el blohahal blul."), base)).clashes.length, 1);
    assert.equal(await verdict(["zazozon gogozel.", "zual gogozel vowurol el blohahal blul."], "zazozon vowurol el blohahal."), "no");
    assert.equal(await verdict(["zazozon vowurol el blohahal blul hwoval."], "zazozon vowurol el blohahal blul hwoval."), "yes");
    const two = ["zazozon zalazun zal vowurol el blohahal blul."];
    assert.equal(await verdict(two, "zazozon zalazun zal vowurol el blohahal."), "no");
    assert.equal(await verdict(two, "zazozon vowurol el blohahal."), "unknown");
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

  it("*between* takes a plural as its two sides, which one of them is not (locative-relations.md#locative-relations)", async () => {
    const trains = ["zalazun vehohel hedam bledavolx."];
    for (const [asked, right] of [["bledavol", "unknown"], ["bledavolx", "yes"], ["blar", "yes"]] as const) assert.equal(await verdict(trains, `zalazun vehohel hedam ${asked}.`), right, asked);
    assert.equal(await verdict(["zalazun vehohel hedam bledavol gragel."], "zalazun vehohel hedam bledavolx."), "yes");
    assert.equal(await verdict(["zalazun hedam bledavol vehohel vul."], "zalazun vehohel hedam bledavolx."), "unknown");
    // A place taken at each train is taken at one.
    assert.equal(await verdict(["zalazun vehohel hohom bledavolx."], "zalazun vehohel hohom bledavol."), "yes");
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

describe("solve: an exact form says its looser twin, and never the other way round (locative-relations.md#locative-relations)", () => {
  const pairs: readonly (readonly [string, string])[] = [
    ["zazozon el blohahal vowurol.", "zazozon em blohahal vowurol."],
    ["zazozon el blohahal.", "zazozon em blohahal."],
    ["zazozon vowurol uol blohahal.", "zazozon vowurol uom blohahal."],
    ["zazozon guoxuvuvul.", "zazozon guomxuvuvul."],
    ["zazozon dezahol vowurolul.", "zazozon dezahol vowurolum."],
    ["zexar blohahal vezuvel.", "zemxar blohahal vezuvel."],
    ["zogozel gragel oel grazal vowurol.", "zogozel gragel oem grazal vowurol."],
    ["zogozel gragel oel grazal vowurol.", "zogozel gragel oel grazam vowurol."],
    ["zogozel gragel vowurol.", "zogozel gragem vowurol."],
    ["zazozon vowurol bozerom grazal.", "zazozon vowurol bozerom grazam."],
    ["zazozon vayebel dragexezuyol.", "zazozon vayebel dragemxezuyol."],
    ["zazozon vayebel dramoxaram.", "zazozon vayebel dramomxaram."],
  ];

  it("a hook, a range and a number", async () => {
    for (const [exact, loose] of pairs) {
      assert.equal(await verdict([exact], loose), "yes", loose);
      assert.equal(await verdict([loose], exact), "unknown", exact);
    }
  });

  it("after a denial the pair turns round: whoever does not walk near the house does not walk at it", async () => {
    assert.equal(await verdict(["zazozon vowurol vul em blohahal."], "zazozon vowurol el blohahal."), "no");
    assert.equal(await verdict(["zazozon vowurol vul el blohahal."], "zazozon vowurol em blohahal."), "unknown");
    assert.equal(await verdict(["zazozon vayebel vul dogozel gragem."], "zazozon vayebel dogozel gragel."), "no");
  });

  it("whoever is at the house is one of those near it, and who ranks highest at it need not near it", async () => {
    assert.equal(await verdict(["zemxual blohahal vezuvel.", "zazozon el blohahal."], "zazozon vezuvel."), "yes");
    assert.equal(await verdict(["zemxual blohahal vezuvel.", "zazozon vowurol el blohahal."], "zazozon vezuvel."), "yes");
    assert.equal(await verdict(["zexual blohahal vezuvel.", "zazozon em blohahal."], "zazozon vezuvel."), "unknown");
    assert.equal(await verdict(["zexor blohahal vezuvel."], "zemxor blohahal vezuvel."), "unknown");
  });

  it("a hook between two phrases is no pair of the kind: *one of several* does not follow from *instead*", async () => {
    assert.equal(await verdict(["zazozon el zalazun vowurol."], "zazozon em zalazun vowurol."), "unknown");
  });
});
