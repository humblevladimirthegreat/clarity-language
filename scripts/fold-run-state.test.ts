import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { mergeJsonl, sessionKey } from "./fold-run-state.js";

describe("fold-run-state", () => {
  it("keeps one launch-log line per session, the finished one, in start order", () => {
    const started = '{"session":"s1","start":"2026-12-02T10:00:00Z"}';
    const finished = '{"session":"s1","start":"2026-12-02T10:00:00Z","end":"2026-12-02T10:20:00Z","exit":0}';
    const earlier = '{"session":"s0","start":"2026-12-01T10:00:00Z","end":"2026-12-01T10:20:00Z","exit":0}';
    assert.deepEqual(mergeJsonl([[finished], [started, earlier]], "start", sessionKey), [earlier, finished]);
    assert.deepEqual(mergeJsonl([[started], [finished]], "start", sessionKey), [finished]);
    const resumed = '{"session":"s1","start":"2026-12-02T10:00:00Z","end":"2026-12-02T11:00:00Z","exit":0,"cost_usd":3}';
    assert.deepEqual(mergeJsonl([[finished], [resumed]], "start", sessionKey), [resumed]);
    assert.deepEqual(mergeJsonl([[resumed], [finished]], "start", sessionKey), [resumed]);
  });

  it("keeps a schema 2 line with nested usage, lines and agents as written", () => {
    const window = (used: number) => ({ used_percentage: used, resets_at: 1800000000 });
    const line = JSON.stringify({
      schema: 2,
      role: "phase",
      story: "s",
      proposal: "s.md",
      phase: "P1",
      session: "s2",
      start: "2026-12-02T12:00:00Z",
      end: "2026-12-02T12:30:00Z",
      usage: { before: { five_hour: null, seven_day: window(10) }, after: { five_hour: window(3), seven_day: window(12) } },
      points_7d: 2,
      lines: { code: { added: 10, removed: 2, moved: 0 }, docs: { added: 1, removed: 0, moved: 4 } },
      agents: [{ type: "worker", count: 2, cost_usd: 1.5, output_tokens: 900, model: "claude-opus-5-5" }],
    });
    const started = '{"session":"s2","start":"2026-12-02T12:00:00Z"}';
    const out = mergeJsonl([[started], [line]], "start", sessionKey);
    assert.deepEqual(out, [line]);
    assert.deepEqual(JSON.parse(out[0]!), JSON.parse(line));
  });

  it("drops exact duplicate usage readings and sorts by captured_at seconds", () => {
    const a = '{"captured_at":100,"label":"before x"}';
    const b = '{"captured_at":200,"label":"after x"}';
    assert.deepEqual(mergeJsonl([[b, a], [a]], "captured_at", (l) => l), [a, b]);
  });

  it("unions hook fires by the whole line and sorts by their ISO t", () => {
    const fire = (t: string, hook: string) =>
      JSON.stringify({ t, hook, kind: "deny", session: "s1", agent: null, agentType: null });
    const a = fire("2026-12-02T10:00:00Z", "read-guard");
    const b = fire("2026-12-02T10:05:00Z", "call-counter");
    const c = fire("2026-12-02T10:05:00Z", "read-guard");
    assert.deepEqual(mergeJsonl([[a, c], [b, a]], "t", (l) => l), [a, c, b]);
  });
});
