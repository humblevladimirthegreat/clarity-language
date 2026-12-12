// The `full-runs.jsonl` line helpers, on each phase spelling the local log holds and on an optimization applier's line.
import assert from "node:assert/strict";
import { mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { describe, it } from "node:test";

import { lineRole, lineStory, parseRunLine, PHASE_OWNER, phaseLabel, readRunLines, RUN_LINE_SCHEMA, runLineSchema, sessionRole } from "./full-runs-line.ts";

describe("full-runs-line", () => {
  it("labels each phase spelling P<n>", () => {
    assert.equal(RUN_LINE_SCHEMA, 2);
    assert.equal(phaseLabel("P1"), "P1");
    assert.equal(phaseLabel("1"), "P1");
    assert.equal(phaseLabel(1), "P1");
    assert.equal(phaseLabel(12), "P12");
    assert.equal(phaseLabel("P5a"), "P5a");
    assert.equal(phaseLabel("5b"), "P5b");
    assert.equal(phaseLabel("Phase 3"), "P3");
    assert.equal(phaseLabel("cleanup"), "cleanup");
    assert.equal(phaseLabel(undefined), undefined);
    assert.equal(phaseLabel(null), undefined);
    assert.equal(phaseLabel(""), undefined);
  });

  it("gives a line's role: its own, else phase for a line with a phase, else unknown", () => {
    assert.equal(lineRole({ role: "retro" }), "retro");
    assert.equal(lineRole({ role: "phase", phase: "P1" }), "phase");
    assert.equal(lineRole({ phase: "P1" }), "phase");
    assert.equal(lineRole({ phase: "1" }), "phase");
    assert.equal(lineRole({ phase: 1 }), "phase");
    assert.equal(lineRole({}), "unknown");
  });

  it("gives a phase line's session the phase owner role, a new line's and an old conductor's alike", () => {
    assert.equal(PHASE_OWNER, "phase-owner");
    assert.equal(sessionRole({ role: "phase", phase: "P1" }), PHASE_OWNER);
    assert.equal(sessionRole({ phase: "1" }), PHASE_OWNER);
    assert.equal(sessionRole({ role: "planner" }), "planner");
    assert.equal(sessionRole({}), "unknown");
  });

  it("gives a line's story: its own, else its proposal without .md and an applier's opt- prefix", () => {
    assert.equal(lineStory({ proposal: "demo.md" }), "demo");
    assert.equal(lineStory({ proposal: "opt-demo.md", role: "optimization-applier" }), "demo");
    assert.equal(lineStory({ proposal: "opt-in.md", role: "planner" }), "opt-in");
    assert.equal(lineStory({ proposal: "opt-demo.md", role: "optimization-applier", story: "demo" }), "demo");
    assert.equal(lineStory({ proposal: "demo.md", story: "other" }), "other");
  });

  it("reads the lines, dropping only a cut-off last line, and nothing from a missing file", () => {
    const dir = mkdtempSync(join(tmpdir(), "full-runs-line-"));
    try {
      const file = join(dir, "full-runs.jsonl");
      const lines = [
        JSON.stringify({ proposal: "a.md", phase: "P1", session: "s1" }),
        JSON.stringify({ proposal: "a.md", phase: "1", session: "s2" }),
        JSON.stringify({ proposal: "a.md", phase: 1, session: "s3" }),
        JSON.stringify({ schema: 2, role: "phase", story: "a", proposal: "a.md", phase: "P2", session: "s4", lines: { code: { added: 1, removed: 0, moved: 0 } } }),
        '{"proposal":"a.md","sess',
      ];
      writeFileSync(file, lines.join("\n"));
      const read = readRunLines(file);
      assert.deepEqual(
        read.map((l) => l.session),
        ["s1", "s2", "s3", "s4"],
      );
      assert.deepEqual(
        read.map((l) => phaseLabel(l.phase)),
        ["P1", "P1", "P1", "P2"],
      );
      assert.deepEqual(read[3]!.lines, { code: { added: 1, removed: 0, moved: 0 } });
      assert.deepEqual(readRunLines(join(dir, "none.jsonl")), []);
    } finally {
      rmSync(dir, { recursive: true, force: true });
    }
  });

  it("throws, naming the file and line, on a line mid-file that is not JSON or that the schema refuses", () => {
    const dir = mkdtempSync(join(tmpdir(), "full-runs-line-"));
    try {
      const file = join(dir, "full-runs.jsonl");
      const good = JSON.stringify({ proposal: "a.md", session: "s1" });
      writeFileSync(file, [good, "{not json", good, ""].join("\n"));
      assert.throws(() => readRunLines(file), /full-runs\.jsonl:2: not a JSON line/);
      writeFileSync(file, [good, JSON.stringify({ proposal: "a.md", phase: "P2" }), ""].join("\n"));
      assert.throws(() => readRunLines(file), /full-runs\.jsonl:2: not a run line/);
    } finally {
      rmSync(dir, { recursive: true, force: true });
    }
  });

  it("parses a well-formed line, keeping its unnamed keys in their order, and refuses a misspelt or wrongly typed field", () => {
    const text = JSON.stringify({ proposal: "a.md", phase: "P1", extra: { x: 1 }, session: "s1", cost_usd: 2, usage: { five_hour: null, seven_day: { used_percentage: 3, resets_at: 9 } } });
    const line = parseRunLine(text);
    assert.equal(line?.session, "s1");
    assert.equal(line?.usage?.seven_day?.used_percentage, 3);
    assert.equal(JSON.stringify(line), text);
    assert.equal(parseRunLine(JSON.stringify({ proposal: "a.md", sesion: "s1" })), null);
    assert.equal(parseRunLine(JSON.stringify({ proposal: "a.md", session: "s1", cost_usd: "2" })), null);
    assert.equal(parseRunLine(JSON.stringify({ proposal: "a.md", session: "s1", agents: [{ type: "worker", count: "1" }] })), null);
    assert.equal(parseRunLine(JSON.stringify({ session: "s1" })), null);
    assert.equal(parseRunLine("[1]"), null);
    assert.equal(parseRunLine("{not json"), null);
    assert.equal(parseRunLine(""), null);
    assert.equal(runLineSchema.safeParse({ proposal: "a.md", session: "s1", head_start: null, epic: null }).success, true);
  });
});
