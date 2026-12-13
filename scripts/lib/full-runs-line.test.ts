// The `full-runs.jsonl` line helpers, on each phase spelling the local log holds and on an optimization applier's line.
import assert from "node:assert/strict";
import { mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { describe, it } from "node:test";

import { lineRole, lineStory, parseRunLine, phaseLabel, readRunLines, sessionRole } from "./full-runs-line.ts";

describe("full-runs-line", () => {
  it("labels each phase spelling P<n>", () => {
    const raw: unknown[] = ["P1", "1", 1, "P5a", "Phase 3", "cleanup", undefined, ""];
    assert.deepEqual(raw.map(phaseLabel), ["P1", "P1", "P1", "P5a", "P3", "cleanup", undefined, undefined]);
  });

  it("gives a line's role: its own, else phase for a line with a phase, else unknown; a phase line's session the phase owner's", () => {
    const lines = [{ role: "retro" }, { role: "phase", phase: "P1" }, { phase: 1 }, {}];
    assert.deepEqual(
      lines.map((l) => [lineRole(l), sessionRole(l)]),
      [
        ["retro", "retro"],
        ["phase", "phase-owner"],
        ["phase", "phase-owner"],
        ["unknown", "unknown"],
      ],
    );
  });

  it("gives a line's story: its own, else its proposal without .md and an applier's opt- prefix", () => {
    const lines = [
      { proposal: "demo.md" },
      { proposal: "opt-demo.md", role: "optimization-applier" },
      { proposal: "opt-in.md", role: "planner" },
      { proposal: "demo.md", story: "other" },
    ];
    assert.deepEqual(lines.map(lineStory), ["demo", "demo", "opt-in", "other"]);
  });

  it("reads the lines, dropping only a cut-off last line, and nothing from a missing file", () => {
    const dir = mkdtempSync(join(tmpdir(), "full-runs-line-"));
    try {
      const file = join(dir, "full-runs.jsonl");
      const lines = [
        { proposal: "a.md", phase: 1, session: "s1" },
        { schema: 2, role: "phase", story: "a", proposal: "a.md", phase: "P2", session: "s2", lines: { code: { added: 1, removed: 0, moved: 0 } } },
      ];
      writeFileSync(file, [...lines.map((l) => JSON.stringify(l)), '{"proposal":"a.md","sess'].join("\n"));
      assert.deepEqual(readRunLines(file), lines);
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
    const text = JSON.stringify({ proposal: "a.md", phase: "P1", extra: { x: 1 }, session: "s1", head_start: null, epic: null, usage: { five_hour: null, seven_day: { used_percentage: 3, resets_at: 9 } } });
    assert.equal(JSON.stringify(parseRunLine(text)), text);
    const refused = [JSON.stringify({ proposal: "a.md", sesion: "s1" }), JSON.stringify({ proposal: "a.md", session: "s1", agents: [{ type: "worker", count: "1" }] }), "{not json", ""];
    assert.deepEqual(refused.map(parseRunLine), [null, null, null, null]);
  });
});
