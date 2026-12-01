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
