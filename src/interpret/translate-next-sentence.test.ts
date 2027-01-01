/** A stand-in's sentence after a period in a question (sentence-linkers.md#past-a-period): it is part of what is asked. */
import assert from "node:assert/strict";
import { before, describe, it } from "node:test";

import { loadDefaultTables } from "../parse/default-tables.js";
import { buildLog, readQuestion } from "./log.js";
import { readText } from "./read.js";
import { follows } from "./solve-questions.js";
import type { Reading } from "./types.js";
import { warmSolver } from "./solve-warm.js";
import { wholeQuestion } from "./translate-next-sentence.js";
import { ab } from "../ageben-marks.js";

const tables = loadDefaultTables();

describe("a question whose stand-in's clause is the next sentence", () => {
  before(warmSolver);

  const answer = async (said: string, asked: string) => {
    const log = buildLog([{ speaker: "a", at: 0, text: said }], tables);
    const question = wholeQuestion(readQuestion(log, asked, tables))!;
    assert.notEqual(question, "several", asked);
    const { verdict, left } = await follows(log, question as Reading, { lexicon: tables });
    return [said, asked, verdict, left.length];
  };

  it("is answered as the same question with no period", async () => {
    const cases = [
      // A hinge's condition, stated in one sentence or in two.
      [ab("zazozon veruvol thohem blarl zalazun vowurol."), ab("yel zazozon veruvol thohem blarl. zalazun vowurol."), "yes", 0],
      [ab("zazozon veruvol thohem blarl. zalazun vowurol."), ab("yel zazozon veruvol thohem blarl. zalazun vowurol."), "yes", 0],
      [ab("zazozon veruvol thohem blarl zalazun vowurol."), ab("yel zazozon veruvol thohem blarl. zahelan vowurol."), "unknown", 0],
      [ab("zazozon veruvol thahum blarl zalazun vowurol."), ab("yel zazozon veruvol thahum blarl. zalazun vowurol."), "yes", 0],
      // A role's sentence and a verb's.
      [ab("zazozon vezuyol darl zalazun vowurol."), ab("yel zazozon vezuyol darl. zalazun vowurol."), "yes", 0],
      [ab("zazozon vezuyol darl zalazun vowurol."), ab("yel zazozon vezuyol darl. zahelan vowurol."), "unknown", 0],
      [ab("zazozon varn zalazun vowurol."), ab("yel zazozon varn. zalazun vowurol."), "yes", 0],
    ] as const;
    const got = [];
    for (const [said, asked] of cases) got.push(await answer(said, asked));
    assert.deepEqual(got, cases);
  });

  it("asks nothing with a sentence that fills no stand-in of it", async () => {
    assert.deepEqual((await answer(ab("zazozon veruvol."), ab("yel zazozon veruvol. zalazun vowurol.")))[2], "yes");
  });

  it("is one question: a text of several sentences with no asking word asks each of them, which no answer covers", () => {
    const log = buildLog([{ speaker: "a", at: 0, text: ab("zazozon vowurol.") }], tables);
    const whole = (asked: string) => wholeQuestion(readQuestion(log, asked, tables));
    assert.equal(whole(ab("zazozon vowurol. zalazun vowurol.")), "several");
    assert.notEqual(whole(ab("zazozon veruvol thohem blarl. zalazun vowurol.")), "several");
    assert.equal(whole(""), undefined);
  });
});

describe("a claim with no verb after a linker and a hook", () => {
  const answer = async (said: string, asked: string) => (await follows(buildLog([{ speaker: "a", at: 0, text: said }], tables), readText(asked, tables)[0]!, { lexicon: tables })).verdict;

  it("a subject with a `/ɡ/` word is a claim of its own, not a short reply (fill-ask-jobs.md#short-replies)", async () => {
    for (const said of [ab("zalazun gebayol."), ab("zalazun gebayol hual.")]) assert.equal(await answer(ab(`zazozon vowurol. xahom al ${said}`), ab("zalazun vowurol.")), "unknown", said);
    assert.equal(await answer(ab("zazozon vowurol. xahom al zalazun gebayol."), ab("zalazun gebayol.")), "yes");
    assert.equal(await answer(ab("zazozon vowurol. xahom al zalazun gebayol gul."), ab("zalazun gebayol.")), "no");
    // With no such word it is a reply, and says that Alazun walks too.
    assert.equal(await answer(ab("zazozon vowurol. xahom al zalazun."), ab("zalazun vowurol.")), "yes");
  });
});
