import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { mkdtempSync, readFileSync, rmSync } from "node:fs";
import { devNull, tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { describe, it } from "node:test";
import { fileURLToPath } from "node:url";

// @ts-expect-error: a plain .mjs hook with no type declarations
import { runsPrettier } from "./deny-prettier.mjs";

/** How Claude Code starts a hook: node loads the TypeScript of the installed runner only through it. */
const LAUNCHER = join(import.meta.dirname, "../../.runner/hook.mjs");

// Hook runs here must not land in the real hook-fire log; the spawn case sets its own.
process.env["HOOK_FIRE_LOG"] = devNull;

const root = join(dirname(fileURLToPath(import.meta.url)), "..", "..");
const hook = join(root, "scripts", "hooks", "deny-prettier.mjs");

describe("deny-prettier", () => {
  it("denies prettier in command position, through any runner", () => {
    for (const command of [
      "npx prettier --write src/a.ts",
      "npx --no-install prettier --check .",
      "npx -y prettier@3 --write src",
      "npx --package=prettier prettier src/a.ts",
      "npm exec prettier -- --write src",
      "pnpm dlx prettier --write .",
      "yarn prettier --write .",
      "bunx prettier src",
      "node_modules/.bin/prettier --write src/a.ts",
      "prettier --write src/a.ts",
      "cd src && npx prettier --write a.ts",
      "git diff --name-only | xargs npx prettier --write",
      "FOO=1 npx prettier --write a.ts",
      "timeout 60 npx prettier --write a.ts",
      "bash -c 'npx prettier --write a.ts'",
    ]) {
      assert.ok(runsPrettier(command), command);
    }
  });

  it("denies prettier behind a runner named by its path, and behind one whose flag takes a value", () => {
    for (const command of ["/usr/bin/env prettier --write a.ts", "ls src | xargs -I {} npx prettier --write {}", "timeout -s KILL 60 npx prettier ."]) assert.ok(runsPrettier(command), command);
  });

  it("lets a mention of prettier through", () => {
    for (const command of [
      "grep -rn prettier package.json",
      "git log --grep prettier",
      "npm test -- scripts/hooks/deny-prettier.test.ts",
      "npx --no-install eslint src",
      "echo prettier-free",
      "git commit -m 'format; prettier is denied'",
      "cat > tmp/note.md <<'EOF'\nprettier --write src\nEOF",
      "npx prettier --write 'src/a.ts", // cannot be read
    ]) {
      assert.ok(!runsPrettier(command), command);
    }
  });

  it("prints a deny decision and logs one fire line when run as the hook", () => {
    const dir = mkdtempSync(join(tmpdir(), "fire-log-"));
    const log = join(dir, "fires.jsonl");
    try {
      const command = "npx prettier --write src/a.ts";
      const input = JSON.stringify({ tool_input: { command }, session_id: "s1" });
      const out = execFileSync("node", [LAUNCHER, hook], { input, encoding: "utf8", env: { ...process.env, HOOK_FIRE_LOG: log } });
      assert.equal(JSON.parse(out).hookSpecificOutput.permissionDecision, "deny");
      const lines = readFileSync(log, "utf8").trimEnd().split("\n").map((l) => JSON.parse(l));
      assert.deepEqual(lines.map((l) => [l.hook, l.kind, l.session]), [["deny-prettier", "deny", "s1"]]);
    } finally {
      rmSync(dir, { recursive: true, force: true });
    }
  });
});
