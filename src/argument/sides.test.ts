/** What each person holds (docs/meta/argument-map.md#sides): a test for each row of the table. */
import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { loadDefaultTables } from "../parse/default-tables.js";
import { readExchange } from "./exchange.js";
import { sidesOf, type Sides } from "./sides.js";

const tables = loadDefaultTables();

const sides = (...lines: string[]): Sides => {
  const out = sidesOf(readExchange(["A:", "B:", ...lines].join("\n")), tables);
  assert.deepEqual(out.notRead, []);
  return out;
};

/** Each claim's writer, side and words. */
const rows = (s: Sides): string[] => s.stands.map((x) => `${"AB"[x.by]} ${x.side}${x.denied ? " (denied)" : ""}: ${x.text}`);

/** The side of the last claim of one turn by A. */
const last = (text: string): string => {
  const x = sides(`A: ${text}`).stands.at(-1)!;
  return `${x.side}${x.denied ? " (denied)" : ""}`;
};

describe("what each person holds", () => {
  it("said as their own, with any channel: holds it", () => {
    for (const text of ["zohol vagowum.", "zohol thugem vagowum.", "zohol thebam vagowum.", "zohol thevum vagowum."]) assert.equal(last(text), "holds", text);
    assert.deepEqual(rows(sides("A: zohol gugobum thahum blarl zohor vagowum.")), ["A holds: zohol gugobum thahum blarl", "A holds: zohor vagowum"]);
  });

  it("said with a denial, or after `zuwen vuorn`: denies it", () => {
    for (const text of ["zohol vagowum vul.", "zohol galayom gul.", "zohol vagowum hal.", "zuwen vuorn zohol vagowum.", "zuwen vuorn. zohol vagowum."]) assert.equal(last(text), "denies", text);
    assert.equal(last("zuwen vuorn zohol vagowum vul."), "holds");
  });

  it("said after `zuwen varn` or `zuwen vaorn`: holds it", () => {
    for (const text of ["zuwen varn zohol vagowum.", "zuwen vaorn zohol vagowum."]) assert.equal(last(text), "holds", text);
  });

  it("`yaol` or `zuwen vaorn darth`: holds each claim the sentence makes", () => {
    for (const yes of ["yaol.", "zuwen vaorn darth."]) {
      const s = sides("A: zohol gugobum thahum blarl zohor vagowum vul.", `B: ${yes}`);
      const theirs = s.stands.filter((x) => x.yesTo);
      assert.deepEqual(theirs.map((x) => [x.by, x.side, x.turn, x.yesTo!.turn]), [[1, "holds", 1, 0], [1, "denies", 1, 0]], yes);
      assert.deepEqual(s.noes, []);
    }
    // A yes to a question holds what it asks; a soft or provisional yes, an asked one, and someone else's hold nothing.
    assert.deepEqual(rows(sides("A: yel zohol vagowum.", "B: yaol.")), ["A nothing: zohol vagowum", "B holds: yaol"]);
    for (const other of ["yaom.", "yaor.", "yel yaol.", "zazozon vaorn darth."]) assert.equal(sides("A: zohol vagowum.", `B: ${other}`).stands.some((x) => x.yesTo), false, other);
    // What the sentence only passes on or supposes stays so.
    assert.equal(sides("A: zohol thebam blalazun vagowum.", "B: yaol.").stands.some((x) => x.yesTo), false);
  });

  it("`yuol` or `zuwen vuorn darth`: a no to the sentence, and to no one claim in it", () => {
    for (const no of ["yuol.", "zuwen vuorn darth."]) {
      const s = sides("A: zohol gugobum thahum blarl zohor vagowum.", `B: ${no}`);
      assert.deepEqual(s.noes.map((n) => [n.by, n.turn, n.to.by, n.to.turn]), [[1, 1, 0, 0]], no);
      assert.equal(s.stands.some((x) => x.by === 1 && x.side === "denies"), false, no);
    }
  });

  it("from a source or in a quote: passes it on", () => {
    assert.equal(last("zohol thebam blalazun vagowum."), "passes on");
    assert.equal(last("zohol thebam blalazun vagowum vul."), "passes on (denied)");
    assert.equal(last("zazozon d[zohol vagowum] vezuyol."), "passes on");
    assert.equal(last("zazozon d[zohol vagowum vul] vezuyol."), "passes on (denied)");
  });

  it("a holder's view, or what anyone is said to say, know, see or deny: nothing", () => {
    assert.equal(last("zohol gugobum theyomahelan."), "nothing");
    for (const verb of ["vezuyol darl", "vayebel darl", "vuorn", "varn"]) assert.equal(last(`zazozon ${verb} zohol vagowum.`), "nothing", verb);
  });

  it("asked, supposed, guessed, planned, or the outcome of a condition: nothing", () => {
    for (const text of ["yel zohol vagowum.", "zohol gugobum thohem blarl verulal.", "zazozon vowurol thohem blarl. zohol vagowum.", "zuwen thagom vowurol.", "zuwen thagom vowurol vul."]) assert.equal(last(text), "nothing", text);
    assert.deepEqual(rows(sides("A: zohol gugobum thohem blarl verulal.")), ["A nothing: zohol gugobum thohem blarl", "A nothing: verulal"]);
  });

  it("an act that ought to happen, or a command: calls for it, or against it", () => {
    assert.equal(last("zayan valewul dohol thobathem."), "calls for");
    assert.equal(last("zayan valewul vul dohol thawethem."), "calls against");
    assert.equal(last("yol valewul dohol."), "calls for");
    assert.equal(last("yul valewul dohol."), "calls against");
    assert.equal(last("yol valewul dohol thobathem."), "calls for");
  });

  it("a frame no rule holds, or words the reader could not place: not checked", () => {
    for (const text of ["zuwen thogum vayebel dohol.", "zohol vazuyum.", "zuwen vazuyum darl zohol vagowum."]) assert.equal(last(text), "not checked", text);
  });

  it("a clause past a period after *because* is the writer's own", () => {
    assert.equal(last("zazozon vowurol thahum blarl. zohol vagowum."), "holds");
  });
});

describe("who a turn person is", () => {
  it("is one id for each person, whoever says it; in a quote, whoever the quote is from", () => {
    const s = sides("A: zuwen vayebel dohol. zawan vayebel dohor. zayan vayebel dohor. zuwenx vayebel dohor.", "B: zuwen vayebel dohor. zawan vayebel dohor. zayan vayebel dohor.", "B: zazozon d[zuwen vowurol] vezuyol. zazozor vowurol.");
    const who = s.stands.map((x) => s.person(x.claim.roles.subject!, x.reading)!);
    const [aI, aYou, aWe, aGroup, bI, bYou, bWe, telling, quoted, walks] = who;
    assert.deepEqual([bYou, bI, bWe], [aI, aYou, aWe]);
    assert.equal(new Set([aI, aYou, aWe, aGroup, telling]).size, 5);
    assert.deepEqual([quoted, walks], [telling, telling]);
  });
});
