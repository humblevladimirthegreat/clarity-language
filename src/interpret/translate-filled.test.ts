// The answer to a fill question: the question's sentence with its blank filled, as a claim of the answer's own (translate-filled.ts).
import assert from "node:assert/strict";
import { before, describe, it } from "node:test";

import { ab } from "../ageben-marks.js";
import { loadDefaultTables } from "../parse/default-tables.js";
import { buildLog, type Log } from "./log.js";
import { readText } from "./read.js";
import { fill } from "./solve.js";
import { couldBe, follows } from "./solve-questions.js";
import { warmSolver } from "./solve-warm.js";
import { translate } from "./translate.js";

// The solver's start, once per shard: setup, not the first test's time (solve-warm.ts).
before(warmSolver);

const tables = loadDefaultTables();
/** Alazun asks, Ahelan answers, and Azozon speaks third. */
const SPEAKERS = [ab("alazun"), ab("ahelan"), ab("azozon")];
const read = (turns: readonly string[]): Log => buildLog(turns.map((text, at) => ({ speaker: SPEAKERS[at]!, at, text })), tables);
/** One case: the turns, and the right answer to each question. */
type Case = [turns: string[], answers: Record<string, string>];
const check = async (cases: readonly Case[]): Promise<void> => {
  for (const [turns, answers] of cases) {
    const log = read(turns);
    for (const [asked, right] of Object.entries(answers)) assert.equal((await follows(log, readText(asked, tables)[0]!, { lexicon: tables })).verdict, right, `${turns.join(" / ")} ? ${asked}`);
  }
};

