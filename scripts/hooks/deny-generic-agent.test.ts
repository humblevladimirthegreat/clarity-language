import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { existsSync, mkdtempSync, readFileSync, rmSync } from "node:fs";
import { devNull, tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { describe, it } from "node:test";
import { fileURLToPath } from "node:url";

// Hook runs here must not land in the real hook-fire log; the fire-log cases set their own.
process.env["HOOK_FIRE_LOG"] = devNull;

const hook = join(dirname(fileURLToPath(import.meta.url)), "deny-generic-agent.mjs");

describe("deny-generic-agent", () => {
  it("denies a catch-all subagent and lets a named one through", () => {
    const run = (tool_input: object) => spawnSync("node", [hook], { input: JSON.stringify({ tool_input }), encoding: "utf8" });
    for (const input of [{}, { subagent_type: "general-purpose" }, { subagent_type: " claude " }]) {
      assert.equal(JSON.parse(run(input).stdout).hookSpecificOutput.permissionDecision, "deny", JSON.stringify(input));
    }
    assert.equal(run({ subagent_type: "worker" }).stdout, "");
  });
});

describe("deny-generic-agent: fire log", () => {
  it("logs one line for a deny and none for a pass-through", () => {
    const dir = mkdtempSync(join(tmpdir(), "fire-log-"));
    const log = join(dir, "fires.jsonl");
    const run = (input: object) =>
      spawnSync("node", [hook], { input: JSON.stringify(input), env: { ...process.env, HOOK_FIRE_LOG: log } });
    try {
      run({ tool_input: { subagent_type: "worker" }, session_id: "s1" });
      assert.ok(!existsSync(log));
      run({ tool_input: { subagent_type: "general-purpose" }, session_id: "s1" });
      const lines = readFileSync(log, "utf8").trimEnd().split("\n");
      assert.equal(lines.length, 1);
      const line = JSON.parse(lines[0]!);
      assert.deepEqual([line.hook, line.kind, line.session], ["deny-generic-agent", "deny", "s1"]);
    } finally {
      rmSync(dir, { recursive: true, force: true });
    }
  });
});
