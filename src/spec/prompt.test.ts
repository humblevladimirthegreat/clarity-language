import assert from "node:assert/strict";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { describe, it } from "node:test";

import { loadDefaultTables } from "../parse/default-tables.js";
import { readSpec } from "./file.js";
import { specRecords } from "./ir.js";
import { promptFindings, promptRecord, specPrompt, type PromptRecord } from "./prompt.js";
import type { Finding } from "./types.js";

const here = dirname(fileURLToPath(import.meta.url));
const spec = readSpec(join(here, "fixtures", "ir.spec.ab"), loadDefaultTables());
const records = specRecords(spec);

const findings: Finding[] = [
  { check: "openList", level: "note", ids: ["n1"], message: "the list of seats is open" },
  { check: "thinEvidence", level: "warn", ids: ["f1", "tp1"], message: "a claim rests on one sighting" },
  { check: "unparsed", level: "fail", ids: ["q1"], message: "the parser rejects this sentence" },
  { check: "nameBeforeGlossary", level: "warn", ids: [], message: "a name is used before the glossary" },
];

/** The JSON block of a prompt, parsed. */
function irOf(prompt: string): PromptRecord[] {
  const block = /```json\n([\s\S]*?)\n```/.exec(prompt) ?? assert.fail("no json block");
  return JSON.parse(block[1]!) as PromptRecord[];
}

/** The lines of a prompt's section, from its heading to the next. */
function section(prompt: string, heading: string): string {
  const start = prompt.indexOf(`## ${heading}\n`);
  assert.ok(start >= 0, `no section ${heading}`);
  const rest = prompt.slice(start + heading.length + 4);
  const end = rest.search(/^## /m);
  return end < 0 ? rest : rest.slice(0, end);
}

describe("specPrompt", () => {
  const prompt = specPrompt(records, findings);
  const ir = irOf(prompt);

  it("carries the IR as JSON, one object per record in order", () => {
    assert.deepEqual(
      ir.map((r) => r.id),
      records.map((r) => r.id),
    );
    assert.deepEqual(ir, JSON.parse(JSON.stringify(records.map(promptRecord))));
  });

  it("gives each record its kinds, English, gloss, Ageben, topic and meaning views", () => {
    const tp1 = ir.find((r) => r.id === "tp1") ?? assert.fail("no tp1");
    const source = records.find((r) => r.id === "tp1")!;
    assert.deepEqual(tp1.kind, ["fact"]);
    assert.equal(tp1.english, "As for a dog: it walks.");
    assert.equal(tp1.gloss, "x-dog | z-TOPIC | v-walk");
    assert.equal(tp1.ageben, source.trip.ageben);
    assert.deepEqual(tp1.topic, { root: "odoze", ending: "l", gloss: "dog" });
    assert.deepEqual(tp1.meaning, JSON.parse(JSON.stringify(source.meaning)));
    const nr1 = ir.find((r) => r.id === "nr1")!;
    assert.deepEqual(nr1.kind, ["norm", "requirement"]);
    assert.equal(ir.find((r) => r.id === "q1")!.topic, undefined);
  });

  it("carries no readings, parse data or round-trip internals", () => {
    for (const r of ir) {
      assert.deepEqual(Object.keys(r).sort(), ["ageben", "english", "gloss", "id", "kind", "line", "meaning", ...(r.topic ? ["topic"] : [])].sort());
    }
    assert.doesNotMatch(prompt, /"(trip|verdict|partKeys|realized|readings|parse|tree)"/);
  });

  it("lists the notes and warnings by sentence id, and drops the failures", () => {
    const notes = section(prompt, "Notes and warnings from the checks");
    assert.match(notes, /### n1\n\n- note \(openList\): the list of seats is open/);
    assert.match(notes, /### f1\n\n- warn \(thinEvidence\): a claim rests on one sighting/);
    assert.match(notes, /### tp1\n\n- warn \(thinEvidence\): a claim rests on one sighting/);
    assert.match(notes, /### The whole spec\n\n- warn \(nameBeforeGlossary\)/);
    assert.doesNotMatch(notes, /### q1|unparsed/);
    assert.ok(notes.indexOf("### n1") < notes.indexOf("### f1"), "notes follow record order");
    assert.deepEqual(promptFindings(findings).map((f) => f.check), ["openList", "thinEvidence", "nameBeforeGlossary"]);
  });

  it("says so when no check left a note", () => {
    assert.match(section(specPrompt(records, []), "Notes and warnings from the checks"), /No check left a note or a warning\./);
  });

  it("asks for sentence ids in every test name and a trace table", () => {
    const rule = section(prompt, "Citing sentence ids");
    assert.match(rule, /Every test name cites the id/);
    assert.match(rule, /\| id \| code \| tests \|/);
    for (const r of records) assert.ok(rule.includes(`\`${r.id}\``), `the rule names ${r.id}`);
  });
});
