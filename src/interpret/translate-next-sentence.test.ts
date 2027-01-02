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

  it(ab("says and asks the same with a period as without one, after every hinge, and `blarm` stays apart from `blarl`"), async () => {
    const got: string[] = [];
    const want: string[] = [];
    for (const hinge of [ab("herom"), ab("herol"), ab("halam"), ab("wadurom habam"), ab("harum"), ab("huvahum"), ab("thahum"), ab("thohem"), ab("thovam")]) {
      const text = (standIn: string, period: string) => ab(`zazozon vowurol ${hinge} ${standIn}${period} zalazun vehohel.`);
      for (const said of [ab("blarl"), ab("blarm")])
        for (const asked of [ab("blarl"), ab("blarm")])
          for (const [p, q] of [["", "."], [".", ""], [".", "."]] as const) {
            const [s, a, verdict, left] = await answer(text(said, p), ab(`yel ${text(asked, q)}`));
            got.push(`${s} ${a} ${verdict} ${left}`);
            // The gist does not say that it is the whole; the whole says the gist.
            want.push(`${s} ${a} ${said === ab("blarm") && asked === ab("blarl") ? "unknown" : "yes"} 0`);
          }
    }
    assert.deepEqual(got, want);
  });

  it("is said by its hinge alone, so a period changes neither what is claimed nor what is left open", async () => {
    const cases = [
      // *While* says both; *after* places the walk, and says no more of the sitting than it does with no period.
      [ab("zazozon vowurol herom blarl. zalazun vehohel."), ab("yel zalazun vehohel."), "yes", 0],
      [ab("zazozon vowurol hual herom blarl. zalazun vehohel."), ab("yel zalazun vehohel."), "yes", 0],
      [ab("zazozon vowurol halam blarl. zalazun vehohel."), ab("yel zazozon vowurol."), "yes", 0],
      [ab("zazozon vowurol halam blarl. zalazun vehohel."), ab("yel zalazun vehohel."), "unknown", 0],
      [ab("zazozon vowurol halam blarl zalazun vehohel."), ab("yel zalazun vehohel."), "unknown", 0],
      [ab("zazozon vowurol thohem blarm. zalazun vehohel."), ab("yel zalazun vehohel."), "unknown", 0],
      // Another person, another hinge, and two sentences that nothing links.
      [ab("zazozon vowurol halam blarl. zalazun vehohel."), ab("yel zahelan vowurol halam blarl zalazun vehohel."), "unknown", 0],
      [ab("zazozon vowurol halam blarl. zalazun vehohel."), ab("yel zazozon vowurol halam blarl zahelan vehohel."), "unknown", 0],
      [ab("zazozon vowurol halam blarl. zalazun vehohel."), ab("yel zazozon vowurol habam blarl zalazun vehohel."), "unknown", 0],
      [ab("zazozon vowurol. zalazun vehohel."), ab("yel zazozon vowurol herom blarl zalazun vehohel."), "unknown", 0],
      // A universal before the hinge covers the sentence, so with no teacher nobody need sit; *everyone* and a new dog have someone.
      [ab("zual gebayol vowurol herom blarl. zalazun vehohel."), ab("yel zalazun vehohel."), "unknown", 0],
      [ab("zual gebayol vowurol herom blarl. zalazun vehohel."), ab("yel zual gebayol vowurol herom blarl zalazun vehohel."), "yes", 0],
      [ab("zazozon dual gebayol vayebel herom blarl. zalazun vehohel."), ab("yel zalazun vehohel."), "unknown", 0],
      [ab("zual gebayol vowurol halam blarl. zalazun vehohel."), ab("yel zual gebayol vowurol halam blarl zalazun vehohel."), "yes", 0],
      [ab("zual vowurol herom blarl. zalazun vehohel."), ab("yel zalazun vehohel."), "yes", 0],
      [ab("zodozel vowurol herom blarl. zalazun vehohel."), ab("yel zalazun vehohel."), "yes", 0],
      // Where the first sentence has no row, the second is claimed only if nothing but its hinge covers it.
      [ab("hual zual gebayol vowurol herom blarl. zalazun vehohel."), ab("yel zalazun vehohel."), "unknown", 2],
      [ab("hual zual vowurol herom blarl. zalazun vehohel."), ab("yel zalazun vehohel."), "yes", 1],
      // The denial's hinge, one said again, one inside the next sentence, and a channel the next sentence carries on.
      [ab("zazozon vowurol vul halam blarl. zalazun vehohel."), ab("yel zazozon vowurol halam blarl zalazun vehohel."), "no", 0],
      [ab("zalazun vowurol habam blarl. zahelan vehohel. zazozon vowurol habar."), ab("yel zazozon vowurol habam blarl zahelan vehohel."), "yes", 0],
      [ab("zazozon vowurol halam blarl. zalazun vehohel habam blarl. zahelan veruvol."), ab("yel zazozon vowurol halam blarl zalazun vehohel habam blarl zahelan veruvol."), "yes", 0],
      [ab("zazozon thebam vowurol halam blarl. zalazun vehohel."), ab("yel zazozon vowurol halam blarl zalazun vehohel."), "yes", 0],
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
