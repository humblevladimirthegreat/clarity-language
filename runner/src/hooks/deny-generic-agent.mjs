#!/usr/bin/env node
/**
 * PreToolUse hook on Agent (and its old name, Task): deny a catch-all
 * subagent. The user can still start one by naming it explicitly. Wired in .claude/settings.json.
 *
 * Denied: `general-purpose`, `claude`, or no `subagent_type` (which starts
 * general-purpose). These carry every tool the session has and pay for them
 * on every turn; `worker` or a more specific agent usually fits
 * (runner/docs/conducting.md#running-with-subagents).
 * Also denied: an `Explore` call with no `model` or no `effort`, which that
 * section's *Model and effort* asks for on every launch. Every other type, `fork`
 * included, runs without a prompt.
 *
 * Prints a PreToolUse decision of "deny" on stdout; prints nothing (and the
 * call goes on) otherwise. A crash blocks the call (`failClosed`).
 */
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";

import { logFire } from "./fire-log.mjs";
import { hookSettings } from "./project-rules.mjs";
import { failClosed } from "./fail-closed.mjs";

const GENERIC = new Set(["general-purpose", "claude"]);

/** The catch-all type that `raw` (a call's `subagent_type`) starts, or null for a named one. */
export function genericType(raw) {
  const type = typeof raw === "string" && raw.trim() !== "" ? raw.trim() : "general-purpose";
  return GENERIC.has(type) ? type : null;
}

/** For an `Explore` call's `tool_input`, which of `model` and `effort` are missing or blank; else []. */
export function exploreMissing(toolInput) {
  if (toolInput?.subagent_type !== "Explore") return [];
  return ["model", "effort"].filter((k) => typeof toolInput[k] !== "string" || toolInput[k].trim() === "");
}

function deny(reason) {
  process.stdout.write(
    JSON.stringify({
      hookSpecificOutput: {
        hookEventName: "PreToolUse",
        permissionDecision: "deny",
        permissionDecisionReason: reason,
      },
    }),
  );
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  failClosed(() => {
    const input = JSON.parse(readFileSync(0, "utf8"));
    const type = genericType(input?.tool_input?.subagent_type);
    if (type !== null) {
      logFire("deny-generic-agent", "deny", input);
      const reason =
        `Subagent type "${type}" is denied: it carries every tool and pays for them on every turn. ` +
        `Use a prebuilt agent instead: worker (units of work), researcher (read-only research with a written report), ` +
        `Explore (read-only search), ` +
        `Plan, ${(hookSettings().agents ?? []).map((agent) => `${agent}, `).join("")}or fork. In the rare case where none fits, stop and ask the ` +
        `user. Summarize why you think a new agent type is warranted (what the prebuilt agents lack), what the new ` +
        `agent would do, and which tools it would have access to. Create the definition in .claude/agents/ and ` +
        `spawn it only with their OK.`;
      deny(reason);
      return;
    }
    const missing = exploreMissing(input?.tool_input);
    if (missing.length > 0) {
      logFire("deny-generic-agent", "deny", input);
      deny(
        `This Explore launch has no ${missing.join(" and ")}. ` +
          `runner/docs/conducting.md#running-with-subagents, *Model and effort*: pass the Agent tool's model and effort ` +
          `on every launch; "an \`Explore\` launch passes \`effort: low\`", with the model the question needs. ` +
          `Relaunch with both set.`,
      );
    }
  });
  process.exit(0);
}
