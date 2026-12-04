import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { describe, it } from "node:test";

import { createClassifyTables } from "../parse/classify.js";
import { buildLog } from "./log.js";
import { readText } from "./read.js";
import { follows } from "./solve.js";
import { translate } from "./translate.js";

const rootDir = join(dirname(fileURLToPath(import.meta.url)), "..", "..");
const tables = createClassifyTables(
  readFileSync(join(rootDir, "data", "lexicon-published.csv"), "utf8"),
  readFileSync(join(rootDir, "data", "lexicon-overlays.csv"), "utf8"),
  readFileSync(join(rootDir, "data", "lexicon-compounds.csv"), "utf8"),
  readFileSync(join(rootDir, "data", "word-slots.csv"), "utf8"),
);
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

  it("MAY right before `thezem` stays left", () => {
    const t = translate(logOf("zazozon vowurol thomam thezem blerulal."), { lexicon: tables });
    assert.deepEqual(t.left.map((l) => l.key), ["overlay:clause_hinge:th"]);
  });
});
