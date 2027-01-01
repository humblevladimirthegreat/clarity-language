/**
 * Residue rules of the realizer, each checked on a sentence that reads back as written: a linker resumed on **-r**
 * (link-linker.ts, spelled after the turn's earlier lines, realize.ts `spellGloss`), a topic word in a later sentence
 * and a topic span (link-linker.ts), an aside (details-aside.ts), and an earlier clause-join member's new-member frame
 * handed on to a later member (frames-binder.ts).
 */
import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { loadDefaultTables } from "../parse/default-tables.js";
import { readTurn } from "../round-trip/corpus.js";
import { project } from "./meaning.js";
import { realizeTurn } from "./realize-turn.js";
import { ab } from "../ageben-marks.js";

const tables = loadDefaultTables();

/** Each reading of a text realized after the turn's earlier lines, joined back into one turn. */
function inTurn(text: string): string {
  return realizeTurn(project(readTurn(text, tables), tables), tables)
    .map((out) => ("ageben" in out ? out.ageben : out.gap.detail))
    .join(" ");
}

const SAME = [
  // A linker resumed on -r (sentence-linkers.md#sentence-linkers), plain, not pinned to a sense.
  ab("zalazun vuvuvul. xahom zazozon veruvol. xahor zahelan vehohel."),
  ab("zalazun veruvol. xezem zazozon vehohel. xezer zahelan vowurol."),
  // A topic word in a later sentence, and a topic word's return (topic.md#topic).
  ab("zazozon thebam vowurol. xalazun zalen vehohel."),
  ab("xazozon zazozon vowurol. xavedam zodozel veruvol. xazozor zazozon vehohel."),
  // Topic spans (spans.md#pos).
  ab("x[odoze] zazozon vowurol."),
  ab("x@[onuren alazun] dalen vozuyel."),
  // Asides on /th/ and /h/ (spans.md#pos).
  ab("zazozon vowurol th(zemem gelazem)."),
  ab("zazozon vowurol h(zemem gelazem)."),
  // A question act a linker carries to the later sentence (sentence-linkers.md#sentence-linkers): no act word there.
  ab("yel zodozel vowurol. xezem zogozel veruvol."),
  // A clause join's later member keeps the earlier member's new-member frame (joins.md#everything-ua).
  ab("zodozel vowurol xam zogozel veruvol."),
];

describe("residue linkers, topics, asides and clause-join members", () => {
  it("realizes each text as written", () => {
    for (const text of SAME) assert.equal(inTurn(text), text);
  });
});
