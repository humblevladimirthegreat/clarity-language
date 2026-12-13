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

  it("unions usage readings and hook fires by the whole line, sorted by captured_at seconds or an ISO t", () => {
    const a = '{"captured_at":100,"label":"before x"}';
    const b = '{"captured_at":200,"label":"after x"}';
    const fire = (t: string, hook: string) => JSON.stringify({ t, hook, kind: "deny", session: "s1", agent: null, agentType: null });
    const f1 = fire("2026-12-02T10:00:00Z", "read-guard");
    const f2 = fire("2026-12-02T10:05:00Z", "call-counter");
    const f3 = fire("2026-12-02T10:05:00Z", "read-guard");
    const whole = (l: string) => l;
    assert.deepEqual(
      [mergeJsonl([[b, a], [a]], "captured_at", whole), mergeJsonl([[f1, f3], [f2, f1]], "t", whole)],
      [
        [a, b],
        [f1, f3, f2],
      ],
    );
  });
});
