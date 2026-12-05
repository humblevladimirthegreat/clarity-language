import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { devNull } from "node:os";
import { dirname, join } from "node:path";
import { describe, it } from "node:test";
import { fileURLToPath } from "node:url";

// @ts-expect-error: a plain .mjs hook with no type declarations
import { denial, LIMITS_REASON, REASON, runsQueue } from "./deny-run-queue.mjs";

// Hook runs here must not land in the real hook-fire log.
process.env.HOOK_FIRE_LOG = devNull;

const root = join(dirname(fileURLToPath(import.meta.url)), "..", "..");
const hook = join(root, "scripts", "hooks", "deny-run-queue.mjs");

describe("deny-run-queue", () => {
  it("denies starting, resuming, stopping or reloading a queue, through any runner", () => {
    for (const command of [
      "npm run run-queue -- grammar-tables --ceiling 90",
      "npm run -s run-queue -- grammar-tables --resume",
      "npm run run-queue -- grammar-tables --stop",
      "npm run run-queue -- grammar-tables --reload",
      "nohup npm run run-queue -- grammar-tables --plans 3 > tmp/logs/q.log 2>&1 &",
      "cd /workspaces/clarity-language && npm run run-queue -- grammar-tables",
      "pnpm run run-queue grammar-tables",
      "yarn run-queue grammar-tables",
      "npx tsx scripts/run-queue.ts grammar-tables",
      "npx --no-install tsx scripts/run-queue.ts grammar-tables",
      "tsx scripts/run-queue.ts grammar-tables --resume",
      "node --import tsx scripts/run-queue.ts grammar-tables",
      "timeout 600 npm run run-queue -- grammar-tables",
      "FOO=1 npm run run-queue -- grammar-tables",
    ]) {
      assert.ok(runsQueue(command), command);
    }
  });

  it("lets --status and a mention through", () => {
    for (const command of [
      "npm run run-queue -- grammar-tables --status",
      "npx tsx scripts/run-queue.ts grammar-tables --status",
      "grep -n run-queue package.json",
      "npm test -- scripts/run-queue.test.ts",
      "sed -n 1,20p scripts/run-queue.ts",
      "git log --oneline -- scripts/run-queue.ts",
      "npm run run-queue-report",
      "npm test",
    ]) {
      assert.ok(!runsQueue(command), command);
    }
  });

  it("prints a deny decision when run as the hook", () => {
    const input = JSON.stringify({ tool_input: { command: "npm run run-queue -- grammar-tables --plans 1" } });
    const out = execFileSync("node", [hook], { input, encoding: "utf8" });
    assert.equal(JSON.parse(out).hookSpecificOutput.permissionDecision, "deny");
    const quiet = execFileSync("node", [hook], {
      input: JSON.stringify({ tool_input: { command: "npm run run-queue -- grammar-tables --status" } }),
      encoding: "utf8",
    });
    assert.equal(quiet, "");
  });

  it("denies writing a queue's limits file, by Bash or by Edit and Write, and lets reads through", () => {
    for (const command of [
      "echo '{\"stop\": \"now\"}' > tmp/state/queues/grammar-tables.limits.json",
      "jq '.stop = \"now\"' tmp/state/queues/g.limits.json > x && mv x tmp/state/queues/g.limits.json",
      "sed -i 's/90/80/' tmp/state/queues/g.limits.json",
      "cat new.json | tee tmp/state/queues/g.limits.json",
      "rm tmp/state/queues/g.limits.json",
      "node scripts/set.mjs tmp/state/queues/g.limits.json",
    ]) {
      assert.ok(denial({ tool_input: { command } }), command);
    }
    for (const command of [
      "cat tmp/state/queues/grammar-tables.limits.json",
      "jq . tmp/state/queues/g.limits.json 2>&1",
      "ls tmp/state/queues/*.limits.json 2>/dev/null",
      "grep -n limits scripts/run-queue.ts",
      "npm test -- scripts/run-queue.test.ts",
    ]) {
      assert.equal(denial({ tool_input: { command } }), null, command);
    }
    assert.equal(denial({ tool_input: { file_path: "/workspaces/x/tmp/state/queues/g.limits.json" } }), LIMITS_REASON);
    assert.equal(denial({ tool_input: { file_path: "/workspaces/x/scripts/lib/run-queue-limits.ts" } }), null);
    assert.equal(denial({ tool_input: { command: "npm run run-queue -- g --stop after-phase" } }), REASON);
  });
});
