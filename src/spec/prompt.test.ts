import assert from "node:assert/strict";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { describe, it } from "node:test";

import { loadDefaultTables } from "../parse/default-tables.js";
import { readSpec } from "./file.js";
import { specRecords } from "./ir.js";
import { promptRecord, specPrompt, type PromptRecord } from "./prompt.js";
import type { Finding } from "./types.js";
import { ab } from "../ageben-marks.js";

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
    assert.deepEqual(ir, JSON.parse(JSON.stringify(records.map(promptRecord))));
  });

  it("gives each record its kinds, English, gloss, Ageben, topic and meaning views", () => {
    const source = records.find((r) => r.id === "tp1")!;
    assert.deepEqual(ir.find((r) => r.id === "tp1"), {
      id: "tp1",
      line: 42,
      kind: ["fact"],
      english: "As for a dog: it walks.",
      gloss: "x-dog | z-TOPIC | v-walk",
      ageben: ab("xodozel zalen vowurol."),
      topic: { root: "odoze", ending: "concrete", gloss: "dog" },
      meaning: JSON.parse(JSON.stringify(source.meaning)),
    });
  });

  it("carries no readings, parse data or round-trip internals", () => {
    for (const r of ir) {
      assert.deepEqual(Object.keys(r).sort(), ["ageben", "english", "gloss", "id", "kind", "line", "meaning", ...(r.topic ? ["topic"] : [])].sort());
    }
    assert.doesNotMatch(prompt, /"(trip|verdict|partKeys|realized|readings|parse|tree)"/);
  });

  it("lists the notes and warnings by sentence id in record order, and drops the failures", () => {
    assert.equal(
      section(prompt, "Notes and warnings from the checks"),
      [
        "",
        "### n1",
        "",
        "- note (openList): the list of seats is open",
        "",
        "### f1",
        "",
        "- warn (thinEvidence): a claim rests on one sighting",
        "",
        "### tp1",
        "",
        "- warn (thinEvidence): a claim rests on one sighting",
        "",
        "### The whole spec",
        "",
        "- warn (nameBeforeGlossary): a name is used before the glossary",
        "",
        "",
      ].join("\n"),
    );
  });

  it("says so when no check left a note", () => {
    assert.equal(section(specPrompt(records, []), "Notes and warnings from the checks"), "\nNo check left a note or a warning.\n\n");
  });

  it("asks for sentence ids in every test name and a trace table", () => {
    const rule = section(prompt, "Citing sentence ids");
    assert.match(rule, /Every test name cites the id/);
    assert.match(rule, /\| id \| code \| tests \|/);
    assert.match(rule, /^- The ids are: `q1`, `n1`, `t1`, `nr1`, `r1`, `d1`, `w1`, `s1`, `f1`, `tp1`, `L45`, `o1`\. /m);
  });
});
