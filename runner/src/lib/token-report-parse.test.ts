// Tests token-report-parse.ts on usage objects, tool inputs and a small transcript built here.
import assert from "node:assert/strict";
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { describe, it } from "node:test";

import { analyse, editFailReason, hookFires, kindOf, listTranscripts, weight } from "./token-report-parse.ts";
import type { Transcript } from "./token-report-parse.ts";

/** A main-session transcript of three API calls: a Read, a failing verify, then a closing text 2.5 minutes later. */
function threeCalls(): Transcript {
  const lines = [
    { type: "assistant", timestamp: "2026-01-01T10:00:00.000Z", message: { id: "m1", usage: { input_tokens: 10, cache_read_input_tokens: 1000, output_tokens: 20 }, content: [{ type: "tool_use", id: "t1", name: "Read", input: { file_path: "docs/a.md" } }] } },
    { type: "user", timestamp: "2026-01-01T10:00:01.000Z", message: { content: [{ type: "tool_result", tool_use_id: "t1", content: "x".repeat(36) }] } },
    { type: "assistant", timestamp: "2026-01-01T10:00:30.000Z", message: { id: "m2", usage: { input_tokens: 10, cache_creation_input_tokens: 500, cache_creation: { ephemeral_5m_input_tokens: 500 }, output_tokens: 10 }, content: [{ type: "text", text: "Checking." }, { type: "tool_use", id: "t2", name: "Bash", input: { command: "npm run verify -- --changed" } }] } },
    { type: "user", timestamp: "2026-01-01T10:01:00.000Z", message: { content: [{ type: "tool_result", tool_use_id: "t2", content: "verify: FAIL\nfailed: example rows" }] } },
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

  it("classifies a Read, an Edit, a check and a scratch Bash, and reads a lookup behind a subshell, cd, assignment, timeout or git -C, and the query tools, as exploration", () => {
    const rows: [string, string][] = [
      ["cd /repo && npm run verify -- --changed", "check"],
      ["cat > tmp/scratch/b4b-sweep.ts <<'EOF'\nconsole.log(1)\nEOF", "scripted edit"],
      ["npx --no-install tsx tmp/scratch/b4b-sweep.ts", "one-off tool"],
      ["( cd /repo/tmp/worktrees/U1 && sed -n 1,58p docs/meta/a.md )", "exploration"],
      ["P=docs/plans/a.md && sed -n '3,5p' $P", "exploration"],
      ["f=$(ls -t docs/ideas | head -1); grep -n x \"$f\"", "exploration"],
      ["cd /repo; timeout 60 grep -rn x src", "exploration"],
      ["git -C tmp/worktrees/U1 log --oneline -3", "exploration"],
      ["for f in a b; do grep -c x $f; done", "exploration"],
      ["npm run -s outline -- --all docs/a.md", "exploration"],
      ["npm run -s backlog -- show s1", "exploration"],
      ["node tools/x.mjs --help | head -20", "exploration"],
      ["cd /repo; nproc; grep -n 'a|b' scripts/x.ts 2>/dev/null | head", "exploration"],
      ["for f in a.ts b.ts; do c=$(git log --format=%h -- $f | tail -1); echo \"== $f $c\"; done", "exploration"],
      ["npm run -s procedure -- 'a.' 2>&1 | grep -n link", "exploration"],
      ["cd /repo; git worktree list; git branch; command grep -rn x scripts | command grep -v test", "exploration"],
      ["git branch -D old && git log -1", "git"],
      // A part that writes or changes state makes the whole command something else.
      ["grep -n x a.md > tmp/scratch/hits.txt", "bash other"],
      ["mkdir -p tmp/scratch && ls tmp/scratch", "bash other"],
      ["ls tmp && rm -f tmp/a", "bash other"],
      // A write form, a backlog write, a git write and a state-changing script stay what they were.
      ["npm run -s outline -- --write joins", "edit"],
      ["npm run -s backlog -- new s2 --epic e", "bash other"],
      ["git -C tmp/worktrees/U1 commit -m x", "git"],
      ["npm run fold-run-state .claude/worktrees/a && git diff --stat", "bash other"],
    ];
    assert.deepEqual(
      [kindOf("Read", { file_path: "docs/guide/keys.md" }), kindOf("Edit", { file_path: "src/a.ts", old_string: "a", new_string: "b" }), ...rows.map(([command]) => kindOf("Bash", { command }))],
      ["exploration", "edit", ...rows.map(([, kind]) => kind)],
    );
  });

  /** The flags of a main session of these Bash calls, each with its result: kind, calls, note. */
  const flagsOf = (steps: [string, string][]) => analyse({ ...threeCalls(), lines: oneCallTurns(steps) }).flags.map((f) => [f.kind, f.calls, f.note]);
  const scoped = "npm run verify -- --changed";

  it("calls a check rerun after a scoped check's FAIL line a rerun after a failure", () => {
    const failed = ["verify --changed: FAIL, 1 new (full log: x)", "verify --since main: FAIL, 2 new", "verify: FAIL"];
    for (const line of failed) assert.deepEqual(flagsOf([[scoped, line], [scoped, "verify --changed: PASS"]]), [["rerun", [1, 2], `${scoped}, after a failure`]], line);
    assert.deepEqual(flagsOf([[scoped, "verify --changed: PASS, 0 new"], [scoped, ""]]), [["rerun", [1, 2], `${scoped}, after a pass`]]);
  });

  it("lists no rerun once a script in a heredoc has edited a file in the call of another check, and one when a check only kept its output", () => {
    const fix = "python3 - <<'EOF'\nopen('a.ts', 'w').write('')\nEOF\nnpm test -- a.test.ts";
    assert.deepEqual(flagsOf([[scoped, "verify --changed: FAIL, 1 new"], [fix, "ok"], [scoped, ""]]), []);
    assert.deepEqual(flagsOf([[scoped, ""], ["npm test | tee tmp/out.txt", "ok"], [scoped, ""]]).map(([kind, calls]) => [kind, calls]), [["rerun", [1, 3]]]);
  });

  it("flags a call that outlived its timeout and went on in the background, and no other background call", () => {
    const moved = "Command did not complete within its 120s timeout and was moved to the background (ID: b1). Output is being written to: /tmp/b1.output.";
    assert.deepEqual(flagsOf([["sleep 999", moved], ["sleep 1", "Command running in background with ID: b2."]]), [["timeout", [1], "sleep 999"]]);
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
    assert.deepEqual(
      a.toolCalls.map((c) => c.error),
      [true, undefined],
    );
    assert.equal("error" in a.toolCalls[1]!, false);
  });
});

