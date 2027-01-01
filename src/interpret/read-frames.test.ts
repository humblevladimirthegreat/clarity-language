/**
 * The reader on what a frame word holds beside its own word: a `w(…)` aside right before a `/th/` frame word is an aside
 * detail of that frame (spans.md#asides-th: on "the next `/ɡ/`, `/h/`, or `/th/` word"), and a restrictor whose hook
 * points back (`hurxal`, hooked-joins.md#hooked-joins-time) hosts the landmark pronoun of the latest time landmark, as a
 * hooked join on a noun hosts it.
 */
import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { loadDefaultTables } from "../parse/default-tables.js";
import { readTurn } from "../round-trip/corpus.js";
import { ab } from "../ageben-marks.js";

const tables = loadDefaultTables();

describe("reader: a w(…) aside before a /th/ frame word", () => {
  it("is an aside detail of the frame, and nothing is left unread", () => {
    const [reading, ...more] = readTurn(ab("zazozon vowurol w(zalazun vezuyol) thomam."), tables);
    assert.ok(reading && more.length === 0, "one reading");
    const may = reading.frames.find((f) => f.key === "overlay:may:stance");
    assert.ok(may, "a MAY frame");
    assert.deepEqual((may.details ?? []).map((d) => `${d.kind} ${d.key} ${d.words.map((w) => w.raw).join(" ")}`), [ab("aside unit:writingSpan w(zalazun vezuyol)", "zalazun vezuyol")]);
    assert.equal(reading.unread.length, 0);
  });
});

describe("reader: a restrictor whose hook points back", () => {
  it("hosts the landmark pronoun of the latest time landmark, with its anaphor:landmark link", () => {
    const readings = readTurn(ab("zazozon vowurol halam blozulul. zawan vebal hurxal."), tables);
    const reading = readings[1];
    assert.ok(reading && readings.length === 2, "two readings");
    const restrictor = reading.frames.find((f) => f.key === "lexReading:restrictor");
    assert.ok(restrictor, "a restrictor frame");
    const hosted = restrictor.hosted;
    assert.ok(hosted?.kind === "pronoun", "a hosted pronoun");
    assert.equal(hosted.word.raw, ab("hurxal"));
    assert.ok(reading.links.some((l) => l.key === "anaphor:landmark" && l.words[0]?.raw === ab("hurxal")), "an anaphor:landmark link");
  });

  it("in a verb list's shared units, lists the /h/ word the join shares as its occasion (restrictors.md#only-when-never-hal)", () => {
    const [reading, ...more] = readTurn(ab("zazozon vowurol veruvol val herulal hal."), tables);
    assert.ok(reading && more.length === 0, "one reading");
    const restrictor = reading.frames.find((f) => f.key === "lexReading:restrictor");
    assert.deepEqual((restrictor?.occasions ?? []).map((d) => d.words.map((w) => w.raw).join(" ")), [ab("herulal")]);
    const verb = reading.claim.verb;
    assert.ok(verb?.kind === "list" && verb.sharedDetails?.[0] === restrictor?.occasions?.[0], "the occasion is the verb list's shared detail");
    assert.equal(reading.unread.length, 0);
  });
});
