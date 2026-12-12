#!/usr/bin/env node
/**
 * PreToolUse hook on Agent (and its old name, Task): run a subagent's `opus` on `fable` while the
 * runner's `fableOverride` setting is on. Wired in .claude/settings.json.
 *
 * The runner's phase-owner launch (scripts/conduct.ts) sets `FABLE_OVERRIDE=1` in the phase owner's
 * environment when the resolved `fableOverride` setting is on. Phase owners keep writing `opus` for
 * their subagents, so turning the setting off brings Opus back at once.
 *
 * With `FABLE_OVERRIDE=1` and `tool_input.model === "opus"`, prints a PreToolUse decision of
 * "allow" whose `updatedInput` is the same input with `model: "fable"`. Prints nothing (and the
 * call is checked as usual) otherwise. A crash blocks the call (`failClosed`).
 */
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";

import { failClosed } from "./fail-closed.mjs";

/**
 * The decision for an Agent call while `FABLE_OVERRIDE` is `flag`: an allow that runs `opus` on `fable`, or null to
 * leave the call. `readToolInput` gives the call's `tool_input`; it is read only while the override is on.
 */
export function fableDecision(flag, readToolInput) {
  if (flag !== "1") return null;
  const toolInput = readToolInput();
  if (!toolInput || typeof toolInput !== "object" || toolInput.model !== "opus") return null;
  return {
    hookEventName: "PreToolUse",
    permissionDecision: "allow",
    permissionDecisionReason: "fableOverride: opus → fable",
    updatedInput: { ...toolInput, model: "fable" },
  };
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  failClosed(() => {
    const decision = fableDecision(process.env.FABLE_OVERRIDE, () => JSON.parse(readFileSync(0, "utf8"))?.tool_input);
    if (decision) process.stdout.write(JSON.stringify({ hookSpecificOutput: decision }));
  });
  process.exit(0);
}
