/** Solver tests: a question is never taken for the sentence of the log that has its id (`askedAs`, solve-questions.ts; docs/meta/solver-jobs.md#how-a-question-is-answered). */
import assert from "node:assert/strict";
import { before, describe, it } from "node:test";

import { buildLog, readQuestion, type Log } from "./log.js";
import { allReadings, readText } from "./read.js";
import { follows, prepare } from "./solve-questions.js";
import type { Answer } from "./solve.js";
import type { Reading } from "./types.js";
import { loadDefaultTables } from "../parse/default-tables.js";
import { warmSolver } from "./solve-warm.js";
import { ab } from "../ageben-marks.js";

// The solver's start, once per shard: setup, not the first test's time (solve-warm.ts).
before(warmSolver);

const tables = loadDefaultTables();
const saidBy = (speaker: string, text: string): Log => buildLog([{ speaker, at: 0, text }], tables);
const unsaid = (text: string): Pick<Log, "readings"> => ({ readings: readText(text, tables) });
const ask = (log: Pick<Log, "readings">, question: Reading, asker = "b"): Promise<Answer> => follows(log, question, { lexicon: tables, asker });
/** The question read alone, its sentence `at`, under the log's ids (`t`) and under its own (`q`). */
const both = (text: string, at = 0): Reading[] => ["t", "q"].map((name) => readText(text, tables, { text: name })[at]!);

/** Asks the question both ways: one answer, but for the name in the ids. */
async function sameAnswer(log: Pick<Log, "readings">, text: string, { at = 0, asker = "b" } = {}): Promise<Answer> {
  const [shared, own] = await Promise.all(both(text, at).map((q) => ask(log, q, asker)));
  assert.deepEqual(shared, JSON.parse(JSON.stringify(own).replaceAll('"?q:', '"?t:')), text);
  return shared!;
}

describe("solve: a question with the id of a sentence of the log", () => {
  it("asks about the asker's own *I*, not the log's", async () => {
    const hinge = ab("zazozon vowurol thahum blarl zuwen vozuyel.");
    for (const [log, asked] of [
      [unsaid(ab("zuwen vowurol.")), ab("zuwen vowurol.")],
      [unsaid(ab("zuwen vowurol thahum blarl zazozon vozuyel.")), ab("zuwen vowurol.")],
      [saidBy("a", hinge), hinge],
    ] as const)
      assert.equal((await sameAnswer(log, asked)).verdict, "unknown", asked);
    assert.equal((await sameAnswer(saidBy("a", hinge), hinge, { asker: "a" })).verdict, "yes");
  });

  it("answers the same with a clause, a dependent or a quote nested in it", async () => {
    for (const [text, mine, theirs] of [
      [ab("zazozon varn zuwen vowurol."), "yes", "unknown"],
      [ab("zazozon vezuyol darl zuwen vowurol."), "yes", "unknown"],
      // A quote's words have no row yet: what is left out is the question's quote, not the log's.
      [ab("zazozon d[zuwen vowurol] vezuyol."), "beyond", "beyond"],
    ] as const) {
      const log = saidBy("a", text);
      const [a, b] = [await sameAnswer(log, text, { asker: "a" }), await sameAnswer(log, text)];
      assert.deepEqual([a.verdict, b.verdict], [mine, theirs], text);
      const p = prepare(log, both(text)[0]!, { lexicon: tables, asker: "b" });
      if (p.ok) assert.ok(p.lines.filter((l) => l.includes('"?t:0.0')).every((l) => !l.includes('sp("a")')), text);
    }
  });

  it("asks a second sentence alone as that sentence: its hook finds no sentence, whatever the log has under the first one's id", async () => {
    // The question's `ul` points at `zual vowurol.`, which the question leaves out; the log's t:0.0 is another sentence.
    const asked = ab("zual vowurol. ul zuwen vowurol vul.");
    assert.equal((await sameAnswer(unsaid(ab("zual vowurol. ul zazozon.")), asked, { at: 1 })).verdict, "no");
    assert.equal((await sameAnswer(unsaid(ab("zual vowurol.")), asked, { at: 1 })).verdict, "no");
  });

  it("keeps a link to a sentence of the log, and leaves the question it is given as it was", () => {
    const log = saidBy("a", ab("zual vowurol."));
    const question = readQuestion(log, ab("ul zazozon vowurol vul."), tables)[0]!;
    const linked = (r: Reading): (string | undefined)[] => allReadings([r]).flatMap((x) => x.links.flatMap((l) => l.to ?? []));
    assert.deepEqual([question.id, linked(question)], ["q:1.0", ["t:0.0"]]);
    const p = prepare(log, question, { lexicon: tables });
    assert.ok(p.ok);
    assert.equal(p.qid, "?q:1.0");
    assert.deepEqual([question.id, linked(question)], ["q:1.0", ["t:0.0"]]);
    // A later sentence of the log's own text keeps its links too.
    const [first, second] = readText(ab("zual vowurol. ul zazozon vowurol vul."), tables);
    const lines = (q: Reading): string => { const r = prepare({ readings: [first!] }, q, { lexicon: tables }); assert.ok(r.ok); return r.program; };
    assert.notEqual(lines(second!), lines(both(ab("zual vowurol. ul zazozon vowurol vul."), 1)[0]!));
  });

  it("takes the *I* of a sentence of the log for its speaker, whoever asks with a short reply to it", async () => {
    const log = saidBy("a", ab("zuwen vowurol."));
    for (const [reply, right] of [[ab("vul."), "no"], [ab("hanurul."), "unknown"]] as const)
      for (const asker of ["a", "b"]) {
        const question = readQuestion(log, reply, tables, { speaker: asker })[0]!;
        assert.deepEqual([...(question.people?.values() ?? [])], ["t:0.0"], reply);
        assert.equal((await ask(log, question, asker)).verdict, right, `${asker}: ${reply}`);
      }
  });

  it("refuses to read a question under the log's own text id", () => {
    assert.throws(() => readQuestion(saidBy("a", ab("zazozon vowurol.")), ab("zazozon vowurol."), tables, { text: "t" }), /text id is not the log's/);
  });
});
