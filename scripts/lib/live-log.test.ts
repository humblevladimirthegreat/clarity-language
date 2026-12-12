import assert from "node:assert/strict";
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { describe, it } from "node:test";

import { clipLine, lastTurns, liveSessions, openSession, turnsOf } from "./live-log.ts";
import { worktreePath } from "./run-queue-procs.ts";
import { liveHead, turnLine } from "../runner-ui/live-log-view.ts";

const assistant = (content: unknown[], extra: Record<string, unknown> = {}): string => JSON.stringify({ type: "assistant", timestamp: "2026-12-10T10:00:00.000Z", message: { content }, ...extra });
const user = (content: unknown): string => JSON.stringify({ type: "user", timestamp: "2026-12-10T10:00:01.000Z", message: { content } });

describe("live log", () => {
  it("clips a turn to one line", () => {
    assert.equal(clipLine("a\n  b\tc"), "a b c");
    assert.equal(clipLine("x".repeat(20), 10), `${"x".repeat(9)}…`);
  });

  it("reads text, tool calls and results, and skips thinking, prompts, sidechains and other lines", () => {
    const lines = [
      user("the prompt"),
      JSON.stringify({ type: "ai-title", title: "t" }),
      assistant([{ type: "thinking", thinking: "hm" }, { type: "text", text: "Reading the story." }]),
      assistant([{ type: "tool_use", name: "Bash", input: { command: "git status", description: "Show status" } }]),
      user([{ type: "tool_result", content: "clean" }]),
      user([{ type: "tool_result", content: [{ type: "text", text: "boom" }], is_error: true }]),
      assistant([{ type: "tool_use", name: "Read", input: { file_path: "/a.ts" } }]),
      assistant([{ type: "text", text: "a leaf's turn" }], { isSidechain: true }),
    ];
    const turns = turnsOf(lines.map((l) => JSON.parse(l)));
    assert.deepEqual(
      turns.map((t) => [t.kind, t.text, t.error ?? false]),
      [
        ["text", "Reading the story.", false],
        ["tool", "Bash: Show status · git status", false],
        ["result", "clean", false],
        ["result", "boom", true],
        ["tool", "Read: /a.ts", false],
      ],
    );
  });

  it("keeps the last turns of a transcript", () => {
    const dir = mkdtempSync(join(tmpdir(), "live-log-"));
    try {
      const file = join(dir, "s.jsonl");
      writeFileSync(file, Array.from({ length: 40 }, (_, i) => assistant([{ type: "text", text: `turn ${i}` }])).join("\n") + "\n");
      const turns = lastTurns(file, 25);
      assert.equal(turns.length, 25);
      assert.equal(turns[0]!.text, "turn 15");
      assert.equal(turns.at(-1)!.text, "turn 39");
    } finally {
      rmSync(dir, { recursive: true, force: true });
    }
  });

  it("drops a transcript's cut-off last line and throws on any other line that does not parse", () => {
    const dir = mkdtempSync(join(tmpdir(), "live-log-"));
    try {
      const file = join(dir, "s.jsonl");
      writeFileSync(file, `${assistant([{ type: "text", text: "done" }])}\n{"type":"assist`);
      assert.deepEqual(lastTurns(file).map((t) => t.text), ["done"]);
      writeFileSync(file, `not json\n${assistant([{ type: "text", text: "done" }])}\n`);
      assert.throws(() => lastTurns(file), /s\.jsonl:1: not a JSON line/);
    } finally {
      rmSync(dir, { recursive: true, force: true });
    }
  });

  it("finds a slot's open session and its transcript", () => {
    const root = mkdtempSync(join(tmpdir(), "live-log-root-"));
    try {
      const runs = join(worktreePath("s1", root), "tmp", "state");
      mkdirSync(runs, { recursive: true });
      writeFileSync(
        join(runs, "full-runs.jsonl"),
        [
          { role: "phase", story: "s1", phase: "1", session: "old", start: "a", end: "b" },
          { role: "phase", story: "s1", phase: "2", session: "live", start: "c" },
          { role: "phase", story: "other", phase: "1", session: "x", start: "d" },
        ]
          .map((l) => JSON.stringify(l))
          .join("\n"),
      );
      assert.equal(openSession(join(runs, "full-runs.jsonl"), "s1")?.session, "live");
      const projects = join(root, "projects");
      mkdirSync(join(projects, "-some-cwd"), { recursive: true });
      writeFileSync(join(projects, "-some-cwd", "live.jsonl"), assistant([{ type: "text", text: "hi" }]));
      const [found, none] = liveSessions(root, ["s1", "s2"], projects);
      assert.equal(found!.session, "live");
      assert.deepEqual(found!.turns.map((t) => t.text), ["hi"]);
      assert.equal(liveHead(found!), "s1 · phase 2");
      assert.equal(none!.note, "no session open");
      assert.equal(liveHead(none!), "s2 · no session open");
    } finally {
      rmSync(root, { recursive: true, force: true });
    }
  });

  it("starts a turn's line with its mark", () => {
    assert.match(turnLine({ at: null, kind: "tool", text: "Read: /a.ts" }), /^⚙ Read: \/a\.ts$/);
  });
});
