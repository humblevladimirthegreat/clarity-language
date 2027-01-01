import assert from "node:assert/strict";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { describe, it } from "node:test";

import { onEnding } from "../forms/word-endings.js";
import { ENDING } from "../grammar/jobs.generated.js";
import { loadDefaultTables } from "../parse/default-tables.js";
import { parseSpec, readSpec } from "./file.js";
import { specRecords } from "./ir.js";
import type { SpecRecord } from "./types.js";
import { ab } from "../ageben-marks.js";

const here = dirname(fileURLToPath(import.meta.url));
const tables = loadDefaultTables();
const spec = readSpec(join(here, "fixtures", "ir.spec.ab"), tables);
const records = specRecords(spec);
const byId = new Map(records.map((r) => [r.id, r]));
const record = (id: string): SpecRecord => byId.get(id) ?? assert.fail(`no record ${id}`);

describe("specRecords", () => {
  it("gives one record per sentence, in file order", () => {
    assert.deepEqual(
      records.map((r) => [r.id, r.line]),
      spec.sentences.map((s) => [s.id, s.line]),
    );
  });

  it("gives every statement kind the sentence's readings give", () => {
    const kinds: [string, string[]][] = [
      ["q1", ["question"]],
      ["n1", ["norm"]],
      ["t1", ["task"]],
      ["nr1", ["norm"]],
      ["r1", ["requirement"]],
      ["d1", ["decision"]],
      ["w1", ["wish"]],
      ["s1", ["scenario"]],
      ["f1", ["fact"]],
      ["tp1", ["fact"]],
      ["L45", ["fact"]],
      ["o1", ["other"]],
    ];
    assert.deepEqual(
      records.map((r) => [r.id, r.kind]),
      kinds,
    );
  });

  it("gives the topic from the latest topic word at or before the sentence", () => {
    const at = records.findIndex((r) => r.id === "tp1");
    assert.ok(records.slice(0, at).every((r) => r.topic === undefined));
    for (const r of records.slice(at)) assert.deepEqual(r.topic, { root: "odoze", ending: "concrete", gloss: "dog" }, r.id);
  });

  it("glosses a compound topic root by root, and a named one as the name, as the morph gloss does", () => {
    const [named, compound] = specRecords(parseSpec(ab("xanaxageran zanaxageran genal.\nxaruxuderem zanalohahan daruxuderem gadurom.\n"), "x.ab", tables));
    assert.deepEqual(named?.topic, { root: "anaxagera", ending: "named", gloss: onEnding("Ana-x-Agera", ENDING.named) });
    assert.deepEqual(compound?.topic, { root: "aruxudere", ending: "abstract", gloss: "deadline-x-cost" });
  });

  it("carries the English, the morph gloss and a meaning view of each reading", () => {
    assert.equal(record("f1").english, ab("I see Ahelan walk.", "Ahelan"));
    assert.equal(record("f1").gloss, ab("z-Ahelan | th-LIVE | v-walk", "Ahelan"));
    for (const r of records) {
      assert.equal(r.meaning.length, spec.log.entries[spec.sentences.find((s) => s.id === r.id)!.turn]!.readings.length, r.id);
    }
    assert.ok(record("f1").meaning[0]!.frames.some((f) => f.key === "overlay:evidential:stance"));
  });

  it("gives each sentence its round trip", () => {
    for (const r of records) {
      assert.equal(r.trip.source, `${spec.path}:${r.line}`);
      assert.ok(!r.trip.verdict.startsWith("skipped:"), `${r.id}: ${r.trip.verdict}`);
    }
    assert.equal(record("f1").trip.ageben, ab("zahelan thugem vowurol."));
  });

  it("files a sentence that does not read as skipped, with no kind or meaning", () => {
    const rejected = specRecords(parseSpec(ab("zalazun veruvol.\n@ bad\nzalen veruvol.\n", "zalazun veruvol", "zalen veruvol"), "x.ab", tables));
    const bad = rejected.find((r) => r.id === "bad")!;
    assert.deepEqual([bad.kind, bad.meaning, bad.trip.verdict], [[], [], "skipped:noParse"]);
    assert.match(bad.trip.detail ?? "", /topic/);
  });

  it("throws when a reading does not project, never giving it an empty meaning", () => {
    const broken = parseSpec(ab("zalazun veruvol.\n"), "x.ab", tables);
    const reading = broken.log.entries[0]!.readings[0]!;
    const stray = { ...reading.frames[0]!, key: "stray" };
    reading.order.push({ over: stray, under: stray, kind: "rule", anchors: [] });
    assert.throws(() => specRecords(broken), /not among the reading's frames/);
  });

  it("reads an unclosed sentence closed, as the log does", () => {
    const [only] = specRecords(parseSpec(ab("zalazun veruvol\n"), "x.ab", tables));
    assert.equal(only?.trip.ageben, ab("zalazun veruvol."));
    assert.deepEqual(only?.kind, ["fact"]);
  });
});
