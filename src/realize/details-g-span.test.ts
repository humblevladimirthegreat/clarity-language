/**
 * The realizer on `/ɡ/` spans, list verbs and the topic mention marker (details-g-span.ts, link-topic-marker.ts,
 * `verbWord` in terms.ts): each text realizes as itself.
 */
import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { loadDefaultTables } from "../parse/default-tables.js";
import { readTurn } from "../round-trip/corpus.js";
import { project } from "./meaning.js";
import { realize } from "./realize.js";
import { ab } from "../ageben-marks.js";

const tables = loadDefaultTables();

/** Each reading of a text realized: its spelling, or its gap's detail. */
function realized(text: string): string[] {
  return project(readTurn(text, tables), tables).map((view) => {
    const out = realize(view, tables);
    return "ageben" in out ? out.ageben : out.gap.detail;
  });
}

describe("realizer: /ɡ/ spans, list verbs and the topic mention marker", () => {
  it("writes each as itself, and leaves a statement act over a span out", () => {
    const cases: [string, string][] = [
      // An aside after its noun as g-ASIDE, a loan word by its payload, an aside before its noun as gl-ASIDE (spans-as-words.md#gl-spans).
      [ab("zodozel g(gerulol) vowurol."), ab("zodozel g(gerulol) vowurol.")],
      [ab("zodozel g<rouge> vowurol."), ab("zodozel g<rouge> vowurol.")],
      [ab("gl(gerulol) zodozel gamezem vowurol."), ab("gl(gerulol) zodozel gamezem vowurol.")],
      // A join on -n under /v/ as its series' verb (list-verbs.md#list-verbs).
      [ab("zazozon daledel van."), ab("zazozon daledel van.")],
      // The mention marker right before the topic span (spans-as-words.md#mention).
      [ab("glegol x[odoze] zalen gamezem."), ab("glegol x[odoze] zalen gamezem.")],
      // A statement act over a span is left out (interpreter.md#pair-table).
      [ab("yal zalazun v[vezohul]."), ab("zalazun v[vezohul].")],
    ];
    for (const [text, out] of cases) assert.deepEqual(realized(text), [out], text);
  });
});
