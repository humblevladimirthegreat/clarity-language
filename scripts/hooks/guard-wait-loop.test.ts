import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { dirname, join } from "node:path";
import { describe, it } from "node:test";
import { fileURLToPath } from "node:url";

// @ts-expect-error: a plain .mjs hook with no type declarations
import { isSelfMatchingWait } from "./guard-wait-loop.mjs";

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
