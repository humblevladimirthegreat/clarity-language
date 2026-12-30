import assert from "node:assert/strict";
import { before, describe, it } from "node:test";

import { buildLog } from "./log.js";
import { readText } from "./read.js";
import { follows } from "./solve-questions.js";
import { translate } from "./translate.js";
import { loadDefaultTables } from "../parse/default-tables.js";
import { parse } from "../parse/index.js";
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

  it("a denied obstacle and a denied event are each claimed as a denial, in the marker too", async () => {
    const [plain, no] = ["zazozon vowurol thezem blarl zalazun vezuvel.", "zazozon vowurol thezem blarl zalazun vezuvel vul."];
    const neither = "zazozon vowurol vul thezem blarl zalazun vezuvel vul.";
    const t = translate(logOf(neither), { lexicon: tables });
    assert.deepEqual(t.left, []);
    for (const head of ["neg(owuro(z(azozo)))", "neg(ezuve(z(alazu)))", "although(neg(ezuve(z(alazu))),neg(owuro(z(azozo))))"]) assert.match(t.program, rule(head));
    for (const [text, question, verdict] of [
      [no, "zazozon vowurol.", "yes"],
      [no, "zalazun vezuvel.", "no"],
      [no, `yel ${no}`, "yes"],
      [no, `yel ${plain}`, "no"],
      [plain, `yel ${no}`, "no"],
      [neither, "zazozon vowurol.", "no"],
      [neither, `yel ${no}`, "no"],
      ["zazozon vowurol waburom thezem blarl zalazun vezuvel vul.", `yel ${no}`, "unknown"],
      ["zazozon vowurol waburom thezem blarl zalazun vezuvel vul.", "zalazun vezuvel.", "no"],
    ] as const) assert.equal(await ask([text], question), verdict, `${text} ${question}`);
  });

  it("a holder wraps all three terms wherever it sits, right before `thezem` too", async () => {
    for (const text of ["zazozon vowurol theyomalazun thezem blerulal.", "zazozon theyomalazun vowurol thezem blerulal."]) {
      const t = translate(logOf(text), { lexicon: tables });
      assert.deepEqual(t.left, []);
      for (const head of ["view(alazu,owuro(z(azozo)))", "view(alazu,erula)", "view(alazu,although(erula,owuro(z(azozo))))"]) assert.match(t.program, rule(head));
    }
    const text = "zazozon vowurol theyomalazun thezem blerulal.";
    assert.equal(await ask([text], "zazozon vowurol."), "unknown");
    assert.equal(await ask([text], "zazozon vowurol theyomalazun."), "yes");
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

  it("a denied condition is not claimed either, and is denied in the marker unless `blurl` denies it again", () => {
    for (const [stand, cond] of [["blarl", "neg(ezuve(z(alazu)))"], ["blurl", "ezuve(z(alazu))"]] as const) {
      const t = translate(logOf(`zazozon vowurol thezem thohem ${stand} zalazun vezuvel vul.`), { lexicon: tables });
      assert.deepEqual(t.left, []);
      assert.match(t.program, rule(`although(${cond},owuro(z(azozo)))`));
      assert.doesNotMatch(t.program, rule("neg(ezuve(z(alazu)))"));
    }
  });

  it("a noun condition is its kind, not claimed; under a holder it stays left", () => {
    const t = translate(logOf("zazozon vowurol thezem thohem blerulal."), { lexicon: tables });
    assert.deepEqual(t.left, []);
    assert.doesNotMatch(t.program, rule("erula"));
    assert.deepEqual(translate(logOf("zazozon theyomalazun vowurol thezem thohem blerulal."), { lexicon: tables }).left.map((l) => l.key), ["overlay:clause_hinge:stance"]);
  });
});