describe("token-report-parse: reading transcripts", () => {
  const line = (o: object) => JSON.stringify(o);
  const stamped = (id: string) => line({ type: "assistant", timestamp: "2026-01-01T10:00:00.000Z", message: { id, usage: { input_tokens: 10 }, content: [] } });
  const withDir = (files: Record<string, string>, body: (dir: string) => void) => {
    const dir = mkdtempSync(join(tmpdir(), "token-parse-"));
    try {
      for (const [name, text] of Object.entries(files)) {
        mkdirSync(dirname(join(dir, name)), { recursive: true });
        writeFileSync(join(dir, name), text);
      }
      body(dir);
    } finally {
      rmSync(dir, { recursive: true, force: true });
    }
  };
  const all = { since: null, until: null, skip: [] };

  it("drops a cut-off last line, and throws on a bad line mid-file naming the file and line", () => {
    withDir({ "s1.jsonl": `${stamped("m1")}\n{"type":"assi` }, (dir) => {
      assert.deepEqual(listTranscripts(dir, all).map((t) => t.lines.length), [1]);
    });
    withDir({ "s1.jsonl": `${stamped("m1")}\n{"type":"assi\n${stamped("m2")}\n` }, (dir) => {
      assert.throws(() => listTranscripts(dir, all), /s1\.jsonl:2: not a JSON line/);
    });
  });

  it("throws on a main transcript none of whose lines has a timestamp", () => {
    withDir({ "s1.jsonl": `${line({ type: "summary" })}\n` }, (dir) => {
      assert.throws(() => listTranscripts(dir, all), /s1\.jsonl: no line has a timestamp/);
    });
  });

  it("reads a subagent with no meta file as undescribed, and throws on a meta file that is not JSON", () => {
    const files = { "s1.jsonl": `${stamped("m1")}\n`, "s1/subagents/agent-a1.jsonl": `${stamped("m2")}\n` };
    withDir(files, (dir) => {
      const sub = listTranscripts(dir, all).find((t) => t.sub)!;
      assert.deepEqual([sub.id, sub.desc, sub.depth], ["a1", "", 1]);
    });
    withDir({ ...files, "s1/subagents/agent-a1.meta.json": "{ not json" }, (dir) => {
      assert.throws(() => listTranscripts(dir, all), /agent-a1\.meta\.json: not JSON/);
    });
  });

  it("starts a subagent at its Agent call in its parent, not at its copied first line", () => {
    const at = (min: number) => `2026-01-01T10:${String(min).padStart(2, "0")}:00.000Z`;
    const call = (id: string, min: number) => line({ type: "assistant", timestamp: at(min), message: { id: `m${id}`, content: [{ type: "tool_use", id, name: "Agent", input: {} }] } });
    const result = (id: string, min: number, text: string, toolUseResult?: object) =>
      line({ type: "user", timestamp: at(min), toolUseResult, message: { content: [{ type: "tool_result", tool_use_id: id, content: [{ type: "text", text }] }] } });
    const files = {
      // a1 is named by its finished result's text; a3 only by its meta's toolUseId (still running)
      "s1.jsonl": [stamped("m0"), call("u1", 5), call("u3", 7), result("u1", 20, "done\nagentId: a1\n<usage>")].join("\n") + "\n",
      "s1/subagents/agent-a1.jsonl": [stamped("c1"), call("u2", 9), result("u2", 9, "launched", { agentId: "a2" })].join("\n") + "\n",
      // a2 was started by a1, whose async launch result names it
      "s1/subagents/agent-a2.jsonl": `${stamped("c2")}\n`,
      "s1/subagents/agent-a2.meta.json": line({ parentAgentId: "a1", spawnDepth: 2 }),
      "s1/subagents/agent-a3.jsonl": `${stamped("c3")}\n`,
      "s1/subagents/agent-a3.meta.json": line({ toolUseId: "u3" }),
      // a4 has no call naming it: its first timestamp
      "s1/subagents/agent-a4.jsonl": `${stamped("c4")}\n`,
    };
    withDir(files, (dir) => {
      const subs = listTranscripts(dir, all).filter((t) => t.sub);
      assert.deepEqual(Object.fromEntries(subs.map((t) => [t.id, t.start])), { a1: at(5), a2: at(9), a3: at(7), a4: at(0) });
    });
  });

  it("starts a subagent with no Agent call at its first message, not at a leading attachment carrying the driver's start", () => {
    const attachment = line({ type: "attachment", timestamp: "2026-01-01T09:00:00.000Z", attachment: { type: "queued_command" } });
    withDir({ "s1.jsonl": `${stamped("m0")}\n`, "s1/subagents/agent-a1.jsonl": `${attachment}\n${stamped("c1")}\n` }, (dir) => {
      const sub = listTranscripts(dir, all).find((t) => t.sub)!;
      assert.equal(sub.start, "2026-01-01T10:00:00.000Z");
    });
  });

  it("counts a message with no usage, or with renamed token fields, as unpriced rather than as 0", () => {
    const lines = [
      stamped("m1"),
      line({ type: "assistant", timestamp: "2026-01-01T10:00:01.000Z", message: { id: "m2", content: [] } }),
      line({ type: "assistant", timestamp: "2026-01-01T10:00:02.000Z", message: { id: "m3", usage: { inputTokens: 500 }, content: [] } }),
    ];
    const a = analyse({ ...threeCalls(), lines });
    assert.deepEqual([a.n, a.unpriced, a.cost], [3, 2, 10]);
  });

  it("throws on a hook-fires line mid-file that is not JSON", () => {
    withDir({ "fires.jsonl": `${line({ hook: "h", kind: "deny", session: "s1" })}\nnot json\n${line({ hook: "h", kind: "deny", session: "s1" })}\n` }, (dir) => {
      assert.throws(() => hookFires(join(dir, "fires.jsonl"), ["s1"]), /fires\.jsonl:2: not a JSON line/);
    });
  });
});
