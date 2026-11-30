import assert from "node:assert/strict";
import { mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { describe, it } from "node:test";

// @ts-expect-error: a plain .mjs hook with no type declarations
import { bump, CAP, COUNTED, reminder, STEP } from "./count-calls.mjs";

describe("count-calls", () => {
  it("reminds at the cap and every STEP calls after, never before", () => {
    assert.equal(reminder(CAP - 1), null);
    assert.match(reminder(CAP), new RegExp(`${CAP} tool calls`));
    assert.equal(reminder(CAP + 1), null);
    assert.match(reminder(CAP + STEP), /left:/);
  });

  it("counts each agent apart", () => {
    const dir = mkdtempSync(join(tmpdir(), "count-calls-"));
    try {
      assert.equal(bump(dir, "a1"), 1);
      assert.equal(bump(dir, "a1"), 2);
      assert.equal(bump(dir, "b/2"), 1);
      assert.equal(bump(dir, "a1"), 3);
    } finally {
      rmSync(dir, { recursive: true, force: true });
    }
  });

  it("counts only the proposal agent types", () => {
    assert.ok(COUNTED.has("proposal-worker") && COUNTED.has("checkpoint-writer"));
    assert.ok(!COUNTED.has("Explore") && !COUNTED.has("phase-executor"));
  });
});
