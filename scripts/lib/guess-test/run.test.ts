import assert from "node:assert/strict";
import { mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { after, describe, it } from "node:test";

import { loadDefaultTables } from "../../../src/parse/default-tables.ts";
import type { CallRecord } from "../fresh-reader.ts";
import type { CompleteResult } from "../models/provider.ts";
import { planCalls } from "./ask.ts";
import type { GuessItem, Origin } from "./items.ts";
import { JUDGE_ROUNDS, planJudging } from "./judge.ts";
import { formResults, reportLines, resultJson } from "./report.ts";
import { askJudge, askReaders, expectedJudging, fewAtOnce, isRecorded, recordedAsk, scoreAll } from "./run.ts";
import { ab } from "../../../src/ageben-marks.js";

const tables = loadDefaultTables();
const dir = mkdtempSync(join(tmpdir(), "guess-run-"));
after(() => rmSync(dir, { recursive: true }));
const file = join(dir, "replies.jsonl");

const proposed = (report: string, rating: "strong" | "weak"): Origin => ({ kind: "proposed", report, row: "r", rating, shortlist: true });
const elsewhere: Origin = { kind: "proposed", report: "f.md", row: "r", rating: "strong", shortlist: true, taughtElsewhere: "y.md#two" };
const taught = (row: string, anchor: string): Origin => ({ kind: "taught", row, anchor, band: "beginner", wordKind: "v content" });
const item = (form: string, from: Origin): GuessItem => ({ form, sentence: ab(`zalazun ${form}.`), english: `The English of ${form}.`, meaning: `meaning of ${form}`, spellings: [form], from });
const ITEMS = [
  item(ab("vwuver"), proposed("a.md", "strong")),
  item(ab("gwuger"), proposed("b.md", "strong")),
  item(ab("gwudel"), proposed("c.md", "weak")),
  item(ab("vaorn"), proposed("d.md", "weak")),
  item(ab("yol"), elsewhere),
  item(ab("valamal"), taught("one", "x.md#one")),
  item(ab("vezuvel"), taught("two", "x.md#two")),
  item(ab("vehohel"), taught("three", "x.md#three")),
];
/** What the three readers and the one with no summaries say of each form: `=` its meaning, `W` the near word's, else a meaning of their own. */
const SAID: Record<string, [string, string, string, string?]> = {
  [ab("vwuver")]: ["=", "=", "sits"], [ab("gwuger")]: ["W", "W", "="], [ab("gwudel")]: ["sings", "sings", "="], [ab("vaorn")]: ["=", "sings", "sits"], [ab("yol")]: ["=", "=", "sits"],
  [ab("valamal")]: ["=", "=", "=", "sits"], [ab("vezuvel")]: ["=", "=", "=", "="], [ab("vehohel")]: ["W", "=", "runs", "runs"],
};
const WORDS: Record<string, string> = { "say-1": "=", "say-2": ab("vowurol"), "say-3": "blorp" };

const plan = planCalls(ITEMS, { readers: 3, tables, context: () => ab("The summaries say `yol`.") });
const near = () => [{ word: ab("hwuver"), gloss: "h-choice" }];
const readerOf = new Map<string, string[]>();
for (const c of plan.calls) readerOf.set(c.prompt, [...(readerOf.get(c.prompt) ?? []), c.reader]);
const structured = (answers: object[]): CompleteResult => ({ text: "", structured: { answers }, model: "m", cost: 0.5, tokens: { input: 0, cacheRead: 0, cacheWrite: 0, output: 0 } });

/** The recorded replies of a whole run: the readers', then the judge's. */
async function run(calls: CallRecord[], made: { n: number }) {
  const readerReply = async (_: string, prompt: string) => {
    made.n++;
    const reader = readerOf.get(prompt)!.shift()!;
    const call = plan.calls.find((c) => c.prompt === prompt && c.reader === reader)!;
    const at = reader === "memory" ? 3 : Number(reader.at(-1)) - 1;
    return structured(call.items.map((i, n) => {
      const guess = SAID[i.form]![at]!;
      const own = { n: n + 1, sure: "a guess", went_by: "the root" };
      return call.direction === "say" ? { ...own, word: WORDS[reader] === "=" ? i.form : WORDS[reader] } : { ...own, english: guess, form_means: `it ${guess}` };
    }));
  };
  const setup = { model: "m", file, calls, retry: <T>(once: (n: number) => Promise<T>) => once(1) };
  const answers = await askReaders(plan.calls, recordedAsk({ ...setup, call: readerReply }));
  const judging = planJudging(answers, near);
  const judged = await askJudge(judging, recordedAsk({
    ...setup,
    call: async (_, prompt) => {
      made.n++;
      const asked = judging.find((c) => c.prompt === prompt)!;
      return structured(asked.entries.flatMap((e, n) => {
        const one = (guess: string, k: number) => ({ n: n + 1, reading: "abc"[k], verdict: guess === "=" ? "same" : guess === "W" ? "word" : "different", word: guess === "W" ? ab("hwuver") : "", group: guess === "=" || guess === "W" ? "" : guess });
        // The judge misses one known pair: *Walk!* and *Don't walk.* are different.
        if (e.kind === "known") return [one(e.pair.same || e.pair.one === "Walk!" ? "=" : "other", 0)];
        // In its second round the judge takes the first reading of `vaorn` for another meaning.
        return e.answers.map((a, k) => one(asked.reader === "judge-2" && e.item.form === ab("vaorn") && k === 0 ? "runs" : a.english!, k));
      }));
    },
  }));
  return { answers, judged, results: formResults(judged, scoreAll(answers, tables)) };
}

describe("a run from recorded replies", async () => {
  const calls: CallRecord[] = [];
  const made = { n: 0 };
  const { judged, results } = await run(calls, made);
  const first = made.n;
  const report = reportLines({ title: "Guess test", judged, results, withheld: [item(ab("yul"), proposed("e.md", "strong"))], notes: ["Readers: m."] });
  const text = report.join("\n");
  const section = (heading: string) => text.split(`## ${heading}\n`)[1]!.split("\n## ")[0]!;

  it("gives each form its verdict", () => {
    assert.deepEqual(results.map((r) => [r.item.form, r.verdict.kind]), [
      [ab("vwuver"), "guessed"], [ab("gwuger"), "mistaken"], [ab("gwudel"), "another"], [ab("vaorn"), "split"], [ab("yol"), "guessed"], [ab("valamal"), "guessed"], [ab("vezuvel"), "guessed"], [ab("vehohel"), "split"],
    ]);
    const verdicts = section("The forms by verdict");
    assert.match(verdicts, ab(/`gwuger` .*mistaken for `hwuver`/));
    assert.match(verdicts, ab(/`gwudel` .*another meaning: \*it sings\*, \*it sings\* \| 1 of 3 \| 1 of 3 \| c\.md, weak/));
    assert.match(verdicts, ab(/`vaorn` .*split: \*it =\*, \*it sings\*, \*it sits\*/));
  });

  it("opens with the known pairs that the judge got wrong", () => {
    assert.ok(text.indexOf("## The judge's known pairs") < text.indexOf("## The share guessed"));
    assert.match(section("The judge's known pairs"), /1 of 24 \(4%\) wrong\.\n\n- \*Walk!\* and \*Don't walk\.\* .*: different, judged the same/);
  });

  it("says how many verdicts the judge changed between rounds, and which", () => {
    assert.match(section("The judge's known pairs"), /changed its verdict between rounds on 1 of 27 \(4%\) of the readings/);
    assert.match(section("What each reader said"), /read-1, same in 2 of 3 rounds: \*=\*/);
    assert.deepEqual(resultJson(results[3]!, 4).readings.map((x) => [x.agreed, x.rounds]), [[2, 3], [3, 3], [3, 3]]);
  });

  it("leaves a taught form known from memory out of the bar, and lists it", () => {
    assert.match(section("The share guessed"), /\| taught \| 1 of 2 \(50%\) \| 4 of 6/);
    assert.match(section("The share guessed"), /\| proposed, weak \| 0 of 2 \(0%\)/);
    assert.match(section("Taught forms known from memory"), ab(/`vezuvel`/));
    assert.doesNotMatch(section("The forms by verdict"), ab(/`vezuvel`/));
    assert.match(section("Taught forms that were not guessed"), ab(/`vehohel`/));
  });

  it("reports a form whose word is taught elsewhere apart, with its section, and in no share", () => {
    const part = section("Forms whose word is taught elsewhere");
    assert.match(part, /Guessed: 1 of 1 \(100%\)\./);
    assert.match(part, ab(/\| `yol` \| meaning of yol \| guessed \| 2 of 3 \| 1 of 3 \| f\.md, strong \| y\.md#two \|/, "yol"));
    assert.match(section("The share guessed"), /\| proposed, strong \| 1 of 2 \(50%\)/);
    assert.doesNotMatch(section("The forms by verdict"), ab(/`yol`/));
    assert.match(section("What each reader said"), ab(/### `yol` \(f\.md, strong\)/));
    assert.equal(resultJson(results[4]!, 5).taughtElsewhere, "y.md#two");
    assert.ok(!("taughtElsewhere" in resultJson(results[0]!, 1)));
  });

  it("scores the words, and lists an accepted one as another way to say it", () => {
    assert.deepEqual(results[0]!.said.map((s) => s.outcome), ["right", "another way", "wrong"]);
    assert.match(section("Another way to say it"), ab(/`vowurol` for `vwuver`/));
    assert.match(section("Forms not asked"), ab(/`yul`/));
    assert.match(section("What each reader said"), /read-3, different: \*sits\* The form: \*it sits\* \(a guess; went by: the root\)/);
  });

  it("gives each result as JSON under the number its heading has, and numbers no heading unasked", () => {
    const numbered = reportLines({ title: "Guess test", judged, results, withheld: [], notes: [], numbered: true });
    const json = results.map((r, i) => resultJson(r, i + 1));
    for (const r of json) assert.ok(numbered.some((l) => l.startsWith(`### ${r.n}. \`${r.form}\` (${r.source}, `)), r.form);
    assert.ok(report.includes(ab("### `gwuger` (b.md, strong)")));
    const { n, form, source, verdict, readings, said } = json[1]!;
    assert.deepEqual([n, form, source, verdict.kind], [2, ab("gwuger"), "b.md", "mistaken"]);
    assert.deepEqual([readings.map((x) => x.judged.verdict), said.map((s) => s.word)], [["word", "word", "same"], [ab("gwuger"), ab("vowurol"), "blorp"]]);
    assert.equal(json[6]!.memory?.known, true);
  });

  it("makes no call again when it is run again", async () => {
    await run(calls, made);
    assert.equal(made.n, first);
    assert.ok(plan.calls.every((c) => isRecorded(file, "m")(c, c.reader)));
    assert.ok(!isRecorded(file, "m")(plan.calls[0]!, "read-9"));
  });
});

describe("a call", () => {
  it("is made again on a malformed reply, which is never recorded", async () => {
    let n = 0;
    const calls: CallRecord[] = [];
    const twice = async <T>(once: (at: number) => Promise<T>): Promise<T> => once(1).catch(() => once(2));
    const ask = recordedAsk({ call: async () => structured([{ n: ++n }]), model: "m", file: join(dir, "bad.jsonl"), calls, retry: twice });
    const got = await ask({ system: "s", prompt: "p", schema: {} }, "read-1", (r) => {
      const at = (r.structured as { answers: { n: number }[] }).answers[0]!.n;
      if (at === 1) throw new Error("malformed");
      return at;
    });
    assert.deepEqual([got, calls.length], [2, 1]);
  });

  it("that fails starts no more, and lets those under way end", async () => {
    const ended: number[] = [];
    const one = async (n: number) => {
      if (n === 0) throw new Error("cut off");
      await new Promise((r) => setImmediate(r));
      ended.push(n);
    };
    await assert.rejects(fewAtOnce([0, 1, 2, 3, 4, 5], one, 3), /cut off/);
    assert.deepEqual(ended, [1, 2]);
  });

  it("runs beside as many others as it is told to", async () => {
    const most = async (atOnce?: number): Promise<number> => {
      let now = 0;
      let top = 0;
      const ask = async () => {
        top = Math.max(top, ++now);
        await new Promise((r) => setImmediate(r));
        now--;
        return [] as never;
      };
      await askReaders(Array.from({ length: 20 }, () => plan.calls[0]!), ask, atOnce);
      return top;
    };
    assert.deepEqual([await most(), await most(8)], [4, 8]);
  });

  it("of the judge can be estimated before any reader has answered", () => {
    const entries = expectedJudging(plan.calls, near).flatMap((c) => c.entries);
    assert.equal(entries.filter((e) => e.kind === "read").length, ITEMS.length * JUDGE_ROUNDS);
    assert.equal(entries.filter((e) => e.kind === "memory").length, 3 * JUDGE_ROUNDS);
  });
});
