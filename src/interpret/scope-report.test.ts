/**
 * The scope report (`npm run scope-report`) on two texts: one with frame order, one with a nested reading and a link to
 * it, so the record's sections, its relative targets, the counts and the diff are each checked once.
 */
import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { CURRENT_PARSER } from "../find/examples.js";
import { loadDefaultTables } from "../parse/default-tables.js";
import { countReport, diffReports, formatReport, scopeReport } from "./scope-report.js";
import { ab } from "../ageben-marks.js";

const tables = loadDefaultTables();
const example = (text: string) => {
  const readings = CURRENT_PARSER.read(CURRENT_PARSER.parse(text, tables, { constructions: true }), tables);
  return { file: "fixture.md", text, allReadings: CURRENT_PARSER.all(readings) };
};
const ORDER = ab("yol yel vabuvul dubogal zawan.");
const NESTED = ab("henam blarl zalazun vezuyol");

describe("scope report", () => {
  const report = scopeReport([example(ORDER), example(NESTED)]);
  const readingsOf = (text: string) => report[`fixture.md: ${text}`]?.readings ?? [];

  it("records frame families and frame order", () => {
    assert.deepEqual(readingsOf(ORDER), [
      {
        at: "s0",
        families: ["force", "force", "binder"],
        order: [
          "force > force rule clause.md#which-covers-which,more-turn-words.md#stacked-acts",
          "force > binder rule speech-moves.md#speech-act-statement-question-command",
          "force > binder rule speech-moves.md#speech-act-statement-question-command",
        ],
        unordered: [],
        stanceLists: [],
        links: ["listener slot:listener"],
      },
    ]);
  });

  it("records a nested reading's kind and a link's target as a sentence offset", () => {
    assert.deepEqual(readingsOf(NESTED), [
      { at: "s0", families: [], order: [], unordered: [], stanceLists: [], links: ["standIn lexReading:standIn -> 0/d"] },
      { at: "s0/d", families: [], order: [], unordered: [], stanceLists: [], links: [], nested: "dependent" },
    ]);
  });

  it("records the members of a dependent's clause join", () => {
    const text = ab("zazozon vayebel derl zalazun vowurol xel zahelan veruvol.");
    const ats = (scopeReport([example(text)])[`fixture.md: ${text}`]?.readings ?? []).map((r) => r.at);
    assert.deepEqual(ats, ["s0", "s0/d", "s0/d/m0", "s0/d/m1"]);
  });

  it("marks the seam word, so the pair rules count it as the seam word", () => {
    const text = ab("zazozon vezuyol thawethom theyomazozon.");
    const one = scopeReport([example(text)]);
    assert.deepEqual(
      one[`fixture.md: ${text}`]?.readings.map((r) => r.families),
      [["sake", "holder", "stance/channel@seam"]],
    );
    assert.deepEqual(Object.keys(countReport(one)["pair rules"] ?? {}), ["covers:holder", "seam-word", "seam:holder"]);
  });

  it("counts examples per key with a sample text, and writes a full report", () => {
    const counts = countReport(report);
    assert.deepEqual(counts["order"]?.["force > force rule"], { examples: 1, sample: ORDER });
    assert.deepEqual(counts["nested readings"]?.["dependent"], { examples: 1, sample: NESTED });
    assert.ok(formatReport(report, counts).includes(`### fixture.md: ${NESTED}`));
  });

  it("diffs only the examples whose record changed", () => {
    assert.deepEqual(diffReports(report, scopeReport([example(ORDER), example(NESTED)])), []);
    const changed = scopeReport([example(ORDER)]);
    changed[`fixture.md: ${ORDER}`]!.readings[0]!.families = [];
    assert.deepEqual(
      diffReports(report, changed).filter((l) => !l.startsWith("    ")),
      [`~ fixture.md: ${ORDER}`, `- fixture.md: ${NESTED}`],
    );
  });
});
