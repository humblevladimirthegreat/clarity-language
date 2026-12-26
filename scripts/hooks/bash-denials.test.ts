import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { REPO_ROOT } from "../../src/repo-paths.ts";
// @ts-expect-error: a plain .mjs hook with no type declarations
import { RULES } from "./bash.mjs";
// @ts-expect-error: a plain .mjs module with no type declarations
import { BASH_DENIALS, bashDenial, NO_DENIAL } from "./bash-denials.mjs";

const call = (command: string) => ({ tool_name: "Bash", tool_input: { command }, cwd: REPO_ROOT, session_id: "s1" });

describe("bash-denials", () => {
  it("names every hook bash.mjs runs before a Bash call, as one that denies or one that does not", () => {
    // `launch.test.ts` holds .claude/settings.json to bash.mjs as its one hook there.
    const wired = (RULES as [string, unknown][]).map(([name]) => name);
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
