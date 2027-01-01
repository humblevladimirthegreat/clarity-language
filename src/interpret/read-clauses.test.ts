import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { houseTables } from "../lint/practice-fixtures.js";
import { loadDefaultTables } from "../parse/default-tables.js";
import { parse } from "../parse/index.js";
import { coverage } from "./coverage.js";
import { sameReadings } from "./equal.js";
import { readParse, readText } from "./read.js";
import type { Reading, Term } from "./types.js";
import { claimRoleOfCode } from "./claim-roles.js";
import { ab } from "../ageben-marks.js";

const tables = houseTables();

/** The sentence's clause list and the reading of its member at `i`. */
function clauses(text: string): { list: Extract<Term, { kind: "list" }>; member: (i: number) => Reading } {
  const list = readText(text, tables)[0]?.claim.clauses;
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

describe(ab("clause-sequence.md#clause-sequence: `A xun B` reads as `A xan B vul`"), () => {
  it(ab("reads `xun` as the sequence and denies the next clause's verb"), () => {
    const { list, member } = clauses(ab("zazozon vehohel xun zazozor vowurol."));
    assert.deepEqual([list.join?.raw, list.values, member(0).claim.verb?.kind], [ab("xun"), { series: "and", ending: "named" }, "thing"]);
    const verb = member(1).claim.verb;
    if (verb?.kind !== "list") throw new Error(ab("the verb after xun is not denied", "xun"));
    // The denial is the clause list's `xun` read again: no join word, and a frame with no words (one place for `xun`).
    assert.deepEqual(
      [verb.join, verb.parts.map((p) => p.join), verb.values, verb.members.map((m) => (m.kind === "thing" ? m.head.raw : m.kind)), verb.frames?.map((f) => [f.key, f.values, f.words.length])],
      [undefined, [undefined], { series: "not", ending: "concrete" }, [ab("vowurol")], [["joinSeries:not", { series: "not", ending: "concrete" }, 0]]],
    );
  });

  it(ab("places `xun` once: the clause list's join, not the denial's too"), () => {
    for (const text of [ab("zazozon vehohel xun zazozor vowurol."), ab("zazozon vehohel xun zalazun gonumuthal.")]) {
      const result = parse(text, tables);
      const cover = coverage(result, readParse(result, { tables }));
      assert.deepEqual([cover.missing, cover.doubled], [[], []], text);
    }
  });

  it(ab("denies the `/ɡ/` word of a verbless member, as `zalazun gonumuthal gul.` does"), () => {
    const { verb, predicate } = clauses(ab("zazozon vehohel xun zalazun gonumuthal.")).member(1).claim;
    const [denied] = predicate;
    if (denied?.kind !== "list") throw new Error(ab("the member after xun is not denied", "xun"));
    assert.deepEqual([verb, denied.members.length, denied.values], [undefined, 1, { series: "not", ending: "concrete" }]);
  });

  it("leaves other clause joins as they were", () => {
    const { list, member } = clauses(ab("zazozon vehohel xan zazozor vowurol."));
    assert.deepEqual([list.values, member(1).claim.verb?.kind], [{ series: "and", ending: "named" }, "thing"]);
  });
});

describe("equal-readings.md#the-comparison: a join word read with other values compares as the word they spell", () => {
  it(ab("matches `A xun B` against `A xan B vul` only, and leaves a verbless member unequal"), () => {
    const rows: [a: string, b: string, verdict: string][] = [
      [ab("zazozon vehohel xun zazozor vowurol."), ab("zazozon vehohel xan zazozor vowurol vul."), "same"],
      [ab("zazozon vehohel xun zazozor vowurol."), ab("zazozon vehohel xan zazozor vowurol."), "different"],
      // A predicate after `xun`, a detail before `vul`.
      [ab("zazozon vehohel xun zalazun gonumuthal."), ab("zazozon vehohel xan zalazun gonumuthal vul."), "different"],
    ];
    assert.deepEqual(
      rows.map(([a, b]) => sameReadings(a, b, tables).verdict),
      rows.map(([, , verdict]) => verdict),
    );
  });
});

describe(ab("sentence-linkers.md#sentence-linkers: a sentence-initial `xan` or `xun` links as `xevewom` does"), () => {
  it(ab("links the sentence to the one before, and `xun` denies its verb as `vul` does"), () => {
    const [, then] = readText(ab("zazozon vehohel. xan zazozor vowurol."), tables);
    assert.deepEqual(
      [then?.links.map((l) => [l.key, l.words.map((w) => w.raw)]), then?.claim.verb?.kind],
      [[["anaphor:content", [ab("zazozor")]], ["unit:linker", [ab("xan")]]], "thing"],
    );
    const [, not] = readText(ab("zazozon vehohel. xun zazozor vowurol."), tables);
    const verb = not?.claim.verb;
    if (verb?.kind !== "list") throw new Error(ab("the clause after a sentence-initial xun is not denied", "xun"));
    assert.deepEqual([verb.values, verb.frames?.map((f) => [f.key, f.words.length])], [{ series: "not", ending: "concrete" }, [["joinSeries:not", 0]]]);
    const result = parse(ab("zazozon vehohel. xun zazozor vowurol."), tables);
    const cover = coverage(result, readParse(result, { tables }));
    assert.deepEqual([cover.missing, cover.doubled], [[], []]);
  });

  it("reads a join right after another linker or a topic word as one that opens the sentence", () => {
    const linkers = (text: string) => readText(text, tables).at(-1)!.links.filter((l) => l.kind === "linker").map((l) => l.words[0]!.raw);
    assert.deepEqual(linkers(ab("zazozon vehohel. xahom xan zazozor vowurol.")), [ab("xahom"), ab("xan")]);
    assert.deepEqual(linkers(ab("zazozon vehohel. xazozon xan zazozor vowurol.")), [ab("xazozon"), ab("xan")]);
    const denied = readText(ab("zazozon vehohel. xahom xun zazozor vowurol."), tables).at(-1)!;
    const verb = denied.claim.verb;
    if (verb?.kind !== "list") throw new Error(ab("the clause after `xahom xun` is not denied"));
    assert.deepEqual([verb.values, denied.unread], [{ series: "not", ending: "concrete" }, []]);
  });
});

describe(ab("stand-in-roles.md#speech-act-verbs: a noun-letter -rn word and its content", "-rn"), () => {
  it("the sentence after the word fills its role", () => {
    for (const [text, role, word] of [
      [ab("gagugom zarn zalazun vehohel."), "z", ab("zarn")],
      [ab("zazozon vayebel darn zahelan vehohel."), "d", ab("darn")],
      [ab("zazozon vezuyol barn zalazun vehohel."), "b", ab("barn")],
      [ab("zazozon vayebel daorn zahelan vehohel."), "d", ab("daorn")],
      [ab("zazozon vayebel dorn vehohel."), "d", ab("dorn")],
    ] as const) {
      const [reading] = readText(text, tables);
      const link = reading!.links.find((l) => l.kind === "standIn")!;
      assert.deepEqual(
        [reading!.claim.roles[claimRoleOfCode(role)]?.kind, link.key, link.words[0]!.raw, link.to, reading!.unread],
        ["clause", "lexReading:standInNamed", word, `${reading!.id}/d`, []],
        text,
      );
    }
    // With no sentence after it, the word is a term of its own and its link points nowhere.
    const [bare] = readText(ab("zazozon vayebel darn."), tables);
    assert.deepEqual([bare!.claim.roles.object?.kind, bare!.links.find((l) => l.kind === "standIn")!.to], ["pronoun", undefined]);
    // Before a period the next sentence is its content, through the link; so is a verb's (sentence-linkers.md#past-a-period).
    for (const text of [ab("zazozon vayebel darn. zahelan vehohel."), ab("zuwen vuorn. zahelan vehohel.")]) {
      const [host, next] = readText(text, tables);
      assert.deepEqual(host!.links.filter((l) => l.kind === "standIn").map((l) => [l.key, l.to]), [["lexReading:standInNamed", next!.id]], text);
    }
  });

  it("nests the sentence after a speech-act verb that a hook hosts on that verb, one place for the word", () => {
    for (const text of [ab("xual ul varn zazozon vowurol."), ab("zalazun vehohel ul varn zazozon vowurol.")]) {
      const [reading] = readText(text, tables);
      assert.deepEqual(reading!.claim.details.map((d) => d.key), ["hookJob:clause"], text);
      const verb = reading!.claim.details[0]!.hosted;
      if (verb?.kind !== "thing") throw new Error("the hook hosts no verb");
      assert.deepEqual([verb.head.raw, verb.details.map((d) => [d.key, d.content?.map((r) => r.claim.verb?.kind === "thing" && r.claim.verb.head.raw)])], [ab("varn"), [["slot:dependent", [ab("vowurol")]]]], text);
      const result = parse(text, tables);
      assert.deepEqual(coverage(result, readParse(result, { tables })).doubled, [], text);
    }
  });
});

describe(ab("dependents.md#dependent-clauses: a `/ɡ/` word right after `darl` describes its clause"), () => {
  it("lands on the clause term, its word read once, and the reading differs from the one without it", () => {
    // The house tables have no `gamahum`.
    const lexicon = loadDefaultTables();
    const text = ab("zazozon vayebel darl gamahum zalazun vowurol.");
    const [reading] = readText(text, lexicon);
    const d = reading!.claim.roles.object;
    if (d?.kind !== "clause") throw new Error("the stand-in's role is not its clause");
    assert.deepEqual([d.reading.id, d.details?.map((detail) => [detail.key, detail.words.map((w) => w.raw)])], [`${reading!.id}/d`, [["slot:adj", [ab("gamahum")]]]]);
    const result = parse(text, lexicon);
    const cover = coverage(result, readParse(result, { tables: lexicon }));
    assert.deepEqual([cover.missing, cover.doubled], [[], []]);
    assert.equal(sameReadings(text, ab("zazozon vayebel darl zalazun vowurol."), lexicon).verdict, "different");
  });
});

describe("scope-islands.md#clause-groups: an island of clauses is a group on the right", () => {
  it(ab("reads `A xan { B xel C }` as A and then (B or C), as a left group reads"), () => {
    const { list, member } = clauses(ab("zazozon vehohel xan { zalazun vowurol xel zahelan veruvol }."));
    const group = list.members[1];
    if (group?.kind !== "list") throw new Error("the island is not the list's second member, a clause list");
    assert.deepEqual(
      [list.join?.raw, member(0).claim.verb?.kind, group.join?.raw, group.members.map((m) => m.kind)],
      [ab("xan"), "thing", ab("xel"), ["clause", "clause"]],
    );
  });
  it("leaves the clauses without braces grouped on the left", () => {
    const { list } = clauses(ab("zazozon vehohel xan zalazun vowurol xel zahelan veruvol."));
    assert.deepEqual([list.join?.raw, list.members[0]?.kind], [ab("xel"), "list"]);
  });
});
