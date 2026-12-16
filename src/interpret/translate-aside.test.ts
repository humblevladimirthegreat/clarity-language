import assert from "node:assert/strict";
import { before, describe, it } from "node:test";

import { buildLog } from "./log.js";
import { readText } from "./read.js";
import { clashes } from "./solve.js";
import { follows } from "./solve-questions.js";
import { translate } from "./translate.js";
import { loadDefaultTables } from "../parse/default-tables.js";
import { warmSolver } from "./solve-warm.js";

// The solver's start, once per shard: setup, not the first test's time (solve-warm.ts).
before(warmSolver);

const tables = loadDefaultTables();
const logOf = (...texts: string[]) => buildLog(texts.map((text, at) => ({ speaker: "a", at, text })), tables);
const ask = async (texts: string[], question: string) => (await follows(logOf(...texts), readText(question, tables)[0]!, { lexicon: tables })).verdict;
const program = (text: string) => translate(logOf(text), { lexicon: tables });

describe("translate: row 65, an aside (spans.md#asides-th)", () => {
  it("a sentence with an aside gets the program of the sentence without it, and the aside is a note", () => {
    const pairs = [
      ["zazozon vowurol th(zalazun vezuvel).", "zazozon vowurol."],
      ["th(zalazun vezuvel) zazozon vowurol.", "zazozon vowurol."],
      ["zazozon vowurol h(al blabahal).", "zazozon vowurol."],
      ["zodozel g(gerulol) vowurol.", "zodozel vowurol."],
      ["gl(gerulol) zodozel gamezem vowurol.", "zodozel gamezem vowurol."],
      ["zodozel w(zazozon vezuyol) gerulol vowurol.", "zodozel gerulol vowurol."],
      ["zazozon vowurol w(zalazun vezuyol) hugowul.", "zazozon vowurol hugowul."],
    ] as const;
    for (const [withAside, without] of pairs) {
      const t = program(withAside);
      assert.deepEqual(t.left, [], withAside);
      assert.equal(t.program, program(without).program, withAside);
      assert.deepEqual(t.notes.map((n) => [n.frame.key, "kind" in n.frame && n.frame.kind]), [["unit:writingSpan", "aside"]], withAside);
    }
  });

  it("the aside's own words are not your claim, where a plain word is", async () => {
    assert.equal(await ask(["zazozon vezuvel th(zalazun vezuvel)."], "zazozon vezuvel."), "yes");
    assert.equal(await ask(["zazozon vezuvel th(zalazun vezuvel)."], "zalazun vezuvel."), "unknown");
    assert.equal(await ask(["zazozon vowurol h(hugowul)."], "zazozon vowurol hugowul."), "unknown");
    assert.equal(await ask(["zazozon vowurol hugowul."], "zazozon vowurol hugowul."), "yes");
    assert.equal(await ask(["zazozon g(zazozor vowurol) vozuyel."], "zazozon vowurol."), "unknown");
  });

  it("an aside in a question, in a denial or under a hinge asks and denies nothing more", async () => {
    assert.equal(await ask(["zazozon vowurol."], "zazozon vowurol th(zalazun vezuvel)."), "yes");
    assert.equal(await ask(["zazozon vowurol hugowul."], "zazozon vowurol h(al blabahal)."), "yes");
    const { clashes: found } = await clashes(logOf("zazozon vowurol hugowul.", "zazozon vowurol vul th(zalazun vezuvel)."), { lexicon: tables });
    assert.equal(found.length, 1);
    assert.equal(await ask(["zazozon vowurol thohem blarl zalazun vezuvel th(zahelan vozuyel).", "zalazun vezuvel."], "zazozon vowurol."), "yes");
  });

  it("a noun keeps one term when a later sentence resumes it", async () => {
    assert.equal(await ask(["zodozel g(gerulol) vowurol.", "zodozer vezuvel."], "zodozel vezuvel."), "yes");
  });

  it("translate() puts every aside back on the readings", () => {
    const log = logOf("zodozel g(gerulol) vowurol th(zalazun vezuvel).", "zodozel g(gerulol).");
    const asides = (text: string) => (text.match(/"kind":"aside"/g) ?? []).length;
    const shape = (r: (typeof log.readings)[number]) => JSON.stringify(r.claim, (k, v: unknown) => (k === "words" || k === "head" || k === "word" || k === "content" || k === "readings" ? undefined : v));
    const before = log.readings.map(shape);
    assert.deepEqual(before.map(asides), [2, 1]);
    translate(log, { lexicon: tables });
    assert.deepEqual(log.readings.map(shape), before);
  });

  it("an aside whose words do not parse, an aside as the predicate, and a cite stay left", () => {
    assert.deepEqual(program("zazozon vowurol th(zzz).").left.map((l) => [l.reason, l.key]), [["quoteParse", "unit:writingSpan"]]);
    // Without its aside `zodozel g(gerulol).` is no sentence, so the row does not drop it.
    assert.deepEqual(program("zodozel g(gerulol).").left.map((l) => [l.reason, l.key]), [["noRow", "unit:writingSpan"]]);
    assert.deepEqual(program("zazozon d[zalazun vezuvel th(zahelan vozuyel)] vezuyol.").left.map((l) => [l.reason, l.key]), [["noRow", "unit:writingSpan"]]);
  });
});
