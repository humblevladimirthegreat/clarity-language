// Runs scripts/token-report.mjs as a script under plain node, once, in a real `git init` repo with a small synthetic
// story and transcript folder: what a spawn alone shows (the loader the script registers under plain node, the real
// git, and the exit code it passes on). Every other test of the report is in token-report.test.ts, on a mocked git.
import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { mkdirSync, mkdtempSync, realpathSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { it } from "node:test";

import { REPO_ROOT } from "../../src/repo-paths.js";
import { git } from "./git-run.ts";

it("runs as a script under plain node, registering the loader the backlog store's modules need, and exits with the report's code", () => {
  const root = realpathSync(mkdtempSync(join(tmpdir(), "story-script-root-")));
  const projects = mkdtempSync(join(tmpdir(), "story-script-projects-"));
  try {
    assert.ok(git(root, "init", "-q").ok);
    const done = join(root, "docs", "backlog", "done");
    mkdirSync(done, { recursive: true });
    writeFileSync(join(done, "demo.md"), `---\n${JSON.stringify({ status: "done", epic: null })}\n---\n\nBody.\n`);
    writeFileSync(join(done, "demo.state.json"), JSON.stringify({ phases: ["1"], spent: [{ step: "phase 1", points: 2 }], sessions: ["c1000000-1"] }));
    const folder = join(projects, `${root.replace(/[^A-Za-z0-9]/g, "-")}--claude-worktrees-demo`);
    mkdirSync(folder, { recursive: true });
    const usage = { input_tokens: 10, cache_read_input_tokens: 1000, cache_creation_input_tokens: 100, output_tokens: 50 };
    writeFileSync(join(folder, "c1000000-1.jsonl"), `${JSON.stringify({ type: "assistant", timestamp: "2026-01-01T10:00:00.000Z", message: { id: "msg_0", usage, content: [{ type: "text", text: "done" }] } })}\n`);
    const out = spawnSync("node", [join(REPO_ROOT, "scripts", "token-report.mjs"), "--story", "demo"], {
      cwd: root,
      encoding: "utf8",
      env: { ...process.env, TOKEN_REPORT_PROJECTS: projects, HOOK_FIRE_LOG: join(root, "none.jsonl") },
    });
    assert.equal(out.status, 0, out.stderr);
    assert.match(out.stdout, /^Token report for story demo\n1 sessions, 0 subagents/);
  } finally {
    rmSync(root, { recursive: true, force: true });
    rmSync(projects, { recursive: true, force: true });
  }
});
