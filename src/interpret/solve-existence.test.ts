/** Solver tests: existence with `vuzuvem` (predication.md#existence; row 14, row 9). */
import assert from "node:assert/strict";
import { before, describe, it } from "node:test";

import { buildLog } from "./log.js";
import { readText } from "./read.js";
import { clashes, type SolveOptions } from "./solve.js";
import { couldBe, follows } from "./solve-questions.js";
import { translate } from "./translate.js";
import type { Reading } from "./types.js";
import { loadDefaultTables } from "../parse/default-tables.js";
import { warmSolver } from "./solve-warm.js";

// The solver's start, once per shard: setup, not the first test's time (solve-warm.ts).
before(warmSolver);

const tables = loadDefaultTables();
const q = (text: string): Reading => readText(text, tables)[0]!;
const base: SolveOptions = { lexicon: tables };
const named = (text: string, at: number) => ({ speaker: "a", at, text });
describe("solve: existence with vuzuvem (predication.md#existence)", () => {
  const said = (texts: string[]) => buildLog(texts.map((text, at) => named(text, at)), tables);
  const asked = "yel zodozel vuzuvem.";

  it("a new noun in any claim brings its thing in: there is a dog", async () => {
    for (const text of ["zodozel vuzuvem.", "zodozel gelazem."]) {
      const a = await follows(said([text]), q(asked), base);
      assert.deepEqual([a.verdict, a.because], ["yes", ["t:0.0"]], text);
    }
    assert.equal((await follows(said(["zogozel vuzuvem."]), q(asked), base)).verdict, "unknown");
    assert.equal((await follows(said([]), q(asked), base)).verdict, "unknown");
  });

  it("the question's own noun answers nothing: everyone walks, and there may be no dog", async () => {
    for (const text of ["zual vowurol.", "zual godozel vowurol."]) {
      for (const question of [asked, "yel zodozelx gradol vuzuvem."]) assert.equal((await follows(said([text]), q(question), base)).verdict, "unknown", `${text} ${question}`);
    }
  });

  it("nor does it through a condition on such a thing: rain if and only if there is cloud", async () => {
    const iff = "zerulal gohel blugalal.";
    for (const [texts, right] of [[[iff], "unknown"], [[iff, "zugalal vuzuvem."], "yes"], [[iff, "zul gugalal vuzuvem."], "no"], [[iff, "zugalal vuzuvem vul."], "unknown"]] as const) {
      assert.equal((await follows(said([...texts]), q("yel zerulal vuzuvem."), base)).verdict, right, texts.join(" "));
    }
    assert.equal((await couldBe(said([iff]), q("yel zerulal vuzuvem."), base)).verdict, "unknown");
  });

  it("any other question takes its new noun to be there, unless the talk leaves none (universals-domains.md#universals-domains-generics)", async () => {
    const police = "yel zebayol vowurol.";
    const verdict = async (texts: string[], question = police) => (await follows(said(texts), q(question), base)).verdict;
    for (const question of [police, "yel zebayolx gradol vowurol.", "yel zebayol zwal vowurol."]) {
      assert.equal(await verdict(["zual vowurol."], question), "yes", question);
      assert.equal(await verdict(["zual vowurol.", "zul gebayol vuzuvem."], question), "no", question);
    }
    assert.equal(await verdict(["zual gebayol vowurol."]), "yes");
    assert.equal(await verdict(["zual gebayol vowurol.", "zul gebayol vuzuvem."]), "no");
    // Everyone walks and no police officer does, so there is none.
    assert.equal(await verdict(["zual vowurol.", "zul gebayol vowurol."]), "no");
    const could = async (texts: string[]) => (await couldBe(said(texts), q(police), base)).verdict;
    assert.deepEqual([await could(["zual vowurol."]), await could(["zual vowurol.", "zul gebayol vuzuvem."])], ["yes", "no"]);
    // Talk that clashes about something else takes no *yes* away.
    assert.equal(await verdict(["zual vowurol.", "zalazun vozuyel.", "zalazun vozuyel vul."]), "yes");
  });

  it("the one it takes to be there may be the one an exception leaves out", async () => {
    const verdict = async (texts: string[], question: string) => (await follows(said(texts), q(question), base)).verdict;
    for (const texts of [["zazozon zual vowurol."], ["zual vowurol.", "ul zazozon."], ["zual gebayol vowurol.", "ul zazozon."]]) assert.equal(await verdict(texts, "yel zebayol vowurol."), "unknown", texts.join(" "));
    assert.equal(await verdict(["zalazun dazozon dual vayebel."], "yel zalazun debayol vayebel."), "unknown");
    assert.equal(await verdict(["zazozon zual vowurol."], "yel zalazun vowurol."), "yes");
    // The talk's own new noun is someone it has not named yet.
    assert.equal(await verdict(["zebayol vuzuvem.", "zazozon zual vowurol."], "yel zebayol vowurol."), "yes");
  });

  it("with a number, how many there are is not how many do something (numbers.md#counts)", async () => {
    const verdict = async (text: string, question: string) => (await follows(said([text]), q(question), base)).verdict;
    assert.equal(await verdict("zodozelx gradol vowurol.", "zodozelx gradol vuzuvem."), "unknown");
    assert.equal(await verdict("zodozelx gradol vowurol.", asked), "yes");
    assert.equal(await verdict("zodozelx gradol vuzuvem.", "zodozelx gradol vuzuvem."), "yes");
    assert.equal(await verdict("zodozelx gragel vuzuvem.", "zodozelx gradol vuzuvem."), "unknown");
  });

  it("the no K fence denies it, as row 9's none(Id)", async () => {
    const a = await follows(said(["zul godozel vuzuvem."]), q(asked), base);
    assert.deepEqual([a.verdict, a.because], ["no", ["t:0.0"]]);
    // The fence clashes with any question's witness of the kind (*does a dog walk?*), but not inside a holder's view.
    assert.equal((await follows(said(["zul godozel vuzuvem."]), q("yel zodozel vowurol."), base)).verdict, "no");
    assert.equal((await follows(said(["zul godozel vuzuvem."]), q("zodozel theyomazozon vuzuvem."), base)).verdict, "unknown");
    assert.match(translate(said(["zul godozel vuzuvem."]), { lexicon: tables }).program, /^clash\(none\("t:0\.0"\)\) :- holds\(isa\(X,odoze\)\), on\("t:0\.0"\)\.$/m);
    for (const text of ["zodozel vuzuvem.", "zodozel gelazem."]) {
      assert.deepEqual((await clashes(said(["zul godozel vuzuvem.", text]), base)).clashes.map((c) => c.readings), [["t:0.0", "t:0.1"]], text);
    }
  });
});
