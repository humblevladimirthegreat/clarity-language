// This project's own hooks, each started where the shell parser's package is missing, as it is in the main checkout
// between a merge that adds the package and the next `npm ci`. The runner's hooks have a test of their own like it.
import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { devNull } from "node:os";
import { join } from "node:path";
import { describe, it } from "node:test";

import { WITHOUT_PARSER } from "../../.runner/node_modules/story-runner/src/exports/testing.ts";
import { REPO_ROOT } from "../../src/repo-paths.js";

// test-process: own
// reads: scripts/hooks/ .runner/hook.mjs .runner/project.json

describe("a hook of the project's with the shell parser missing", () => {
  for (const hook of ["deny-release", "deny-prettier", "grammar-prose"]) {
    it(`${hook} blocks a command and names the setup, which installs it`, () => {
      const input = JSON.stringify({ tool_name: "Bash", tool_input: { command: "git status" }, cwd: REPO_ROOT, session_id: "s1", agent_id: "a1", agent_type: "phase-owner", hook_event_name: "PreToolUse" });
      const { status, stderr } = spawnSync("node", [join(REPO_ROOT, ".runner/hook.mjs"), join(import.meta.dirname, `${hook}.mjs`)], { input, encoding: "utf8", env: { ...process.env, ...WITHOUT_PARSER, HOOK_FIRE_LOG: devNull } });
      assert.equal(status, 2, stderr);
      assert.match(stderr, /Run `node scripts\/npm-ci\.mjs` as the whole command/);
    });
  }
});
