#!/usr/bin/env node
/**
 * PreToolUse hook on Agent (and its old name, Task): run a unit's `opus` on `fable` while the
 * runner's `fableOverride` setting is on. Wired in .claude/settings.json.
 *
 * The runner's conductor launch (scripts/conduct.ts) sets `FABLE_OVERRIDE=1` in the conductor's
 * environment when the resolved `fableOverride` setting is on. Plans keep writing `opus` in their
 * unit agent lines, so turning the setting off brings Opus back for plans already written.
 *
 * With `FABLE_OVERRIDE=1` and `tool_input.model === "opus"`, prints a PreToolUse decision of
 * "allow" whose `updatedInput` is the same input with `model: "fable"`. Prints nothing (and the
 * call is checked as usual) otherwise. Any internal error lets the call run unchanged.
 */
import { readFileSync } from "node:fs";

try {
  if (process.env.FABLE_OVERRIDE === "1") {
    const input = JSON.parse(readFileSync(0, "utf8"));
    const toolInput = input?.tool_input;
    if (toolInput && typeof toolInput === "object" && toolInput.model === "opus") {
      process.stdout.write(
        JSON.stringify({
          hookSpecificOutput: {
            hookEventName: "PreToolUse",
            permissionDecision: "allow",
            permissionDecisionReason: "fableOverride: opus → fable",
            updatedInput: { ...toolInput, model: "fable" },
          },
        }),
      );
    }
  }
} catch {
  // Never block on a hook failure.
}
process.exit(0);
