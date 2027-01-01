/**
 * The Inspect page's search over a pasted passage (docs/meta/structural-search.md#where-it-runs): the worked example as
 * one pasted text, the clause each match marks, and a text that does not parse listed under *Not read*. Then the
 * grammar's examples as passages (#corpus): one per distinct text, citing every place; and the plain result.
 */
import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { loadDefaultTables } from "../parse/default-tables.js";
import { inspectText } from "../parse/inspect.js";
import { examplePassages, matchWords, passageOf, shownResult, spanIndexes, type ExampleSpan, type PassageWord } from "./passage.js";
import { search } from "./search.js";
import { ab } from "../ageben-marks.js";

const tables = loadDefaultTables();

// 1. Alazun paid Azozon yesterday. 2. Azozon says Ahelan never paid her. 3. If Ozemon pays her, Azozon will leave.
// 4. I heard that Alazun paid her twice. 5. Azozon paid Alazun.
const text = [
  ab("zalazun thevum blazurom grubal bazozon varal."),
  ab("zahelan thebam blazozon bazozor varal hal."),
  ab("zazozon vudurul thohem blarl zozemon bazozor varal."),
  ab("zalazun thebam bazozor varal hradol."),
  ab("zazozon balazun varal."),
].join(" ");

/** The words a match marks, as the inspector's tokens at their positions spell them, and as the match spells them. */
function marked(words: readonly PassageWord[]): string {
  const raw = new Map<number, string>();
  for (const token of inspectText(text, tables).tokens) if (token.kind === "word" && token.word.at !== undefined) raw.set(token.word.at, token.raw);
  const shown = words.map((w) => w.raw).join(" ");
  assert.equal(words.map((w) => raw.get(w.at)).join(" "), shown);
  return shown;
}

describe("structural search: a pasted passage", () => {
  const r = search(ab("yel zar bazozon varal."), [passageOf("inspect", text, tables)], { tables });

  it("gives the worked example's headings and answers from one pasted text", () => {
    const rows = r.headings.flatMap((g) => g.matches.map((m) => [g.heading.title, m.answer.map((a) => a.text).join(", "), m.sentence]));
    assert.deepEqual(rows, [
      ["Asserted", ab("alazun"), 1],
      ["Asserted", ab("alazun"), 4],
      [ab("Denied, told by azozon", "azozon"), ab("ahelan"), 2],
      ["Supposed", ab("ozemon"), 3],
    ]);
    assert.equal(r.notRead.length, 0);
  });

  it("marks the matched clause's own words: the dependent alone for *if*, the whole sentence for a say word", () => {
    const [supposed] = r.headings.find((g) => g.heading.title === "Supposed")!.matches;
    assert.equal(marked(matchWords(supposed!)), ab("zozemon bazozor varal"));
    const [denied] = r.headings.find((g) => g.heading.title === ab("Denied, told by azozon", "azozon"))!.matches;
    assert.equal(marked(matchWords(denied!)), ab("zahelan thebam blazozon bazozor varal hal"));
  });

  it("lists a text that does not parse under Not read, with no match", () => {
    const bad = search(ab("yel zar bazozon varal."), [passageOf("inspect", ab("zalazun qqq varal.", "zalazun", "varal"), tables)], { tables });
    assert.equal(bad.any, false);
    assert.deepEqual(bad.notRead.map((n) => n.text), [ab("zalazun qqq varal.", "zalazun", "varal")]);
  });
});

describe("structural search: examples that share a text", () => {
  const span = (page: string, spanText: string): ExampleSpan => ({ page, anchor: "a", section: "A", text: spanText });
  const paid = ab("zalazun bazozon varal.");
  const bad = ab("zalazun qqq varal.", "zalazun", "varal");
  const passages = examplePassages([span("one.md", paid), span("two.md", bad), span("three.md", paid), span("four.md", bad)], tables);

  it("makes one passage per distinct text, its id naming every place", () => {
    assert.deepEqual(passages.map((p) => spanIndexes(p.id)), [[0, 2], [1, 3]]);
  });

  it("matches a text in several places once, citing each place, and lists an unread one once", () => {
    const r = search(ab("yel zar bazozon varal."), passages, { tables });
    assert.deepEqual(r.headings.flatMap((g) => g.matches.map((m) => spanIndexes(m.passage))), [[0, 2]]);
    assert.deepEqual(r.notRead.map((n) => spanIndexes(n.passage)), [[1, 3]]);
  });
});

describe("structural search: the plain result", () => {
  const r = search(ab("yel zar bazozon varal."), [passageOf("inspect", text, tables)], { tables });
  const shown = shownResult(r);

  it("holds what the page shows of each match", () => {
    const denied = shown.headings.find((g) => g.title === ab("Denied, told by azozon", "azozon"))!.matches;
    assert.deepEqual(denied.map(({ words, ...rest }) => ({ ...rest, clause: words.map((w) => w.raw).join(" ") })), [
      { passage: "inspect", sentence: 2, answer: [ab("ahelan")], steps: [ab("told by azozon", "azozon"), "denied"], labels: [ab("by hearsay from azozon", "azozon"), "in force"], clause: ab("zahelan thebam blazozon bazozor varal hal") },
    ]);
  });

  it("crosses a worker boundary unchanged", () => {
    assert.deepEqual(structuredClone(shown), shown);
    assert.deepEqual(JSON.parse(JSON.stringify(shown)), shown);
  });
});
