import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { devNull, tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { describe, it } from "node:test";
import { fileURLToPath } from "node:url";

// @ts-expect-error: a plain .mjs hook with no type declarations
import { isSelfMatchingWait, REASON } from "./guard-wait-loop.mjs";

// Hook runs here must not land in the real hook-fire log; the spawn case sets its own.
process.env["HOOK_FIRE_LOG"] = devNull;

const root = join(dirname(fileURLToPath(import.meta.url)), "..", "..", "..");
const hook = join(root, "runner", "src", "hooks", "guard-wait-loop.mjs");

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
      `while [ -n "$(pgrep -f sweep)" ]; do sleep 5; done`,
      `while true; do pgrep -f sweep || break; done`,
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
      "grep -n 'pgrep -f' runner/src/hooks/guard-wait-loop.mjs",
      "npm test -- runner/src/hooks/guard-wait-loop.test.ts",
      "cat > a.test.ts <<'EOF'\nwhile pgrep -f sweep; do sleep 5; done\nEOF",
      "node a.mjs 'while pgrep -f sweep; do sleep 5; done'",
      "pgrep -f sweep | while read p; do echo $p; done",
      "while pgrep -f 'sweep; do sleep 5; done", // cannot be read
    ]) {
      assert.ok(!isSelfMatchingWait(command), command);
    }
  });

  it("names a wait on a background task's output that ends on its last line and is not denied itself", () => {
    const wait: string | undefined = /`(until [^`]+)`/.exec(REASON)?.[1];
    assert.ok(wait, REASON);
    assert.ok(!isSelfMatchingWait(wait), wait);
    assert.match(REASON, /A subagent other than a phase owner waits in calls of at most 170 s/);
    const dir = mkdtempSync(join(tmpdir(), "wait-loop-"));
    try {
      for (const last of ["[exited with code 0]", "[exited with code 1]", "[killed]"]) {
        const file = join(dir, "task.output");
        writeFileSync(file, `done\n${last}\n`);
        const out: string = execFileSync("bash", ["-c", wait.replaceAll("FILE", file)], { encoding: "utf8", timeout: 4000 });
        assert.equal(out, `done\n${last}\n`);
      }
    } finally {
      rmSync(dir, { recursive: true, force: true });
    }
  });

  it("prints a deny decision and logs one fire line when run as the hook", () => {
    const dir = mkdtempSync(join(tmpdir(), "fire-log-"));
    const log = join(dir, "fires.jsonl");
    try {
      const command = "while pgrep -f engine-diff; do sleep 5; done";
      const input = JSON.stringify({ tool_input: { command }, session_id: "s1" });
      const out = execFileSync("node", [hook], { input, encoding: "utf8", env: { ...process.env, HOOK_FIRE_LOG: log } });
      assert.equal(JSON.parse(out).hookSpecificOutput.permissionDecision, "deny");
      const lines = readFileSync(log, "utf8").trimEnd().split("\n").map((l) => JSON.parse(l));
      assert.deepEqual(lines.map((l) => [l.hook, l.kind, l.session]), [["guard-wait-loop", "deny", "s1"]]);
    } finally {
      rmSync(dir, { recursive: true, force: true });
    }
  });
});
