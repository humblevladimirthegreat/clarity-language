/** The lists (docs/meta/argument-map.md#lists): a test for each, and what stays off them. The trial is in trial.test.ts. */
import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { loadDefaultTables } from "../parse/default-tables.js";
import { termText } from "../search/headings.js";
import { readExchange } from "./exchange.js";
import { listsOf, type ArgumentLists } from "./lists.js";
import { ab } from "../ageben-marks.js";

const tables = loadDefaultTables();

const listed = (...lines: string[]): ArgumentLists => {
  const out = listsOf(readExchange(["A:", "B:", ...lines].join("\n")), tables);
  assert.deepEqual(out.notRead, []);
  return out;
};
const names = (...lines: string[]): string[] => listed(...lines).lines.map((l) => l.list);

describe("the lists", () => {
  it("each line carries both people's words and how each knows it", () => {
    const [line, ...rest] = listed(ab("A: zohol gugobum thahum blarl zohor thebam vagowum."), ab("B: zohor thugem vagowum vul.")).lines;
    assert.deepEqual(rest, []);
    assert.deepEqual(line!.claims.map((c) => [c.by, c.turn, c.words, c.text, c.evidence.map((e) => e.channel)]), [
      [0, 0, [4, 5, 6], ab("zohor thebam vagowum"), ["REPORTED"]],
      [1, 1, [0, 1, 2, 3], ab("zohor thugem vagowum vul"), ["LIVE"]],
    ]);
  });

  it("you both accept: both hold it, or both deny it", () => {
    assert.deepEqual(names(ab("A: zohol vagowum."), ab("B: zohor vagowum.")), ["you both accept"]);
    assert.deepEqual(names(ab("A: zohol vagowum vul."), ab("B: zuwen vuorn zohor vagowum.")), ["you both accept"]);
  });

  it("one of you denies: a no to a claim, whoever made it", () => {
    assert.deepEqual(names(ab("A: zohol vagowum."), ab("B: zohor vagowum vul.")), ["one of you denies"]);
    assert.deepEqual(names(ab("A: zohol vagowum vul."), ab("B: zohor vagowum.")), ["one of you denies"]);
  });

  it("passed on, and denied: with its source; not once the person says it themselves", () => {
    const { lines } = listed(ab("A: zohol thebam blalazun vagowum."), ab("B: zohor vagowum vul."));
    assert.deepEqual(lines.map((l) => [l.list, l.claims[0].evidence.map((e) => termText(e.source!))]), [["passed on, and denied", [ab("alazun")]]]);
    assert.deepEqual(names(ab("A: zazozon d[zohol vagowum] vezuyol."), ab("B: zohor vagowum vul.")), []);
    assert.deepEqual(names(ab("A: zohol thebam blalazun vagowum."), ab("B: zohor vagowum vul."), ab("A: zohor thugem vagowum.")), ["one of you denies"]);
    // A bare sentence after a report is still the report: the channel carries over (evidentiality.md#carry-forward).
    assert.deepEqual(names(ab("A: zohol thebam blalazun vagowum."), ab("B: zohor vagowum vul."), ab("A: zohor vagowum.")), ["passed on, and denied"]);
    assert.deepEqual(names(ab("A: zohol thebam blalazun vagowum."), ab("B: zohor vagowum.")), []);
  });

  it("you disagree on why: both ends held by both, and one denies the link", () => {
    const why = (b: string) => listed(ab("A: zazozon guzemel thahum blarl zodozel vodozel."), `B: ${b}`).lines.filter((l) => l.why);
    const [line, ...rest] = why(ab("zazozor guzemel thahum thul blarl zodozer vodozel."));
    assert.deepEqual(rest, []);
    assert.equal(line!.why!.deniedBy, 1);
    assert.deepEqual(line!.why!.reasons.map((r) => r.text), [ab("zodozel vodozel"), ab("zodozer vodozel")]);
    // The same link, an end denied later, and a yes to the whole sentence.
    assert.deepEqual(why(ab("zazozor guzemel thahum blarl zodozer vodozel.")), []);
    assert.deepEqual(why(ab("zazozor guzemel thahum thul blarl zodozer vodozel. zodozer vodozel vul.")), []);
    assert.deepEqual(why(ab("yaol.")), []);
  });

  it("you both want it, you want opposite things: with each person's sake", () => {
    const both = listed(ab("A: zayan valewul dohol thobathem."), ab("B: zayan valewul dohor thawethem.")).lines;
    assert.deepEqual(both.map((l) => [l.list, l.claims.map((c) => c.sakes.map((f) => f.words[0]!.raw))]), [["you both want it", [[ab("thobathem")], [ab("thawethem")]]]]);
    assert.deepEqual(names(ab("A: zayan valewul dohol thobathem."), ab("B: zayan valewul vul dohor thawethem.")), ["you want opposite things"]);
    // Calling for an act is no claim that it happens.
    assert.deepEqual(names(ab("A: zayan valewul dohol thobathem."), ab("B: zayan valewul dohor.")), []);
  });

  it("might be the same: never agreement, nor a denial", () => {
    assert.deepEqual(names(ab("A: zodozel vodozel."), ab("B: zodozel vodozel.")), ["might be the same"]);
    assert.deepEqual(names(ab("A: zodozel vodozel."), ab("B: zodozel vodozel vul.")), ["might be the same"]);
  });

  it("not checked: and on no other list", () => {
    assert.deepEqual(names(ab("A: zohol vagowum."), ab("B: zohor thogum vagowum.")), ["not checked"]);
    assert.deepEqual(names(ab("A: zohol thogum vagowum."), ab("B: zohor vagowum vul.")), ["not checked"]);
  });

  it("a no to a whole sentence is no denial of one claim", () => {
    const { lines, noes } = listed(ab("A: zohol gugobum thahum blarl zohor vagowum."), ab("B: yuol."));
    assert.deepEqual(lines, []);
    assert.deepEqual(noes.map((n) => [n.by, n.turn, n.to.turn]), [[1, 1, 0]]);
  });

  it("a person's latest word stands, and a question or a report takes nothing back", () => {
    assert.deepEqual(names(ab("A: zohol vagowum."), ab("B: zohor vagowum vul."), ab("B: zohor vagowum.")), ["you both accept"]);
    assert.deepEqual(names(ab("A: zohol vagowum."), ab("B: zohor vagowum."), ab("B: yel zohor vagowum."), ab("B: zohor thebam blalazun vagowum vul.")), ["you both accept"]);
  });

  it("a claim that its writer says no longer holds is where they stood, and not where they stand", () => {
    assert.deepEqual(names(ab("A: zohol galayom."), ab("B: zohor galayom."), ab("A: zohor galayom huvum.")), []);
    assert.deepEqual(names(ab("A: zohol galayom."), ab("B: zohor galayom gul."), ab("A: zohor galayom huvum.")), []);
    // Someone else's view of it, and an end of the opposite, leave the claim standing.
    assert.deepEqual(names(ab("A: zohol galayom."), ab("B: zohor galayom."), ab("A: zohor galayom huvum theyomahelan.")), ["you both accept"]);
  });

  it("a turn that does not parse is given with its reason, and the rest still compared", () => {
    const out = listsOf(readExchange(ab("A:\nB:\nA: zohol vagowum.\nB: xyz.\nB: zohor vagowum.\n", "zohol vagowum", "zohor vagowum")), tables);
    assert.deepEqual(out.notRead.map((n) => [n.by, n.turn, n.text]), [[1, 1, "xyz."]]);
    assert.deepEqual(out.lines.map((l) => [l.list, l.claims[1].turn]), [["you both accept", 2]]);
  });
});
