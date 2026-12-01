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
const program = (...texts: string[]) => translate(logOf(...texts), { lexicon: tables });
const ask = async (texts: string[], question: string) => (await follows(logOf(...texts), readText(question, tables)[0]!, { lexicon: tables })).verdict;

describe("translate: a reported question (fill-ask-roles.md#blank-in-dependent)", () => {
  it("a blank under `derl` stays open in the content: `cl(owuro(z(blank)))`", async () => {
    const t = program("zazozon vanam derl zar vowurol.");
    assert.deepEqual(t.left, []);
    assert.match(t.program, /^holds\(ana\(z\(azozo\),d\(cl\(owuro\(z\(blank\)\)\)\)\)\) :- on\("t:0\.0"\)\.$/m);
    assert.equal(await ask(["zazozon vanam derl zar vowurol."], "zazozon vanam derl zar vowurol."), "yes");
  });
});

describe("translate: a clause sequence (clause-sequence.md#clause-sequence)", () => {
  it("`xun` claims the first clause and denies the later one", async () => {
    const said = ["zazozon vehohel xun zazozor vowurol."];
    const t = program(...said);
    assert.deepEqual(t.left, []);
    assert.match(t.program, /^holds\(ehohe\(z\(azozo\)\)\) :- on\("t:0\.0"\)\.$/m);
    assert.match(t.program, /^holds\(neg\(owuro\(z\(azozo\)\)\)\) :- on\("t:0\.0"\)\.$/m);
    assert.equal(await ask(said, "zazozon vowurol."), "no");
    assert.equal(await ask(said, "zazozon vehohel."), "yes");
  });

  it("`xan` claims each clause, one step at a time", async () => {
    const said = ["zazozon vehohel xan zazozor vowurol xan zazozor veruvol."];
    assert.deepEqual(program(...said).left, []);
    assert.equal(await ask(said, "zazozon vowurol."), "yes");
    assert.equal(await ask(said, "zazozon veruvol."), "yes");
  });

  it("`xen`, `xam`, and first mentions in two clauses stay left", () => {
    assert.equal(program("zazozon vowurol xen zazozor veruvol.").left[0]?.construction, "clauseJoin");
    assert.equal(program("zazozon vehohel xam zalazun vowurol.").left[0]?.construction, "clauseJoin");
    assert.equal(program("zazozon vayebel dogozel xan zalazun vayebel dabedal.").left[0]?.construction, "clauseJoin");
  });
});