describe("translate: what may stand beside *although*, read from the pair rows (`althoughAlone`)", () => {
  it("each frame the guard lists is left or decided", () => {
    const beside: [string, string, "left" | "decided"][] = [
      ["nothing", "zazozon vowurol thezem blerulal.", "decided"],
      ["the *if* hinge of *even if*", "zazozon vowurol thezem thohem blerulal.", "decided"],
      ["an *if* hinge on a condition of its own", "zazozon vowurol thohem blozulul thezem blerulal.", "left"],
      ["*because* before it", "zazozon vowurol thahum blerulal thezem blozulul.", "left"],
      ["*because* after it", "zazozon vowurol thezem blerulal thahum blozulul.", "left"],
      ["a holder with its seam channel", "zazozon theyomalazun vowurol thezem blerulal.", "decided"],
      ["a holder on MAY", "zazozon thomamalazun vowurol thezem blerulal.", "left"],
      ["a holder with a channel besides its seam word", "zazozon theyomalazun thugem vowurol thezem blerulal.", "left"],
      ["MAY before it", "zazozon thomam vowurol thezem blerulal.", "decided"],
      ["MAY right before it", "zazozon vowurol thomam thezem blerulal.", "decided"],
      ["MAY after it", "zazozon vowurol thezem blerulal thomam.", "left"],
      ["a stance number", "zazozon th+70 vowurol thezem blerulal.", "left"],
      ["a say word before it", "zazozon vowurol hwovol thezem blerulal.", "decided"],
      ["a restrictor", "hual zazozon vowurol thezem blerulal.", "left"],
      ["a contrary zone", "zazozon vowurol uom thagom thezem blerulal.", "left"],
      ["NOTIONAL", "zazozon theyum vowurol thezem blerulal.", "left"],
      ["an intention", "zazozon thagom vowurol thezem blerulal.", "left"],
      ["a motive", "zazozon vowurol thawethom thezem blerulal.", "left"],
      ["an attitude", "zazozon theguyom vowurol thezem blerulal.", "left"],
      ["a universal", "zual geyel vowurol thezem blerulal.", "left"],
      ["a kind denied with `zul`", "zul gazozon vowurol thezem blerulal.", "left"],
      ["`thul`, a standalone stance list", "zazozon thul vowurol thezem blerulal.", "left"],
    ];
    // A refused sentence leaves nothing either, so each must parse.
    for (const [frame, text] of beside) assert.doesNotThrow(() => parse(text, tables), frame);
    const got = beside.map(([frame, text]) => [frame, translate(logOf(text), { lexicon: tables }).left.length ? "left" : "decided"]);
    assert.deepEqual(got, beside.map(([frame, , want]) => [frame, want]));
  });
});

describe("translate: a say word before *although* or *even if* (permission-consent.md#say-words)", () => {
  const sayOf = (text: string) => {
    const t = translate(logOf(text), { lexicon: tables });
    assert.deepEqual(t.left, []);
    return t.program.split("\n").filter((l) => l.startsWith("holds(") && l.includes('on("t:0.0")'));
  };
  it("is one say term over the whole: neither the event nor the obstacle is claimed", async () => {
    const text = "zazozon vowurol hwovol thezem blerulal.";
    assert.deepEqual(sayOf(text), ['holds(say(rules,v,back,back,concrete,although(erula,owuro(z(azozo))))) :- on("t:0.0").']);
    assert.equal(await ask([text], "zazozon vowurol."), "unknown");
    assert.deepEqual(sayOf("hwuvam zazozon vowurol thezem blalazun."), ['holds(say(sp("a"),v,close,open,abstract,although(alazu,owuro(z(azozo))))) :- on("t:0.0").']);
  });

  it("*even if* has a term of its own, so it is not read as *although*, whose obstacle is a fact", () => {
    assert.deepEqual(sayOf("zazozon vowurol hwovol thezem thohem blerulal."), ['holds(say(rules,v,back,back,concrete,evenif(erula,owuro(z(azozo))))) :- on("t:0.0").']);
    assert.deepEqual(sayOf("hwuvam zazozon vowurol thezem thohem blarl zalazun vezuvel."), ['holds(say(sp("a"),v,close,open,abstract,evenif(ezuve(z(alazu)),owuro(z(azozo))))) :- on("t:0.0").']);
  });

  it("a say word before MAY and *although* stays left", () => {
    const text = "hwuvam zazozon vowurol thomam thezem blerulal.";
    assert.deepEqual(translate(logOf(text), { lexicon: tables }).left.map((l) => l.key), ["overlay:clause_hinge:stance"]);
  });
});
