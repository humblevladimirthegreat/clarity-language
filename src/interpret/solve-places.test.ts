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
import { ab } from "../ageben-marks.js";

// The solver's start, once per shard: setup, not the first test's time (solve-warm.ts).
before(warmSolver);

const tables = loadDefaultTables();
const q = (text: string): Reading => readText(text, tables)[0]!;
const base: SolveOptions = { lexicon: tables };
const said = (...texts: string[]) => buildLog(texts.map((text, at) => ({ speaker: "a", at, text })), tables);
const verdict = async (texts: string[], asked: string) => (await follows(said(...texts), q(asked), base)).verdict;

describe("solve: a denied place claim (hooks.md#extra-noun)", () => {
  it(ab("blul on the landmark denies the place claim and says nothing about where the thing is", "blul"), async () => {
    const stated = [ab("zazozon el blohahal blul.")];
    assert.equal(await verdict(stated, ab("zazozon el blohahal.")), "no");
    assert.equal(await verdict(stated, ab("zazozon el blohahal blul.")), "yes");
    assert.equal(await verdict(stated, ab("zazozon el blezahol.")), "unknown");
  });

  it(ab("two landmarks before blul are neither … nor", "blul"), async () => {
    const stated = [ab("zazozon el blohahal blezahol blul.")];
    assert.equal(await verdict(stated, ab("zazozon el blezahol.")), "no");
    assert.equal(await verdict(stated, ab("zazozon el blohahal blezahol blul.")), "yes");
  });

  it(ab("blul after a landmark list's join is not both: neither landmark alone is denied", "blul"), async () => {
    const stated = [ab("zazozon el blohahal blezahol blal blul.")];
    assert.equal(await verdict(stated, ab("zazozon el blohahal.")), "unknown");
    assert.equal(await verdict(stated, ab("zazozon el blohahal blezahol blal blul.")), "yes");
  });

  it("a place claim and its denial clash", async () => {
    assert.equal((await clashes(said(ab("zazozon el blohahal."), ab("zazozon el blohahal blul.")), base)).clashes.length, 1);
  });
});

describe("solve: a denied landmark beside a verb (hooks.md#extra-noun, row 75)", () => {
  it(ab("blul denies the act at each landmark, and leaves the act itself and other places open", "blul"), async () => {
    const stated = [ab("zazozon vowurol el blohahal blezahol blul.")];
    for (const [asked, answer] of [
      [ab("zazozon vowurol el blohahal."), "no"],
      [ab("zazozon vowurol el blezahol."), "no"],
      [ab("zazozon vowurol el blohahal blezahol blul."), "yes"],
      [ab("zazozon vowurol el bledavol."), "unknown"],
      [ab("zazozon vowurol."), "unknown"],
    ] as const) assert.equal(await verdict(stated, asked), answer, asked);
    assert.equal(await verdict([ab("zazozon vowurol el blohahal blul.")], ab("zazozon vowurol el blohahal.")), "no");
  });

  it(ab("blur denies where someone is, and beside a verb leaves the act at the landmark open", "blur"), async () => {
    for (const [stated, asked, answer] of [
      [ab("zazozon el blohahal blur."), ab("zazozon el blohahal."), "no"],
      [ab("zazozon el blohahal blur."), ab("zazozon el blohahal blul."), "yes"],
      [ab("zazozon el blohahal blur."), ab("zazozon el blohahal blur."), "yes"],
      [ab("zazozon el blohahal blul."), ab("zazozon el blohahal blur."), "unknown"],
      [ab("zazozon vowurol el blohahal blur."), ab("zazozon vowurol el blohahal."), "unknown"],
    ] as const) assert.equal(await verdict([stated], asked), answer, `${stated} ? ${asked}`);
  });

  it(ab("another hook denies its landmark too, and a join before blul is not both", "blul"), async () => {
    assert.equal(await verdict([ab("zazozon vowurol ol blalazun blul.")], ab("zazozon vowurol ol blalazun.")), "no");
    const both = [ab("zazozon vowurol el blohahal blezahol blal blul.")];
    assert.equal(await verdict(both, ab("zazozon vowurol el blohahal.")), "unknown");
    assert.equal(await verdict(both, ab("zazozon vowurol el blohahal blezahol blal.")), "no");
  });

  it("the place said and denied clash; a set and a say word keep the denial, and each joined doer has it", async () => {
    assert.equal((await clashes(said(ab("zazozon vowurol el blohahal."), ab("zazozon vowurol el blohahal blul.")), base)).clashes.length, 1);
    assert.equal(await verdict([ab("zazozon gogozel."), ab("zual gogozel vowurol el blohahal blul.")], ab("zazozon vowurol el blohahal.")), "no");
    assert.equal(await verdict([ab("zazozon vowurol el blohahal blul hwoval.")], ab("zazozon vowurol el blohahal blul hwoval.")), "yes");
    const two = [ab("zazozon zalazun zal vowurol el blohahal blul.")];
    assert.equal(await verdict(two, ab("zazozon zalazun zal vowurol el blohahal.")), "no");
    // The denial reaches only the place, so each of the two is not there (joins.md#negation-u), and of another nothing is known.
    assert.equal(await verdict(two, ab("zazozon vowurol el blohahal.")), "no");
    assert.equal(await verdict(two, ab("zahelan vowurol el blohahal.")), "unknown");
  });
});

