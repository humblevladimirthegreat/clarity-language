import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { bareGlossIndex, glossToAgeben } from "../parse/gloss-inverse.js";
import { parse } from "../parse/index.js";
import { loadDefaultTables } from "../parse/default-tables.js";
import type { ParseResult } from "../parse/types.js";
import { coverage, reportMisplaced } from "./coverage.js";
import { allReadings, readParse } from "./read.js";
import type { Frame, Reading } from "./types.js";
import { ab } from "../ageben-marks.js";

const tables = loadDefaultTables();
const index = bareGlossIndex(tables);

/** A sentence written as morph gloss: its parse and its readings. */
function read(gloss: string): { result: ParseResult; readings: Reading[] } {
  const result = parse(glossToAgeben(gloss, tables, index), tables);
  return { result, readings: readParse(result, { tables }) };
}

const raws = (entries: { word: { raw: string } }[]): string[] => entries.map((e) => e.word.raw);

describe("coverage: every word lands in exactly one place", () => {
  it("a plain clause: every word is placed once", () => {
    const { result, readings } = read(ab("z-Azozon | v-walk", "Azozon"));
    const cover = coverage(result, readings);
    assert.deepEqual([raws(cover.words), raws(cover.missing), raws(cover.doubled)], [[ab("zazozon"), ab("vowurol")], [], []]);
  });

  it("a dropped word is missing", () => {
    const { result, readings } = read(ab("z-Azozon | v-walk", "Azozon"));
    delete readings[0]!.claim.roles.subject;
    const cover = coverage(result, readings);
    assert.deepEqual(raws(cover.missing), [ab("zazozon")]);
  });

  it("the reader reports a word it has no place for as an unread word, which still counts as missing", () => {
    // No sentence is known to lose a word (read-parts.test.ts), so one is taken out of a reading by hand.
    const { result, readings } = read(ab("z-Azozon | v-walk", "Azozon"));
    delete readings[0]!.claim.roles.subject;
    reportMisplaced(result, readings);
    assert.deepEqual(readings[0]!.unread.map((u) => [u.word?.raw, u.reason]), [[ab("zazozon"), "dropped"]]);
    assert.deepEqual(raws(coverage(result, readings).missing), [ab("zazozon")]);
  });

  it("a word placed twice is doubled, with both places", () => {
    const { result, readings } = read(ab("z-Azozon | v-walk", "Azozon"));
    const claim = readings[0]!.claim;
    claim.predicate.push(claim.verb!);
    const cover = coverage(result, readings);
    assert.deepEqual(
      cover.doubled.map((d) => [d.word.raw, d.places.map((p) => p.place)]),
      [[ab("vowurol"), ["term:thing", "term:thing"]]],
    );
  });

  it("a binder copied into a later clause-join member is its word's earlier place, and the act word stays on the sentence", () => {
    const result = parse(ab("yel zual gwozeduyol veduyol xam zazozon gwozeduyol xan zalazun vudurul."), tables);
    const readings = readParse(result, { tables });
    const keys = (id: string): string[] => allReadings(readings).find((r) => r.id === id)!.frames.map((f) => f.key);
    assert.deepEqual(keys("t:0.0"), ["edge:force"], "the act word is the sentence's (joins.md#clause-joins)");
    assert.deepEqual(keys("t:0.0/m2"), ["joinSeries:everythingBut"], "the first member's binder reaches the last member, and no member holds the act word");
    const cover = coverage(result, readings);
    assert.deepEqual(raws(cover.missing), []);
    assert.deepEqual(raws(cover.doubled), []);
  });

  it("a second frame of the same word in one member is still doubled", () => {
    const result = parse(ab("zual gwozeduyol veduyol xam zazozon gwozeduyol."), tables);
    const readings = readParse(result, { tables });
    const last = allReadings(readings).find((r) => r.id === "t:0.0/m1")!;
    last.frames.push({ ...last.frames.find((f) => f.key === "joinSeries:everythingBut")! });
    const cover = coverage(result, readings);
    assert.deepEqual(raws(cover.doubled), [ab("zual")]);
  });

  it("a term that two hosts hold is one place: the word it is, and the frame that the same word is", () => {
    const texts = [
      // A blank and a join after a hook, and one as a number's hosted word: the list, and its binder.
      ab("zodozel om blar vowurol."),
      ab("zodozel grobawal blual vowurol."),
      // An *everything but* join after a rank join: one list that both words bind.
      ab("zazozon zuom zual vowurol."),
      // A cite before a lone join: the word that heads the new member, and the quote.
      ab("zazozon d[?azozon] der vezuyol."),
    ];
    for (const text of texts) {
      const result = parse(text, tables);
      const readings = readParse(result, { tables });
      const cover = coverage(result, readings);
      assert.deepEqual([raws(cover.missing), raws(cover.doubled), readings.flatMap((r) => r.unread)], [[], [], []], text);
    }
  });

  it("a word before a hook that covers the hook's landmark holds its binder, and the clause has none", () => {
    // A sake, an ability word and an occasion word reach the hook's phrase (in-clause-hooks.md#hook-w); a word that the
    // lexicon lacks reaches nothing, so its landmark binds over the clause.
    for (const [word, clause, inner] of [[ab("wawethumel"), 0, 1], [ab("wodaxam"), 0, 1], [ab("wal"), 0, 1], [ab("werulom"), 1, 0]] as const) {
      const result = parse(ab(`zazozon vowurol ${word} al blodozel.`), tables);
      const readings = readParse(result, { tables });
      const binders = (frames: Frame[] = []): number => frames.filter((f) => f.key === "slot:newMember").length;
      const hook = readings[0]!.claim.details.find((d) => d.key === "hookJob:extraNoun")!;
      assert.deepEqual([binders(readings[0]!.frames), binders(hook.frames?.flatMap((f) => f.inner ?? []))], [clause, inner], word);
      assert.deepEqual(raws(coverage(result, readings).doubled), [], word);
    }
  });

  it("a word that two parts of the reader read is reported as an unread word", () => {
    const { result, readings } = read(ab("z-Azozon | v-walk", "Azozon"));
    readings[0]!.claim.predicate.push(readings[0]!.claim.verb!);
    reportMisplaced(result, readings);
    assert.deepEqual(readings[0]!.unread.map((u) => [u.word?.raw, u.reason]), [[ab("vowurol"), "doubled"]]);
  });

  it("a holder seam on its stance is one word in two fixed slots: one place", () => {
    const { result, readings } = read(ab("z-Azozon | v-walk | th-not | th-MEMORY-Azozon", "Azozon"));
    // The holder over its stance by word shape.
    assert.deepEqual(
      readings[0]!.order.map((o) => `${o.kind} ${o.over.family}>${o.under.family}`),
      ["rule holder>polarity", "rule stance>polarity", "wordShape holder>stance"],
    );
    const cover = coverage(result, readings);
    assert.deepEqual(raws(cover.missing), []);
    assert.deepEqual(raws(cover.doubled), []);
  });
});
