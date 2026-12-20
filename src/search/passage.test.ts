/**
 * The Inspect page's search over a pasted passage (docs/meta/structural-search.md#where-it-runs): the worked example as
 * one pasted text, the clause each match marks, and a text that does not parse listed under *Not read*.
 */
import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { loadDefaultTables } from "../parse/default-tables.js";
import { inspectText } from "../parse/inspect.js";
import { matchWords, passageOf, type PassageWord } from "./passage.js";
import { search } from "./search.js";

const tables = loadDefaultTables();

// 1. Alazun paid Azozon yesterday. 2. Azozon says Ahelan never paid her. 3. If Ozemon pays her, Azozon will leave.
// 4. I heard that Alazun paid her twice. 5. Azozon paid Alazun.
const text = [
  "zalazun thevum blazurom grubal bazozon varal.",
  "zahelan thebam blazozon bazozor varal hal.",
  "zazozon vudurul thohem blarl zozemon bazozor varal.",
  "zalazun thebam bazozor varal hradol.",
  "zazozon balazun varal.",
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
  const r = search("yel zar bazozon varal.", [passageOf("inspect", text, tables)], { tables });

  it("gives the worked example's headings and answers from one pasted text", () => {
    const rows = r.headings.flatMap((g) => g.matches.map((m) => [g.heading.title, m.answer.map((a) => a.text).join(", "), m.sentence]));
    assert.deepEqual(rows, [
      ["Asserted", "alazun", 1],
      ["Asserted", "alazun", 4],
      ["Denied, told by azozon", "ahelan", 2],
      ["Supposed", "ozemon", 3],
    ]);
    assert.equal(r.notRead.length, 0);
  });

  it("marks the matched clause's own words: the dependent alone for *if*, the whole sentence for a say word", () => {
    const [supposed] = r.headings.find((g) => g.heading.title === "Supposed")!.matches;
    assert.equal(marked(matchWords(supposed!)), "zozemon bazozor varal");
    const [denied] = r.headings.find((g) => g.heading.title === "Denied, told by azozon")!.matches;
    assert.equal(marked(matchWords(denied!)), "zahelan thebam blazozon bazozor varal hal");
  });

  it("lists a text that does not parse under Not read, with no match", () => {
    const bad = search("yel zar bazozon varal.", [passageOf("inspect", "zalazun qqq varal.", tables)], { tables });
    assert.equal(bad.any, false);
    assert.deepEqual(bad.notRead.map((n) => n.text), ["zalazun qqq varal."]);
  });
});
