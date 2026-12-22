// Tests for the grant hook (`grant-run-queue.mjs`): which messages grant a runner command, what blocks one, and the
// sent or scheduled prompts and child sessions it denies.
import assert from "node:assert/strict";
import { mkdtempSync, readFileSync, rmSync } from "node:fs";
import { devNull, tmpdir } from "node:os";
import { join } from "node:path";
import { afterEach, describe, it } from "node:test";

import { beat, resultPath } from "../lib/run-queue-grant.ts";
// @ts-expect-error: a plain .mjs hook with no type declarations
import { CHILD_REASON, promptOutcome, SENT_REASON, toolDenial } from "./grant-run-queue.mjs";

process.env["HOOK_FIRE_LOG"] = devNull;

const roots: string[] = [];
const typed = { CLAUDE_CODE_ENTRYPOINT: "claude-desktop" };
const now = new Date("2026-12-22T17:00:00.000Z");

/** A fresh main checkout whose grant launcher has just beaten. */
function liveRoot(): string {
  const root = mkdtempSync(join(tmpdir(), "grant-hook-"));
  roots.push(root);
  beat(root, now, 4242);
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
    assert.match(promptOutcome({ prompt: "authorize run-queue --stories 3" }, typed, root, new Date(Date.now() + 120_000)).block, /launcher is not running/);
  });

  it("denies a sent or scheduled prompt that holds the grant, and a child session given it, and lets the rest through", () => {
    assert.equal(toolDenial({ tool_name: "ScheduleWakeup", tool_input: { prompt: "Authorize run-queue --stories 9" } }), SENT_REASON);
    assert.equal(toolDenial({ tool_name: "SendMessage", tool_input: { to: "x", message: "authorize run-queue --resume" } }), SENT_REASON);
    assert.equal(toolDenial({ tool_name: "ScheduleWakeup", tool_input: { prompt: "<<autonomous-loop-dynamic>>" } }), null);
    for (const command of ['claude -p "authorize run-queue --stories 3"', 'echo "authorize run-queue --stories 3" | claude --print', "CLAUDE_CODE_ENTRYPOINT=cli claude -p hi"]) {
      assert.equal(toolDenial({ tool_name: "Bash", tool_input: { command } }), CHILD_REASON, command);
    }
    for (const command of ['git commit -m "authorize run-queue grants; Co-Authored-By: Claude"', "grep -n 'authorize run-queue' docs/meta/procedures/queues.md", "claude --version"]) {
      assert.equal(toolDenial({ tool_name: "Bash", tool_input: { command } }), null, command);
    }
  });
});
