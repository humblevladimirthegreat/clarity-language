import assert from "node:assert/strict";
import { mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { describe, it } from "node:test";

import { loadDefaultTables } from "../../../src/parse/default-tables.ts";
import { recordedCaller, type CallRecord } from "../fresh-reader.ts";
import { batches, buildPrompt, contextOf, GAP, holdsForm, LeakError, planCalls, readAnswers, rootLines, type ReaderCall } from "./ask.ts";
import { itemSource, type GuessItem } from "./items.ts";

const tables = loadDefaultTables();
const base = { english: "Azozon laughs. Alazun does so too.", meaning: "does so too" };
const proposed = (form: string, report: string): GuessItem => ({ ...base, form, sentence: `zazozon valamal. zalazun ${form}.`, spellings: [form], from: { kind: "proposed", report, row: `\`${form}\``, rating: "strong", shortlist: false } });
const taught = (form: string, anchor: string): GuessItem => ({ ...base, form, sentence: `zazozon valamal. zalazun ${form}.`, spellings: [form], from: { kind: "taught", row: "r", anchor, band: "beginner", wordKind: "v content" } });
const MIXED = [proposed("vwuver", "a.md"), proposed("gwuger", "a.md"), proposed("gwudel", "b.md"), taught("valamar", "x.md#one"), taught("vezuver", "x.md#one"), taught("vowuror", "x.md#two")];
const plan = (items: readonly GuessItem[], context = "The summaries.") => planCalls(items, { readers: 3, tables, context: () => context });

describe("a reader's prompt", () => {
  it("is refused when its summaries hold the form, naming the item", () => {
    const item = proposed("vwuver", "a.md");
    assert.throws(() => buildPrompt("read", [item], "Say `vwuver` for *does so too*.", tables), (e) => e instanceof LeakError && /a\.md `vwuver`/.test(e.message));
    assert.equal(holdsForm("`vwuverx` and `avwuver`", "vwuver"), false);
    const { calls, asked, withheld } = plan([item, proposed("gwudel", "b.md")], "Say vwuver.");
    assert.deepEqual([withheld.map((i) => i.form), asked.map((i) => i.form)], [["vwuver"], ["gwudel"]]);
    assert.ok(calls.every((c) => !c.items.includes(item)));
  });

  it("never says whether a form is taught, in any direction", () => {
    for (const { prompt, system } of plan(MIXED).calls) assert.doesNotMatch(system + prompt, /taught|proposed|propos|unassigned|audit|new form|strong|possible|x\.md|a\.md/i);
    const task = (item: GuessItem) => buildPrompt("read", [{ ...item, form: "valamar", sentence: "zalazun valamar." }], "S.", tables);
    assert.equal(task(MIXED[0]!), task(MIXED[3]!));
  });

  it("hides the form when it is to be said, and gives the roots' English but no name's", () => {
    const prompt = buildPrompt("say", [proposed("vwuver", "a.md")], "S.", tables);
    assert.ok(prompt.includes(`zazozon valamal. zalazun ${GAP}.`) && !prompt.includes("vwuver"));
    assert.deepEqual(rootLines("zazozon vowurol thagom.", tables), ["owuro: walk"]);
  });
});

describe("the calls", () => {
  it("hold no two forms of one section or report", () => {
    const { calls } = plan(MIXED);
    for (const c of calls) assert.equal(new Set(c.items.map(itemSource)).size, c.items.length);
    assert.equal(calls.filter((c) => c.direction === "read").length, 3 * batches(MIXED).length);
  });

  it("ask three readers each way, none both ways, and each taught form once with no summaries", () => {
    const { calls } = plan(MIXED);
    for (const item of MIXED) assert.deepEqual(calls.filter((c) => c.items.includes(item) && c.direction !== "memory").map((c) => c.reader), ["read-1", "read-2", "read-3", "say-1", "say-2", "say-3"]);
    const memory = calls.filter((c) => c.direction === "memory");
    assert.deepEqual(memory.flatMap((c) => c.items.map((i) => i.form)).sort(), ["valamar", "vezuver", "vowuror"]);
    assert.ok(memory.every((c) => !c.prompt.includes("The summaries.")));
  });

  it("stop a taught form's summaries before the section that teaches it", () => {
    const early = contextOf(taught("yel", "speech-moves.md#speech-act-statement-question-command"));
    assert.ok(early.length > 0 && early.length < contextOf(proposed("vwuver", "a.md")).length);
    assert.equal(holdsForm(early, "yel"), false);
  });

  it("give each reader a reply of its own, and none a second time", async () => {
    const dir = mkdtempSync(join(tmpdir(), "guess-"));
    try {
      let made = 0;
      const calls: CallRecord[] = [];
      const answer = async () => ({ text: `reply ${++made}`, model: "m", cost: 1, tokens: { input: 0, cacheRead: 0, cacheWrite: 0, output: 0 } });
      const ask = async (reader: string) => (await recordedCaller(answer, "m", join(dir, "replies.jsonl"), calls, false, reader)("s", "p", {})).text;
      assert.deepEqual([await ask("read-1"), await ask("read-2"), await ask("read-1")], ["reply 1", "reply 2", "reply 1"]);
      assert.deepEqual(calls.map((c) => c.cached), [false, false, true]);
    } finally {
      rmSync(dir, { recursive: true });
    }
  });
});

describe("a reader's reply", () => {
  const call: ReaderCall = plan([proposed("vwuver", "a.md")]).calls.find((c) => c.direction === "say")!;
  it("gives an answer for each item", () => {
    const [a] = readAnswers(call, { text: "", structured: { answers: [{ n: 1, word: "`vwuver`.", sure: "a guess", went_by: "the pointer" }] } });
    assert.deepEqual([a!.word, a!.sure, a!.reader], ["vwuver", "a guess", "say-1"]);
  });
  it("is refused when it leaves one out", () => {
    assert.throws(() => readAnswers(call, { text: "", structured: { answers: [] } }), /0 answers to number 1/);
  });
});
