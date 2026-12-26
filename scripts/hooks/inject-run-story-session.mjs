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
 * Answers nothing (and the call goes on to the permission check) otherwise. A rule of `bash.mjs`, where a change counts
 * only when no rule refuses; the check against the guard is repeated here, so this file alone never allows a call the
 * guard denies. A crash blocks the call (`rules.mjs`).
 */
import { fileURLToPath } from "node:url";

import { claimOfWords, denial, loneCommand, SESSION_ENV, storedClaim } from "./deny-run-queue.mjs";
import { runRules } from "./rules.mjs";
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

/** The hook's rule (`rules.mjs`). */
export function rule(input) {
  const out = injection(input);
  return out === null ? null : { change: { reason: out.permissionDecisionReason, updatedInput: out.updatedInput } };
}

if (process.argv[1] === fileURLToPath(import.meta.url)) runRules([["inject-run-story-session", rule]]);
