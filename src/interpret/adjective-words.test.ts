/** What a word right before an adjective does to what the adjective says (adjective-words.ts): each case is a log, then questions with the answer the word's page gives. */
import assert from "node:assert/strict";
import { before, describe, it } from "node:test";

import { ab } from "../ageben-marks.js";
import { loadDefaultTables } from "../parse/default-tables.js";
import { buildLog, readQuestion } from "./log.js";
import type { SolveVerdict } from "./solve-browser.js";
import { follows } from "./solve-questions.js";
import { warmSolver } from "./solve-warm.js";
import { translate } from "./translate.js";

before(warmSolver);

const tables = loadDefaultTables();
const logOf = (text: string) => buildLog([{ speaker: "a", at: 0, text }], tables);

/** Holds a sentence to be read whole, and each question about it to its answer. */
async function answers(text: string, questions: Readonly<Record<string, SolveVerdict>>): Promise<void> {
  const log = logOf(text);
  assert.deepEqual(translate(log, { lexicon: tables }).left, [], text);
  for (const [q, want] of Object.entries(questions)) assert.equal((await follows(log, readQuestion(log, q, tables)[0]!, { lexicon: tables })).verdict, want, `${text} ? ${q}`);
}

/** The word a sentence is left out for. */
const leftFor = (text: string): string[] => translate(logOf(text), { lexicon: tables }).left.map((l) => `${l.reason} ${l.key}`);

describe("adjective words: on a noun's adjective", () => {
  const sees = (words: string): string => ab(`zazozon dogozel ${words} vayebel.`);

  it("what is still so is so, and a question with the word asks for it (already-still-yet.md#stage-of-change)", async () => {
    await answers(sees(ab("wawum guzemel")), { [sees(ab("guzemel"))]: "yes", [sees(ab("wawum guzemel"))]: "yes", [sees(ab("wavem guzemel"))]: "unknown" });
    await answers(sees(ab("guzemel")), { [sees(ab("wawum guzemel"))]: "unknown" });
  });

  it("what is no longer so, or can be so, does not say the adjective, and the rest stands", async () => {
    for (const word of [ab("wuvum"), ab("welom"), ab("wodaxam")]) await answers(sees(`${word} ${ab("guzemel")}`), { [sees(ab("guzemel"))]: "unknown", [ab("zazozon dogozel vayebel.")]: "yes", [sees(`${word} ${ab("guzemel")}`)]: "yes" });
  });

  it("a channel, RESIDUE and CAUSE keep the adjective, and a question with the word asks for it (mood-on-one-adjective.md#mood-on-adjective)", async () => {
    for (const word of [ab("wevum"), ab("wugem"), ab("wubom"), ab("weyom"), ab("wanam"), ab("webam"), ab("wabem"), ab("waram"), ab("wewom")])
      await answers(sees(`${word} ${ab("guzemel")}`), { [sees(ab("guzemel"))]: "yes", [sees(`${word} ${ab("guzemel")}`)]: "yes", [sees(ab("welam guzemel"))]: "unknown" });
    await answers(sees(ab("wevum guzemel")), { [sees(ab("wugem guzemel"))]: "unknown", [sees(ab("wevul guzemel"))]: "unknown" });
    await answers(sees(ab("wevul guzemel")), { [sees(ab("wevum guzemel"))]: "yes" });
    await answers(sees(ab("guzemel")), { [sees(ab("wevum guzemel"))]: "unknown" });
  });

  it("MAY, NOTIONAL and FORMER leave the adjective open, and the rest stands", async () => {
    for (const word of [ab("womam"), ab("womal"), ab("womar"), ab("wohevem womam"), ab("weyum"), ab("weyur"), ab("weyul"), ab("welam")])
      await answers(sees(`${word} ${ab("guzemel")}`), { [sees(ab("guzemel"))]: "unknown", [ab("zazozon dogozel vayebel.")]: "yes", [sees(`${word} ${ab("guzemel")}`)]: "yes" });
  });

  it("*always* keeps the adjective, and *never* and *only when* do not (restrictors.md#on-the-following-adjective-w)", async () => {
    await answers(ab("zodozel wal guzemel veruvol."), { [ab("zodozel veruvol.")]: "yes", [ab("zodozel guzemel veruvol.")]: "unknown", [ab("zodozel wal guzemel veruvol.")]: "yes" });
    await answers(sees(ab("wual guzemel")), { [sees(ab("guzemel"))]: "yes", [sees(ab("wal guzemel"))]: "unknown" });
    await answers(sees(ab("werulal wal guzemel")), { [sees(ab("guzemel"))]: "unknown", [sees(ab("wal guzemel"))]: "unknown", [sees(ab("werulal wal guzemel"))]: "yes" });
    await answers(sees(ab("werulal wanurul wal guzemel")), { [sees(ab("werulal wal guzemel"))]: "unknown" });
  });

  it("a word with no entry leaves the sentence out, never the word alone", () => {
    assert.deepEqual(leftFor(sees(ab("wevum wuvum guzemel"))), ["noRow slot:adj"]);
    for (const word of [ab("war"), ab("wer"), ab("wur"), ab("wamezem wal")]) assert.deepEqual(leftFor(sees(`${word} ${ab("guzemel")}`)), ["noRow slot:adj"], word);
  });
});

