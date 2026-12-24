/** What a short reply answers, and the replies offered in its place (docs/meta/argument-map.md#targets). */
import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { loadDefaultTables } from "../parse/default-tables.js";
import { listsOf } from "./lists.js";
import { claimAt, wholeAnswer } from "./reply.js";
import { sidesOf } from "./sides.js";
import type { Exchange } from "./exchange.js";

const tables = loadDefaultTables();
const said = (text: string): Exchange => ({ names: ["A", "B"], turns: [{ by: 0, text }] });
/** What B's reply to the words of A's turn answers. */
const answer = (text: string, words: number[], reply: string) => wholeAnswer(said(text), { by: 1, text: reply, target: { turn: 0, words } }, tables);
const BECAUSE = "zohol gugobum thahum blarl zohor vagowum.";
const REASON = [4, 5];

describe("a short reply to a part of a sentence", () => {
  it("answers the whole sentence, and the offer in its place answers the reason alone", () => {
    for (const [reply, offer, list] of [
      ["yuol.", { says: "no", text: "zuwen vuorn zohor vagowum." }, "one of you denies"],
      ["yaol.", { says: "yes", text: "zuwen vaorn zohor vagowum." }, "you both accept"],
      ["zuwen vuorn darth.", { says: "no", text: "zuwen vuorn zohor vagowum." }, "one of you denies"],
    ] as const) {
      assert.deepEqual(answer(BECAUSE, REASON, reply), { sentence: "zohol gugobum thahum blarl zohor vagowum", part: "zohor vagowum", offers: [offer] }, reply);
      const { turns, names } = said(BECAUSE);
      const lists = listsOf({ names, turns: [...turns, { by: 1, text: offer.text, target: { turn: 0, words: REASON } }] }, tables);
      assert.deepEqual([lists.notRead, lists.noes, lists.lines.map((l) => [l.list, l.claims.map((c) => c.text)])], [[], [], [[list, ["zohor vagowum", "zohor vagowum"]]]], reply);
    }
  });

  it("takes a badge for its clause", () => {
    assert.equal(answer(BECAUSE, [2], "yuol.")?.offers[0]?.text, "zuwen vuorn zohor gugobum.");
    assert.equal(claimAt(sidesOf(said(BECAUSE), tables), { turn: 0, words: [2] })?.text, "zohol gugobum thahum blarl");
  });

  it("offers the claim as the other person says it: their persons, no first mention, no channel", () => {
    assert.equal(answer("zuwen vayebel dohol thahum blarl zodozel vagowum.", [0, 1, 2, 3, 4], "yuol.")?.offers[0]?.text, "zuwen vuorn zawan vayebel dohor.");
    assert.equal(answer("zohol gugobum thahum blarl zohor thebam blalazun vagowum.", [4, 5, 6, 7], "yaol.")?.offers[0]?.text, "zuwen vaorn zohor vagowum.");
  });

  it("keeps the sake of an act called for", () => {
    assert.equal(answer("zayan valewul dohol thobathem thahum blarl zohor vagowum.", [0, 1, 2, 3, 4, 5], "yaol.")?.offers[0]?.text, "zuwen vaorn zayan valewul dohor thobathem.");
  });

  it("is let be when it answers its target, has none, or says a clause of its own", () => {
    assert.equal(answer("zohol vagowum.", [0, 1], "yuol."), undefined);
    assert.equal(wholeAnswer(said(BECAUSE), { by: 1, text: "yuol." }, tables), undefined);
    assert.equal(answer(BECAUSE, REASON, "zohor vagowum vul."), undefined);
  });
});
