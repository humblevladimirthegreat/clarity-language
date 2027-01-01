/** The report of `npm run argument` (docs/meta/argument-map.md#command). */
import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { loadDefaultTables } from "../parse/default-tables.js";
import { readExchange } from "./exchange.js";
import { formatLists, WHAT_THE_LISTS_HOLD } from "./format.js";
import { listsOf } from "./lists.js";
import { ab } from "../ageben-marks.js";

const tables = loadDefaultTables();
const report = (...turns: string[]): string[] => {
  const exchange = readExchange(["Bea:", "Cal:", ...turns].join("\n"));
  return formatLists(exchange, listsOf(exchange, tables));
};

describe("the lists as text", () => {
  it("a line gives both people's words, turn, evidence and sake", () => {
    assert.deepEqual(report(ab("Bea: zayan valewul dohol thobathem thahum blarl zohor thebam blalazun vagowum.", "zayan valewul dohol thobathem thahum blarl zohor thebam blalazun vagowum"), ab("Cal: zohor thevum vagowum vul. zayan valewul dohor thawethem.", "zohor thevum vagowum vul. zayan valewul dohor thawethem")), [
      "Passed on, and denied",
      ab("- Bea, turn 1, passes on: zohor thebam blalazun vagowum [by hearsay from alazun]", "zohor thebam blalazun vagowum", "alazun"),
      ab("  Cal, turn 2, denies: zohor thevum vagowum vul [by memory]", "zohor thevum vagowum vul"),
      "You both want it",
      ab("- Bea, turn 1, calls for: zayan valewul dohol thobathem thahum blarl [evidence not stated; for thobathem]", "zayan valewul dohol thobathem thahum blarl", "thobathem"),
      ab("  Cal, turn 2, calls for: zayan valewul dohor thawethem [by memory; for thawethem]", "zayan valewul dohor thawethem", "thawethem"),
      WHAT_THE_LISTS_HOLD,
    ]);
  });

  it("names who denies a link, what a yes or no answers, and a turn that does not parse", () => {
    const out = report(ab("Bea: zazozon guzemel thahum blarl zodozel vodozel.", "zazozon guzemel thahum blarl zodozel vodozel"), ab("Cal: yaol.", "yaol"), ab("Cal: zazozor guzemel thahum thul blarl zodozer vodozel.", "zazozor guzemel thahum thul blarl zodozer vodozel"), ab("Cal: yuol.", "yuol"), ab("Bea: yuol.", "yuol"), "Bea: xyz.");
    assert.ok(out.includes("  Cal denies the link"), out.join("\n"));
    assert.ok(out.includes(ab("- Bea, turn 5: yuol (to Cal, turn 4: yuol)", "yuol")), out.join("\n"));
    assert.match(out.at(-2)!, /^- Bea, turn 6: xyz\. \[/);
  });

  it("asks for a sake, and gives the ending each has confirmed", () => {
    assert.deepEqual(report(ab("Bea: yol zayan valewul dohol.", "yol zayan valewul dohol"), ab("Cal: zayan valewul vul dohor thawethem.", "zayan valewul vul dohor thawethem")).slice(-3), ["What do you want it for?", ab("- Bea, turn 1: zayan valewul dohol", "zayan valewul dohol"), WHAT_THE_LISTS_HOLD]);
    const turns = [ab("Bea: zohol thebam blalazun vagowum.", "zohol thebam blalazun vagowum"), ab("Cal: zohor vagowum vul.", "zohor vagowum vul"), "! Cal: open > 1 1-4"];
    const waits = ab("open, waiting on evidence for zohol thebam blalazun vagowum (Bea, turn 1)", "zohol thebam blalazun vagowum");
    assert.deepEqual(report(...turns).slice(-3), ["Not ended: confirmed by one, or not the same", `- Cal: ${waits}`, WHAT_THE_LISTS_HOLD]);
    assert.deepEqual(report(...turns, "! Bea: open > 1 1-4").slice(-4), ["Ended: both confirmed it", `- Cal: ${waits}`, `- Bea: ${waits}`, WHAT_THE_LISTS_HOLD]);
  });

  it("an exchange with nothing listed still says what the lists hold", () => {
    assert.deepEqual(report(ab("Bea: zohol vagowum.", "zohol vagowum")), [WHAT_THE_LISTS_HOLD]);
  });
});
