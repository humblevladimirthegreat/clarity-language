import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { loadDefaultTables } from "../../../src/parse/default-tables.ts";
import type { Answer, Direction } from "./ask.ts";
import type { GuessItem, Origin } from "./items.ts";
import { ENTRIES_PER_CALL, JUDGE_ROUNDS, mergeRounds, nearWords, oneLetterAway, planJudging, readJudging, scoreSaid, verdictOf, type Judged, type JudgeEntry } from "./judge.ts";
import { KNOWN_PAIRS } from "./known.ts";

const tables = loadDefaultTables();
const PROPOSED: Origin = { kind: "proposed", report: "a.md", row: "`vwuver`", rating: "strong", shortlist: false };
const TAUGHT: Origin = { kind: "taught", row: "r", anchor: "x.md#one", band: "beginner", wordKind: "v tag" };
const item = (from: Origin): GuessItem => ({ form: "vwuver", sentence: "zazozon valamal. zalazun vwuver.", english: "Azozon laughs. Alazun does so too.", meaning: "the secret gloss", spellings: ["vwuver", "vwuvel"], from });
const answer = (direction: Direction, reader: string, from: Origin = PROPOSED, said: Partial<Answer> = {}): Answer => ({ item: item(from), direction, reader, english: "Azozon laughs. Alazun laughs.", means: "laughs", sure: "a guess", wentBy: "", ...said });
const many = (n: number, from: Origin = PROPOSED) => Array.from({ length: n }, (_, i) => answer("read", "read-1", { ...from, row: `r${i}` } as Origin));
const near = () => [{ word: "hwuver", gloss: "h-choice" }];

describe("a word given for a gap", () => {
  const said = (word: string) => scoreSaid(answer("say", "say-1", PROPOSED, { word }), tables);
  it("is right in any of the item's spellings, another way when the parser accepts it there, and else wrong", () => {
    assert.deepEqual(["vwuver", "vwuvel.".replace(/^v/, "V"), "vowurol", "qqq", ""].map((w) => said(w).outcome), ["right", "right", "another way", "wrong", "wrong"]);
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

  it("judges a reading by what its reader took the form for, and a known pair by its whole sentences", () => {
    const [call] = planJudging([answer("read", "read-1"), answer("memory", "memory")], near);
    const [task, ...entries] = call!.prompt.split(/^### \d+$/m);
    assert.match(task!, /With square brackets\*\*, only the asked part counts/);
    assert.match(task!, /Without square brackets\*\*, the whole sentence counts/);
    assert.equal(entries.length, call!.entries.length);
    call!.entries.forEach((entry, i) => assert.equal(/^[a-z]\. .*\[.*\]$/m.test(entries[i]!), entry.kind !== "known", entries[i]));
    assert.ok(KNOWN_PAIRS.every((p) => !/[[\]]/.test(p.one + p.other)));
  });

  it("carries the known pairs, each once over a round's calls", () => {
    const calls = planJudging(many(40), near).filter((c) => c.reader === "judge");
    assert.equal(calls.length, 3);
    const pairs = calls.map((c) => c.entries.flatMap((e) => (e.kind === "known" ? [e.pair] : [])));
    assert.ok(pairs.every((p) => p.length === KNOWN_PAIRS.length / 3));
    assert.equal(new Set(pairs.flat()).size, KNOWN_PAIRS.length);
  });

  it("compares every reading once a round, in other company each time and never beside its own form", () => {
    const answers = [...many(40, TAUGHT), ...many(40, TAUGHT).map((a): Answer => ({ ...a, direction: "memory", reader: "memory" }))];
    const calls = planJudging(answers, near);
    const rounds = [...new Set(calls.map((c) => c.reader))].map((name) => calls.filter((c) => c.reader === name).map((c) => c.entries.flatMap((e) => (e.kind === "known" ? [] : [e]))));
    assert.equal(rounds.length, JUDGE_ROUNDS);
    for (const round of rounds) {
      assert.equal(new Set(round.flat()).size, 80);
      assert.ok(round.every((call) => call.length <= ENTRIES_PER_CALL && new Set(call.map((e) => e.item.from.row)).size === call.length));
    }
    const beside = (round: JudgeEntry[][], e: JudgeEntry) => round.find((call) => call.includes(e))!.filter((o) => o !== e);
    for (const e of rounds[0]!.flat()) {
      const first = beside(rounds[0]!, e);
      for (const later of rounds.slice(1)) assert.ok(beside(later, e).filter((o) => first.includes(o)).length <= first.length / 2);
    }
  });

  it("is asked anew each round when one call holds everything", () => {
    const calls = planJudging([answer("read", "read-1")], near);
    assert.deepEqual(calls.map((c) => c.reader), ["judge", "judge-2", "judge-3"]);
  });

  it("refuses a reply that leaves a reading out or names a word it was not given", () => {
    const [call] = planJudging([answer("read", "read-1")], near, []);
    const reply = (answers: object[]) => () => readJudging(call!, { text: "", structured: { answers } });
    assert.throws(reply([]), /number 1, reading a: 0 answers/);
    assert.throws(reply([{ n: 1, reading: "a", verdict: "word", word: "vowurol", group: "" }]), /`vowurol` is not one of its words/);
    assert.deepEqual(reply([{ n: 1, reading: "a.", verdict: "word", word: "`hwuver`", group: "" }])()[0]!.judged, [{ verdict: "word", word: "hwuver" }]);
  });
});

const same: Judged = { verdict: "same" };
const word = (w: string): Judged => ({ verdict: "word", word: w });
const other = (group: string): Judged => ({ verdict: "different", group });

describe("the rounds put together", () => {
  const entry: JudgeEntry = { kind: "read", item: item(PROPOSED), answers: [], near: [] };
  const merge = (...rounds: Judged[][]) => mergeRounds(rounds.map((judged) => ({ entry, judged })))[0]!;
  it("give each reading the answer of most rounds, and say how many gave it", () => {
    const got = merge([same, word("a"), same], [other("x"), word("a"), same], [same, word("b"), same]);
    assert.deepEqual([got.judged, got.agreed, got.rounds], [[same, word("a"), same], [2, 2, 3], 3]);
  });
  it("count a reading with no such answer as different, and alone", () => {
    const got = merge([same, other("x")], [word("a"), other("x")], [other("x"), other("x")]);
    assert.deepEqual([got.agreed, got.judged.map((j) => j.verdict)], [[1, 3], ["different", "different"]]);
    assert.deepEqual(verdictOf(got.judged), { kind: "split" });
  });
  it("group two readings that most rounds grouped, whatever each round called the group", () => {
    const got = merge([other("x"), other("x"), other("y")], [other("sit"), other("sit"), other("sit")], [other("p"), other("q"), other("r")]);
    assert.deepEqual(verdictOf(got.judged), { kind: "another", readings: [0, 1] });
    assert.deepEqual(verdictOf(merge([other("x"), other("y")], [other("y"), other("x")], [other("x"), other("y")]).judged), { kind: "split" });
  });
});

describe("a form's verdict", () => {
  it("needs more than half of the readers", () => {
    assert.deepEqual(verdictOf([same, other("x"), same]), { kind: "guessed" });
    assert.deepEqual(verdictOf([same, word("hwuver"), word("hwuver")]), { kind: "mistaken", word: "hwuver" });
    assert.deepEqual(verdictOf([other("x"), same, other("x")]), { kind: "another", readings: [0, 2] });
    for (const split of [[same, other("x"), other("y")], [word("a"), word("b"), other("x")], [same, other("x")]]) assert.deepEqual(verdictOf(split), { kind: "split" });
  });
});
