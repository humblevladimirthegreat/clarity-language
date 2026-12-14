#!/usr/bin/env node
/**
 * PreToolUse hook on Bash: hand a session build's `run-story` call the calling session's id. Wired in
 * .claude/settings.json, after `deny-run-queue.mjs`, which owns every rule about which `run-story` calls a session may
 * make; this hook only rewrites a call that guard lets through.
 *
 * `run-story <id> --session` (with `--force`, `--again`, `--footprint`, `--stop` or `--release`) and `<id> --land`
 * take the session's id from `RUN_STORY_SESSION` alone and refuse when it is unset
 * (docs/meta/procedures/cloud-runs.md#a-session-build-claim). The model cannot see its own id, and a guessed one can
 * name another open session, so this hook sets it from the hook input's `session_id`: when such a call is the
 * command's lone segment and `deny-run-queue.mjs` would not deny it, it prints an "allow" whose `updatedInput` runs
 * it as `RUN_STORY_SESSION='<session_id>' <command>`. The guard denies a first claim or `--again` that is not the
 * whole command or sets the variable itself, so this value is the only one a claim from a session can get.
 *
 * Prints nothing (and the call goes on to the other hooks and the permission check) otherwise. The check against the
 * guard is repeated here so the allow never rests on how Claude Code ranks two hooks' decisions. A crash blocks the
 * call (`failClosed`).
 */
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";

import { denial, scriptWordIndex, segments, SESSION_ENV, storedClaim, storyCall, unquote } from "./deny-run-queue.mjs";
import { failClosed } from "./fail-closed.mjs";

/** `value` as one single-quoted shell word. */
const shellQuote = (value) => `'${value.replace(/'/g, `'\\''`)}'`;

/** True when a shell command runs `run-story` with a session-build call (`storyCall`) in any segment. */
const claimsStory = (command) =>
  segments(command).some((words) => {
    const at = scriptWordIndex(words, "run-story");
    if (at < 0) return false;
    const call = storyCall(words.slice(at + 1).map(unquote));
    return call !== null && call !== "none";
  });

/**
 * The hook's PreToolUse decision for a tool call, or null to print nothing: for a session-build `run-story` call
 * (`storyCall`) that is the command's lone segment and that `denial` lets through, an allow whose `updatedInput` runs
 * the same command with `RUN_STORY_SESSION` set to the calling session's id. `claimOf(id)` reads story `id`'s
 * `sessionBuild` part, as `denial` takes it.
 */
export function injection(input, claimOf = (id) => storedClaim(input?.cwd, id)) {
  const tool = input?.tool_input ?? {};
  const session = input?.session_id;
  if (typeof tool.command !== "string" || typeof session !== "string" || session === "") return null;
  if (segments(tool.command).filter((words) => words.length > 0).length !== 1 || !claimsStory(tool.command)) return null;
  if (denial(input, claimOf)) return null;
  const command = `${SESSION_ENV}=${shellQuote(session)} ${tool.command.trimStart()}`;
  return { hookEventName: "PreToolUse", permissionDecision: "allow", permissionDecisionReason: `run-story: ${SESSION_ENV} set to this session`, updatedInput: { ...tool, command } };
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  failClosed(() => {
    const out = injection(JSON.parse(readFileSync(0, "utf8")));
    if (out) process.stdout.write(JSON.stringify({ hookSpecificOutput: out }));
  });
  process.exit(0);
}
