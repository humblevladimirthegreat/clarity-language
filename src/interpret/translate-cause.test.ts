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
/** The program's own rules, with the reading's id, the `fired` and `used` traces and the marks left out, and its marks (row 100). */
const own = (text: string) => {
  const t = translate(logOf(text), { lexicon: tables });
  return { left: t.left.map((l) => l.key), rules: t.program.split("\n").filter((l) => l.includes(':- on("t:0.0")') && !/^(fired|used|mark)\(/.test(l)), marks: [...(t.marks.get("t:0.0") ?? [])] };
};

describe("translate: rows 84 and 85, CAUSE (cause.md#mechanism, cause.md#make)", () => {
  it("row 84: right before a hinge, the hinge's own rules, as with no CAUSE", async () => {
    for (const [cause, plain] of [
      ["zazozon vowurol thewom thahum blerulal.", "zazozon vowurol thahum blerulal."],
      ["zazozon vowurol thewom thohem blerulal.", "zazozon vowurol thohem blerulal."],
      ["zalazun vezuyol thewom thohem blarl zazozon vezuyol.", "zalazun vezuyol thohem blarl zazozon vezuyol."],
      ["zuwovol vezohul thewom thahum blalazun.", "zuwovol vezohul thahum blalazun."],
    ] as const) {
      const c = own(cause);
      assert.deepEqual(c.left, [], cause);
      assert.deepEqual(c.rules, own(plain).rules, cause);
      // A pinned stand-in's closing (`closed(bl)`) is the hinge's, not CAUSE's.
      const closings = own(plain).marks;
      assert.deepEqual(closings.filter((m) => !m.startsWith("closed(")), [], cause);
      assert.deepEqual(new Set(c.marks), new Set(["mechanism", ...closings]), cause);
    }
    assert.equal(await ask(["zazozon vowurol thewom thahum blerulal."], "zazozon vowurol."), "yes");
    assert.equal(await ask(["zalazun vezuyol thewom thohem blarl zazozon vezuyol.", "zazozon vezuyol."], "zalazun vezuyol."), "yes");
  });

  it("row 85: *make* claims the outcome, and a mark names the causer", async () => {
    const c = own("zalazun vezuyol thewom blazozon.");
    assert.deepEqual(c.left, []);
    assert.deepEqual(c.rules, ['holds(ezuyo(z(alazu))) :- on("t:0.0").']);
    assert.equal(await ask(["zalazun vezuyol thewom blazozon."], "zalazun vezuyol."), "yes");
    assert.deepEqual(c.marks, ["make(azozo)"]);
    assert.equal(await ask(["zalazun vezuyol thewom blazozon."], "zazozon vezuyol."), "unknown");
    assert.equal(await ask(["zalazun vezuyol thewom blazozon."], "zalazun vezuyol thewom blahelan."), "unknown");
  });

  it("CAUSE beside another frame or before *although* stays left", () => {
    assert.deepEqual(own("thomam zazozon vowurol thewom thahum blerulal.").left, ["overlay:cause:stance"]);
    assert.deepEqual(own("zazozon vowurol thewom thezem blerulal.").left.length, 1);
  });
});
