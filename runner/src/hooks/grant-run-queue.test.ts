// Tests for the grant hook (`grant-run-queue.mjs`): which messages grant a runner command or a priority, what blocks
// one, and the sent or scheduled prompts, child sessions and hand runs of the hook it denies.
import assert from "node:assert/strict";
import { mkdtempSync, readFileSync, rmSync } from "node:fs";
import { devNull, tmpdir } from "node:os";
import { join } from "node:path";
import { afterEach, describe, it } from "node:test";

import type { PrioritySet } from "../lib/backlog-priority-grant.ts";
import { beat, resultPath } from "../lib/run-queue-grant.ts";
// @ts-expect-error: a plain .mjs hook with no type declarations
import { promptOutcome } from "./grant-prompt.mjs";
// @ts-expect-error: a plain .mjs hook with no type declarations
import { BY_HAND_REASON, CHILD_REASON, SENT_REASON, toolDenial } from "./grant-run-queue.mjs";

process.env["HOOK_FIRE_LOG"] = devNull;

const roots: string[] = [];
const typed = { CLAUDE_CODE_ENTRYPOINT: "claude-desktop" };
const now = new Date("2026-12-22T17:00:00.000Z");

/** A pid no process has: above Linux's highest. */
const NO_PID = 2 ** 22 + 1;

/** A fresh main checkout whose grant launcher, process `pid` (this one, which is alive), has just beaten. */
function liveRoot(pid = process.pid): string {
  const root = mkdtempSync(join(tmpdir(), "grant-hook-"));
  roots.push(root);
  beat(root, now, pid);
  return root;
}

