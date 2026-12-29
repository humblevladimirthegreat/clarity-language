// Runs .runner/node_modules/story-runner/src/token-report.mjs as a script under plain node, once, on a synthetic transcript folder: what a spawn alone
// shows (the loader the script registers under plain node, which the backlog store's modules need, and the exit code it
// passes on). It reads one folder (`--dir`), so it starts no git. Every other test of the report is in
// token-report.test.ts, in process.
import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { it } from "node:test";

import { REPO_ROOT } from "../../src/repo-paths.js";

it("runs as a script under plain node, registering the loader the backlog store's modules need, and exits with the report's code", () => {
  const folder = mkdtempSync(join(tmpdir(), "token-report-script-"));
  try {
    const usage = { input_tokens: 10, cache_read_input_tokens: 1000, cache_creation_input_tokens: 100, output_tokens: 50 };
    writeFileSync(join(folder, "c1000000-1.jsonl"), `${JSON.stringify({ type: "assistant", timestamp: "2026-01-01T10:00:00.000Z", message: { id: "msg_0", usage, content: [{ type: "text", text: "done" }] } })}\n`);
    const out = spawnSync("node", [join(REPO_ROOT, "runner", "src", "token-report.mjs"), "--dir", folder, "--since", "2026-01-01"], {
      cwd: folder,
      encoding: "utf8",
      env: { ...process.env, HOOK_FIRE_LOG: join(folder, "none.jsonl") },
    });
    assert.equal(out.status, 0, out.stderr);
    assert.match(out.stdout, /^Token report 2026-01-01 → now\n1 sessions, 0 subagents, 1 API calls/);
  } finally {
    rmSync(folder, { recursive: true, force: true });
  }
});
