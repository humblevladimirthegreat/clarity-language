import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { CLOSED } from "../closed-roots.js";
import { loadDefaultTables } from "../parse/default-tables.js";
import { loadPromptContext } from "../parse/llm-examples.js";
import { analyzeEnglish, type HelperData, type JobSuggestion, type RootSuggestion, type Slot } from "./analyze.js";
import { loadHelperData } from "./load.js";
import { onEnding } from "../forms/word-endings.js";
import { ENDING } from "../grammar/jobs.generated.js";
import { verifyDraft } from "./verify.js";
import { ab } from "../ageben-marks.js";

// test-shard-group: english-helper-data

const tables = loadDefaultTables();
const data = loadHelperData();
const concrete = (stem: string) => onEnding(stem, ENDING.concrete);
const abstract = (stem: string) => onEnding(stem, ENDING.abstract);

const slotOf = (english: string, text: string): Slot =>
  analyzeEnglish(data, english)
    .clauses.flatMap((c) => c.slots)
    .find((s) => s.text === text)!;
const wordOf = (english: string, text: string) => slotOf(english, text).suggestions.find((s): s is RootSuggestion => s.kind === "lexicon" && !!s.word)!.word!;
const jobOf = (english: string, text: string, link: string) => slotOf(english, text).suggestions.find((s): s is JobSuggestion => s.kind === "job" && s.link === link)!;

describe("verifyDraft: someone else's stance", () => {
  const english = ab("Alazun wants to walk.", "Alazun");
  const held = jobOf(english, "wants to", "want-and-decide.md#whose-intention").phrase!.split(" / ")[0]!;
  const want = held.split(" ").pop()!;
  const subject = wordOf(english, ab("Alazun", "Alazun"));
  const walk = wordOf(english, "walk");

  it("flags a bare WANT when someone else owns it", () => {
    assert.deepEqual(verifyDraft(english, `${subject} ${want} ${walk}.`, tables, data).missingHolder, [want]);
  });

  it("passes the same WANT after a holder", () => {
    assert.equal(verifyDraft(english, `${subject} ${held} ${walk}.`, tables, data).missingHolder, undefined);
  });

  it("passes a bare WANT when the speaker owns it", () => {
    assert.equal(verifyDraft("I want to walk.", `z${onEnding(CLOSED.microphone, ENDING.named)} ${want} ${walk}.`, tables, data).missingHolder, undefined);
  });

  it("flags a bare feeling when someone else has it", () => {
    const upset = ab("Alazun is upset.", "Alazun");
    const feeling = jobOf(upset, "upset", "say-reasons.md#sake-words").form;
    const draft = `${wordOf(upset, ab("Alazun", "Alazun"))} ${feeling}.`;
    assert.deepEqual(verifyDraft(upset, draft, tables, data).missingHolder, [feeling.split(" ")[0]]);
  });
});

describe("verifyDraft: a helper bug", () => {
  it("throws a helper's TypeError instead of reporting it as the draft's parse error", () => {
    const english = ab("Alazun wants to walk.", "Alazun");
    const broken = { ...data, lexicon: { values: () => { throw new TypeError("stub helper bug"); } } } as unknown as HelperData;
    const draft = `${wordOf(english, ab("Alazun", "Alazun"))} ${wordOf(english, "walk")}.`;
    assert.throws(() => verifyDraft(english, draft, tables, broken, analyzeEnglish(data, english)), TypeError);
  });

  it("still reports a draft the parser rejects as its error", () => {
    const out = verifyDraft(ab("Alazun walks.", "Alazun"), "xqq", tables);
    assert.deepEqual({ ...out, error: out.error!.length > 0 }, { english: ab("Alazun walks.", "Alazun"), ageben: "xqq", error: true, unknown: [] });
  });

  it("reports a word the parse takes but the gloss cannot read as the draft's error", () => {
    assert.deepEqual(verifyDraft(ab("Azozon walks.", "Azozon"), ab("zazozon vowurom."), tables), {
      english: ab("Azozon walks.", "Azozon"),
      ageben: ab("zazozon vowurom."),
      error: ab("unknown word: vowurom", "vowurom"),
      unknown: [],
    });
  });
});

describe("verifyDraft: a draft beside its English", () => {
  const { index } = loadPromptContext(tables);

  it("passes a doc sentence and reports a broken one", () => {
    const doc = index.find((p) => p.note == null && !p.ageben.includes("<"))!;
    const ok = verifyDraft(doc.sentence, doc.ageben, tables);
    assert.deepEqual([ok.error, ok.gloss], [undefined, doc.gloss]);
    const broken = verifyDraft(doc.sentence, `${doc.ageben.replace(/\.$/, "")}q.`, tables);
    assert.ok(broken.error);
  });

  it("lines up each word's sense with the English word that suggested its root", () => {
    const rootOf = (english: string, word: string, tier: string) =>
      analyzeEnglish(data, english)
        .clauses.flatMap((c) => c.slots)
        .find((s) => s.text === word)!
        .suggestions.find((s): s is RootSuggestion => s.kind === "lexicon" && s.tier === tier)!.form;
    const cat = rootOf("The cat sleeps.", "cat", "root");
    const sleep = rootOf("The cat sleeps.", "sleeps", "root");
    const right = verifyDraft("The cat sleeps.", `${concrete(`z${cat}`)} ${concrete(`v${sleep}`)}.`, tables, data);
    assert.deepEqual(right.words!.map((w) => [w.side, w.english, w.check]), [
      ["concrete", "cat", undefined],
      ["concrete", "sleeps", undefined],
    ]);
    const flipped = verifyDraft("The cat sleeps.", `${abstract(`z${cat}`)} ${concrete(`v${sleep}`)}.`, tables, data);
    assert.equal(flipped.words![0]!.check, "other-side");
    const lucky = rootOf("I am lucky.", "lucky", "alias");
    // A one-word draft is a phrase: with a period, a lone verbless body is a short reply (fill-ask-jobs.md#short-replies).
    const alias = verifyDraft("I am lucky.", concrete(`g${lucky}`), tables, data);
    assert.equal(alias.words![0]!.check, "alias");
  });

  it("checks the ending when a live compound's part agrees but the word's own English named the other side", () => {
    // *stop* also suggests a live compound built on *wheel*, whose parts carry no side.
    const english = "Pressure is what makes the wheel stop.";
    const wheel = analyzeEnglish(data, english)
      .clauses.flatMap((c) => c.slots)
      .find((s) => s.text === "wheel")!
      .suggestions.find((s): s is RootSuggestion => s.kind === "lexicon" && s.tier === "root")!.form;
    // One word with no end mark, a phrase: with a period it would be a short reply with nothing to answer.
    assert.deepEqual(
      [concrete, abstract].map((on) => verifyDraft(english, on(`z${wheel}`), tables, data).words![0]!.check),
      [undefined, "other-side"],
    );
  });
});
