/** The lists (docs/meta/argument-map.md#lists): a test for each, and what stays off them. The trial is in trial.test.ts. */
import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { loadDefaultTables } from "../parse/default-tables.js";
import { termText } from "../search/headings.js";
import { readExchange } from "./exchange.js";
import { listsOf, type ArgumentLists } from "./lists.js";

const tables = loadDefaultTables();

const listed = (...lines: string[]): ArgumentLists => {
  const out = listsOf(readExchange(["A:", "B:", ...lines].join("\n")), tables);
  assert.deepEqual(out.notRead, []);
  return out;
};
const names = (...lines: string[]): string[] => listed(...lines).lines.map((l) => l.list);

describe("the lists", () => {
  it("each line carries both people's words and how each knows it", () => {
    const [line, ...rest] = listed("A: zohol gugobum thahum blarl zohor thebam vagowum.", "B: zohor thugem vagowum vul.").lines;
    assert.deepEqual(rest, []);
    assert.deepEqual(line!.claims.map((c) => [c.by, c.turn, c.words, c.text, c.evidence.map((e) => e.channel)]), [
      [0, 0, [4, 5, 6], "zohor thebam vagowum", ["REPORTED"]],
      [1, 1, [0, 1, 2, 3], "zohor thugem vagowum vul", ["LIVE"]],
    ]);
  });

  it("you both accept: both hold it, or both deny it", () => {
    assert.deepEqual(names("A: zohol vagowum.", "B: zohor vagowum."), ["you both accept"]);
    assert.deepEqual(names("A: zohol vagowum vul.", "B: zuwen vuorn zohor vagowum."), ["you both accept"]);
  });

  it("one of you denies: a no to a claim, whoever made it", () => {
    assert.deepEqual(names("A: zohol vagowum.", "B: zohor vagowum vul."), ["one of you denies"]);
    assert.deepEqual(names("A: zohol vagowum vul.", "B: zohor vagowum."), ["one of you denies"]);
  });

  it("passed on, and denied: with its source; not once the person says it themselves", () => {
    const { lines } = listed("A: zohol thebam blalazun vagowum.", "B: zohor vagowum vul.");
    assert.deepEqual(lines.map((l) => [l.list, l.claims[0].evidence.map((e) => termText(e.source!))]), [["passed on, and denied", ["alazun"]]]);
    assert.deepEqual(names("A: zazozon d[zohol vagowum] vezuyol.", "B: zohor vagowum vul."), []);
    assert.deepEqual(names("A: zohol thebam blalazun vagowum.", "B: zohor vagowum vul.", "A: zohor thugem vagowum."), ["one of you denies"]);
    // A bare sentence after a report is still the report: the channel carries over (evidentiality.md#carry-forward).
    assert.deepEqual(names("A: zohol thebam blalazun vagowum.", "B: zohor vagowum vul.", "A: zohor vagowum."), ["passed on, and denied"]);
    assert.deepEqual(names("A: zohol thebam blalazun vagowum.", "B: zohor vagowum."), []);
  });

  it("you disagree on why: both ends held by both, and one denies the link", () => {
    const why = (b: string) => listed("A: zazozon guzemel thahum blarl zodozel vodozel.", `B: ${b}`).lines.filter((l) => l.why);
    const [line, ...rest] = why("zazozor guzemel thahum thul blarl zodozer vodozel.");
    assert.deepEqual(rest, []);
    assert.equal(line!.why!.deniedBy, 1);
    assert.deepEqual(line!.why!.reasons.map((r) => r.text), ["zodozel vodozel", "zodozer vodozel"]);
    // The same link, an end denied later, and a yes to the whole sentence.
    assert.deepEqual(why("zazozor guzemel thahum blarl zodozer vodozel."), []);
    assert.deepEqual(why("zazozor guzemel thahum thul blarl zodozer vodozel. zodozer vodozel vul."), []);
    assert.deepEqual(why("yaol."), []);
  });

  it("you both want it, you want opposite things: with each person's sake", () => {
    const both = listed("A: zayan valewul dohol thobathem.", "B: zayan valewul dohor thawethem.").lines;
    assert.deepEqual(both.map((l) => [l.list, l.claims.map((c) => c.sakes.map((f) => f.words[0]!.raw))]), [["you both want it", [["thobathem"], ["thawethem"]]]]);
    assert.deepEqual(names("A: zayan valewul dohol thobathem.", "B: zayan valewul vul dohor thawethem."), ["you want opposite things"]);
    // Calling for an act is no claim that it happens.
    assert.deepEqual(names("A: zayan valewul dohol thobathem.", "B: zayan valewul dohor."), []);
  });

  it("might be the same: never agreement, nor a denial", () => {
    assert.deepEqual(names("A: zodozel vodozel.", "B: zodozel vodozel."), ["might be the same"]);
    assert.deepEqual(names("A: zodozel vodozel.", "B: zodozel vodozel vul."), ["might be the same"]);
  });

  it("not checked: and on no other list", () => {
    assert.deepEqual(names("A: zohol vagowum.", "B: zohor thogum vagowum."), ["not checked"]);
    assert.deepEqual(names("A: zohol thogum vagowum.", "B: zohor vagowum vul."), ["not checked"]);
  });

  it("a no to a whole sentence is no denial of one claim", () => {
    const { lines, noes } = listed("A: zohol gugobum thahum blarl zohor vagowum.", "B: yuol.");
    assert.deepEqual(lines, []);
    assert.deepEqual(noes.map((n) => [n.by, n.turn, n.to.turn]), [[1, 1, 0]]);
  });

  it("a person's latest word stands, and a question or a report takes nothing back", () => {
    assert.deepEqual(names("A: zohol vagowum.", "B: zohor vagowum vul.", "B: zohor vagowum."), ["you both accept"]);
    assert.deepEqual(names("A: zohol vagowum.", "B: zohor vagowum.", "B: yel zohor vagowum.", "B: zohor thebam blalazun vagowum vul."), ["you both accept"]);
  });

  it("a claim that its writer says no longer holds is where they stood, and not where they stand", () => {
    assert.deepEqual(names("A: zohol galayom.", "B: zohor galayom.", "A: zohor galayom huvum."), []);
    assert.deepEqual(names("A: zohol galayom.", "B: zohor galayom gul.", "A: zohor galayom huvum."), []);
    // Someone else's view of it, and an end of the opposite, leave the claim standing.
    assert.deepEqual(names("A: zohol galayom.", "B: zohor galayom.", "A: zohor galayom huvum theyomahelan."), ["you both accept"]);
  });

  it("a turn that does not parse is given with its reason, and the rest still compared", () => {
    const out = listsOf(readExchange("A:\nB:\nA: zohol vagowum.\nB: xyz.\nB: zohor vagowum.\n"), tables);
    assert.deepEqual(out.notRead.map((n) => [n.by, n.turn, n.text]), [[1, 1, "xyz."]]);
    assert.deepEqual(out.lines.map((l) => [l.list, l.claims[1].turn]), [["you both accept", 2]]);
  });
});
