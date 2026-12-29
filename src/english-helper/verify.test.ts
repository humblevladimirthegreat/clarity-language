import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { CLOSED } from "../closed-roots.js";
import { loadDefaultTables } from "../parse/default-tables.js";
import { loadPromptContext } from "../parse/llm-examples.js";
import { analyzeEnglish, type HelperData, type JobSuggestion, type RootSuggestion, type Slot } from "./analyze.js";
import { loadHelperData } from "./load.js";
import { onEnding } from "../forms/word-endings.js";
import { ENDING } from "../grammar/jobs.generated.js";
import { readsOrNoParse, verifyDraft } from "./verify.js";

// test-shard-group: english-helper-data

const tables = loadDefaultTables();
const data = loadHelperData();

const slotOf = (english: string, text: string): Slot =>
  analyzeEnglish(data, english)
    .clauses.flatMap((c) => c.slots)
    .find((s) => s.text === text)!;
const wordOf = (english: string, text: string) => slotOf(english, text).suggestions.find((s): s is RootSuggestion => s.kind === "lexicon" && !!s.word)!.word!;
const jobOf = (english: string, text: string, link: string) => slotOf(english, text).suggestions.find((s): s is JobSuggestion => s.kind === "job" && s.link === link)!;

describe("verifyDraft: someone else's stance", () => {
  const english = "Alazun wants to walk.";
  const held = jobOf(english, "wants to", "want-and-decide.md#whose-intention").phrase!.split(" / ")[0]!;
  const want = held.split(" ").pop()!;
  const subject = wordOf(english, "Alazun");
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
    const upset = "Alazun is upset.";
    const feeling = jobOf(upset, "upset", "say-reasons.md#sake-words").form;
    const draft = `${wordOf(upset, "Alazun")} ${feeling}.`;
    assert.deepEqual(verifyDraft(upset, draft, tables, data).missingHolder, [feeling.split(" ")[0]]);
  });
});

describe("verifyDraft: a helper bug", () => {
  it("throws a helper's TypeError instead of reporting it as the draft's parse error", () => {
    const english = "Alazun wants to walk.";
    const broken = { ...data, lexicon: { values: () => { throw new TypeError("stub helper bug"); } } } as unknown as HelperData;
    const draft = `${wordOf(english, "Alazun")} ${wordOf(english, "walk")}.`;
    assert.throws(() => verifyDraft(english, draft, tables, broken, analyzeEnglish(data, english)), TypeError);
  });

  it("still reports a draft the parser rejects as its error", () => {
    const out = verifyDraft("Alazun walks.", "xqq", tables);
    assert.deepEqual({ ...out, error: out.error!.length > 0 }, { english: "Alazun walks.", ageben: "xqq", error: true, unknown: [] });
  });

  it("reports a word the parse takes but the gloss cannot read as the draft's error", () => {
    assert.deepEqual(verifyDraft("Azozon walks.", "zazozon vowurom.", tables), {
      english: "Azozon walks.",
      ageben: "zazozon vowurom.",
      error: "unknown word: vowurom",
      unknown: [],
    });
  });
});

describe("readsOrNoParse", () => {
  const context = loadPromptContext(tables);

  it("gives a draft the reading refuses (no verb) a readError, not a prompt", () => {
    const out = readsOrNoParse("zazozon", tables, context);
    assert.ok("readError" in out, JSON.stringify(out).slice(0, 200));
  });

  it("throws a TypeError from the reading instead of scoring it as a no-parse", () => {
    const broken = new Proxy(tables, { get: () => { throw new TypeError("stub reading bug"); } });
    assert.throws(() => readsOrNoParse("zazozon geyel.", broken, context), TypeError);
  });

  it("gives a draft that reads its back-translation prompt", () => {
    const out = readsOrNoParse("zazozon geyel.", tables, context);
    assert.ok("prompt" in out && out.prompt.length > 0);
  });
});
