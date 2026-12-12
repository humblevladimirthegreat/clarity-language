import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { dirname, join } from "node:path";
import { describe, it } from "node:test";
import { fileURLToPath } from "node:url";

// @ts-expect-error: a plain .mjs hook with no type declarations
import { fableDecision } from "./fable-override.mjs";

const hook = join(dirname(fileURLToPath(import.meta.url)), "fable-override.mjs");

describe("fable-override", () => {
  it("rewrites opus to fable and keeps every other input field, when run as the hook", () => {
    const input = { subagent_type: "worker", description: "leaf A1", prompt: "Edit the listed files.", model: "opus" };
    const out = execFileSync("node", [hook], {
      input: JSON.stringify({ tool_input: input, session_id: "s1" }),
      env: { ...process.env, FABLE_OVERRIDE: "1" },
      encoding: "utf8",
    });
    assert.deepEqual(JSON.parse(out).hookSpecificOutput, {
      hookEventName: "PreToolUse",
      permissionDecision: "allow",
      permissionDecisionReason: "fableOverride: opus → fable",
      updatedInput: { ...input, model: "fable" },
    });
  });

  it("leaves another model, no model and no tool input", () => {
    for (const toolInput of [
      ...["sonnet", "haiku", "fable"].map((model) => ({ subagent_type: "worker", prompt: "p", model })),
      { subagent_type: "worker", prompt: "p" },
      null,
      undefined,
    ]) {
      assert.equal(fableDecision("1", () => toolInput), null, JSON.stringify(toolInput));
    }
  });

  it("leaves opus, and does not read the input, when the override is off", () => {
    for (const flag of [undefined, "0"]) {
      const decision = fableDecision(flag, () => assert.fail("read the input while the override is off"));
      assert.equal(decision, null, String(flag));
    }
  });
});
