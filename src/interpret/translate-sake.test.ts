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

describe("translate: the sake row (sakes.md#met, for-a-sake.md#whose-stake)", () => {
  it("a sake word on /ɡ/ after a noun is sake(Thing, Who, Sake, Stance, Ending), the speaker's stake", async () => {
    const t = translate(logOf("zohahal guwatham."), { lexicon: tables });
    assert.deepEqual(t.left, []);
    assert.match(t.program, /^holds\(isa\(nm\("t:0\.0",z\),ohaha\)\) :- on\("t:0\.0"\)\.$/m);
    assert.match(t.program, /^holds\(sake\(nm\("t:0\.0",z\),sp\("a"\),uwa,a,m\)\) :- on\("t:0\.0"\)\.$/m);
    assert.equal(await ask(["zohahal guwatham."], "zohahal guwatham."), "yes");
  });

  it("the `bl-` word after the sake word is whose stake it is", async () => {
    const t = translate(logOf("zohahal guwatham blazozon."), { lexicon: tables });
    assert.deepEqual(t.left, []);
    assert.match(t.program, /^holds\(sake\(nm\("t:0\.0",z\),azozo,uwa,a,m\)\) :- on\("t:0\.0"\)\.$/m);
    assert.equal(await ask(["zohahal guwatham blazozon."], "zohahal guwatham blazozon."), "yes");
  });

  it("a sake word in a list stays left", () => {
    const t = translate(logOf("zanal godethur guwathal gal."), { lexicon: tables });
    assert.equal(t.left[0]?.key, "lexReading:sake:g");
  });
});

describe("translate: a motive word on a clause (row 58, for-a-sake.md#sake-preference, holder.md#holder-plans-and-motives)", () => {
  it("alone: the act holds, with sake(T, Who, Sake, Stance, Ending) the speaker's, or the `bl-` party's", async () => {
    for (const [text, who, vowel] of [["zazozon vezuyol thawethom.", 'sp\\("a"\\)', '"o"'], ["zazozon vezuyol thawethom blalazun.", "alazu", '"o"'], ["zazozon vezuyol thawetham.", 'sp\\("a"\\)', "a"]] as const) {
      const t = translate(logOf(text), { lexicon: tables });
      assert.deepEqual(t.left, [], text);
      assert.match(t.program, /^holds\(ezuyo\(z\(azozo\)\)\) :- on\("t:0\.0"\)\.$/m);
      assert.match(t.program, new RegExp(`^holds\\(sake\\(ezuyo\\(z\\(azozo\\)\\),${who},awe,${vowel},m\\)\\) :- on\\("t:0\\.0"\\)\\.$`, "m"), text);
      assert.equal(await ask([text], "zazozon vezuyol."), "yes", text);
    }
  });

  it("under a holder: the act and the stake are in the holder's view, the stake the holder's", async () => {
    const text = "zazozon vezuyol thawethom theyomazozon.";
    const t = translate(logOf(text), { lexicon: tables });
    assert.deepEqual(t.left, []);
    assert.match(t.program, /^holds\(view\(azozo,sake\(ezuyo\(z\(azozo\)\),azozo,awe,"o",m\)\)\) :- on\("t:0\.0"\)\.$/m);
    assert.doesNotMatch(t.program, /^holds\(ezuyo/m);
    assert.equal(await ask([text], "zazozon vezuyol."), "unknown");
    assert.equal(await ask([text], "zazozon vezuyol theyomazozon."), "yes");
  });

  it("prescription, `hual` after it, MAY beside it, a list claim, or no claim stays left", () => {
    for (const text of ["zazozon vezuyol thawethem.", "zazozon vezuyol thawethom hual.", "zazozon thomam vezuyol thawethom.", "zazozon zalazun zal vezuyol thawethom.", "thawethum blawan."]) {
      assert.equal(translate(logOf(text), { lexicon: tables }).left[0]?.key, "lexReading:sake", text);
    }
  });
});
