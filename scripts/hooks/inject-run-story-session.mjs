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
 * command's lone command (`loneCommand`) and `deny-run-queue.mjs` would not deny it, it prints an "allow" whose `updatedInput` runs
 * it as `RUN_STORY_SESSION='<session_id>' <command>`. The guard denies a first claim or `--again` that is not the
 * whole command or sets the variable itself, so this value is the only one a claim from a session can get.
 *
 * Prints nothing (and the call goes on to the other hooks and the permission check) otherwise. The check against the
 * guard is repeated here so the allow never rests on how Claude Code ranks two hooks' decisions. A crash blocks the
 * call (`failClosed`).
 */
import { fileURLToPath } from "node:url";

import { claimOfWords, denial, loneCommand, SESSION_ENV, storedClaim } from "./deny-run-queue.mjs";
import { failClosed, hookInput } from "./fail-closed.mjs";
import { textsOf } from "./shell-read.mjs";

/** `value` as one single-quoted shell word. */
const shellQuote = (value) => `'${value.replace(/'/g, `'\\''`)}'`;

/**
 * The hook's PreToolUse decision for a tool call, or null to print nothing: for a session-build `run-story` call
 * (`storyCall`) that is the whole command (`loneCommand`) and that `denial` lets through, an allow whose `updatedInput` runs
 * the same command with `RUN_STORY_SESSION` set to the calling session's id. `claimOf(id)` reads story `id`'s
 * `sessionBuild` part, as `denial` takes it.
 */
export function injection(input, claimOf = (id) => storedClaim(input?.cwd, id)) {
  const tool = input?.tool_input ?? {};
  const session = input?.session_id;
  if (typeof tool.command !== "string" || typeof session !== "string" || session === "") return null;
  const lone = loneCommand(tool.command);
  if (lone === null || claimOfWords(textsOf(lone)) === null) return null;
  if (denial(input, claimOf)) return null;
  const command = `${SESSION_ENV}=${shellQuote(session)} ${tool.command.trimStart()}`;
  return { hookEventName: "PreToolUse", permissionDecision: "allow", permissionDecisionReason: `run-story: ${SESSION_ENV} set to this session`, updatedInput: { ...tool, command } };
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  failClosed(() => {
    const out = injection(hookInput());
    if (out) process.stdout.write(JSON.stringify({ hookSpecificOutput: out }));
  });
  process.exit(0);
}
