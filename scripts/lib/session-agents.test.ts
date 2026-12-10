// sessionAgents on a small synthetic project folder built here (no real transcripts).
import assert from "node:assert/strict";
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { after, before, describe, it } from "node:test";

import { conductorUsd, sessionAgents, unitCosts, type PricedSubagent } from "./session-agents.ts";

const MAIN_ROOT = "/work/fake-repo";
const at = "2026-01-01T10:00:00.000Z";

/** An assistant line: API call `id` of `model`, with `output` output tokens. */
const call = (id: string, model: string, output: number) => ({ type: "assistant", timestamp: at, message: { id, model, usage: { input_tokens: 100, output_tokens: output }, content: [{ type: "text", text: "ok" }] } });

const jsonl = (lines: object[]): string => lines.map((o) => JSON.stringify(o)).join("\n") + "\n";

describe("sessionAgents", () => {
  let projects = "";
  before(() => {
    projects = mkdtempSync(join(tmpdir(), "ageben-session-agents-"));
    const dir = join(projects, MAIN_ROOT.replace(/[^A-Za-z0-9]/g, "-"));
    mkdirSync(dir, { recursive: true });
    const session = (id: string, agents: { id: string; type: string; lines: object[] }[]) => {
      writeFileSync(join(dir, `${id}.jsonl`), jsonl([call(`${id}-main`, "claude-opus-4", 500)]));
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
  });
  after(() => rmSync(projects, { recursive: true, force: true }));

  it("groups a session's subagents by type", () => {
    const got = sessionAgents("s1", MAIN_ROOT, projects);
    assert.ok(got);
    assert.deepEqual(
      got.map(({ cost_usd, ...rest }) => rest),
      [
        { type: "worker", count: 2, output_tokens: 90, model: "claude-opus-4" },
        { type: "Explore", count: 1, output_tokens: 10, model: "claude-sonnet-4" },
      ],
    );
    // Billed tokens are input plus 5× output: opus at $4 and sonnet at $2 per million.
    assert.ok(Math.abs((got[0]?.cost_usd ?? 0) - ((200 + 250 + 300) * 4) / 1e6) < 1e-12);
    assert.ok(Math.abs((got[1]?.cost_usd ?? 0) - (150 * 2) / 1e6) < 1e-12);
  });

  it("gives [] for a session with no subagents", () => {
    assert.deepEqual(sessionAgents("s3", MAIN_ROOT, projects), []);
  });

  it("gives undefined for a session in no project folder", () => {
    assert.equal(sessionAgents("nope", MAIN_ROOT, projects), undefined);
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
    assert.deepEqual(conductorUsd(5, [agent(1.5), agent(2)]), { conductor_usd: 1.5 });
    assert.deepEqual(conductorUsd(5, []), { conductor_usd: 5 });
    assert.deepEqual(conductorUsd(5, [agent(1), agent(null)]), {});
    assert.deepEqual(conductorUsd(undefined, [agent(1)]), {});
    assert.deepEqual(conductorUsd(5, undefined), {});
  });
});
