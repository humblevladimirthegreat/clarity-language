import assert from "node:assert/strict";
import { mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { describe, it } from "node:test";

import { memberText } from "../../../src/forms/set-jobs.ts";
import { loadDefaultTables } from "../../../src/parse/default-tables.ts";
import { recordedCaller, type CallRecord } from "../fresh-reader.ts";
import { batches, buildPrompt, contextOf, GAP, holdsForm, LeakError, planCalls, readAnswers, rootLines, staleMarks, type ReaderCall } from "./ask.ts";
import { itemSource, type GuessItem } from "./items.ts";
import { ab } from "../../../src/ageben-marks.js";

const tables = loadDefaultTables();
const base = { english: ab("Azozon laughs. Alazun does so too.", "Azozon", "Alazun"), meaning: "does so too" };
const proposed = (form: string, report: string): GuessItem => ({ ...base, form, sentence: ab(`zazozon valamal. zalazun ${form}.`), spellings: [form], from: { kind: "proposed", report, row: `\`${form}\``, rating: "strong", shortlist: false } });
const elsewhere = (form: string, report: string, section: string): GuessItem => {
  const item = proposed(form, report);
  return { ...item, from: { ...item.from, taughtElsewhere: section } as GuessItem["from"] };
};
const taught = (form: string, anchor: string): GuessItem => ({ ...base, form, sentence: ab(`zazozon valamal. zalazun ${form}.`), spellings: [form], from: { kind: "taught", row: "r", anchor, band: "beginner", wordKind: "v content" } });
const MIXED = [proposed(ab("vwuver"), "a.md"), proposed(ab("gwuger"), "a.md"), proposed(ab("gwudel"), "b.md"), taught(ab("valamar"), "x.md#one"), taught(ab("vezuver"), "x.md#one"), taught(ab("vowuror"), "x.md#two")];
const plan = (items: readonly GuessItem[], context = "The summaries.") => planCalls(items, { readers: 3, tables, context: () => context });

describe("a reader's prompt", () => {
  it("is refused when its summaries hold the form, naming the item", () => {
    const item = proposed(ab("vwuver"), "a.md");
    assert.throws(() => buildPrompt("read", [item], ab("Say `vwuver` for *does so too*."), tables), (e) => e instanceof LeakError && ab(/a\.md `vwuver`/).test(e.message));
    assert.equal(holdsForm(ab("`vwuverx` and `avwuver`"), ab("vwuver")), false);
    const { calls, asked, withheld } = plan([item, proposed(ab("gwudel"), "b.md")], ab("Say `vwuver`."));
    assert.deepEqual([withheld.map((i) => i.form), asked.map((i) => i.form)], [[ab("vwuver")], [ab("gwudel")]]);
    assert.ok(calls.every((c) => !c.items.includes(item)));
  });

  it("asks about a marked form that its summaries hold, and still withholds an unmarked one", () => {
    const marked = elsewhere(ab("vwuver"), "a.md", "x.md#one");
    const { calls, asked, withheld } = plan([marked, proposed(ab("gwuger"), "b.md"), proposed(ab("gwudel"), "c.md")], ab("Say `vwuver` or `gwuger`."));
    assert.deepEqual([asked.map((i) => i.form), withheld.map((i) => i.form)], [[ab("vwuver"), ab("gwudel")], [ab("gwuger")]]);
    assert.equal(calls.filter((c) => c.items.includes(marked)).length, 6);
    const [read, say] = (["read", "say"] as const).map((d) => calls.find((c) => c.direction === d)!.prompt);
    assert.equal(read!.split("You may have met this form before").length, 2, "said of the marked form alone");
    assert.ok(read!.includes(ab("Say `vwuver` or `gwuger`.")) && !say!.includes("You may have met this form before"));
  });

  it("is refused for Ageben alone, not for English spelled like the form or for a part of a word", () => {
    // The form by its job, and so the English word spelled like it, whichever hook the tree spells so.
    const on = memberText("parser.HOOK_EXTRA_NOUN", "forNamed");
    const held = [`Say \`${on}\` for *as the saying goes*.`, ab(`\`zalazun valom. ${on} zohaham.\``), `a pair \`\`${on}\`\``, ab(`    form ${on} / en = as-said | job asSaid | set overlay.saying`, "en")];
    const not = [`${on} grammar words, \`a\` ${on} *b*`, `the ending \`…${on}\``, `the front \`${on}…\``, `\`a-${on}\``, ab(`    form hewem = ${on} | job ${on} | set overlay.${on}`, "hewem"), `    form ${on} the page, \`a\` = *b*`, "it won't `x"];
    assert.deepEqual([...held, ...not].map((t) => holdsForm(t, on)), [...held.map(() => true), ...not.map(() => false)]);
    assert.equal(holdsForm(`a stray \` mark\nthen \`${on}\`, later`, on), true, "marks are paired line by line");
  });

  it("asks about a form whose letters the site's summaries hold only as English, and withholds one that a row line alone names", () => {
    const on = proposed(ab("on"), "a.md");
    assert.match(contextOf(on), /\bon\b/);
    assert.equal(holdsForm(contextOf(on), ab("on")), false);
    assert.equal(holdsForm(contextOf(on), ab("gahum")), true);
  });

  it("names a mark whose section is gone or holds its form no more", () => {
    const at = "speech-moves.md#speech-act-statement-question-command";
    assert.deepEqual(staleMarks([elsewhere(ab("yol"), "a.md", at), proposed(ab("vwuver"), "a.md")]), []);
    assert.deepEqual(staleMarks([elsewhere(ab("vwuver"), "a.md", at), elsewhere(ab("yol"), "b.md", "speech-moves.md#gone"), elsewhere(ab("yol"), "c.md", "gone.md#one")]), [
      ab(`a.md \`vwuver\`: marked as taught in ${at}, which doesn't hold \`vwuver\``),
      ab("b.md `yol`: marked as taught in speech-moves.md#gone, which is no section"),
      ab("c.md `yol`: marked as taught in gone.md#one, which is no section"),
    ]);
  });

  it("never says whether a form is taught, in any direction", () => {
    for (const { prompt, system } of plan(MIXED).calls) assert.doesNotMatch(system + prompt, /taught|proposed|propos|unassigned|audit|new form|strong|possible|x\.md|a\.md/i);
    const task = (item: GuessItem) => buildPrompt("read", [{ ...item, form: ab("valamar"), sentence: ab("zalazun valamar.") }], "S.", tables);
    assert.equal(task(MIXED[0]!), task(MIXED[3]!));
  });

  it("hides the form when it is to be said, and gives the roots' English but no name's", () => {
    const prompt = buildPrompt("say", [proposed(ab("vwuver"), "a.md")], "S.", tables);
    assert.ok(prompt.includes(ab(`zazozon valamal. zalazun ${GAP}.`)) && !prompt.includes(ab("vwuver")));
    assert.deepEqual(rootLines(ab("zazozon vowurol thagom."), tables), ["owuro: walk"]);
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
    assert.deepEqual(memory.flatMap((c) => c.items.map((i) => i.form)).sort(), [ab("valamar"), ab("vezuver"), ab("vowuror")]);
    assert.ok(memory.every((c) => !c.prompt.includes("The summaries.")));
  });

  it("stop a taught form's summaries before the section that teaches it", () => {
    const early = contextOf(taught(ab("yel"), "speech-moves.md#speech-act-statement-question-command"));
    assert.ok(early.length > 0 && early.length < contextOf(proposed(ab("vwuver"), "a.md")).length);
    assert.equal(holdsForm(early, ab("yel")), false);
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
  const call: ReaderCall = plan([proposed(ab("vwuver"), "a.md")]).calls.find((c) => c.direction === "say")!;
  it("gives an answer for each item", () => {
    const [a] = readAnswers(call, { text: "", structured: { answers: [{ n: 1, word: ab("`vwuver`."), sure: "a guess", went_by: "the pointer" }] } });
    assert.deepEqual([a!.word, a!.sure, a!.reader], [ab("vwuver"), "a guess", "say-1"]);
  });
  it("is refused when it leaves one out", () => {
    assert.throws(() => readAnswers(call, { text: "", structured: { answers: [] } }), /0 answers to number 1/);
  });
});