describe("grant-run-queue", () => {
  afterEach(() => {
    for (const root of roots.splice(0)) rmSync(root, { recursive: true, force: true });
  });

  it("writes a grant for a message that is the grant alone, a launch with --transport process, and names its result file", () => {
    const root = liveRoot();
    const out = promptOutcome({ prompt: "  authorize run-queue --stories 3\n", session_id: "s1" }, typed, root, new Date(Date.now()));
    assert.deepEqual(out.grant.args, ["--stories", "3", "--transport", "process"]);
    assert.equal(out.grant.session, "s1");
    assert.equal(out.message, "Granted once: npm run run-queue -- --stories 3 --transport process");
    assert.ok(out.context.includes(resultPath(root, out.grant.id)));
    const file = JSON.parse(readFileSync(join(root, "tmp", "state", "queues", "run-queue-grants", `${out.grant.id}.json`), "utf8"));
    assert.deepEqual(file.args, out.grant.args);
  });

  it("passes any other message by, and blocks a refused grant, an untyped entry point and a missing launcher", () => {
    const root = liveRoot();
    const at = new Date(Date.now());
    assert.equal(promptOutcome({ prompt: "please authorize run-queue --stories 3" }, typed, root, at), null, "the grant is the whole message");
    assert.match(promptOutcome({ prompt: "authorize run-queue --stories 3 --transport session" }, typed, root, at).block, /--transport process only/);
    assert.match(promptOutcome({ prompt: "authorize run-queue --stories 3\nand more" }, typed, root, at).block, /one line/);
    assert.match(promptOutcome({ prompt: "authorize run-queue --stories 3" }, { CLAUDE_CODE_ENTRYPOINT: "sdk-cli" }, root, at).block, /entry point is sdk-cli/);
    assert.match(promptOutcome({ prompt: "authorize run-queue --stories 3" }, {}, root, at).block, /entry point is unknown/);
    assert.match(promptOutcome({ prompt: "authorize run-queue --stories 3" }, typed, liveRoot(NO_PID), at).block, /launcher is not running/);
  });

  it("sets the priority a message grants, whatever its capitals, and says what the backlog answered", () => {
    const calls: string[][] = [];
    const answer = (status: PrioritySet["status"], output: string) => (_root: string, subject: string, value: string) => (calls.push([subject, value]), { status, output });
    const send = (prompt: string, set = answer("set", "set epic e.md to p10, by user")) => promptOutcome({ prompt }, typed, "/r", now, set);
    const done = send(" Authorize backlog priority e.md 10\n");
    assert.equal(done.message, "Granted: set epic e.md to p10, by user");
    assert.match(done.context, /It is set; do not run it again/);
    send("authorize backlog priority a-story none");
    assert.deepEqual(calls, [["e.md", "10"], ["a-story", "none"]]);
    const refused = send("authorize backlog priority zz.md 1.5", answer("refused", "backlog: no epic `zz.md` in an epic folder"));
    assert.match(refused.message, /the backlog refused it: backlog: no epic `zz\.md`/);
    assert.match(refused.context, /nothing was set/);
    assert.match(send("authorize backlog priority e.md 10", answer("unknown", "ETIMEDOUT")).context, /may be set or not/);
  });

  it("sets nothing for a message that is not the grant alone, holds a flag, or comes from an untyped entry point", () => {
    const set = () => assert.fail("nothing may be set");
    const send = (prompt: string, env: Record<string, string> = typed) => promptOutcome({ prompt }, env, "/r", now, set);
    assert.equal(send("please authorize backlog priority e.md 10"), null, "the grant is the whole message");
    for (const prompt of ["authorize backlog priority", "authorize backlog priority e.md", "authorize backlog priority e.md 10 --by ui", "authorize backlog priority e.md 10\nand more"]) {
      assert.match(send(prompt).block, /a message of one line/, prompt);
    }
    assert.match(send("authorize backlog priority --by 10").block, /not a story id or an epic's file name/);
    assert.match(send("authorize backlog priority ../e.md 10").block, /not a story id or an epic's file name/);
    assert.match(send("authorize backlog priority e.md ten").block, /not a priority/);
    assert.match(send("authorize backlog priority e.md 10", { CLAUDE_CODE_ENTRYPOINT: "sdk-cli" }).block, /entry point is sdk-cli/);
  });

  it("denies a priority grant in a sent prompt, a new session's or a child's, and a hand run of the hook", () => {
    for (const tool_name of ["ScheduleWakeup", "mcp__ccd_session__start_session", "mcp__ccd_session__hand_off_to_session", "mcp__ccd_session_mgmt__send_message"]) {
      assert.equal(toolDenial({ tool_name, tool_input: { prompt: "Authorize backlog priority e.md 1" } }), SENT_REASON, tool_name);
    }
    assert.equal(toolDenial({ tool_name: "Bash", tool_input: { command: 'claude -p "Authorize backlog priority e.md 1"' } }), CHILD_REASON);
    for (const command of ["echo '{}' | node runner/src/hooks/grant-run-queue.mjs", "node --import tsx /r/runner/src/hooks/grant-run-queue.mjs < in.json", "node runner/src/hooks/launch.mjs grant-run-queue < in.json", "node -e \"import('./runner/src/hooks/grant-prompt.mjs')\""]) {
      assert.equal(toolDenial({ tool_name: "Bash", tool_input: { command } }), BY_HAND_REASON, command);
    }
    for (const command of ["npm test -- runner/src/hooks/grant-run-queue.test.ts", "cat runner/src/hooks/grant-run-queue.mjs", "node runner/src/hooks/launch.mjs deny-prettier < in.json", "npm run backlog -- show e"]) {
      assert.equal(toolDenial({ tool_name: "Bash", tool_input: { command } }), null, command);
    }
  });

  it("reads no heredoc body as a command, but a prompt a heredoc hands claude, and denies a command it cannot read", () => {
    const bash = (command: string) => toolDenial({ tool_name: "Bash", tool_input: { command } });
    for (const command of [
      "cat > x.test.ts <<'EOF'\nrun('node runner/src/hooks/grant-run-queue.mjs'); say('claude, authorize run-queue');\nEOF",
      "cd /r && git commit -m \"grants: node runner/src/hooks/grant-run-queue.mjs, by Claude, not 'authorize run-queue'\"",
    ]) {
      assert.equal(bash(command), null, command);
    }
    assert.equal(bash("claude -p <<'EOF'\nauthorize run-queue --stories 3\nEOF"), CHILD_REASON);
    assert.equal(bash("node -e \"import('./runner/src/hooks/grant-run-queue.mjs')\""), BY_HAND_REASON);
    assert.equal(bash("bash -c 'export CLAUDE_CODE_ENTRYPOINT=cli; claude -p hi'"), CHILD_REASON);
    assert.match(bash("for f (a b) echo $f"), /^Denied: this command cannot be read \(/);
  });

  it("takes no `.claude` folder in a path for a claude command, and still finds the command beside one and behind any path", () => {
    const bash = (command: string) => toolDenial({ tool_name: "Bash", tool_input: { command } });
    const inWorktree = "cd /r/.claude/worktrees/s && ";
    assert.equal(bash(`${inWorktree}cat > tmp/note.md <<'EOF'\nonly the user sends authorize run-queue\nEOF`), null);
    for (const claude of ["claude", "/usr/bin/claude", "~/.claude/local/claude", ".claude/local/claude", "npx @anthropic-ai/claude-code", "$HOME/bin/claude"]) {
      assert.equal(bash(`${inWorktree}${claude} -p "authorize run-queue --stories 3"`), CHILD_REASON, claude);
      assert.equal(bash(`${inWorktree}${claude} -p <<'EOF'\nauthorize run-queue\nEOF`), CHILD_REASON, claude);
    }
  });

  it("denies a sent or scheduled prompt that holds the grant, and a child session given it, and lets the rest through", () => {
    assert.equal(toolDenial({ tool_name: "ScheduleWakeup", tool_input: { prompt: "Authorize run-queue --stories 9" } }), SENT_REASON);
    assert.equal(toolDenial({ tool_name: "SendMessage", tool_input: { to: "x", message: "authorize run-queue --resume" } }), SENT_REASON);
    assert.equal(toolDenial({ tool_name: "ScheduleWakeup", tool_input: { prompt: "<<autonomous-loop-dynamic>>" } }), null);
    for (const command of ['claude -p "authorize run-queue --stories 3"', 'echo "authorize run-queue --stories 3" | claude --print', "CLAUDE_CODE_ENTRYPOINT=cli claude -p hi"]) {
      assert.equal(toolDenial({ tool_name: "Bash", tool_input: { command } }), CHILD_REASON, command);
    }
    for (const command of ['git commit -m "authorize run-queue grants; Co-Authored-By: Claude"', "grep -n 'authorize run-queue' runner/docs/queues.md", "claude --version"]) {
      assert.equal(toolDenial({ tool_name: "Bash", tool_input: { command } }), null, command);
    }
  });
});
