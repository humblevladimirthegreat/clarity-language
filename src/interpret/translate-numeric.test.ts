import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { before, describe, it } from "node:test";

import { buildLog } from "./log.js";
import { readText } from "./read.js";
import { follows } from "./solve-questions.js";
import { translate } from "./translate.js";
import { loadDefaultTables } from "../parse/default-tables.js";
import { warmSolver } from "./solve-warm.js";
import { ab } from "../ageben-marks.js";

// The solver's start, once per shard: setup, not the first test's time (solve-warm.ts).
before(warmSolver);

const here = dirname(fileURLToPath(import.meta.url));
const tables = loadDefaultTables();
const logOf = (...texts: string[]) => buildLog(texts.map((text, at) => ({ speaker: "a", at, text })), tables);
const program = (...texts: string[]) => translate(logOf(...texts), { lexicon: tables });

/** The fixture's sentences by label (solve-numeric.txt). */
const fixture = new Map(
  readFileSync(join(here, "fixtures", "solve-numeric.txt"), "utf8")
    .split(/\n\s*\n/)
    .map((block) => block.split("\n").filter((l) => l && !l.startsWith("#")))
    .filter((lines) => lines.length)
    .map((lines) => [lines[0]!.replace(/^@ /, ""), lines[1]!] as const),
);
const ask = async (label: string, question: string, widen: boolean) =>
  (await follows(logOf(fixture.get(label)!), readText(question, tables)[0]!, { lexicon: tables, widen })).verdict;

describe("translate: a numeric prefix on a kind (row 60, numeric-derivation.md#numeric-derivation)", () => {
  it("the kind is px(B, K), with head(px(B, K), K) for a body that keeps the kind", () => {
    const t = program(ab("zazozon dragexezuyol vayebel."));
    assert.deepEqual(t.left, []);
    assert.match(t.program, /^holds\(isa\(nm\("t:0\.0",d\),px\(v\(3\),ezuyo\)\)\) :- on\("t:0\.0"\)\.$/m);
    assert.match(t.program, /^holds\(ayebe\(z\(azozo\),d\(nm\("t:0\.0",d\)\)\)\) :- on\("t:0\.0"\)\.$/m);
    assert.match(t.program, /^head\(px\(v\(3\),ezuyo\),ezuyo\)\.$/m);
    assert.match(program(ab("zazozon gragexezuyol.")).program, /^holds\(isa\(azozo,px\(v\(3\),ezuyo\)\)\) :- on\("t:0\.0"\)\.$/m);
  });

  it("a body with no value is w(shorthand), with no head fact when it does not keep the kind (quasi-)", () => {
    const t = program(ab("zazozon druwuxezuyol vayebel."));
    assert.match(t.program, /isa\(nm\("t:0\.0",d\),px\(w\("-e-"\),ezuyo\)\)/);
    assert.doesNotMatch(t.program, /^head\(/m);
  });

  it("the mx seam is ap(B); a prefixed verb is act(px(B, K), ..); a prefixed adverb's detail holds px(B, K)", () => {
    assert.match(program(ab("zazozon dragemxezuyol vayebel.")).program, /isa\(nm\("t:0\.0",d\),px\(ap\(v\(3\)\),ezuyo\)\)/);
    assert.match(program(ab("zalazun vramowaxugulol.")).program, /^holds\(act\(px\(w\("\+0e"\),ugulo\),z\(alazu\)\)\) :- on\("t:0\.0"\)\.$/m);
    assert.match(program(ab("hrumoxuzubam vuzuvem.")).program, /dt\("xFamily:numeric",px\(v\(0\),uzuba_m\)\)/);
  });

  it("another body never answers: three-part is not five-part", async () => {
    for (const widen of [false, true]) assert.equal(await ask("n1", ab("zazozon drazaxezuyol vayebel."), widen), "unknown");
    assert.equal(await ask("n1", ab("zazozon dragexezuyol vayebel."), false), "yes");
  });

  it("a part count is one count however it is written (numeric-derivation.md#part-count-with-exponent)", async () => {
    const verdict = async (said: string, asked: string) => (await follows(logOf(said), readText(asked, tables)[0]!, { lexicon: tables })).verdict;
    assert.equal(await verdict(ab("zrawubayadozaxonom vayebel."), ab("zradoyezaxonom vayebel.")), "yes");
    assert.equal(await verdict(ab("zalazun dragethemomomoxobeval vayebel."), ab("zalazun drawageyagexobeval vayebel.")), "yes");
    assert.equal(await verdict(ab("zalazun dragethemomomoxobeval vayebel."), ab("zalazun dragexobeval vayebel.")), "unknown");
  });

  it("a body that keeps the kind answers for its root only with widen", async () => {
    assert.equal(await ask("n1", ab("zazozon dezuyol vayebel."), false), "unknown");
    assert.equal(await ask("n1", ab("zazozon dezuyol vayebel."), true), "yes");
    assert.equal(await ask("n3", ab("zazozon gezuyol."), false), "unknown");
    assert.equal(await ask("n3", ab("zazozon gezuyol."), true), "yes");
  });

  it("a quasi- kind never answers for its root, with widen too", async () => {
    for (const widen of [false, true]) {
      assert.equal(await ask("n2", ab("zazozon dezuyol vayebel."), widen), "unknown");
      assert.equal(await ask("n4", ab("zahelan gahuyayel."), widen), "unknown");
    }
  });
});
