/**
 * Every part of a unit is read, wherever the unit stands (docs/meta/interpreter.md#every-part): the sentences whose
 * words the reader once dropped, one per place, and the table that names each field.
 */
import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { parse } from "../parse/index.js";
import type { HUnit, LexWord } from "../parse/types.js";
import { coverage } from "./coverage.js";
import { noMeaning, readBy, readParts, type PartReaders } from "./read-parts.js";
import { allReadings, readParse } from "./read.js";
import { tables } from "./read-test-helpers.js";
import type { Detail, Reading, Term } from "./types.js";

/** Each unread entry of a text's readings, as its word and reason. */
const unreads = (readings: Reading[]): string[] => allReadings(readings).flatMap((r) => r.unread.map((u) => `${u.word?.raw} ${u.reason}`));

/** The readings of `text`, once every word of it has a place; `left` names the words whose place has no meaning for them. */
function read(text: string, left: string[] = []): Reading[] {
  const parsed = parse(text, tables);
  const readings = readParse(parsed, { tables });
  assert.deepEqual(coverage(parsed, readings).missing.map((entry) => entry.word.raw), [], text);
  assert.deepEqual(unreads(readings), left.map((word) => `${word} noRow`), text);
  return readings;
}

/** A detail as its words, then what it hosts and what is on it, in brackets. */
const said = (d: Detail): string => [d.words.map((w) => w.raw).join(" "), ...(d.hosted ? [`<${heard(d.hosted)}>`] : []), ...(d.details ?? []).map((x) => `(${said(x)})`)].join(" ").trim();

/** A term as its word, then the details on it. */
function heard(t: Term | undefined): string {
  if (!t || t.kind === "clause") return "-";
  if (t.kind === "list") return [t.join?.raw, ...t.members.map(heard), ...(t.sharedDetails ?? []).map((d) => `${d.values["role"]} ${said(d)}`)].join(" ");
  return [t.kind === "thing" ? t.head.raw : t.word.raw, ...(t.details ?? []).map((d) => `[${said(d)}]`)].join(" ");
}

describe("the words on a cite", () => {
  it("a `/ɡ/` word after a cite is its detail, as a noun's is", () => {
    assert.equal(heard(read("zalazun d[odoze] gamezem varuyol.")[0]!.claim.roles.object), "d[odoze] [gamezem]");
  });

  it("a `gl-` word before a cite is its detail, with the `bl-` word it hosts", () => {
    assert.equal(heard(read("glegol blabezul z[odoze] gamezem.")[0]!.claim.roles.subject), "z[odoze] [glegol <blabezul>]");
  });
});

describe("the words after a list a word hosts", () => {
  const hosted = (text: string): string => heard(read(text)[0]!.claim.predicate[0]);

  it("after a join on -r alone the adjectives are SHARED, as after `zar` in a role", () => {
    assert.equal(hosted("zodozel gonumul blar gelazem."), "gonumul [gonumul <blar distribute gelazem>]");
    assert.equal(hosted("zerulal gebem blur gahum blugalal."), "gebem [gebem <blur ordinary gahum <blugalal>>]");
    assert.equal(heard(read("zar gelazem vowurol.")[0]!.claim.roles.subject), "zar distribute gelazem");
  });

  it("a number after a hosted join is SHARED too", () => {
    assert.equal(hosted("zodozel gewem blar gragel."), "gewem [gewem <blar distribute gragel>]");
    const plan = read("zuwen thagom blazurom blual grabal vudurul.")[0]!.frames.find((f) => f.family === "intention");
    assert.equal(heard(plan?.hosted), "blual blazurom kind grabal");
  });
});

describe("the table of a unit's parts", () => {
  const nothing = (): void => {};

  it("gives each part to its reader, in the order the table names them, and skips the ones the unit lacks", () => {
    const seen: string[] = [];
    const unit: { a: number; b?: string; c: string } = { a: 0, c: "x" };
    readParts(unit, { c: (c) => seen.push(`c ${c}`), a: (a) => seen.push(`a ${a}`), b: () => seen.push("b") });
    assert.deepEqual(seen, ["c x", "a 0"]);
  });

  it("does not type check when a place leaves out a field, an optional one too", () => {
    type Grown = HUnit & { extra?: LexWord };
    const named: PartReaders<HUnit> = { word: nothing, modifiers: nothing, hosted: nothing, closes: nothing };
    // @ts-expect-error: the place does not name `extra`
    const missed: PartReaders<Grown> = named;
    assert.ok(missed);
  });

  it("`noMeaning` leaves an unread entry on each word of the part, and `readBy` none", () => {
    const readings = read("zazozon vowurol.");
    const { verb } = readings[0]!.claim;
    const here = { reading: readings[0]! } as unknown as Parameters<typeof noMeaning>[0];
    readBy("the test")(verb);
    assert.deepEqual(unreads(readings), []);
    noMeaning(here)(verb?.kind === "thing" && verb.head);
    assert.deepEqual(unreads(readings), ["vowurol noRow"]);
  });
});