describe("adjective words: on an adjective a sentence says of someone", () => {
  const plain = ab("zazozon guzemel.");

  it("a degree word is part of what is said, and the adjective holds beside it (very-and-slightly.md#grading-a-quality)", async () => {
    for (const word of [ab("wamezem"), ab("welazem"), ab("wuhuram"), ab("wemem"), ab("wagom")]) await answers(`${ab("zazozon")} ${word} ${ab("guzemel.")}`, { [plain]: "yes", [`${ab("zazozon")} ${word} ${ab("guzemel.")}`]: "yes", [ab("zazozon wadowem guzemel.")]: "unknown" });
    await answers(ab("zazozon waburom guzemel."), { [plain]: "unknown" });
    await answers(ab("zalazun hewem blazozon vemowul. zazozon wewer guzemel."), { [plain]: "unknown" });
  });

  it("*not very* leaves the adjective open, and so does *very* in a condition that only the adjective meets", async () => {
    await answers(ab("zazozon welazem guzemel gul."), { [plain]: "unknown", [ab("zazozon welazem guzemel.")]: "no" });
    await answers(ab("zalazun vehohel thohem blarl zazozon welazem guzemel. zazozon guzemel."), { [ab("zalazun vehohel.")]: "unknown" });
    await answers(ab("zalazun vehohel thohem blarl zazozon guzemel. zazozon welazem guzemel."), { [ab("zalazun vehohel.")]: "yes" });
  });

  it("a word on one of a list is about that one, and a question with it alone finds it", async () => {
    const listed = (word: string): string => `${ab("zazozon")} ${word} ${ab("guzemel gelazem gal.")}`;
    const alone = (word: string): string => `${ab("zazozon")} ${word} ${ab("guzemel.")}`;
    for (const [word, holds] of [[ab("wawum"), "yes"], [ab("wuvum"), "no"], [ab("welom"), "no"], [ab("waram"), "yes"], [ab("welam"), "unknown"]] as const) await answers(listed(word), { [plain]: holds, [alone(word)]: "yes", [ab("zazozon gelazem.")]: "yes" });
    await answers(listed(ab("wal")), { [plain]: "no", [ab("zazozon gelazem.")]: "yes" });
    await answers(listed(ab("wevum")), { [plain]: "yes", [ab("zazozon gelazem.")]: "yes" });
    await answers(listed(ab("womam")), { [plain]: "unknown", [ab("zazozon gelazem.")]: "yes" });
    // *Can* in a list has no row, since a claim of one adjective with it is the clause's own *can*.
    assert.deepEqual(leftFor(listed(ab("wodaxam"))), ["noRow xFamily:ability"]);
  });
});

describe("adjective words: on a name's adjective beside a verb", () => {
  const beside = (word: string): string => `${ab("zazozon")} ${word} ${ab("guzemel vezuvel.")}`;
  const alone = (word: string): string => `${ab("zazozon")} ${word} ${ab("guzemel.")}`;

  it("the name's own claim has the word, and the act stands", async () => {
    for (const [word, holds] of [
      [ab("wawum"), "yes"], [ab("wuvum"), "no"], [ab("welom"), "no"], [ab("waram"), "yes"], [ab("welam"), "unknown"], [ab("wal"), "no"], [ab("wual"), "yes"],
      [ab("wewom"), "yes"], [ab("weyum"), "unknown"], [ab("wodaxam"), "unknown"], [ab("wodaxum"), "no"], [ab("welazem"), "yes"], [ab("waburom"), "unknown"], [ab("wruwul"), "no"],
    ] as const) await answers(beside(word), { [ab("zazozon guzemel.")]: holds, [alone(word)]: "yes", [beside(word)]: "yes", [ab("zazozon vezuvel.")]: "yes", [ab("zalazun guzemel.")]: "unknown" });
    await answers(beside(ab("wevum")), { [ab("zazozon guzemel.")]: "yes", [beside(ab("wevum"))]: "yes", [beside(ab("wugem"))]: "unknown" });
    await answers(beside(ab("womam")), { [ab("zazozon guzemel.")]: "unknown", [ab("zazozon vezuvel.")]: "yes" });
  });

  it("a word shared by two names is about each, and one under a holder is the holder's", async () => {
    await answers(ab("zazozon zalazun zal wuvum guzemel vezuvel."), { [ab("zazozon guzemel.")]: "no", [ab("zalazun guzemel.")]: "no" });
    await answers(ab("theyomalazun zazozon wuvum guzemel vezuvel."), { [ab("zazozon guzemel.")]: "unknown", [ab("theyomalazun zazozon guzemel.")]: "no" });
  });
});
