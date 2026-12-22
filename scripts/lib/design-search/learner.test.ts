import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { describe, it } from "node:test";

import { drillContext } from "../../../src/forms/drill.js";
import type { ConstructionRow, GrammarFile } from "../../../src/grammar/types.js";
import { FRESH_READER_SYSTEM, PREDICTIONS_SCHEMA } from "../fresh-reader.js";
import type { CompleteResult } from "../models/provider.js";
import type { BuildRecord } from "./build-record.js";
import type { Design, Terms } from "./cost.js";
import { candidateWitnesses, DRAFT_SCHEMA, type Caller, estimateLearner, LearnerRefusal, readDraft, shareLine, simulatedLearner } from "./learner.js";
import { OverCapError } from "./spending.js";

const recorded = JSON.parse(readFileSync(new URL("./learner-reply.json", import.meta.url), "utf8")) as { draft: CompleteResult; reader: CompleteResult };
const terms: Terms = { exceptions: 0, rules: 0, inventory: 0, speaker: 0, listener: 0, singability: 0 };
const row = { id: "turn.question", shape: "word", status: "allowed", accept: ["yal zazozon vowurol.", { text: "yal vowurol.", teach: true }, "yal zazozon vowurol."] } as unknown as ConstructionRow;
const record = (move = "open a question with yal and a statement with yel"): BuildRecord => ({
  id: "struct-1",
  kind: "structural",
  family: "speech-moves",
  move,
  route: "audit, structural pass: unverified",
  candidate: { name: "swap", trade: { "closed.turn": { statement: "yel", question: "yal" } }, rows: { add: [{ file: "speech-moves.ts", row }] } },
  before: terms,
  after: terms,
  verdict: { verdict: "same" },
  robust: true,
  oracle: { counts: {} as BuildRecord["oracle"]["counts"], skipped: 0, failures: [], declared: 0, passes: true },
  builtAt: "2026-12-19",
});
const witnesses = ["yal vowurol.", "yal zazozon vowurol.", "yel zazozon vowurol."];

/** A stub caller answering with a recorded reply, counting its calls. */
const stub = (reply: CompleteResult, seen: { system: string; prompt: string; schema: object }[] = []): Caller => async (system, prompt, schema) => (seen.push({ system, prompt, schema }), reply);

describe("design-search simulated learner", () => {
  it("drafts, has the fresh reader predict from the draft alone, and gives the share of witnesses predicted", async () => {
    const drafts: { system: string; prompt: string; schema: object }[] = [];
    const reads: typeof drafts = [];
    const lines: string[] = [];
    const r = await simulatedLearner(record(), witnesses, { draftCall: stub(recorded.draft, drafts), readerCall: stub(recorded.reader, reads), overCap: false, env: {}, log: (l) => lines.push(l) });
    assert.equal(drafts.length, 1);
    assert.equal(drafts[0]!.schema, DRAFT_SCHEMA);
    assert.match(drafts[0]!.prompt, /closed\.turn: question → `yal`/);
    assert.deepEqual([reads.length, reads[0]!.system, reads[0]!.schema], [1, FRESH_READER_SYSTEM, PREDICTIONS_SCHEMA]);
    assert.match(reads[0]!.prompt, /- `yal zazozon vowurol\.`: Is it a question\?/);
    assert.deepEqual(r.predicted, ["yal zazozon vowurol.", "yel zazozon vowurol."], "matched after collapsing whitespace; a reject is never counted");
    assert.equal(r.predictions.length, 4);
    assert.equal(r.spentUsd, recorded.draft.cost! + recorded.reader.cost!);
    assert.equal(shareLine(r), "simulated learner: the fresh reader predicted 2 of 3 witnesses (67%)");
    assert.match(shareLine({ ...r, witnesses: [], predicted: [] }), /no witnesses/);
    assert.ok(lines.findIndex((l) => /estimated \$/.test(l)) >= 0);
    assert.match(lines.at(-1)!, /spent \$0\.04, estimated/);
  });

  it("refuses inside a run before any call", async () => {
    const seen: { system: string; prompt: string; schema: object }[] = [];
    const opts = { draftCall: stub(recorded.draft, seen), readerCall: stub(recorded.reader, seen), overCap: false, env: { RUN_QUEUE_CHILD: "1" }, log: () => {} };
    await assert.rejects(simulatedLearner(record(), witnesses, opts), LearnerRefusal);
    assert.equal(seen.length, 0);
  });

  it("grows its estimate with the record, and refuses one over the cap before any call", async () => {
    assert.ok(estimateLearner("standard", record("x".repeat(10_000))) > estimateLearner("standard", record()));
    const seen: { system: string; prompt: string; schema: object }[] = [];
    // 50,000 predictions of each verdict: their output allowance alone is over the cap.
    const opts = { draftCall: stub(recorded.draft, seen), readerCall: stub(recorded.reader, seen), overCap: false, env: {}, log: () => {}, count: 50_000 };
    await assert.rejects(simulatedLearner(record(), witnesses, opts), OverCapError);
    assert.equal(seen.length, 0);
  });

  it("refuses a draft without two examples, saying so", () => {
    const one = { paragraph: "p", examples: [{ ageben: "yal vowurol.", english: "Is it?" }] };
    assert.throws(() => readDraft({ text: "", structured: one }), /1 example\(s\), not two/);
    assert.throws(() => readDraft({ text: "", structured: { examples: [] } }), /no paragraph/);
  });

  it("gives a structural record's witnesses from its added rows alone, sorted and once", () => {
    const design = { files: [], sets: new Map() } as Design;
    assert.deepEqual(candidateWitnesses(record(), design, undefined as never), ["yal vowurol.", "yal zazozon vowurol."]);
  });

  it("gives a searched record's witnesses from the sweep, respelled to the candidate, and its added rows", () => {
    const ctx = drillContext([{ kind: "doc", text: "yel zazozon vowurol.", page: "p.md", line: 1 }]);
    const turnRow = { id: "fixture.turn", shape: "word", status: "allowed", slots: [{ set: "closed.turn" }], accept: ["yel zazozon vowurol."], reject: [] } as unknown as ConstructionRow;
    const design: Design = { files: [{ file: "src/grammar/fixture/core.ts", constructions: [turnRow] }] as GrammarFile[], sets: new Map([["closed.turn", new Map([["statement", "yel"], ["question", "yal"]])]]) };
    assert.deepEqual(candidateWitnesses({ ...record(), kind: "searched" }, design, ctx), ["yal vowurol.", "yal zazozon vowurol.", "yel zazozon vowurol."]);
  });
});
