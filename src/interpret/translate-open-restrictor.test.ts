// The open restrictors with no occasion, `huam` *usually* and `ham` *never, as far as I know* (row 15): each pair of sentences
// says the same of the claim and of its denial, so the answers are the same too.
import assert from "node:assert/strict";
import { before, describe, it } from "node:test";

import { ab } from "../ageben-marks.js";
import { loadDefaultTables } from "../parse/default-tables.js";
import { buildLog } from "./log.js";
import { readText } from "./read.js";
import { clashes, type SolveOptions } from "./solve.js";
import { follows } from "./solve-questions.js";
import { warmSolver } from "./solve-warm.js";
import { translate } from "./translate.js";

// The solver's start, once per shard: setup, not the first test's time (solve-warm.ts).
before(warmSolver);

const tables = loadDefaultTables();
const read = (said: string) => buildLog([{ speaker: "a", at: 0, text: said }], tables);
const check = async (said: string, answers: Record<string, string>, options: SolveOptions = {}): Promise<void> => {
  const log = read(said);
  for (const [asked, right] of Object.entries(answers)) assert.equal((await follows(log, readText(asked, tables)[0]!, { ...options, lexicon: tables })).verdict, right, `${said} ? ${asked}`);
};
const clashed = async (said: string, options: SolveOptions = {}): Promise<boolean> => (await clashes(read(said), { ...options, lexicon: tables })).clashes.length > 0;
const left = (said: string): string[] => translate(read(said), { lexicon: tables }).left.map((l) => `${l.reason} ${l.key}`);

/** What each of the two says of the claim: the sentence, the closed twin, and the claim as the word has it and the other way. */
const OPEN = { said: ab("zazozon huam vowurol."), graded: ab("zazozon welazem huam vowurol."), closed: ab("zazozon hual vowurol."), plain: ab("zazozon vowurol."), against: ab("zazozon vowurol vul.") };
const TWINS = [OPEN, { said: ab("zazozon ham vowurol."), graded: ab("zazozon welazem ham vowurol."), closed: ab("zazozon hal vowurol."), plain: OPEN.against, against: OPEN.plain }];

describe("translate: an open restrictor with no occasion (row 15, restrictors.md#listed-occasions-open)", () => {
  it("asked back it is *yes*, and it settles neither the closed word nor the claim", async () => {
    for (const { said, graded, closed, plain, against } of TWINS) {
      assert.deepEqual(left(said), []);
      await check(said, { [said]: "yes", [graded]: "unknown", [closed]: "unknown", [plain]: "unknown", [against]: "unknown" });
      await check(graded, { [said]: "yes", [graded]: "yes", [closed]: "unknown", [plain]: "unknown", [against]: "unknown" });
      await check(closed, { [said]: "unknown", [plain]: "yes", [against]: "no" });
    }
    await check(OPEN.said, { [TWINS[1]!.said]: "unknown", [TWINS[1]!.closed]: "unknown" });
    await check(TWINS[1]!.said, { [OPEN.said]: "unknown", [OPEN.closed]: "unknown" });
  });

  it("everyday defaults give the claim until it is denied", async () => {
    for (const { said, closed, plain, against } of TWINS) {
      await check(said, { [plain]: "yes", [against]: "no", [closed]: "unknown" }, { defaults: true });
      await check(`${said} ${against}`, { [plain]: "no", [against]: "yes" }, { defaults: true });
    }
  });

  it("clashes with no sentence about the same claim", async () => {
    for (const { said, closed, plain, against } of TWINS) {
      for (const beside of [closed, plain, against, ...TWINS.flatMap((t) => [t.said, t.closed])]) assert.equal(await clashed(`${said} ${beside}`), false, `${said} ${beside}`);
      assert.equal(await clashed(`${said} ${against}`, { defaults: true }), false);
    }
  });

  it("is read on an adjective, in a reply and in a degree word's reply", async () => {
    await check(ab("zazozon wam guzemel."), { [ab("zazozon wam guzemel.")]: "yes", [ab("zazozon ham guzemel.")]: "yes", [ab("zazozon wal guzemel.")]: "unknown", [ab("zazozon guzemel.")]: "unknown", [ab("zazozon guzemel gul.")]: "unknown" });
    await check(ab("zazozon welazem wam guzemel."), { [ab("zazozon welazem wam guzemel.")]: "yes", [ab("zazozon wam guzemel.")]: "yes" });
    await check(ab("yel zazozon ham vowurol. welazem."), { [ab("zazozon welazem ham vowurol.")]: "yes", [ab("zazozon ham vowurol.")]: "yes", [ab("zazozon vowurol.")]: "unknown" });
    await check(ab("yel har zazozon vowurol. ham."), { [ab("zazozon ham vowurol.")]: "yes", [ab("zazozon vowurol.")]: "unknown" });
  });

  it(ab("`ham` with an occasion, a stretch or a kind of time, and either word beside MAY or a denial, has no row"), () => {
    for (const said of [ab("zazozon vowurol herulal ham."), ab("zazozon vowurol haxam blozulul."), ab("zazozon vowurol ham blazurom."), ab("thomam zazozon vowurol ham."), ab("zazozon ham vowurol vul."), ab("zazozon huam vowurol vul.")])
      assert.deepEqual(left(said), ["noRow lexReading:restrictor"], said);
  });
});