describe("solve: a verb's landmark list (hooks.md#extra-noun, row 11)", () => {
  const both = ab("zazozon vowurol el blohahal blezahol blal.");

  it("holds of each landmark; an or list, a route and a between do not", async () => {
    assert.equal(await verdict([both], ab("zazozon vowurol el blezahol.")), "yes");
    assert.equal(await verdict([both], both), "yes");
    assert.equal(await verdict([ab("zazozon vowurol el blohahal blezahol blel.")], ab("zazozon vowurol el blezahol.")), "unknown");
    assert.equal(await verdict([ab("zazozon vowurol el blohahal blezahol blaol.")], ab("zazozon vowurol el blezahol.")), "unknown");
    assert.equal(await verdict([ab("zalazun vehohel hedam bledavol blezahol bal.")], ab("zalazun vehohel hedam bledavol.")), "unknown");
  });

  it("*between* takes a plural as its two sides, which one of them is not (locative-relations.md#locative-relations)", async () => {
    const trains = [ab("zalazun vehohel hedam bledavolx.")];
    for (const [asked, right] of [[ab("bledavol"), "unknown"], [ab("bledavolx"), "yes"], [ab("blar"), "yes"]] as const) assert.equal(await verdict(trains, ab(`zalazun vehohel hedam ${asked}.`)), right, asked);
    assert.equal(await verdict([ab("zalazun vehohel hedam bledavol gragel.")], ab("zalazun vehohel hedam bledavolx.")), "yes");
    assert.equal(await verdict([ab("zalazun hedam bledavol vehohel vul.")], ab("zalazun vehohel hedam bledavolx.")), "unknown");
    // A place taken at each train is taken at one.
    assert.equal(await verdict([ab("zalazun vehohel hohom bledavolx.")], ab("zalazun vehohel hohom bledavol.")), "yes");
  });

  it("a denial and because keep the list whole; beside a joined doer, only the doers are taken one by one", async () => {
    const denied = ab("zazozon vowurol vul el blohahal blezahol blal.");
    assert.equal(await verdict([denied], both), "no");
    assert.equal(await verdict([denied], ab("zazozon vowurol el blohahal.")), "unknown");
    assert.equal(await verdict([ab("zazozon vowurol el blohahal blezahol blal thahum blarl zahelan vozuyel.")], both), "yes");
    const two = ab("zazozon zahelan zal vowurol el blohahal blezahol blal.");
    assert.equal(await verdict([two], ab("zahelan vowurol.")), "yes");
    assert.equal(await verdict([two], ab("zazozon vowurol el blezahol.")), "unknown");
  });
});

describe("solve: an exact form says its looser twin, and never the other way round (locative-relations.md#locative-relations)", () => {
  const pairs: readonly (readonly [string, string])[] = [
    [ab("zazozon el blohahal vowurol."), ab("zazozon em blohahal vowurol.")],
    [ab("zazozon el blohahal."), ab("zazozon em blohahal.")],
    [ab("zazozon vowurol uol blohahal."), ab("zazozon vowurol uom blohahal.")],
    [ab("zazozon guoxuvuvul."), ab("zazozon guomxuvuvul.")],
    [ab("zazozon dezahol vowurolul."), ab("zazozon dezahol vowurolum.")],
    [ab("zexar blohahal vezuvel."), ab("zemxar blohahal vezuvel.")],
    [ab("zogozel gragel oel grazal vowurol."), ab("zogozel gragel oem grazal vowurol.")],
    [ab("zogozel gragel oel grazal vowurol."), ab("zogozel gragel oel grazam vowurol.")],
    [ab("zogozel gragel vowurol."), ab("zogozel gragem vowurol.")],
    [ab("zazozon vowurol bozerom grazal."), ab("zazozon vowurol bozerom grazam.")],
    [ab("zazozon vayebel dragexezuyol."), ab("zazozon vayebel dragemxezuyol.")],
    [ab("zazozon vayebel dramoxaram."), ab("zazozon vayebel dramomxaram.")],
  ];

  it("a hook, a range and a number", async () => {
    for (const [exact, loose] of pairs) {
      assert.equal(await verdict([exact], loose), "yes", loose);
      assert.equal(await verdict([loose], exact), "unknown", exact);
    }
  });

  it("after a denial the pair turns round: whoever does not walk near the house does not walk at it", async () => {
    assert.equal(await verdict([ab("zazozon vowurol vul em blohahal.")], ab("zazozon vowurol el blohahal.")), "no");
    assert.equal(await verdict([ab("zazozon vowurol vul el blohahal.")], ab("zazozon vowurol em blohahal.")), "unknown");
    assert.equal(await verdict([ab("zazozon vayebel vul dogozel gragem.")], ab("zazozon vayebel dogozel gragel.")), "no");
  });

  it("whoever is at the house is one of those near it, and who ranks highest at it need not near it", async () => {
    assert.equal(await verdict([ab("zemxual blohahal vezuvel."), ab("zazozon el blohahal.")], ab("zazozon vezuvel.")), "yes");
    assert.equal(await verdict([ab("zemxual blohahal vezuvel."), ab("zazozon vowurol el blohahal.")], ab("zazozon vezuvel.")), "yes");
    assert.equal(await verdict([ab("zexual blohahal vezuvel."), ab("zazozon em blohahal.")], ab("zazozon vezuvel.")), "unknown");
    assert.equal(await verdict([ab("zexor blohahal vezuvel.")], ab("zemxor blohahal vezuvel.")), "unknown");
  });

  it("a hook between two phrases is no pair of the kind: *one of several* does not follow from *instead*", async () => {
    assert.equal(await verdict([ab("zazozon el zalazun vowurol.")], ab("zazozon em zalazun vowurol.")), "unknown");
  });
});
