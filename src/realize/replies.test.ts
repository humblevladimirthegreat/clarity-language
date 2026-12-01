/**
 * The realizer on short replies and blank answers (docs/meta/realizer.md#canonical-choices): a reply is written as the
 * parts it said, never as the clause the reader rebuilds (fill-ask-jobs.md#short-replies, questions.md#fill-ask).
 */
import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { loadDefaultTables } from "../parse/index.js";
import { readTurn } from "../round-trip/corpus.js";
import { tripEntry } from "../round-trip/round-trip.js";
import { project } from "./meaning.js";

const tables = loadDefaultTables();

/** A text's round trip: its verdict and the realized text's last sentence, the reply. */
function trip(text: string): { verdict: string; realized?: string } {
  const readings = readTurn(text, tables);
  const out = tripEntry({ ageben: text, source: "test", readings, meanings: project(readings, tables) }, tables);
  return { verdict: out.verdict, realized: out.realized && lastSentence(out.realized) };
}

/** A text's last sentence (`yel bar zahelan vowurol. bazozon.` → `bazozon.`). */
const lastSentence = (text: string): string => text.match(/[^.?!]+[.?!]?$/)![0]!.trim();

describe("realizer: short replies", () => {
  it("marks a reading that holds a term of the sentence before as a reply to it, and no other", () => {
    const [question, answer] = project(readTurn("yel bar zahelan vowurol. bazozon.", tables), tables);
    assert.equal(answer!.replyTo, question);
    assert.equal(question!.replyTo, undefined);
    const [, full] = project(readTurn("yel bar zahelan vowurol. zahelan vowurol bazozon.", tables), tables);
    assert.equal(full!.replyTo, undefined);
  });

  it("writes a blank answer as the words that fill the blanks", () => {
    for (const text of [
      "yel bar zahelan vowurol. bazozon.",
      "yel zar vowurol. zazozon zahelan zal.",
      "yel var zazozon. vowurol.",
      "yel zar dar vayebel. zazozon dodozel.",
      "yel zar vowurol. zazozon ewem zahelan.",
    ]) {
      assert.deepEqual(trip(text), { verdict: "ok", realized: lastSentence(text) }, text);
    }
  });

  it("writes a short reply as the words it said, a chain of replies each on its own", () => {
    for (const text of ["zodozer gelazem. gamezem.", "yel zahelan vowurol vul. har.", "yel zodozel gelazem. thomam.", "zazozon vowurol. zalazun.", "zazozon vowurol. har. hual."]) {
      assert.deepEqual(trip(text), { verdict: "ok", realized: lastSentence(text) }, text);
    }
  });

  it("writes a lone /w/ reply with the adjective it grades or restricts", () => {
    for (const [text, realized] of [
      ["zodozer welazem gelazem. wamezem.", "wamezem gelazem."],
      ["zazozon guzemel. wal.", "wal guzemel."],
    ] as [string, string][]) {
      assert.deepEqual(trip(text), { verdict: "ok", realized }, text);
    }
  });
});
