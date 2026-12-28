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
  /** The lines of the sentence itself, its aside's statement left out. */
  const own = (text: string): string[] => program(text).program.split("\n").filter((l) => l.includes('"t:0.0"') || l === "% t:0.0");

  it("a sentence with an aside gets the lines of the sentence without it, and the aside is a note", () => {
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
      assert.deepEqual(own(withAside), own(without), withAside);
      assert.deepEqual(t.notes.map((n) => [n.frame.key, "kind" in n.frame && n.frame.kind]), [["unit:writingSpan", "aside"]], withAside);
    }
  });

  it("a clause in an aside with no act word, or a statement's, is a statement of its own", async () => {
    const said = ["yal zazozon vowurol th(zalazun vozuyel)."];
    assert.equal(await ask(said, "zazozon vowurol."), "yes");
    assert.equal(await ask(said, "zalazun vozuyel."), "yes");
    assert.equal(await ask(said, "zalazun vozuyel vul."), "no");
    assert.equal(await ask(said, "zalazun vowurol."), "unknown");
    assert.equal(await ask(["zazozon vowurol th(yal zalazun vozuyel)."], "zalazun vozuyel."), "yes");
    assert.equal(await ask(["zazozon vowurol h(zalazun vozuyel)."], "zalazun vozuyel."), "yes");
    assert.equal(await ask(["zodozel w(zalazun vozuyel) gerulol vowurol."], "zalazun vozuyel."), "yes");
    assert.equal(await ask(["zazozon g(zazozor vowurol) vozuyel."], "zazozon vowurol."), "yes");
    // Each sentence in it, and an aside inside it.
    assert.equal(await ask(["zazozon vowurol th(zalazun vozuyel. zahelan vezuvel)."], "zahelan vezuvel."), "yes");
    assert.equal(await ask(["zazozon vowurol th(zalazun vozuyel th(zahelan vezuvel))."], "zahelan vezuvel."), "yes");
  });

  it("the reading behind it is the aside's own, of the same speaker and turn", async () => {
    const answer = await follows(logOf("zazozon vowurol th(zalazun vozuyel)."), readText("zalazun vozuyel.", tables)[0]!, { lexicon: tables });
    assert.deepEqual(answer.because, ["t:0.0/a2:0.0"]);
    const me = logOf("zazozon vowurol th(zuwen vozuyel).");
    assert.match(translate(me, { lexicon: tables }).program, /holds\(ozuye\(z\(sp\("a"\)\)\)\)/);
  });

  it("nothing outside reaches into the aside, and nothing in it reaches out or carries on", async () => {
    const cases: [text: string, outer: string, inner: string][] = [
      ["zazozon vowurol vul th(zalazun vozuyel).", "no", "yes"],
      ["zazozon vowurol thomam th(zalazun vozuyel).", "unknown", "yes"],
      ["zazozon theyomezahelan vowurol th(zalazun vozuyel).", "unknown", "yes"],
      ["zazozon vowurol th(zalazun vozuyel) thohem blarl zahelan vudurol.", "unknown", "yes"],
      ["zazozon vowurol th(zalazun vozuyel vul).", "yes", "no"],
      ["zazozon vowurol th(zalazun vozuyel thomam).", "yes", "unknown"],
      ["zazozon vowurol th(zalazun theyomezahelan vozuyel).", "yes", "unknown"],
    ];
    for (const [text, outer, inner] of cases) {
      assert.deepEqual([await ask([text], "zazozon vowurol."), await ask([text], "zalazun vozuyel.")], [outer, inner], text);
    }
    // A holder that carries to the next sentence skips the aside; one in the aside carries to nothing.
    const carried = ["theyomezahelan zazozon vowurol th(zalazun vozuyel). zahelan vezuvel."];
    assert.deepEqual([await ask(carried, "zalazun vozuyel."), await ask(carried, "zahelan vezuvel.")], ["yes", "unknown"]);
    assert.equal(await ask(["zazozon vowurol th(theyomezahelan zalazun vozuyel). zahelan vezuvel."], "zahelan vezuvel."), "yes");
  });

  it("an aside with another act word, or in a sentence nobody claims, states nothing", async () => {
    for (const text of [
      "yal zazozon vowurol th(yel zalazun vozuyel).",
      "zazozon vowurol th(yom zalazun vozuyel).",
      "zazozon vowurol thohem blarl zahelan vudurol th(zalazun vozuyel).",
      "zazozon vezuyol darl zahelan vudurol th(zalazun vozuyel).",
      "zazozon vezuyol darl. zahelan vudurol th(zalazun vozuyel).",
      "zazozon vowurol xel zahelan vudurol th(zalazun vozuyel).",
      "zazozon d[zahelan vudurol th(zalazun vozuyel)] vezuyol.",
    ]) assert.equal(await ask([text], "zalazun vozuyel."), "unknown", text);
    // *And* says each of its clauses, and *because* its reason; asked, the reason is nobody's claim.
    assert.equal(await ask(["zazozon vowurol xal zahelan vudurol th(zalazun vozuyel)."], "zalazun vozuyel."), "yes");
    assert.equal(await ask(["zazozon vowurol thahum blarl zahelan vudurol th(zalazun vozuyel)."], "zalazun vozuyel."), "yes");
    assert.equal(await ask(["yel zazozon vowurol thahum blarl zahelan vudurol th(zalazun vozuyel)."], "zalazun vozuyel."), "unknown");
  });

  it("a question's aside is no part of what it asks, and a question in the log still has one that states", async () => {
    assert.equal(await ask(["zahelan vozuyel vul. zazozon vowurol."], "yel zazozon vowurol th(zahelan vozuyel)."), "yes");
    assert.equal(await ask(["zahelan vozuyel."], "yel zazozon vowurol th(zahelan vozuyel)."), "unknown");
    assert.equal(await ask(["yel zazozon vowurol th(zalazun vozuyel)."], "zazozon vowurol."), "unknown");
    assert.equal(await ask(["yel zazozon vowurol th(zalazun vozuyel)."], "zalazun vozuyel."), "yes");
  });

  it("a clause with no row is left under its own id, and the sentence is written", () => {
    const alone = program("zalazun vozuyel thewom thezem blerulal.").left;
    const t = program("zazozon vowurol th(zalazun vozuyel thewom thezem blerulal).");
    assert.equal(alone.length, 1);
    assert.deepEqual(t.left, alone.map((l) => ({ ...l, reading: "t:0.0/a2:0.0" })));
    assert.deepEqual(t.readings, ["t:0.0"]);
  });

  it("a fragment is no claim, where a plain word is", async () => {
    // "Azozon walks (a big surprise)": a noun and its adjective are a phrase, as one word is.
    for (const text of ["zazozon vowurol th(zemem gelazem).", "zazozon vowurol h(hugowul).", "zazozon vowurol th(hugowul).", "zazozon vowurol h(al blabahal)."]) {
      const t = program(text);
      assert.deepEqual([t.readings, t.left, t.notes.length], [["t:0.0"], [], 1], text);
    }
    assert.equal(await ask(["zazozon vowurol h(hugowul)."], "zazozon vowurol hugowul."), "unknown");
    assert.equal(await ask(["zazozon vowurol hugowul."], "zazozon vowurol hugowul."), "yes");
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

  it("an aside of a bare root, an aside as the predicate, and a cite stay left", () => {
    assert.deepEqual(program("zazozon vowurol th(odoze).").left.map((l) => [l.reason, l.key]), [["quoteParse", "unit:writingSpan"]]);
    // Without its aside `zodozel g(gerulol).` is no sentence, so the row does not drop it.
    assert.deepEqual(program("zodozel g(gerulol).").left.map((l) => [l.reason, l.key]), [["noRow", "unit:writingSpan"]]);
    assert.deepEqual(program("zazozon d[zalazun vezuvel th(zahelan vozuyel)] vezuyol.").left.map((l) => [l.reason, l.key]), [["noRow", "unit:writingSpan"]]);
  });
});
