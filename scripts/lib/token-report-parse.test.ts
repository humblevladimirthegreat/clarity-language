// Tests token-report-parse.ts on usage objects, tool inputs and a small transcript built here.
import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { analyse, editFailReason, kindOf, weight } from "./token-report-parse.ts";
import type { Transcript } from "./token-report-parse.ts";

/** A main-session transcript of three API calls: a Read, a failing verify, then a closing text 2.5 minutes later. */
function threeCalls(): Transcript {
  const lines = [
    { type: "assistant", timestamp: "2026-01-01T10:00:00.000Z", message: { id: "m1", usage: { input_tokens: 10, cache_read_input_tokens: 1000, output_tokens: 20 }, content: [{ type: "tool_use", id: "t1", name: "Read", input: { file_path: "docs/a.md" } }] } },
    { type: "user", timestamp: "2026-01-01T10:00:01.000Z", message: { content: [{ type: "tool_result", tool_use_id: "t1", content: "x".repeat(36) }] } },
    { type: "assistant", timestamp: "2026-01-01T10:00:30.000Z", message: { id: "m2", usage: { input_tokens: 10, cache_creation_input_tokens: 500, cache_creation: { ephemeral_5m_input_tokens: 500 }, output_tokens: 10 }, content: [{ type: "text", text: "Checking." }, { type: "tool_use", id: "t2", name: "Bash", input: { command: "npm run verify -- --changed" } }] } },
    { type: "user", timestamp: "2026-01-01T10:01:00.000Z", message: { content: [{ type: "tool_result", tool_use_id: "t2", content: "verify: FAIL\nfailed: grammar rows" }] } },
    { type: "assistant", timestamp: "2026-01-01T10:03:00.000Z", message: { id: "m3", usage: { input_tokens: 10, cache_read_input_tokens: 2000, output_tokens: 5 }, content: [{ type: "text", text: "done" }] } },
  ];
  return { session: "aaaa1111", sub: false, lines: lines.map((o) => JSON.stringify(o)), start: "2026-01-01T10:00:00.000Z", id: "", desc: "", type: "", parent: null, depth: 0 };
}

/** Transcript lines of one Bash call per API call (100 input tokens each), each with its result. */
function oneCallTurns(steps: [string, string][]): string[] {
  return steps.flatMap(([command, result], i) => [
    { type: "assistant", timestamp: `2026-01-01T10:00:0${i}.000Z`, message: { id: `m${i + 1}`, usage: { input_tokens: 100 }, content: [{ type: "tool_use", id: `t${i + 1}`, name: "Bash", input: { command } }] } },
    { type: "user", timestamp: `2026-01-01T10:00:0${i}.500Z`, message: { content: [{ type: "tool_result", tool_use_id: `t${i + 1}`, content: result }] } },
  ]).map((o) => JSON.stringify(o));
}

