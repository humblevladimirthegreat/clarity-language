/**
 * The exchanges the lists were tried on (docs/meta/argument-map.md#lists), each with the lines the lists give for it, and no
 * other: the list and both people's words, then for a link both reasons and who denies it.
 */
import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { loadDefaultTables } from "../parse/default-tables.js";
import { readExchange, writeExchange } from "./exchange.js";
import { listsOf, type ArgumentLists } from "./lists.js";

const tables = loadDefaultTables();
/** The claim the `self` exchange denies. */
const NOT_AWAKE = "zohor galayom gul";
const TRIAL: readonly { name: string; turns: readonly string[]; lines: readonly string[] }[] = [
  {
    name: "premise",
    turns: [
      "A: zohol gugobum thahum blarl zohor thebam vagowum.",
      "B: zohor thugem vagowum vul.",
    ],
    lines: [
      "one of you denies: zohor thebam vagowum / zohor thugem vagowum vul",
    ],
  },
  {
    name: "link",
    turns: [
      "A: zazozon guzemel thahum blarl zodozel vodozel.",
      "B: zazozor guzemel. zodozer vodozel. zazozor guzemel thahum thul blarl zodozer vodozel.",
    ],
    lines: [
      "you both accept: zazozon guzemel thahum blarl / zazozor guzemel thahum thul blarl",
      "you both accept: zodozel vodozel / zodozer vodozel",
      "you disagree on why: zazozon guzemel thahum blarl / zazozor guzemel thahum thul blarl | zodozel vodozel / zodozer vodozel | denied by B",
    ],
  },
  {
    name: "deny-reason",
    turns: [
      "A: zohol gugobum thahum blarl zohor vagowum.",
      "B: zuwen vuorn zohor vagowum.",
    ],
    lines: [
      "one of you denies: zohor vagowum / zohor vagowum",
    ],
  },
  {
    name: "no-to-reason",
    turns: [
      "A: zohol gugobum thahum blarl zohor vagowum.",
      "B: yuol.",
    ],
    lines: [
      "no to the sentence: zohol gugobum thahum blarl",
    ],
  },
  {
    name: "yes",
    turns: [
      "A: zohol galayom.",
      "B: yaol.",
    ],
    lines: [
      "you both accept: zohol galayom / yaol",
    ],
  },
  {
    name: "says",
    turns: [
      "A: zodozel vodozel.",
      "B: zazozon vezuyol darl zodozer vodozel.",
    ],
    lines: [],
  },
  {
    name: "channel",
    turns: [
      "A: zohol thebam vagowum.",
      "B: zohor thugem vagowum.",
    ],
    lines: [
      "you both accept: zohol thebam vagowum / zohor thugem vagowum",
    ],
  },
  {
    name: "holder",
    turns: [
      "A: zohol gugobum theyomahelan.",
      "B: zohor gugobum.",
    ],
    lines: [],
  },
  {
    name: "persons",
    turns: [
      "A: zuwen thevum vayebel dohol.",
      "B: zawan thevum vayebel dohor.",
    ],
    lines: [
      "you both accept: zuwen thevum vayebel dohol / zawan thevum vayebel dohor",
    ],
  },
  {
    name: "we-plain",
    turns: [
      "A: zayan valewul dohol.",
      "B: zayan valewul dohor.",
    ],
    lines: [
      "you both accept: zayan valewul dohol / zayan valewul dohor",
    ],
  },
  {
    name: "another-dog",
    turns: [
      "A: zodozel vodozel.",
      "B: zodozel vodozel.",
    ],
    lines: [
      "might be the same: zodozel vodozel / zodozel vodozel",
    ],
  },
  {
    name: "narrower",
    turns: [
      "A: zohol vagowum.",
      "B: zohor vagowum vul hanurul.",
    ],
    lines: [],
  },
  {
    name: "sakes",
    turns: [
      "A: zohol gugobum. zayan valewul dohor thobathem.",
      "B: zohor gugobum. zayan valewul vul dohor thawethem.",
    ],
    lines: [
      "you both accept: zohol gugobum / zohor gugobum",
      "you want opposite things: zayan valewul dohor thobathem / zayan valewul vul dohor thawethem",
    ],
  },
  {
    name: "whole-kind",
    turns: [
      "A: zual godozel vodozel.",
      "B: zazozon godozel. zazozor vodozel vul.",
    ],
    lines: [],
  },
  {
    name: "condition",
    turns: [
      "A: zohol gugobum thohem blarl verulal.",
      "B: verulal. zohor gugobum gul.",
    ],
    lines: [],
  },
  {
    name: "self",
    turns: [
      "A: zohol galayom.",
      "B: yaol.",
      "A: zohor galayom gul.",
    ],
    lines: [
      `one of you denies: ${NOT_AWAKE} / yaol`,
    ],
  },
  {
    name: "worked-example",
    turns: [
      "A: zayan valewul dohol thobathem thahum blarl zohor thebam blalazun vagowum.",
      "> 1 7-10",
      "B: zuwen thevum vayebel dohor. zohor thevum vagowum vul.",
    ],
    lines: [
      "passed on, and denied: zohor thebam blalazun vagowum / zohor thevum vagowum vul",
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
