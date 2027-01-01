/** The word test's split (scripts/lib/word-test-shard.ts); a fork that throws is tested in shares.test.ts. */
import assert from "node:assert/strict";
import { test } from "node:test";

import { runWordTest, sentenceTester, wordTestProblems, type TestSentence } from "../../src/interpret/word-test.js";
import { loadDefaultTables } from "../../src/parse/default-tables.js";
import { wordTestInShares } from "./word-test-shard.ts";
import { ab } from "../../src/ageben-marks.js";

const tables = loadDefaultTables();
/** `zul` for `zum` goes unnoticed in the denials; the second one repeats the first. */
const EXAMPLES: TestSentence[] = [
  { file: "a.md", text: ab("zazozon vowurol.") },
  { file: "a.md", text: ab("zazozon zalazun zul vowurol.") },
  { file: "b.md", text: ab("zazozon zalazun zul vowurol.") },
  { file: "b.md", text: ab("zazozon zalazun zam vowurol.") },
  { file: "b.md", text: ab("zalazun zahelan zul vowurol.") },
];

test("an unnoticed word of any share is reported, in the sentences' order, as one process reports it", async () => {
  const whole = runWordTest(EXAMPLES, tables);
  const problems = wordTestProblems(whole.unnoticed, [], [], tables);
  assert.ok(problems.some((line) => line.startsWith(ab("a.md: zazozon zalazun zul", "zazozon zalazun zul"))) && problems.some((line) => line.startsWith(ab("b.md: zalazun zahelan zul", "zalazun zahelan zul"))), problems.join("\n"));
  for (const jobs of [2, 3, 9]) {
    const shares: TestSentence[][] = [];
    // `structuredClone` as the message between the processes copies a result.
    const split = await wordTestInShares(EXAMPLES, jobs, async (share) => (shares.push(share), structuredClone(share.map(sentenceTester(tables)))));
    assert.deepEqual(split, whole);
    assert.deepEqual(wordTestProblems(split.unnoticed, [], [], tables), problems);
    assert.equal(shares.length, Math.min(jobs, 4));
  }
});

test("a share that fails fails the run", async () => {
  await assert.rejects(wordTestInShares(EXAMPLES, 2, async ([first]) => {
    if (first!.text === EXAMPLES[1]!.text) throw new Error("broken");
    return [];
  }), /broken/);
});
