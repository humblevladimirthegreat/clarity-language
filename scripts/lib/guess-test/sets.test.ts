import assert from "node:assert/strict";
import { describe, it } from "node:test";

import type { GuessItem, Origin } from "./items.ts";
import { fairSpread, pickItems, spreadTaught } from "./sets.ts";

const item = (form: string, from: Origin): GuessItem => ({ form, sentence: form, english: "", meaning: "", spellings: [form], from });
const taught = Array.from({ length: 40 }, (_, i) => item(`t${i}`, { kind: "taught", row: `t${i}`, anchor: "x.md#one", band: i % 4 === 0 ? "advanced" : "beginner", wordKind: i % 2 ? "v content" : "z tag" }));
const idea = (form: string, rating: "strong" | "possible" | "weak", shortlist: boolean): GuessItem => item(form, { kind: "proposed", report: "a.md", row: form, rating, shortlist });
const ideas = [idea("s1", "strong", true), idea("s2", "strong", false), idea("p1", "possible", false), idea("w1", "weak", true), idea("held", "strong", true)];
const pick = (wanted: Partial<Parameters<typeof pickItems>[0]>) => pickItems({ forms: [], ...wanted }, taught, ideas, { askable: (i) => i.form !== "held", fair: (i) => i.from.kind !== "taught" || i.from.band === "advanced" });
const forms = (items: readonly GuessItem[]) => items.map((i) => i.form);
const kindOf = ({ from }: GuessItem) => (from.kind === "taught" ? `${from.band} ${from.wordKind}` : from.rating);

describe("the taught forms of a shortlist", () => {
  it("take each band and kind in its share, the same ones each time", () => {
    const eight = spreadTaught(taught, 8);
    assert.deepEqual([...new Set(eight.map(kindOf))].map((k) => [k, eight.filter((i) => kindOf(i) === k).length]), [["beginner v content", 4], ["beginner z tag", 2], ["advanced z tag", 2]]);
    assert.deepEqual(spreadTaught(taught, 8), eight);
    assert.equal(spreadTaught(taught, 99).length, 40);
  });

  it("are as many as the ideas that can be asked", () => {
    const got = pick({ set: "shortlist" });
    assert.deepEqual(forms(got).slice(0, 3), ["s1", "w1", "held"]);
    assert.equal(got.length, 3 + 2);
    const marked: GuessItem = item("e1", { kind: "proposed", report: "a.md", row: "e1", rating: "strong", shortlist: true, taughtElsewhere: "x.md#one" });
    const more = pickItems({ set: "shortlist", forms: [] }, taught, [...ideas, marked], { askable: (i) => i.form !== "held", fair: () => true });
    assert.deepEqual([forms(more).includes("e1"), more.length], [true, 4 + 2], "a marked idea is asked about and adds no taught form");
  });

  it("keep each fair form of the whole spread, and replace only the unfair ones", () => {
    const whole = spreadTaught(taught, 8);
    const unfair = new Set([whole[0], whole[5]]);
    const got = fairSpread(taught, (i) => !unfair.has(i), 8);
    assert.deepEqual(got.slice(0, 6), whole.filter((i) => !unfair.has(i)));
    assert.equal(new Set(got).size, 8);
    assert.ok(got.every((i) => !unfair.has(i)));
  });

  it("are only those whose parts the summaries show, while the other sets keep the rest", () => {
    assert.deepEqual(pick({ set: "shortlist" }).slice(3).map(kindOf), ["advanced z tag", "advanced z tag"]);
    assert.equal(pick({ set: "taught" }).length, 40);
  });
});

describe("the forms of a run", () => {
  it("are a set's, one band's, or those named", () => {
    assert.deepEqual(forms(pick({ set: "strong" })), ["s1", "s2", "held"]);
    assert.deepEqual(forms(pick({ set: "possible" })), ["p1"]);
    assert.equal(pick({ band: "advanced" }).length, 10);
    assert.deepEqual(forms(pick({ forms: ["t3", "p1"] })), ["p1", "t3"]);
    assert.throws(() => pick({ set: "strong", forms: ["p1"] }), /no item for the form `p1`/);
  });
});
