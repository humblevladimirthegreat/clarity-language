import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { loadDefaultTables } from "../../../src/parse/default-tables.ts";
import type { Answer, Direction } from "./ask.ts";
import type { GuessItem, Origin } from "./items.ts";
import { nearWords, oneLetterAway, planJudging, readJudging, scoreSaid, verdictOf, type Judged } from "./judge.ts";
import { KNOWN_PAIRS } from "./known.ts";

const tables = loadDefaultTables();
const PROPOSED: Origin = { kind: "proposed", report: "a.md", row: "`vwuver`", rating: "strong", shortlist: false };
const TAUGHT: Origin = { kind: "taught", row: "r", anchor: "x.md#one", band: "beginner", wordKind: "v tag" };
const item = (from: Origin): GuessItem => ({ form: "vwuver", sentence: "zazozon valamal. zalazun vwuver.", english: "Azozon laughs. Alazun does so too.", meaning: "the secret gloss", spellings: ["vwuver", "vwuvel"], from });
const answer = (direction: Direction, reader: string, from: Origin = PROPOSED, said: Partial<Answer> = {}): Answer => ({ item: item(from), direction, reader, english: "Azozon laughs. Alazun laughs.", means: "laughs", sure: "a guess", wentBy: "", ...said });
const near = () => [{ word: "hwuver", gloss: "h-choice" }];

describe("a word given for a gap", () => {
  const said = (word: string) => scoreSaid(answer("say", "say-1", PROPOSED, { word }), tables);
  it("is right in any of the item's spellings, another way when the parser accepts it there, and else wrong", () => {
    assert.deepEqual(["vwuver", "Vwuvel.", "vowurol", "qqq", ""].map((w) => said(w).outcome), ["right", "right", "another way", "wrong", "wrong"]);
    assert.match(said("vowurol").gloss!, /walk/);
  });
});

describe("the accepted words near a form", () => {
  it("are one letter away, `th` being one, and parse with a known root", () => {
    assert.ok(oneLetterAway("thal").includes("al") && oneLetterAway("thal").includes("bal"));
    assert.ok(!oneLetterAway("thal").some((w) => w === "thal" || w === "hal" + "l"));
    assert.deepEqual(nearWords("vwuver", tables).map((w) => w.word), ["hwuver"]);
  });
});

describe("a judging call", () => {
  it("never says whether a form is taught, which form it is, or that a pair is known", () => {
    const prompt = (from: Origin) => planJudging([answer("read", "read-1", from), answer("read", "read-2", from)], near)[0]!.prompt;
    assert.equal(prompt(TAUGHT), prompt(PROPOSED));
    const [call] = planJudging([answer("read", "read-1", TAUGHT), answer("memory", "memory", TAUGHT), answer("say", "say-1", TAUGHT)], near);
    assert.doesNotMatch(call!.system + call!.prompt, /taught|teaches a|proposed|unassigned|audit|known|memory|summar|section|vwuver|secret gloss|a\.md|x\.md/i);
    assert.deepEqual(call!.entries.flatMap((e) => (e.kind === "known" ? [] : [e.kind])), ["read", "memory"]);
  });

  it("carries the known pairs, each once over a run's calls", () => {
    const many = Array.from({ length: 40 }, (_, i) => answer("read", "read-1", { ...PROPOSED, row: `r${i}` } as Origin));
    const calls = planJudging(many, near);
    assert.equal(calls.length, 3);
    const pairs = calls.map((c) => c.entries.flatMap((e) => (e.kind === "known" ? [e.pair] : [])));
    assert.ok(pairs.every((p) => p.length === KNOWN_PAIRS.length / 3));
    assert.equal(new Set(pairs.flat()).size, KNOWN_PAIRS.length);
  });

  it("refuses a reply that leaves a reading out or names a word it was not given", () => {
    const [call] = planJudging([answer("read", "read-1")], near, []);
    const reply = (answers: object[]) => () => readJudging(call!, { text: "", structured: { answers } });
    assert.throws(reply([]), /number 1, reading a: 0 answers/);
    assert.throws(reply([{ n: 1, reading: "a", verdict: "word", word: "vowurol", group: "" }]), /`vowurol` is not one of its words/);
    assert.deepEqual(reply([{ n: 1, reading: "a.", verdict: "word", word: "`hwuver`", group: "" }])()[0]!.judged, [{ verdict: "word", word: "hwuver" }]);
  });
});

describe("a form's verdict", () => {
  const same: Judged = { verdict: "same" };
  const word = (w: string): Judged => ({ verdict: "word", word: w });
  const other = (group: string): Judged => ({ verdict: "different", group });
  it("needs more than half of the readers", () => {
    assert.deepEqual(verdictOf([same, other("x"), same]), { kind: "guessed" });
    assert.deepEqual(verdictOf([same, word("hwuver"), word("hwuver")]), { kind: "mistaken", word: "hwuver" });
    assert.deepEqual(verdictOf([other("x"), same, other("x")]), { kind: "another", readings: [0, 2] });
    for (const split of [[same, other("x"), other("y")], [word("a"), word("b"), other("x")], [same, other("x")]]) assert.deepEqual(verdictOf(split), { kind: "split" });
  });
});
