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

const tables = loadDefaultTables();

/** Each reading of a text realized: its spelling, or its gap's detail. */
function realized(text: string): string[] {
  return project(readTurn(text, tables), tables).map((view) => {
    const out = realize(view, tables);
    return "ageben" in out ? out.ageben : out.gap.detail;
  });
}

const same = (text: string): void => assert.deepEqual(realized(text), [text], text);

describe("realizer: /ɡ/ spans (spans-as-words.md#gl-spans)", () => {
  it("writes an aside after its noun as g-ASIDE", () => same("zodozel g(gerulol) vowurol."));
  it("writes a loan word after its noun by its payload", () => same("zodozel g<rouge> vowurol."));
  it("writes an aside before its noun as gl-ASIDE", () => same("gl(gerulol) zodozel gamezem vowurol."));
});

describe("realizer: list verbs (list-verbs.md#list-verbs)", () => {
  it("writes a join on -n under /v/ as its series' verb", () => same("zazozon daledel van."));
});

describe("realizer: the mention marker on a topic span (spans-as-words.md#mention)", () => {
  it("writes the marker right before the topic span", () => same("glegol x[odoze] zalen gamezem."));
});

describe("realizer: a statement act over a span (interpreter.md#pair-table)", () => {
  it("leaves the statement act out", () => assert.deepEqual(realized("yal zalazun v[vezohul]."), ["zalazun v[vezohul]."]));
});
