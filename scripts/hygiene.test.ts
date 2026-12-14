import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { CHECKS, hasBanner, summaryLines, type HygieneFinding } from "./hygiene.ts";

describe("hygiene", () => {
  it("counts a `// ── Title ──` line comment as a banner and nothing else", () => {
    assert.equal(hasBanner("const a = 1;\n// ── Word pieces ──\nconst b = 2;\n"), true);
    assert.equal(hasBanner("  // ── Units (read.md#units) ─────────────────\n"), true);
    assert.equal(hasBanner("// Word pieces\n/* ── Block ── */\nconst s = '// ── in a string ── x';\n"), false);
  });

  it("prints each check's count, at most five findings, and where the full list is", () => {
    const finding = (n: number): HygieneFinding => ({ check: "soft-target", file: `src/f${n}.ts`, line: 1, message: "m" });
    const lines = summaryLines(CHECKS.slice(0, 2), [1, 2, 3, 4, 5, 6, 7].map(finding), "tmp/logs/hygiene.txt");
    assert.deepEqual(lines, [
      "source-size: 0 finding(s)",
      "soft-target: 7 finding(s)",
      ...[1, 2, 3, 4, 5].map((n) => `  src/f${n}.ts:1: m`),
      "  … 2 more",
      "hygiene: 7 finding(s), every one in tmp/logs/hygiene.txt",
    ]);
    assert.deepEqual(summaryLines(CHECKS.slice(0, 1), [], "x"), ["source-size: 0 finding(s)", "hygiene: 0 finding(s)"]);
  });
});
