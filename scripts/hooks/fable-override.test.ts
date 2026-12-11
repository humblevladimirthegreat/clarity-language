import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { dirname, join } from "node:path";
import { describe, it } from "node:test";
import { fileURLToPath } from "node:url";

const hook = join(dirname(fileURLToPath(import.meta.url)), "fable-override.mjs");

/** Run the hook on `stdin` with `FABLE_OVERRIDE` set to `flag` (or unset when undefined). */
function run(stdin: string, flag: string | undefined) {
  const env = { ...process.env };
  delete env["FABLE_OVERRIDE"];
  if (flag !== undefined) env["FABLE_OVERRIDE"] = flag;
  return spawnSync("node", [hook], { input: stdin, env, encoding: "utf8" });
}

const call = (tool_input: object) => JSON.stringify({ tool_input, session_id: "s1" });

describe("fable-override", () => {
  it("rewrites opus to fable and keeps every other input field", () => {
    const input = { subagent_type: "worker", description: "leaf A1", prompt: "Edit the listed files.", model: "opus" };
    const res = run(call(input), "1");
    assert.equal(res.status, 0);
    const out = JSON.parse(res.stdout).hookSpecificOutput;
    assert.equal(out.hookEventName, "PreToolUse");
    assert.equal(out.permissionDecision, "allow");
    assert.equal(out.permissionDecisionReason, "fableOverride: opus → fable");
    assert.deepEqual(out.updatedInput, { ...input, model: "fable" });
  });

  it("prints nothing for another model or no model", () => {
    for (const model of ["sonnet", "haiku", "fable", undefined]) {
      const res = run(call({ subagent_type: "worker", prompt: "p", ...(model ? { model } : {}) }), "1");
      assert.equal(res.status, 0);
      assert.equal(res.stdout, "", String(model));
    }
  });

  it("prints nothing for opus when the override is off", () => {
    for (const flag of [undefined, "0"]) {
      const res = run(call({ subagent_type: "worker", prompt: "p", model: "opus" }), flag);
      assert.equal(res.status, 0);
      assert.equal(res.stdout, "", String(flag));
    }
  });

  it("prints nothing for input with no tool input, and blocks the call on stdin that is not JSON", () => {
    for (const stdin of ["null", JSON.stringify({ tool_input: null })]) {
      const res = run(stdin, "1");
      assert.equal(res.status, 0, stdin);
      assert.equal(res.stdout, "", stdin);
    }
    for (const stdin of ["", "not json", "{"]) {
      const res = run(stdin, "1");
      assert.equal(res.status, 2, stdin);
      assert.equal(res.stdout, "", stdin);
      assert.match(res.stderr, /the fable-override hook .* crashed[^]*SyntaxError/, stdin);
    }
  });
});
