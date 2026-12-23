/** Row 52: a written statement act word (speech-moves.md#speech-act-beginner), and a sequence question with its act word written out (row 50). */
import assert from "node:assert/strict";
import { before, describe, it } from "node:test";

import { buildLog } from "./log.js";
import { readText } from "./read.js";
import { follows } from "./solve-questions.js";
import { translate } from "./translate.js";
import { loadDefaultTables } from "../parse/default-tables.js";
import { memberJob, memberText } from "../forms/set-jobs.js";
import type { Ending } from "../parse/types.js";
import { warmSolver } from "./solve-warm.js";

// The solver's start, once per shard: setup, not the first test's time (solve-warm.ts).
before(warmSolver);

const tables = loadDefaultTables();
const logOf = (...texts: string[]) => buildLog(texts.map((text, at) => ({ speaker: "a", at, text })), tables);
const program = (...texts: string[]) => translate(logOf(...texts), { lexicon: tables });
const ask = async (texts: string[], question: string) => (await follows(logOf(...texts), readText(question, tables)[0]!, { lexicon: tables })).verdict;

describe("translate: a written statement act word (row 52)", () => {
  it("`yal`, `yam` and `yar` write the lines the bare statement writes, with the act word in the notes", async () => {
    const bare = program("zazozon vowurol.");
    for (const act of ["yal", "yam", "yar"]) {
      const t = program(`${act} zazozon vowurol.`);
      assert.deepEqual(t.left, [], act);
      assert.equal(t.program, bare.program, act);
      assert.deepEqual(t.notes.map((n) => `${n.reading} ${n.frame.key} ${memberText("parser.JOIN_SERIES_CONSTRUCTIONS", memberJob("parser.JOIN_SERIES_CONSTRUCTIONS", n.frame.values!["series"]!))}${memberText("parser.WORD_ENDING_CONSTRUCTIONS", n.frame.values!["ending"] as Ending)}`), [`t:0.0 edge:force ${act.slice(1)}`]);
    }
    assert.equal(await ask(["yal zazozon vowurol."], "yel zazozon vowurol."), "yes");
  });

  it("every other act word in a log stays left", async () => {
    for (const act of ["yel", "yem", "yol", "yul"]) {
      const t = program(`${act} zazozon vowurol.`);
      assert.deepEqual(t.left.map((l) => `${l.reading} ${l.key} ${l.reason}`), ["t:0.0 edge:force noRow"], act);
    }
    assert.equal(await ask(["yel zazozon vowurol."], "yel zazozon vowurol."), "unknown");
  });

  it("`el` after a written `yal` withdraws the claim before it (row 41)", async () => {
    const said = ["zazozon vowurol.", "yal el zalazun vezuvel."];
    assert.deepEqual(program(...said).left, []);
    assert.equal(await ask(said, "yel zazozon vowurol."), "unknown");
    assert.equal(await ask(said, "yel zalazun vezuvel."), "yes");
  });

  it("on a clause sequence the act word and its member copies are used: the lines of the bare sequence", async () => {
    const t = program("yal zazozon vehohel xan zazozor vowurol.");
    assert.deepEqual(t.left, []);
    assert.equal(t.program, program("zazozon vehohel xan zazozor vowurol.").program);
  });
});

describe("solve: a sequence question with its act word written out (row 50)", () => {
  it("`yel` asks the members and the `xan` steps as the bare sequence question does (translate-clauses.test.ts asks the rest)", async () => {
    const said = ["zazozon vehohel xan zazozor vowurol."];
    assert.equal(await ask(said, "yel zazozon vehohel xan zazozor vowurol."), "yes");
    assert.equal(await ask(said, "yel zazozon vowurol xan zazozor vehohel."), "unknown");
  });

  it("with first mentions in the members", async () => {
    const said = ["zazozon dodozel vayebel xan zalazun dabedal vayebel."];
    assert.equal(await ask(said, "yel zazozon dodozel vayebel xan zalazun dabedal vayebel."), "yes");
  });

  it("`yel` is stripped from each clause of a list on the left that is one member (row 62)", async () => {
    // The reader copies the act word onto a left list's clauses, and onto none of an island's.
    const xun = "zazozon vehohel xun zalazun vowurol xel zahelan veruvol.";
    assert.equal(await ask([xun], `yel ${xun}`), "yes");
    assert.equal(await ask([xun], "yel { zazozon vehohel xun zalazun vowurol } xel zahelan veruvol."), "yes");
    const seq = "zazozon vehohel xan zalazun vowurol xel zahelan veruvol.";
    assert.equal(await ask([seq], `yel ${seq}`), "yes");
    assert.equal(await ask([seq], "yel zalazun vowurol xan zazozon vehohel xel zahelan veruvol."), "unknown");
    // A denied group on the left: the group's two clauses held say no.
    assert.equal(await ask(["zalazun veruvol.", "zahelan vezuvel."], "yel zalazun veruvol xal zahelan vezuvel xul zazozon vowurol."), "no");
  });

  it("the `?` form stays left: a tone frame with no row", async () => {
    const asked = readText("? zazozon vehohel xan zazozor vowurol.", tables)[0]!;
    const a = await follows(logOf("zazozon vehohel xan zazozor vowurol."), asked, { lexicon: tables });
    assert.equal(a.verdict, "beyond");
    assert.deepEqual(a.left.map((l) => l.construction), ["clauseJoin"]);
  });
});