describe("token-report-parse", () => {
  it("weighs one usage object by relative price", () => {
    const u = { input_tokens: 10, cache_creation: { ephemeral_1h_input_tokens: 100, ephemeral_5m_input_tokens: 40 }, cache_read_input_tokens: 1000, output_tokens: 20 };
    assert.equal(weight(u), 10 + 100 * 2 + 40 * 1.25 + 1000 * 0.1 + 20 * 5);
  });

  it("classifies a Read, an Edit, a check Bash and a scratch Bash", () => {
    assert.equal(kindOf("Read", { file_path: "docs/grammar/verbs.md" }), "exploration");
    assert.equal(kindOf("Edit", { file_path: "src/a.ts", old_string: "a", new_string: "b" }), "edit");
    assert.equal(kindOf("Bash", { command: "cd /repo && npm run verify -- --changed" }), "check");
    assert.equal(kindOf("Bash", { command: "cat > tmp/scratch/b4b-sweep.ts <<'EOF'\nconsole.log(1)\nEOF" }), "scripted edit");
    assert.equal(kindOf("Bash", { command: "npx --no-install tsx tmp/scratch/b4b-sweep.ts" }), "one-off tool");
  });

  it("analyses a three-call transcript: its call rows and longest gap", () => {
    const a = analyse(threeCalls());
    assert.equal(a.n, 3);
    assert.equal(a.cost, 210 + 685 + 235);
    assert.equal(a.gap, 150_000);
    assert.deepEqual(a.flags, []);
    assert.deepEqual(
      a.gaps.map((g) => [g.ms, g.before?.n, g.after?.n ?? null]),
      [[30_000, 1, 2], [150_000, 2, null]],
    );
    assert.deepEqual(a.gaps[1]!.before, { n: 2, kind: "check", label: "Bash: npm run verify -- --changed" });
    assert.deepEqual(
      a.toolCalls.map(({ n, msgId, ownCost, kind, tok, ctx, resultChars, before, label }) => ({ n, msgId, ownCost, kind, tok, ctx, resultChars, before, label })),
      [
        { n: 1, msgId: "m1", ownCost: 210, kind: "exploration", tok: 10, ctx: 1010, resultChars: 36, before: "", label: "Read: docs/a.md" },
        { n: 2, msgId: "m2", ownCost: 685, kind: "check", tok: 10, ctx: 510, resultChars: 33, before: "Checking.", label: "Bash: npm run verify -- --changed" },
      ],
    );
    // The Read's input (7 tokens, carried 2 calls) and its result (10 tokens, carried 1 call).
    assert.ok(Math.abs(a.toolCalls[0]!.carry - (7 * 2.1 + 10 * 2)) < 1e-9);
  });

  it("flags a refused Edit with its reason, and not an Edit that succeeded", () => {
    const lines = [
      { type: "assistant", timestamp: "2026-01-01T10:00:00.000Z", message: { id: "m1", usage: { input_tokens: 10 }, content: [{ type: "tool_use", id: "t1", name: "Edit", input: { file_path: "docs/a.md", old_string: "a", new_string: "b" } }] } },
      { type: "user", timestamp: "2026-01-01T10:00:01.000Z", message: { content: [{ type: "tool_result", tool_use_id: "t1", is_error: true, content: "<tool_use_error>File has been modified since read, either by the user or by a linter.</tool_use_error>" }] } },
      { type: "assistant", timestamp: "2026-01-01T10:00:02.000Z", message: { id: "m2", usage: { input_tokens: 10 }, content: [{ type: "tool_use", id: "t2", name: "Edit", input: { file_path: "docs/a.md", old_string: "a", new_string: "b" } }] } },
      { type: "user", timestamp: "2026-01-01T10:00:03.000Z", message: { content: [{ type: "tool_result", tool_use_id: "t2", content: "The file docs/a.md has been updated successfully." }] } },
    ];
    const a = analyse({ ...threeCalls(), lines: lines.map((o) => JSON.stringify(o)) });
    assert.deepEqual(a.flags.map((f) => [f.kind, f.calls, f.note]), [["edit-fail", [1], "stale: docs/a.md"]]);
    assert.equal(editFailReason("<tool_use_error>File has not been read yet. Read it first before writing to it.</tool_use_error>"), "unread");
    assert.equal(editFailReason("<tool_use_error>Found 3 matches of the string to replace, but replace_all is false."), "not-unique");
  });

  it("flags a chain of turns that used no earlier result, and not one whose turns did", () => {
    const flagsOf = (steps: [string, string][]) => analyse({ ...threeCalls(), lines: oneCallTurns(steps) }).flags.map((f) => [f.kind, f.calls, f.cost]);
    // Three greps on separate files: none names a word or line an earlier result showed.
    assert.deepEqual(
      flagsOf([
        ["grep -n alpha docs/one.md", "12:alpha here"],
        ["grep -n beta docs/two.md", "40:beta there"],
        ["grep -n gamma docs/three.md", "7:gamma"],
      ]),
      [["chain", [1, 2, 3], 200]],
    );
    // Each turn reads what the one before found: a path from a grep -l, then lines near its hit.
    assert.deepEqual(
      flagsOf([
        ["grep -rl alpha docs", "docs/found.md"],
        ["grep -n alpha docs/found.md", "120:alpha"],
        ["sed -n 110,140p docs/found.md", "text"],
      ]),
      [],
    );
    // The same command read again in another slice joins the run, though its line numbers are near the first result's.
    assert.deepEqual(
      flagsOf([
        ["grep -n alpha docs/one.md | head -20", "12:alpha\n30:alpha"],
        ["grep -n alpha docs/one.md | sed -n 21,40p", "45:alpha"],
        ["grep -n beta docs/two.md", "3:beta"],
      ]),
      [["chain", [1, 2, 3], 200]],
    );
  });

  it("marks the row of a call whose result was an error, and leaves the others without the field", () => {
    const lines = [
      { type: "assistant", timestamp: "2026-01-01T10:00:00.000Z", message: { id: "m1", usage: { input_tokens: 10 }, content: [{ type: "tool_use", id: "t1", name: "Read", input: { file_path: "docs/gone.md" } }] } },
      { type: "user", timestamp: "2026-01-01T10:00:01.000Z", message: { content: [{ type: "tool_result", tool_use_id: "t1", is_error: true, content: "File does not exist." }] } },
      { type: "assistant", timestamp: "2026-01-01T10:00:02.000Z", message: { id: "m2", usage: { input_tokens: 10 }, content: [{ type: "tool_use", id: "t2", name: "Read", input: { file_path: "docs/a.md" } }] } },
      { type: "user", timestamp: "2026-01-01T10:00:03.000Z", message: { content: [{ type: "tool_result", tool_use_id: "t2", is_error: false, content: "text" }] } },
    ];
    const a = analyse({ ...threeCalls(), lines: lines.map((o) => JSON.stringify(o)) });
    assert.equal(a.toolCalls[0]!.error, true);
    assert.equal("error" in a.toolCalls[1]!, false);
  });
});
