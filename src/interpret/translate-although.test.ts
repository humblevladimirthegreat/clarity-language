import assert from "node:assert/strict";
import { before, describe, it } from "node:test";

import { buildLog } from "./log.js";
import { readText } from "./read.js";
import { follows } from "./solve-questions.js";
import { translate } from "./translate.js";
import { loadDefaultTables } from "../parse/default-tables.js";
import { warmSolver } from "./solve-warm.js";

// The solver's start, once per shard: setup, not the first test's time (solve-warm.ts).
before(warmSolver);

const tables = loadDefaultTables();
const logOf = (...texts: string[]) => buildLog(texts.map((text, at) => ({ speaker: "a", at, text })), tables);
const ask = async (texts: string[], question: string) => (await follows(logOf(...texts), readText(question, tables)[0]!, { lexicon: tables })).verdict;
const rule = (head: string) => new RegExp(`^holds\\(${head.replace(/[()]/g, "\\$&")}\\) :- on\\("t:0\\.0"\\)\\.$`, "m");

describe("translate: row 59, *although* (dependents.md#hinges, holder.md#what-the-holder-covers)", () => {
  it("claims the event, the obstacle as its kind, and the marker although(Cond, Out)", async () => {
    const t = translate(logOf("zazozon vowurol thezem blerulal."), { lexicon: tables });
    assert.deepEqual(t.left, []);
    for (const head of ["owuro(z(azozo))", "erula", "although(erula,owuro(z(azozo)))"]) assert.match(t.program, rule(head));
    assert.equal(await ask(["zazozon vowurol thezem blerulal."], "zazozon vowurol."), "yes");
  });

  it("the obstacle after `blarl` is a clause, also your claim", async () => {
    assert.equal(await ask(["zazozon vowurol thezem blarl zalazun vezuvel."], "zalazun vezuvel."), "yes");
  });

  it("a holder right before `thezem` takes only the marker; the event and the obstacle stay yours", async () => {
    const t = translate(logOf("zazozon vowurol theyomalazun thezem blerulal."), { lexicon: tables });
    assert.deepEqual(t.left, []);
    for (const head of ["owuro(z(azozo))", "erula", "view(alazu,although(erula,owuro(z(azozo))))"]) assert.match(t.program, rule(head));
    assert.equal(await ask(["zazozon vowurol theyomalazun thezem blerulal."], "zazozon vowurol."), "yes");
  });

  it("a holder elsewhere in the clause wraps all three terms", async () => {
    const t = translate(logOf("zazozon theyomalazun vowurol thezem blerulal."), { lexicon: tables });
    assert.deepEqual(t.left, []);
    for (const head of ["view(alazu,owuro(z(azozo)))", "view(alazu,erula)", "view(alazu,although(erula,owuro(z(azozo))))"]) assert.match(t.program, rule(head));
    assert.equal(await ask(["zazozon theyomalazun vowurol thezem blerulal."], "zazozon vowurol."), "unknown");
    assert.equal(await ask(["zazozon theyomalazun vowurol thezem blerulal."], "zazozon vowurol theyomalazun."), "yes");
  });

  it("a name as the obstacle is the named one: the event and the marker, and no claim that the name is there", () => {
    const t = translate(logOf("zazozon vowurol thezem blalazun."), { lexicon: tables });
    assert.deepEqual(t.left, []);
    for (const head of ["owuro(z(azozo))", "although(alazu,owuro(z(azozo)))"]) assert.match(t.program, rule(head));
    assert.doesNotMatch(t.program, rule("alazu"));
    // One of a name is a new mention, which the row does not write.
    assert.deepEqual(translate(logOf("zazozon vowurol thezem blalazuln."), { lexicon: tables }).left.map((l) => l.key), ["overlay:clause_hinge:stance"]);
  });

  it("MAY right before `thezem` hedges only the marker; the event and the obstacle stay claimed", async () => {
    const text = "zazozon vowurol thomam thezem blerulal.";
    const t = translate(logOf(text), { lexicon: tables });
    assert.deepEqual(t.left, []);
    for (const head of ["owuro(z(azozo))", "erula", "may(although(erula,owuro(z(azozo))))"]) assert.match(t.program, rule(head));
    assert.match(t.program, /^\{ maybe\("t:0\.0"\) \} :- on\("t:0\.0"\)\.$/m);
    assert.match(t.program, /^holds\(although\(erula,owuro\(z\(azozo\)\)\)\) :- maybe\("t:0\.0"\), on\("t:0\.0"\)\.$/m);
    assert.equal(await ask([text], "zazozon vowurol."), "yes");
  });

  it("MAY earlier than `thezem` hedges the event, the obstacle and the marker together", async () => {
    const event = "owuro(z(azozo))";
    for (const text of ["thomam zazozon vowurol thezem blerulal.", "zazozon thomam vowurol thezem blerulal."]) {
      const t = translate(logOf(text), { lexicon: tables });
      assert.deepEqual(t.left, []);
      for (const term of [event, "erula", `although(erula,${event})`]) {
        assert.match(t.program, rule(`may(${term})`));
        assert.doesNotMatch(t.program, rule(term));
        assert.ok(t.program.includes(`\nholds(${term}) :- maybe("t:0.0"), on("t:0.0").\n`), term);
      }
      assert.match(t.program, /^\{ maybe\("t:0\.0"\) \} :- on\("t:0\.0"\)\.$/m);
    }
    assert.equal(await ask(["thomam zazozon vowurol thezem blerulal."], "zazozon vowurol."), "unknown");
    assert.equal(await ask(["thomam zazozon vowurol thezem blarl zalazun vezuvel."], "zalazun vezuvel."), "unknown");
  });

  it("MAY earlier than `thezem` before a name claims nothing of the name; beside a holder it stays left", () => {
    const t = translate(logOf("thomam zazozon vowurol thezem blalazun."), { lexicon: tables });
    assert.deepEqual(t.left, []);
    assert.match(t.program, rule("may(although(alazu,owuro(z(azozo))))"));
    assert.doesNotMatch(t.program, /holds\((may\()?alazu\)/);
    assert.equal(translate(logOf("thomam zazozon theyomalazun vowurol thezem blerulal."), { lexicon: tables }).left.length, 1);
  });

  it("MAY before `thezem` with *even if* stays left, right before it or earlier", () => {
    for (const text of ["zazozon vowurol thomam thezem thohem blarl zalazun vezuvel.", "thomam zazozon vowurol thezem thohem blarl zalazun vezuvel."])
      assert.deepEqual(translate(logOf(text), { lexicon: tables }).left.map((l) => l.key), ["overlay:clause_hinge:stance"]);
  });
});

describe("translate: *even if*, `thezem` over `thohem` (because-and-iff.md#unless-and-even-if)", () => {
  const text = "zazozon vowurol thezem thohem blarl zalazun vezuvel.";
  it("claims the outcome and the marker although(Cond, Out), not the condition", async () => {
    const t = translate(logOf(text), { lexicon: tables });
    assert.deepEqual(t.left, []);
    for (const head of ["owuro(z(azozo))", "although(ezuve(z(alazu)),owuro(z(azozo)))"]) assert.match(t.program, rule(head));
    assert.doesNotMatch(t.program, rule("ezuve(z(alazu))"));
    assert.equal(await ask([text], "zazozon vowurol."), "yes");
    assert.equal(await ask([text], "zalazun vezuvel."), "unknown");
  });

  it("a noun condition is its kind, not claimed; under a holder it stays left", () => {
    const t = translate(logOf("zazozon vowurol thezem thohem blerulal."), { lexicon: tables });
    assert.deepEqual(t.left, []);
    assert.doesNotMatch(t.program, rule("erula"));
    assert.deepEqual(translate(logOf("zazozon theyomalazun vowurol thezem thohem blerulal."), { lexicon: tables }).left.map((l) => l.key), ["overlay:clause_hinge:stance"]);
  });
});
