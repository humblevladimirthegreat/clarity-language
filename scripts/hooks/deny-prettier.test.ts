import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { dirname, join } from "node:path";
import { describe, it } from "node:test";
import { fileURLToPath } from "node:url";

// @ts-expect-error: a plain .mjs hook with no type declarations
import { runsPrettier } from "./deny-prettier.mjs";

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
    ]) {
      assert.ok(runsPrettier(command), command);
    }
  });

  it("lets a mention of prettier through", () => {
    for (const command of [
      "grep -rn prettier package.json",
      "git log --grep prettier",
      "npm test -- scripts/hooks/deny-prettier.test.ts",
      "npx --no-install eslint src",
      "echo prettier-free",
    ]) {
      assert.ok(!runsPrettier(command), command);
    }
  });

  it("prints a deny decision when run as the hook", () => {
    const input = JSON.stringify({ tool_input: { command: "npx prettier --write src/a.ts" } });
    const out = execFileSync("node", [hook], { input, encoding: "utf8" });
    assert.equal(JSON.parse(out).hookSpecificOutput.permissionDecision, "deny");
    const quiet = execFileSync("node", [hook], {
      input: JSON.stringify({ tool_input: { command: "npm test" } }),
      encoding: "utf8",
    });
    assert.equal(quiet, "");
  });
});
