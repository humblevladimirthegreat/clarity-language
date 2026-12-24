/** The report of `npm run argument` (docs/meta/argument-map.md#command). */
import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { loadDefaultTables } from "../parse/default-tables.js";
import { readExchange } from "./exchange.js";
import { formatLists, WHAT_THE_LISTS_HOLD } from "./format.js";
import { listsOf } from "./lists.js";

const tables = loadDefaultTables();
const report = (...turns: string[]): string[] => {
  const exchange = readExchange(["Bea:", "Cal:", ...turns].join("\n"));
  return formatLists(exchange, listsOf(exchange, tables));
};

describe("the lists as text", () => {
  it("a line gives both people's words, turn, evidence and sake", () => {
    assert.deepEqual(report("Bea: zayan valewul dohol thobathem thahum blarl zohor thebam blalazun vagowum.", "Cal: zohor thevum vagowum vul. zayan valewul dohor thawethem."), [
      "Passed on, and denied",
      "- Bea, turn 1, passes on: zohor thebam blalazun vagowum [by hearsay from alazun]",
      "  Cal, turn 2, denies: zohor thevum vagowum vul [by memory]",
      "You both want it",
      "- Bea, turn 1, calls for: zayan valewul dohol thobathem thahum blarl [evidence not stated; for thobathem]",
      "  Cal, turn 2, calls for: zayan valewul dohor thawethem [by memory; for thawethem]",
      WHAT_THE_LISTS_HOLD,
    ]);
  });

  it("names who denies a link, what a yes or no answers, and a turn that does not parse", () => {
    const out = report("Bea: zazozon guzemel thahum blarl zodozel vodozel.", "Cal: yaol.", "Cal: zazozor guzemel thahum thul blarl zodozer vodozel.", "Cal: yuol.", "Bea: yuol.", "Bea: xyz.");
    assert.ok(out.includes("  Cal denies the link"), out.join("\n"));
    assert.ok(out.includes("- Bea, turn 5: yuol (to Cal, turn 4: yuol)"), out.join("\n"));
    assert.match(out.at(-2)!, /^- Bea, turn 6: xyz\. \[/);
  });

  it("an exchange with nothing listed still says what the lists hold", () => {
    assert.deepEqual(report("Bea: zohol vagowum."), [WHAT_THE_LISTS_HOLD]);
  });
});