describe("translate: the answer to a fill question (row 108, questions.md#fill-ask)", () => {
  it("a person, a citation, an act, a person told, and one of those listed", async () => {
    await check([
      [[ab("yel zar vowurol."), ab("zazozon.")], { [ab("zazozon vowurol.")]: "yes", [ab("zalazun vowurol.")]: "unknown", [ab("zar vowurol.")]: "yes" }],
      [[ab("yel zar vowurol."), ab("yal azozon.")], { [ab("zazozon vowurol.")]: "yes" }],
      [[ab("yel zar vowurol vul."), ab("zazozon.")], { [ab("zazozon vowurol.")]: "no" }],
      [[ab("yel var zazozon."), ab("vowurol.")], { [ab("zazozon vowurol.")]: "yes", [ab("zazozon vezuvel.")]: "unknown" }],
      [[ab("yel bar zazozon vezuyol."), ab("alazun.")], { [ab("zazozon balazun vezuyol.")]: "yes" }],
      [[ab("yel zazozon zalazun zar vowurol."), ab("zalazun.")], { [ab("zalazun vowurol.")]: "yes", [ab("zazozon vowurol.")]: "unknown" }],
      [[ab("yel zar dar vayebel."), ab("zazozon dodozel.")], { [ab("zazozon dodozel vayebel.")]: "yes" }],
    ]);
  });

  it("a time, *never* and *usually*, on the sentence and on an adjective", async () => {
    await check([
      [[ab("yel har zazozon vowurol."), ab("hanurul.")], { [ab("zazozon vowurol.")]: "yes", [ab("hanurul zazozon vowurol.")]: "yes", [ab("zalazun vowurol.")]: "unknown" }],
      [[ab("yel har zazozon vowurol."), ab("hal.")], { [ab("zazozon vowurol.")]: "no" }],
      [[ab("yel har zazozon vowurol."), ab("huam.")], { [ab("zazozon vowurol.")]: "unknown", [ab("zazozon vowurol huam.")]: "yes" }],
      [[ab("yel war guzemel zazozon."), ab("wal.")], { [ab("zazozon guzemel.")]: "no" }],
    ]);
  });

  it("a place, a user, a likeness and a kind, as a short reply and in full", async () => {
    await check([
      [[ab("yel el blar zahelan vowurol."), ab("el blohahal.")], { [ab("zahelan el blohahal vowurol.")]: "yes", [ab("zazozon el blohahal vowurol.")]: "unknown" }],
      [[ab("yel zodozel om blar vowurol."), ab("om blazozon.")], { [ab("zodozel om blazozon vowurol.")]: "yes" }],
      [[ab("yel hewem blar zazozon vowurol."), ab("hewem bladozal.")], { [ab("zazozon vowurol hewem bladozal.")]: "yes" }],
      [[ab("yel gar zazozon."), ab("gelazem.")], { [ab("zazozon gelazem.")]: "yes", [ab("zazozon gamezem.")]: "unknown" }],
      [[ab("yel gar zazozon."), ab("zazozon gelazem.")], { [ab("zazozon gelazem.")]: "yes" }],
      [[ab("yel zar el blohahal."), ab("zazozon el blohahal.")], { [ab("zazozon el blohahal.")]: "yes" }],
    ]);
  });

  it("a list, *nobody* and *someone* say what they say in any sentence", async () => {
    await check([
      [[ab("yel zar vowurol."), ab("zazozon zahelan zal.")], { [ab("zazozon vowurol.")]: "yes", [ab("zahelan vowurol.")]: "yes", [ab("zalazun vowurol.")]: "no" }],
      [[ab("yel zarx vowurol."), ab("zazozon zalazun zam.")], { [ab("zazozon vowurol.")]: "yes", [ab("zahelan vowurol.")]: "unknown" }],
      [[ab("yel zar vowurol."), ab("zal.")], { [ab("zazozon vowurol.")]: "no" }],
      [[ab("yel zar vowurol."), ab("zar.")], { [ab("zazozon vowurol.")]: "unknown", [ab("zar vowurol.")]: "yes" }],
    ]);
  });

  it("a hedge, a question and *not this one* leave it open", async () => {
    for (const reply of [ab("zazozon thomam."), ab("yel zazozon."), ab("yel azozon."), ab("yul azozon.")]) await check([[[ab("yel zar vowurol."), reply], { [ab("zazozon vowurol.")]: "unknown" }]]);
    assert.equal((await couldBe(read([ab("yel zar vowurol."), ab("zazozon thomam.")]), readText(ab("zazozon vowurol."), tables)[0]!, { lexicon: tables })).verdict, "yes");
  });

  it("*I* and *you* keep the people they pointed to, and so does what someone thinks", async () => {
    await check([
      [[ab("yel zar vowurol."), ab("zuwen.")], { [ab("zahelan vowurol.")]: "yes", [ab("zalazun vowurol.")]: "unknown" }],
      [[ab("yel dar zuwen vayebel."), ab("dazozon.")], { [ab("zalazun dazozon vayebel.")]: "yes", [ab("zahelan dazozon vayebel.")]: "unknown" }],
      [[ab("yel zawan vevemel darl zar vowurol."), ab("zazozon.")], { [ab("zahelan vevemel darl zazozon vowurol.")]: "yes", [ab("zazozon vowurol.")]: "unknown" }],
    ]);
  });

  it("a *should* stays for the asker's sake, and a channel stays the asker's own", async () => {
    await check([
      [[ab("yel zar vowurol thobathel."), ab("zazozon.")], { [ab("zazozon vowurol thobathel blalazun.")]: "yes", [ab("zazozon vowurol thobathel blahelan.")]: "unknown", [ab("zazozon vowurol.")]: "unknown" }],
      [[ab("yel zar vowurol thebam."), ab("zazozon.")], { [ab("zazozon vowurol.")]: "yes", [ab("zazozon vowurol thebam.")]: "unknown" }],
    ]);
  });

  it("a third speaker's reply says it of someone else", async () => {
    await check([[[ab("yel zar vowurol."), ab("zazozon."), ab("zalazun.")], { [ab("zazozon vowurol.")]: "yes", [ab("zalazun vowurol.")]: "yes" }]]);
  });

  it("the question is then filled from its answer", async () => {
    const log = read([ab("yel zar vowurol."), ab("zazozon.")]);
    assert.equal((await fill(log, readText(ab("yel zar vowurol."), tables)[0]!, { lexicon: tables })).verdict, "filled");
  });

  it("a number alone, a rank and a lone noun are still reported", () => {
    for (const turns of [[ab("yel zodozelx grar vowurol."), ab("yal ragel.")], [ab("yel zor vowurol."), ab("zazozon.")], [ab("yel zar gelazem."), ab("zazozon.")]]) {
      const { left } = translate(read(turns), { lexicon: tables });
      assert.deepEqual(left.filter((l) => l.reading === "t:1.0").map((l) => [l.key, l.reason]), [["answer:answer", "unused"]], turns.join(" / "));
    }
  });
});
