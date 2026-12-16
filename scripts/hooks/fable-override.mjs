#!/usr/bin/env node
/**
 * PreToolUse hook on Agent (and its old name, Task): run a subagent's `opus` on `fable` while the
 * runner's `fableOverride` setting is on. Wired in .claude/settings.json.
 *
 * The runner's phase-owner launch (scripts/conduct.ts) turns it on for one owner. A `-p` owner has
 * `FABLE_OVERRIDE=1` in its environment when the resolved `fableOverride` setting is on. An owner that
 * runs as a subagent of the driver session (the run key `transport` `session`) shares the driver's
 * environment, so its launch request carries `fableOverride` instead (launch-of.mjs): an Agent call
 * whose `agent_type` is `phase-owner`, with an `agent_id`, takes its request's flag. Phase owners keep
 * writing `opus` for their subagents, so turning the setting off brings Opus back at once.
 *
 * With the override on and `tool_input.model === "opus"`, prints a PreToolUse decision of "allow"
 * whose `updatedInput` is the same input with `model: "fable"`. Prints nothing (and the call is
 * checked as usual) otherwise. A crash blocks the call (`failClosed`).
 */
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";

import { failClosed } from "./fail-closed.mjs";
import { isOwnerSubagent, launchOf, mainRoot } from "./launch-of.mjs";

/**
 * Whether the override is on for hook input `input` in the environment `env`: `FABLE_OVERRIDE=1`, or a phase-owner
 * subagent whose launch request says `fableOverride: true`.
 */
export function overrideOn(input, env) {
  if (env?.FABLE_OVERRIDE === "1") return true;
  return isOwnerSubagent(input) && launchOf(input, mainRoot(input, env))?.fableOverride === true;
}

/** The decision for an Agent call of tool input `toolInput` while the override is `on`: an allow that runs `opus` on `fable`, or null to leave the call. */
export function fableDecision(on, toolInput) {
  if (!on || !toolInput || typeof toolInput !== "object" || toolInput.model !== "opus") return null;
  return {
    hookEventName: "PreToolUse",
    permissionDecision: "allow",
    permissionDecisionReason: "fableOverride: opus → fable",
    updatedInput: { ...toolInput, model: "fable" },
  };
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  failClosed(() => {
    const input = JSON.parse(readFileSync(0, "utf8"));
    const decision = fableDecision(overrideOn(input, process.env), input?.tool_input);
    if (decision) process.stdout.write(JSON.stringify({ hookSpecificOutput: decision }));
  });
  process.exit(0);
}
