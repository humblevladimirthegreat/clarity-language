// sessionAgents on a small synthetic project folder built here (no real transcripts).
import assert from "node:assert/strict";
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { after, before, describe, it } from "node:test";

import { conductorUsd, sessionAgents, sessionPeakContext, unitCosts, type PricedSubagent } from "./session-agents.ts";

const MAIN_ROOT = "/work/fake-repo";
const at = "2026-01-01T10:00:00.000Z";

/** An assistant line: API call `id` of `model`, with `output` output tokens. */
const call = (id: string, model: string, output: number) => ({ type: "assistant", timestamp: at, message: { id, model, usage: { input_tokens: 100, output_tokens: output }, content: [{ type: "text", text: "ok" }] } });

/** An assistant line of API call `id` whose context is 100 input tokens and `read` cache-read tokens. */
const ctxCall = (id: string, read: number) => ({ type: "assistant", timestamp: at, message: { id, model: "claude-opus-4", usage: { input_tokens: 100, cache_read_input_tokens: read, output_tokens: 1 }, content: [] } });

const jsonl = (lines: object[]): string => lines.map((o) => JSON.stringify(o)).join("\n") + "\n";

describe("sessionAgents", () => {
  let projects = "";
  before(() => {
    projects = mkdtempSync(join(tmpdir(), "ageben-session-agents-"));
    const dir = join(projects, MAIN_ROOT.replace(/[^A-Za-z0-9]/g, "-"));
    mkdirSync(dir, { recursive: true });
    const session = (id: string, agents: { id: string; type: string; lines: object[] }[], main: object[] = [call(`${id}-main`, "claude-opus-4", 500)]) => {
      writeFileSync(join(dir, `${id}.jsonl`), jsonl(main));
      const subs = join(dir, id, "subagents");
      mkdirSync(subs, { recursive: true });
      for (const a of agents) {
        writeFileSync(join(subs, `agent-${a.id}.meta.json`), JSON.stringify({ description: a.id, agentType: a.type }));
        writeFileSync(join(subs, `agent-${a.id}.jsonl`), jsonl(a.lines));
      }
    };
    session("s1", [
      // One API call written as two lines (text, then a tool call): its output counts once.
      { id: "w1", type: "worker", lines: [call("m1", "claude-opus-4", 20), call("m1", "claude-opus-4", 20), call("m2", "claude-opus-4", 30)] },
      { id: "w2", type: "worker", lines: [call("m3", "claude-opus-4", 40)] },
      { id: "e1", type: "Explore", lines: [call("m4", "claude-sonnet-4", 10)] },
    ]);
    // Another session in the same folder, whose subagents are not s1's.
    session("s2", [{ id: "w3", type: "worker", lines: [call("m5", "claude-opus-4", 1000)] }]);
    session("s3", []);
    // Two workers of different peaks, an Explore agent with no usage, and the session's own peak, above neither.
    session(
      "s4",
      [
        { id: "w5", type: "worker", lines: [ctxCall("m6", 2_000)] },
        { id: "w6", type: "worker", lines: [ctxCall("m7", 1_000), ctxCall("m8", 50_000)] },
        { id: "e2", type: "Explore", lines: [{ type: "assistant", timestamp: at, message: { id: "m9", model: "claude-sonnet-4", content: [] } }] },
      ],
      [ctxCall("s4-a", 3_000), ctxCall("s4-b", 7_000), { type: "user", timestamp: at, message: { content: "x" } }],
    );
  });
  after(() => rmSync(projects, { recursive: true, force: true }));

  it("groups a session's subagents by type", () => {
    const got = sessionAgents("s1", MAIN_ROOT, projects);
    assert.ok(got);
    assert.deepEqual(
      got.map(({ cost_usd, ...rest }) => rest),
      [
        { type: "worker", count: 2, output_tokens: 90, model: "claude-opus-4", peak_context: 100 },
        { type: "Explore", count: 1, output_tokens: 10, model: "claude-sonnet-4", peak_context: 100 },
      ],
    );
    // Billed tokens are input plus 5× output: opus at $4 and sonnet at $2 per million.
    assert.ok(Math.abs((got[0]?.cost_usd ?? 0) - ((200 + 250 + 300) * 4) / 1e6) < 1e-12);
    assert.ok(Math.abs((got[1]?.cost_usd ?? 0) - (150 * 2) / 1e6) < 1e-12);
  });

  it("gives each type the largest peak context of its subagents, none for a type with no usage, and the session its own", () => {
    const got = sessionAgents("s4", MAIN_ROOT, projects);
    assert.deepEqual(got?.map((a) => [a.type, a.peak_context]), [["worker", 50_100], ["Explore", undefined]]);
    assert.equal("peak_context" in got![1]!, false, "left out, not undefined");
    assert.equal(sessionPeakContext("s4", MAIN_ROOT, projects), 7_100, "its own calls, not its subagents'");
    assert.equal(sessionPeakContext("nope", MAIN_ROOT, projects), undefined, "no transcript to read");
  });

  it("gives [] for a session with no subagents, and undefined for one in no project folder", () => {
    assert.deepEqual([sessionAgents("s3", MAIN_ROOT, projects), sessionAgents("nope", MAIN_ROOT, projects)], [[], undefined]);
  });
});

describe("unitCosts", () => {
  const sub = (desc: string, usd: number | null, model: string, parent: string | null = null): PricedSubagent => ({ type: "worker", desc, parent, usd, output: 10, model });
  const subs = [sub("X1 the rows", 1, "claude-opus-4"), sub("X1-B the rest of the rows", 0.5, "claude-opus-4"), sub("X12 other", 9, "claude-opus-4"), sub("Y1 tail", null, "claude-fable-5"), sub("X1 a worker's own helper", 7, "claude-haiku-4", "a1")];

  it("sums each unit's own workers, continuations included, and leaves out other units and nested subagents", () => {
    assert.deepEqual(unitCosts(subs, ["X1", "Y1", "Z1"]), [
      { id: "X1", workers: 2, cost_usd: 1.5, output_tokens: 20, model: "claude-opus-4" },
      { id: "Y1", workers: 1, cost_usd: null, output_tokens: 10, model: "claude-fable-5" },
      { id: "Z1", workers: 0, cost_usd: null, output_tokens: 0, model: null },
    ]);
  });
});

describe("conductorUsd", () => {
  it("gives an old phase line's conductor dollars only when the session and every subagent are priced", () => {
    const agent = (cost_usd: number | null) => ({ type: "worker", count: 1, cost_usd, output_tokens: 0, model: null });
    assert.deepEqual([conductorUsd(5, [agent(1.5), agent(2)]), conductorUsd(5, [agent(1), agent(null)]), conductorUsd(5, undefined)], [{ conductor_usd: 1.5 }, {}, {}]);
  });
});
