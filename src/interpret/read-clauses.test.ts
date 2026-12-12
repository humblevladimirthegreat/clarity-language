import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { houseTables } from "../lint/practice-fixtures.js";
import { parse } from "../parse/index.js";
import { coverage } from "./coverage.js";
import { sameReadings } from "./equal.js";
import { readParse, readText } from "./read.js";
import type { Reading, Term } from "./types.js";

const tables = houseTables();

/** The sentence's clause list and the reading of its member at `i`. */
function clauses(text: string): { list: Extract<Term, { kind: "list" }>; member: (i: number) => Reading } {
  const list = readText(text, tables)[0]?.claim.clauses;
  assert.equal(list?.kind, "list");
  if (list?.kind !== "list") throw new Error("no clause list");
  return {
    list,
    member: (i) => {
      const term = list.members[i];
      if (term?.kind !== "clause") throw new Error(`member ${i} is not a clause`);
      return term.reading;
    },
  };
}

describe("clause-sequence.md#clause-sequence: `A xun B` reads as `A xan B vul`", () => {
  it("reads `xun` as the sequence and denies the next clause's verb", () => {
    const { list, member } = clauses("zazozon vehohel xun zazozor vowurol.");
    assert.equal(list.join?.raw, "xun");
    assert.deepEqual(list.values, { series: "a", ending: "n" });
    assert.equal(member(0).claim.verb?.kind, "thing");
    const verb = member(1).claim.verb;
    if (verb?.kind !== "list") throw new Error("the verb after xun is not denied");
    // The denial is the clause list's `xun` read again: no join word, and a frame with no words (one place for `xun`).
    assert.deepEqual([verb.join, verb.parts.map((p) => p.join)], [undefined, [undefined]]);
    assert.deepEqual(verb.values, { series: "u", ending: "l" });
    assert.deepEqual(
      verb.members.map((m) => (m.kind === "thing" ? m.head.raw : m.kind)),
      ["vowurol"],
    );
    assert.deepEqual(
      verb.frames?.map((f) => [f.key, f.values, f.words.length]),
      [["joinSeries:u", { series: "u", ending: "l" }, 0]],
    );
  });

  it("places `xun` once: the clause list's join, not the denial's too", () => {
    for (const text of ["zazozon vehohel xun zazozor vowurol.", "zazozon vehohel xun zalazun gonumuthal."]) {
      const result = parse(text, tables);
      const cover = coverage(result, readParse(result));
      assert.deepEqual([cover.missing, cover.doubled], [[], []], text);
    }
  });

  it("gives a verbless member an empty denial, as `zalazun gonumuthal vul.` reads", () => {
    const verb = clauses("zazozon vehohel xun zalazun gonumuthal.").member(1).claim.verb;
    if (verb?.kind !== "list") throw new Error("the member after xun is not denied");
    assert.deepEqual([verb.members.length, verb.values], [0, { series: "u", ending: "l" }]);
  });

  it("leaves other clause joins as they were", () => {
    const { list, member } = clauses("zazozon vehohel xan zazozor vowurol.");
    assert.deepEqual(list.values, { series: "a", ending: "n" });
    assert.equal(member(1).claim.verb?.kind, "thing");
  });
});

describe("interpreter.md#equal-readings: a join word read with other values compares as the word they spell", () => {
  const verdict = (a: string, b: string): string => sameReadings(a, b, tables).verdict;

  it("matches `A xun B` against `A xan B vul`", () => {
    assert.equal(verdict("zazozon vehohel xun zazozor vowurol.", "zazozon vehohel xan zazozor vowurol vul."), "same");
  });

  it("tells `A xun B` from `A xan B`", () => {
    assert.equal(verdict("zazozon vehohel xun zazozor vowurol.", "zazozon vehohel xan zazozor vowurol."), "different");
  });

  it("leaves a verbless member unequal: a predicate after `xun`, a detail before `vul`", () => {
    assert.equal(verdict("zazozon vehohel xun zalazun gonumuthal.", "zazozon vehohel xan zalazun gonumuthal vul."), "different");
  });
});

describe("sentence-linkers.md#continue-x: a sentence-initial `xan` or `xun` reads as `xevewom`", () => {
  it("links the sentence to the one before, and `xun` denies its verb as `vul` does", () => {
    const [, then] = readText("zazozon vehohel. xan zazozor vowurol.", tables);
    assert.deepEqual(then?.links.map((l) => [l.key, l.words.map((w) => w.raw)]), [["anaphor:content", ["zazozor"]], ["unit:linker", ["xan"]]]);
    assert.equal(then?.claim.verb?.kind, "thing");
    const [, not] = readText("zazozon vehohel. xun zazozor vowurol.", tables);
    const verb = not?.claim.verb;
    if (verb?.kind !== "list") throw new Error("the clause after a sentence-initial xun is not denied");
    assert.deepEqual([verb.values, verb.frames?.map((f) => [f.key, f.words.length])], [{ series: "u", ending: "l" }, [["joinSeries:u", 0]]]);
    const result = parse("zazozon vehohel. xun zazozor vowurol.", tables);
    const cover = coverage(result, readParse(result));
    assert.deepEqual([cover.missing, cover.doubled], [[], []]);
  });
});

describe("stand-in-roles.md#speech-act-verbs: a noun-letter -rn word and its content", () => {
  it("the sentence after the word fills its role", () => {
    for (const [text, role, word] of [
      ["gagugom zarn zalazun vehohel.", "z", "zarn"],
      ["zazozon vayebel darn zahelan vehohel.", "d", "darn"],
      ["zazozon vezuyol barn zalazun vehohel.", "b", "barn"],
      ["zazozon vayebel daorn zahelan vehohel.", "d", "daorn"],
      ["zazozon vayebel dorn vehohel.", "d", "dorn"],
    ] as const) {
      const [reading] = readText(text, tables);
      const term = reading!.claim.roles[role];
      assert.equal(term?.kind, "clause", text);
      const link = reading!.links.find((l) => l.kind === "standIn")!;
      assert.equal(link.key, "lexReading:standInNamed", text);
      assert.equal(link.words[0]!.raw, word, text);
      assert.equal(link.to, `${reading!.id}/d`, text);
      assert.deepEqual(reading!.unread, [], text);
    }
    // With no sentence after it, the word is a term of its own and its link points nowhere.
    const [bare] = readText("zazozon vayebel darn.", tables);
    assert.equal(bare!.claim.roles.d?.kind, "pronoun");
    assert.equal(bare!.links.find((l) => l.kind === "standIn")!.to, undefined);
  });
});

describe("scope-islands.md#clause-groups: an island of clauses is a group on the right", () => {
  it("reads `A xan { B xel C }` as A and then (B or C), as a left group reads", () => {
    const { list, member } = clauses("zazozon vehohel xan { zalazun vowurol xel zahelan veruvol }.");
    assert.equal(list.join?.raw, "xan");
    assert.equal(member(0).claim.verb?.kind, "thing");
    const group = list.members[1];
    assert.ok(group?.kind === "list", "the island is the list's second member, a clause list");
    assert.equal(group.join?.raw, "xel");
    assert.deepEqual(group.members.map((m) => m.kind), ["clause", "clause"]);
  });
  it("leaves the clauses without braces grouped on the left", () => {
    const { list } = clauses("zazozon vehohel xan zalazun vowurol xel zahelan veruvol.");
    assert.equal(list.join?.raw, "xel");
    assert.equal(list.members[0]?.kind, "list");
  });
});
