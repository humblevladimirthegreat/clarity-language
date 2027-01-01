import assert from "node:assert/strict";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { describe, it } from "node:test";

import type { Reading } from "../interpret/types.js";
import { loadDefaultTables } from "../parse/default-tables.js";
import { incomplete, nameBeforeGlossary, unparsed } from "./check-form.js";
import { readSpec } from "./file.js";
import { specRecords } from "./ir.js";
import type { Finding, SpecFile, SpecRecord } from "./types.js";
import { ab } from "../ageben-marks.js";

const here = dirname(fileURLToPath(import.meta.url));
const tables = loadDefaultTables();
const fixture = (name: string): SpecFile => readSpec(join(here, "fixtures", `check-form-${name}.spec.ab`), tables);
const brief = (findings: Finding[]): [string, string, string][] => findings.map((f) => [f.level, f.ids.join(","), f.message]);

describe("unparsed", () => {
  const spec = fixture("unparsed");
  const records = specRecords(spec);

  it("fails a sentence the log rejects and a reading with an unread construction, and nothing else", async () => {
    const findings = await unparsed(spec, records);
    assert.deepEqual(
      findings.map((f) => [f.check, f.level, f.ids]),
      [
        ["unparsed", "fail", ["r1"]],
        ["unparsed", "fail", ["u1"]],
      ],
    );
    assert.match(findings[0]!.message, ab(/^does not read: zazozon zalazun: two nouns of one role/, "zazozon zalazun"));
    assert.equal(findings[1]!.message, ab("unread `zoyel`: word.reading.unknown (unknownWord)"));
  });

  it("fails a reading whose unordered holds a pair", async () => {
    // No sentence of the grammar carries one (the pair table has no unsettled row): pair two frames by hand.
    const entry = spec.log.entries.find((e) => spec.sentences[e.at]!.id === "ok1")!;
    const reading = entry.readings[0]!;
    const frame = (family: string): Reading["frames"][number] =>
      ({ family, construction: `c:${family}`, key: family, anchor: "", words: [], values: {} }) as unknown as Reading["frames"][number];
    const paired: Reading = { ...reading, unordered: [[frame("stance"), frame("binder")]] };
    const log = { ...spec.log, entries: spec.log.entries.map((e) => (e === entry ? { ...e, readings: [paired] } : e)) };
    const findings = await unparsed({ ...spec, log }, records);
    assert.deepEqual(
      brief(findings).filter(([, ids]) => ids === "ok1"),
      [["fail", "ok1", "two meanings: stance c:stance and binder c:binder are unordered"]],
    );
  });
});

describe("incomplete", () => {
  const spec = fixture("incomplete");
  const records = specRecords(spec);

  it("warns on a different trip and notes a gap or a skip; an ok trip gives nothing", async () => {
    const findings = await incomplete(spec, records);
    assert.deepEqual(
      findings.map((f) => [f.check, f.level, f.ids.join(","), f.message.split(":")[0]]),
      [
        ["incomplete", "warn", "d1", "round trip different"],
        ["incomplete", "note", "g1", "round trip gap"],
        ["incomplete", "note", "s1", "round trip skipped"],
      ],
    );
  });

  it("warns on gap:missingValue", async () => {
    // No sentence the realizer reads gives one today: set the verdict by hand.
    const g1 = records.find((r) => r.id === "g1")!;
    const missing: SpecRecord = { ...g1, trip: { ...g1.trip, verdict: "gap:missingValue", detail: "a built word with no ending in the view" } };
    assert.deepEqual(brief(await incomplete(spec, [missing])), [["warn", "g1", "round trip gap:missingValue: a built word with no ending in the view"]]);
  });
});

describe("nameBeforeGlossary", () => {
  const spec = fixture("name-before-glossary");
  const records = specRecords(spec);

  it("fails a name used before the sentence that brings it in, and a name no sentence brings in", async () => {
    assert.deepEqual(brief(await nameBeforeGlossary(spec, records)), [
      ["fail", "n1", ab("the name `zalazun` is used before its glossary sentence")],
      ["fail", "n5", ab("the name `zodozen` has no glossary sentence")],
    ]);
  });
});
