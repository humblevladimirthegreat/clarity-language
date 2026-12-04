import assert from "node:assert/strict";
import { execFileSync, spawnSync } from "node:child_process";
import { existsSync, mkdtempSync, readFileSync, rmSync } from "node:fs";
import { devNull, tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { describe, it } from "node:test";
import { fileURLToPath } from "node:url";

// @ts-expect-error: a plain .mjs hook with no type declarations
import { isSelfMatchingWait } from "./guard-wait-loop.mjs";

// Hook runs here must not land in the real hook-fire log; the fire-log cases set their own.
process.env.HOOK_FIRE_LOG = devNull;

const root = join(dirname(fileURLToPath(import.meta.url)), "..", "..");
const hook = join(root, "scripts", "hooks", "guard-wait-loop.mjs");

describe("guard-wait-loop", () => {
  it("denies pgrep -f inside a loop or a -c shell", () => {
    for (const command of [
      `timeout 590 bash -c 'while pgrep -f "scripts/engine-diff|scripts/sweep" >/dev/null; do sleep 10; done'`,
      `while pgrep -f 'engine-diff -- --diff' > /dev/null; do sleep 15; done`,
      `timeout 280 bash -c "until ! pgrep -f engine-diff; do sleep 5; done"`,
      `until ! pgrep -af engine-diff; do sleep 5; done; tail -5 tmp/logs/engine-diff.log`,
      `cd /x && while pgrep -fl sweep; do sleep 5; done`,
      `for i in $(seq 1 60); do pgrep -f "engine-diff" >/dev/null || break; sleep 5; done`,
      `sh -c 'pgrep -f engine-diff && echo running'`,
      `zsh -lc 'pgrep -f sweep'`,
    ]) {
      assert.ok(isSelfMatchingWait(command), command);
    }
  });

  it("lets a lone pgrep, a pgrep without -f, and loops without pgrep through", () => {
    for (const command of [
      "pgrep -f engine-diff",
      "pgrep -af 'scripts/sweep'",
      "while pgrep node; do sleep 5; done",
      "for f in a b; do echo $f; done",
      "bash -c 'npm run engine-diff -- --diff'",
      "grep -n 'pgrep -f' scripts/hooks/guard-wait-loop.mjs",
      "npm test -- scripts/hooks/guard-wait-loop.test.ts",
    ]) {
      assert.ok(!isSelfMatchingWait(command), command);
    }
  });

  it("prints a deny decision when run as the hook", () => {
    const input = JSON.stringify({ tool_input: { command: "while pgrep -f engine-diff; do sleep 5; done" } });
    const out = execFileSync("node", [hook], { input, encoding: "utf8" });
    assert.equal(JSON.parse(out).hookSpecificOutput.permissionDecision, "deny");
    const quiet = execFileSync("node", [hook], {
      input: JSON.stringify({ tool_input: { command: "npm test" } }),
      encoding: "utf8",
    });
    assert.equal(quiet, "");
  });
});

describe("guard-wait-loop: fire log", () => {
  it("logs one line for a deny and none for a pass-through", () => {
    const dir = mkdtempSync(join(tmpdir(), "fire-log-"));
    const log = join(dir, "fires.jsonl");
    const run = (input: object) =>
      spawnSync("node", [hook], { input: JSON.stringify(input), env: { ...process.env, HOOK_FIRE_LOG: log } });
    try {
      run({ tool_input: { command: "pgrep -f engine-diff" }, session_id: "s1" });
      assert.ok(!existsSync(log));
      run({ tool_input: { command: "while pgrep -f engine-diff; do sleep 5; done" }, session_id: "s1" });
      const lines = readFileSync(log, "utf8").trimEnd().split("\n");
      assert.equal(lines.length, 1);
      const line = JSON.parse(lines[0]!);
      assert.deepEqual([line.hook, line.kind, line.session], ["guard-wait-loop", "deny", "s1"]);
    } finally {
      rmSync(dir, { recursive: true, force: true });
    }
  });
});
