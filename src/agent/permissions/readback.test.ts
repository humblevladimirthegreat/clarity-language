/** Reading the state back (docs/meta/agent-permissions.md#reading-back): yes / no, fill and why questions about an act. */
import assert from "node:assert/strict";
import { before, describe, it } from "node:test";

import type { Turn } from "../../interpret/log.js";
import { warmSolver } from "../../interpret/solve-warm.js";
import { loadDefaultTables } from "../../parse/default-tables.js";
import { askState, type StateAnswer } from "./readback.js";
import { ab } from "../../ageben-marks.js";

// The solver's start, once per shard: setup, not the first test's time (solve-warm.ts).
before(warmSolver);

const tables = loadDefaultTables();

/** Turns by speaker, `at` in order. */
const turns = (...lines: [string, string][]): Turn[] => lines.map(([speaker, text], at) => ({ speaker, at, text }));

const policy = turns(
  ["policy", ab("zazozon d<src/a.ts> varuyol hwuval.")],
  ["policy", ab("zalazun d<src/a.ts> varuyol hwuvul.")],
  ["policy", ab("zazozon d<src/b.ts> varuyol hwuval.")],
  [ab("ahelan"), ab("yazozon zawan d<src/b.ts> varuyol hwuvum.")],
  ["policy", ab("zazozon d<ls> vebuyoluyugol hwuval.")],
  ["policy", ab("zalazun d<ls> vebuyoluyugol hwuval.")],
);

/** The answer's kind, its yes / no answer or fill answers, and its reply's Ageben. */
function brief(a: StateAnswer): { kind: string; answer?: string; answers?: string[]; reply?: string | undefined; why?: string } {
  if (a.kind === "unasked") return a;
  return { kind: a.kind, ...(a.kind === "yesNo" ? { answer: a.answer } : {}), ...(a.kind === "fill" ? { answers: a.answers.map((x) => x.call.agent + " " + x.call.payload) } : {}), reply: a.reply.ageben };
}

const asked = async (question: string) => brief(await askState(policy, question, { tables }));

describe("askState: a yes / no question is a permission check", () => {
  it("yes on a grant, no on a ban, cannot say on silence", async () => {
    assert.deepEqual(await asked(ab("yel zazozon varuyol d<src/a.ts> hwuval.")), { kind: "yesNo", answer: "yes", reply: ab("yaol.") });
    assert.deepEqual(await asked(ab("yel zalazun varuyol d<src/a.ts> hwuval.")), { kind: "yesNo", answer: "no", reply: ab("yuol.") });
    assert.equal((await asked(ab("yel zalazun varuyol d<src/a.ts> hwuvul."))).answer, "yes");
    assert.equal((await asked(ab("yel zazozon varuyol d<src/c.ts> hwuval."))).answer, "cannotSay");
  });
  it("the check's precedence decides: a person's ban beats the policy's grant", async () => {
    assert.equal((await asked(ab("yel zazozon varuyol d<src/b.ts> hwuval."))).answer, "no");
  });
});

describe("askState: a fill question lists the acts that stand as asked", () => {
  it("who may run ls", async () => {
    assert.deepEqual(await asked(ab("yel zar vebuyoluyugol d<ls> hwuval.")), { kind: "fill", answers: [ab("azozon ls", "azozon"), ab("alazun ls", "alazun")], reply: ab("zazozon zalazun zal") });
    // The question, and a rule, may name the command.
    assert.deepEqual((await asked(ab("yel zar vebuyoluyugol d@<ls> hwuval."))).answers, [ab("azozon ls", "azozon"), ab("alazun ls", "alazun")]);
  });
  it(ab("what may Azozon write: the banned file drops out", "Azozon"), async () => {
    assert.deepEqual(await asked(ab("yel zazozon varuyol dar hwuval.")), { kind: "fill", answers: [ab("azozon src/a.ts", "azozon")], reply: "d<src/a.ts>" });
  });
  it("nobody fills it: cannot say", async () => {
    assert.equal((await asked(ab("yel zar vobohal d<ls> hwuval."))).kind, "fill");
    assert.deepEqual((await asked(ab("yel zar vobohal d<ls> hwuval."))).answers, []);
  });
});

describe("askState: a why question gives the records and the test", () => {
  it("the records that decided, by reading id, and the test that set the others aside", async () => {
    const a = await askState(policy, ab("yel thahum blar zazozon varuyol d<src/b.ts> hwuval."), { tables });
    assert.equal(a.kind, "why");
    if (a.kind !== "why") return;
    assert.deepEqual([a.result.verdict, a.result.test, a.result.records.map((r) => [r.speaker, r.text])], ["deny", "ban", [[ab("ahelan"), ab("yazozon zawan d<src/b.ts> varuyol hwuvum.")]]]);
    assert.deepEqual([a.reply.shape, a.reply.because], ["why", a.result.records.map((r) => r.reading)]);
  });
});

describe("askState: what it cannot ask", () => {
  it("a statement, a question with no say word, and a verb that is no action class", async () => {
    assert.equal((await asked(ab("zazozon varuyol d<src/a.ts> hwuval."))).kind, "unasked");
    assert.equal((await asked(ab("yel zazozon varuyol d<src/a.ts>."))).kind, "unasked");
    assert.equal((await asked(ab("yel zazozon vowurol hwuval."))).kind, "unasked");
  });
});
