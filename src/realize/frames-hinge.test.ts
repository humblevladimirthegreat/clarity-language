/**
 * The realizer on clause hinges (frames-hinge.ts): a hinge after the outcome with its condition as the `bl-` word right
 * after it; a condition that is a clause is its stand-in word (`blarl`), with the clause after the body
 * (dependents.md#dependent-clauses).
 */
import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { loadDefaultTables } from "../parse/default-tables.js";
import { readTurn } from "../round-trip/corpus.js";
import { project } from "./meaning.js";
import { realize } from "./realize.js";

const tables = loadDefaultTables();

/** Each reading of a text realized: its spelling, or its gap's detail. */
function realized(text: string): string[] {
  return project(readTurn(text, tables), tables).map((view) => {
    const out = realize(view, tables);
    return "ageben" in out ? out.ageben : out.gap.detail;
  });
}

describe("realizer: clause hinges", () => {
  it("spells each hinge with its bl- word, a clause condition as blarl with the clause after the body", () => {
    const texts = [
      // A /th/ hinge whose bl- word stands for a clause, with the clause after it (say-reasons.md).
      "zazozon vudurul thahul blarl zalazun vezuyol.",
      "zuwen vowurol thovam blarl zalazun vehohel.",
      // A feeling word before a hinge whose bl- word stands for a clause (say-reasons.md).
      "thawethumam thahul blarl zuwen vezuyol.",
      "thawethumar thahum blarl zalazun vezuyol.",
      // Two hinges with different conditions as two pairs, the earlier covering the later (clause.md#which-covers-which).
      "zazozon vowurol thohem blalazun thahum blerulal.",
      "zazozon vowurol thahum blerulal thohem blalazun.",
      "zazozon vowurol thohem blalazun thahum blarl zalazun vehohel.",
      // A stance-list hinge whose condition is a clause, its join before blarl (verb-and-stance-joins.md#stance-join-before-barl).
      "zazozon vowurol thahum thul blarl zalazun veruvol.",
      "zazozon vowurol thohem blalazun thahum thol blarl zalazun vehohel.",
      // A ranked stance list whose join carries its own scope frame (verb-and-stance-joins.md#stance-joins).
      "zazozon vowurol thahum blerulal thohem blalazun thuol.",
      "zazozon vowurol thahum blerulal thohem blalazun thol.",
      // A holder that takes only the although hinge's expectation right before thezem; one without the mark after the roles (holder.md#what-the-holder-covers).
      "zazozon vowurol theyomalazun thezem blerulal.",
      "zazozon theyomalazun vowurol thezem blerulal.",
    ];
    for (const text of texts) assert.deepEqual(realized(text), [text], text);
  });
});
