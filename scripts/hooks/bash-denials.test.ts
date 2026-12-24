import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, it } from "node:test";

import { REPO_ROOT } from "../../src/repo-paths.ts";
// @ts-expect-error: a plain .mjs module with no type declarations
import { BASH_DENIALS, bashDenial, NO_DENIAL } from "./bash-denials.mjs";

const call = (command: string) => ({ tool_name: "Bash", tool_input: { command }, cwd: REPO_ROOT, session_id: "s1" });

describe("bash-denials", () => {
  it("names every hook .claude/settings.json runs before a Bash call, as one that denies or one that does not", () => {
    const settings = JSON.parse(readFileSync(join(REPO_ROOT, ".claude/settings.json"), "utf8")) as { hooks: { PreToolUse: { matcher: string; hooks: { command: string }[] }[] } };
    const wired = settings.hooks.PreToolUse.filter((h) => new RegExp(`^(?:${h.matcher})$`).test("Bash")).flatMap((h) => h.hooks.map((k) => /scripts\/hooks\/([\w-]+)\.mjs/.exec(k.command)![1]));
    assert.deepEqual([...new Set(wired)].sort(), [...Object.keys(BASH_DENIALS), ...Object.keys(NO_DENIAL)].sort());
  });

  it("gives each hook's own reason, and none for a command every hook lets through", () => {
    const samples: Record<string, string> = {
      "deny-run-queue": "npm run run-queue -- --stop",
      "deny-release": "git push origin v1.2.3",
      "deny-pattern-kill": "pkill -f run-queue",
      "deny-prettier": "npx prettier --write x.ts",
      "deny-stdin-read": "x=$(cat); cat > f <<'EOF'\nhi\nEOF",
      "grant-run-queue": "node scripts/hooks/grant-run-queue.mjs",
      "guard-long-output": "npx tsx --test scripts/x.test.ts",
    };
    for (const [hook, command] of Object.entries(samples)) {
      const reason = BASH_DENIALS[hook](call(command));
      assert.ok(typeof reason === "string" && reason !== "", hook);
      assert.ok(bashDenial(call(command)), hook);
    }
    assert.equal(bashDenial(call("npm run hygiene > tmp/logs/hygiene.log")), null);
  });
});
