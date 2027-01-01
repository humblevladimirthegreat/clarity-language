/**
 * The exchanges the lists were tried on (docs/meta/argument-map.md#lists), each with the lines the lists give for it, and no
 * other: the list and both people's words, then for a link both reasons and who denies it.
 */
import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { loadDefaultTables } from "../parse/default-tables.js";
import { readExchange, writeExchange } from "./exchange.js";
import { listsOf, type ArgumentLists } from "./lists.js";
import { ab } from "../ageben-marks.js";

const tables = loadDefaultTables();
/** The claim the `self` exchange denies. */
const NOT_AWAKE = ab("zohor galayom gul");
const TRIAL: readonly { name: string; turns: readonly string[]; lines: readonly string[] }[] = [
  {
    name: "premise",
    turns: [
      ab("A: zohol gugobum thahum blarl zohor thebam vagowum."),
      ab("B: zohor thugem vagowum vul."),
    ],
    lines: [
      ab("one of you denies: zohor thebam vagowum / zohor thugem vagowum vul", "zohor thebam vagowum", "zohor thugem vagowum vul"),
    ],
  },
  {
    name: "link",
    turns: [
      ab("A: zazozon guzemel thahum blarl zodozel vodozel."),
      ab("B: zazozor guzemel. zodozer vodozel. zazozor guzemel thahum thul blarl zodozer vodozel."),
    ],
    lines: [
      ab("you both accept: zazozon guzemel thahum blarl / zazozor guzemel thahum thul blarl", "zazozon guzemel thahum blarl", "zazozor guzemel thahum thul blarl"),
      ab("you both accept: zodozel vodozel / zodozer vodozel", "zodozel vodozel", "zodozer vodozel"),
      ab("you disagree on why: zazozon guzemel thahum blarl / zazozor guzemel thahum thul blarl | zodozel vodozel / zodozer vodozel | denied by B", "zazozon guzemel thahum blarl", "zazozor guzemel thahum thul blarl", "zodozel vodozel", "zodozer vodozel"),
    ],
  },
  {
    name: "deny-reason",
    turns: [
      ab("A: zohol gugobum thahum blarl zohor vagowum."),
      ab("B: zuwen vuorn zohor vagowum."),
    ],
    lines: [
      ab("one of you denies: zohor vagowum / zohor vagowum", "zohor vagowum"),
    ],
  },
  {
    name: "no-to-reason",
    turns: [
      ab("A: zohol gugobum thahum blarl zohor vagowum."),
      ab("B: yuol."),
    ],
    lines: [
      ab("no to the sentence: zohol gugobum thahum blarl", "zohol gugobum thahum blarl"),
    ],
  },
  {
    name: "yes",
    turns: [
      ab("A: zohol galayom."),
      ab("B: yaol."),
    ],
    lines: [
      ab("you both accept: zohol galayom / yaol", "zohol galayom", "yaol"),
    ],
  },
  {
    name: "says",
    turns: [
      ab("A: zodozel vodozel."),
      ab("B: zazozon vezuyol darl zodozer vodozel."),
    ],
    lines: [],
  },
  {
    name: "channel",
    turns: [
      ab("A: zohol thebam vagowum."),
      ab("B: zohor thugem vagowum."),
    ],
    lines: [
      ab("you both accept: zohol thebam vagowum / zohor thugem vagowum", "zohol thebam vagowum", "zohor thugem vagowum"),
    ],
  },
  {
    name: "holder",
    turns: [
      ab("A: zohol gugobum theyomahelan."),
      ab("B: zohor gugobum."),
    ],
    lines: [],
  },
  {
    name: "persons",
    turns: [
      ab("A: zuwen thevum vayebel dohol."),
      ab("B: zawan thevum vayebel dohor."),
    ],
    lines: [
      ab("you both accept: zuwen thevum vayebel dohol / zawan thevum vayebel dohor", "zuwen thevum vayebel dohol", "zawan thevum vayebel dohor"),
    ],
  },
  {
    name: "we-plain",
    turns: [
      ab("A: zayan valewul dohol."),
      ab("B: zayan valewul dohor."),
    ],
    lines: [
      ab("you both accept: zayan valewul dohol / zayan valewul dohor", "zayan valewul dohol", "zayan valewul dohor"),
    ],
  },
  {
    name: "another-dog",
    turns: [
      ab("A: zodozel vodozel."),
      ab("B: zodozel vodozel."),
    ],
    lines: [
      ab("might be the same: zodozel vodozel / zodozel vodozel", "zodozel vodozel"),
    ],
  },
  {
    name: "narrower",
    turns: [
      ab("A: zohol vagowum."),
      ab("B: zohor vagowum vul hanurul."),
    ],
    lines: [],
  },
  {
    name: "sakes",
    turns: [
      ab("A: zohol gugobum. zayan valewul dohor thobathem."),
      ab("B: zohor gugobum. zayan valewul vul dohor thawethem."),
    ],
    lines: [
      ab("you both accept: zohol gugobum / zohor gugobum", "zohol gugobum", "zohor gugobum"),
      ab("you want opposite things: zayan valewul dohor thobathem / zayan valewul vul dohor thawethem", "zayan valewul dohor thobathem", "zayan valewul vul dohor thawethem"),
    ],
  },
  {
    name: "whole-kind",
    turns: [
      ab("A: zual godozel vodozel."),
      ab("B: zazozon godozel. zazozor vodozel vul."),
    ],
    lines: [],
  },
  {
    name: "condition",
    turns: [
      ab("A: zohol gugobum thohem blarl verulal."),
      ab("B: verulal. zohor gugobum gul."),
    ],
    lines: [],
  },
  {
    name: "self",
    turns: [
      ab("A: zohol galayom."),
      ab("B: yaol."),
      ab("A: zohor galayom gul."),
    ],
    lines: [
      ab(`one of you denies: ${NOT_AWAKE} / yaol`, "/ yaol"),
    ],
  },
  {
    name: "worked-example",
    turns: [
      ab("A: zayan valewul dohol thobathem thahum blarl zohor thebam blalazun vagowum."),
      "> 1 7-10",
      ab("B: zuwen thevum vayebel dohor. zohor thevum vagowum vul."),
    ],
    lines: [
      ab("passed on, and denied: zohor thebam blalazun vagowum / zohor thevum vagowum vul", "zohor thebam blalazun vagowum", "zohor thevum vagowum vul"),
    ],
  },
];

function shown({ lines, noes }: ArgumentLists): string[] {
  const words = (pair: readonly { text: string }[]): string => pair.map((s) => s.text).join(" / ");
  return [
    ...lines.map((l) => `${l.list}: ${words(l.claims)}${l.why ? ` | ${words(l.why.reasons)} | denied by ${"AB"[l.why.deniedBy]}` : ""}`),
    ...noes.map((n) => `no to the sentence: ${n.to.text}`),
  ];
}

describe("the trial's exchanges", () => {
  for (const { name, turns, lines } of TRIAL) {
    it(name, () => {
      const exchange = readExchange(["A:", "B:", ...turns].join("\n"));
      const out = listsOf(exchange, tables);
      assert.deepEqual(out.notRead, []);
      assert.deepEqual(shown(out), lines);
      assert.deepEqual(readExchange(writeExchange(exchange)), exchange);
    });
  }
});
