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
import { failClosed } from "./fail-closed.mjs";

failClosed(() => {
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
});
process.exit(0);
