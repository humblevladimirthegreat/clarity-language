// Every hook that reads a Bash call's commands, started where the shell parser's package is missing (`WITHOUT_PARSER`), as it is
// in the main checkout between a merge that adds the package and the next `npm ci`.
import assert from "node:assert/strict";
import { spawn } from "node:child_process";
import { existsSync, mkdirSync, mkdtempSync, realpathSync, rmSync, symlinkSync, writeFileSync } from "node:fs";
import { devNull, tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { after, before, describe, it } from "node:test";
import { fileURLToPath } from "node:url";

import { REPO_ROOT } from "../lib/repo-paths.ts";
import { WITHOUT_PARSER } from "./without-parser.ts";

// test-process: own

/** Each hook, with a command it reads. */
const HOOKS: Record<string, string> = {
  bash: "git status",
  "deny-run-queue": "git status",
  "deny-release": "git status",
  "deny-merge-main": "git merge topic",
  "deny-pattern-kill": "git status",
  "grant-run-queue": "git status",
  "inject-run-story-session": "git status",
  "deny-stdin-read": "cat <<< x",
  "procedure-at-edit": "git status",
  "context-threshold": "git status",
  "count-calls": "git status",
  "deny-prettier": "git status",
  "guard-long-output": "git status",
  "guard-wait-loop": "git status",
  "guard-worktree-cd": "git status",
  "nudge-read-before-edit": "git status",
};

/** The hooks that read no command from a lone `npm ci`, and so leave it to the others, through a link too. */
const PASSES_NPM_CI = new Set(["deny-merge-main", "deny-stdin-read"]);

type Run = { status: number | null; stdout: string; stderr: string };

const PASSED: Run = { status: 0, stdout: "", stderr: "" };

const OWN = dirname(fileURLToPath(import.meta.url));

/** What hook `hook` does with `input`, in a process of its own. */
function run(hook: string, input: object): Promise<Run> {
  return new Promise((resolve, reject) => {
    const child = spawn("node", [existsSync(join(OWN, `${hook}.mjs`)) ? join(OWN, `${hook}.mjs`) : join(REPO_ROOT, "scripts", "hooks", `${hook}.mjs`)], { env: { ...process.env, ...WITHOUT_PARSER, HOOK_FIRE_LOG: devNull } });
    const out = { stdout: "", stderr: "" };
    child.stdout.on("data", (chunk) => (out.stdout += chunk));
    child.stderr.on("data", (chunk) => (out.stderr += chunk));
    child.on("error", reject);
    child.on("close", (status) => resolve({ status, ...out }));
    child.stdin.end(JSON.stringify({ session_id: "s1", agent_id: "a1", hook_event_name: "PreToolUse", ...input }));
  });
}

describe("a hook with the shell parser missing", () => {
  let dir = "";
  before(() => {
    dir = realpathSync(mkdtempSync(join(tmpdir(), "parser-missing-")));
    for (const name of ["own/node_modules", "linked"]) mkdirSync(join(dir, name), { recursive: true });
    for (const name of ["own", "linked"]) writeFileSync(join(dir, name, "package.json"), "{}");
    symlinkSync(join(dir, "own", "node_modules"), join(dir, "linked", "node_modules"));
  });
  after(() => rmSync(dir, { recursive: true, force: true }));

  for (const [hook, command] of Object.entries(HOOKS)) {
    it(`${hook} blocks a command and names npm ci, lets a lone npm ci through but not over a link, and lets an edit through`, async () => {
      const bash = (text: string, cwd: string) => run(hook, { tool_name: "Bash", tool_input: { command: text }, cwd: join(dir, cwd) });
      const [blocked, fix, linked, edit] = await Promise.all([
        bash(command, "own"),
        bash("npm ci", "own"),
        bash("npm ci", "linked"),
        run(hook, { tool_name: "Edit", tool_input: { file_path: join(dir, "own", "a.txt"), old_string: "a", new_string: "b" }, cwd: join(dir, "own") }),
      ]);
      assert.equal(blocked.status, 2);
      assert.match(blocked.stderr, /Run `npm ci` as the whole command/);
      assert.deepEqual(fix, PASSED);
      if (PASSES_NPM_CI.has(hook)) assert.deepEqual(linked, PASSED);
      else assert.match(linked.stderr, /node_modules in .* is a link/);
      assert.deepEqual(edit, PASSED);
    });
  }

  it("grant-run-queue lets the user's message through", async () => {
    assert.deepEqual(await run("grant-run-queue", { hook_event_name: "UserPromptSubmit", prompt: "go on" }), PASSED);
  });
});
