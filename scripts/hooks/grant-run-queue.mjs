#!/usr/bin/env node
/**
 * Grants one runner command from the user's own message (docs/meta/procedures/queues.md#granted-commands). Wired in
 * .claude/settings.json on UserPromptSubmit, and on PreToolUse for Bash and the tools that send or schedule a prompt.
 *
 * UserPromptSubmit: a message whose whole text is `authorize run-queue [flags]` (`grantOf` in
 * scripts/lib/run-queue-grant.ts) writes one grant under tmp/state/queues/run-queue-grants/, which the grant
 * launcher (scripts/run-queue-grants.ts, started with the dev container) runs within seconds as the user's
 * command. A launch always runs with `--transport process`. The message is blocked, with the reason shown to the
 * user, when its flags are refused, when the session's entry point is not one a person types into
 * (`TYPED_ENTRYPOINTS`: so a `claude -p` child cannot grant), or when no launcher's heartbeat is fresh. A granted
 * message goes on to the model with a note that names the grant and its result file; the user sees one line.
 *
 * PreToolUse: denies a prompt the session would send or schedule that carries the grant's words (ScheduleWakeup,
 * CronCreate, RemoteTrigger, SendMessage, SendToProject, SendToProjectContext), since it would come back as a
 * message the user did not type; and a Bash command that sets `CLAUDE_CODE_ENTRYPOINT`, or holds the grant's
 * words beside a `claude` word (a child session's prompt), a `git` command excepted. The grants folder itself is
 * guarded by deny-run-queue.mjs.
 *
 * Anything else prints nothing. A crash blocks the call or the message (`failClosed`).
 */
import { readFileSync } from "node:fs";
import { hostname } from "node:os";
import { fileURLToPath } from "node:url";

import { GRANT_PHRASE, grantId, grantOf, liveBeat, resultPath, TYPED_ENTRYPOINTS, writeGrant } from "../lib/run-queue-grant.ts";
import { failClosed } from "./fail-closed.mjs";
import { logFire } from "./fire-log.mjs";

/** The main checkout: this hook runs from it (`$CLAUDE_PROJECT_DIR/scripts/hooks/`). */
const ROOT = fileURLToPath(new URL("../../", import.meta.url));

/** The tools whose input becomes a prompt later, in this session or another. */
export const PROMPT_TOOLS = new Set(["ScheduleWakeup", "CronCreate", "RemoteTrigger", "SendMessage", "SendToProject", "SendToProjectContext"]);

export const SENT_REASON =
  `A prompt this session sends or schedules may not hold "${GRANT_PHRASE}": it would come back as a message the user ` +
  "did not type. Only the user's own message grants a runner command (docs/meta/procedures/queues.md#granted-commands).";

export const CHILD_REASON =
  `A command may not set CLAUDE_CODE_ENTRYPOINT, nor give a claude session a prompt holding "${GRANT_PHRASE}": only the ` +
  "user's own message grants a runner command (docs/meta/procedures/queues.md#granted-commands).";

/** The deny reason for a PreToolUse call, or null to let it run. */
export function toolDenial(input) {
  const tool = input?.tool_name;
  const toolInput = input?.tool_input ?? {};
  if (PROMPT_TOOLS.has(tool)) return JSON.stringify(toolInput).toLowerCase().includes(GRANT_PHRASE) ? SENT_REASON : null;
  if (tool !== "Bash" || typeof toolInput.command !== "string") return null;
  const command = toolInput.command;
  if (/\bCLAUDE_CODE_ENTRYPOINT=/.test(command)) return CHILD_REASON;
  if (command.toLowerCase().includes(GRANT_PHRASE) && /(?:^|[^\w-])claude\b/i.test(command) && !/^\s*git\s/.test(command)) return CHILD_REASON;
  return null;
}

/**
 * What the hook prints for a submitted message: null for no grant, `{ block }` with the reason to show the user, or
 * `{ grant, context, message }` once the grant is written: the note for the model and the line for the user.
 */
export function promptOutcome(input, env = process.env, root = ROOT, now = new Date()) {
  const read = grantOf(typeof input?.prompt === "string" ? input.prompt : "");
  if (read === null) return null;
  if (!read.ok) return { block: `Not granted: ${read.why}. Nothing was run.` };
  const entry = env.CLAUDE_CODE_ENTRYPOINT ?? "";
  if (!TYPED_ENTRYPOINTS.includes(entry)) {
    return { block: `Not granted: this session's entry point is ${entry || "unknown"}, not one a person types into (${TYPED_ENTRYPOINTS.join(", ")}). Nothing was run.` };
  }
  if (liveBeat(root, now.getTime()) === null) {
    return { block: "Not granted: the grant launcher is not running (no fresh heartbeat). It starts with the dev container (.devcontainer/post-start.sh). Nothing was run." };
  }
  const grant = { id: grantId(now), args: read.args, mode: read.mode, session: input?.session_id ?? null, host: hostname(), at: now.toISOString() };
  writeGrant(root, grant);
  const command = `npm run run-queue -- ${grant.args.join(" ")}`;
  const result = resultPath(root, grant.id);
  return {
    grant,
    message: `Granted once: ${command}`,
    context:
      `The user granted one runner command: \`${command}\` (grant ${grant.id}). The grant launcher in the dev container runs it within a few ` +
      `seconds as the user's command; do not run it yourself (the hooks still deny it). Read ${result} (status started, exited, refused or ` +
      "expired; an exited result holds the output's tail), then `npm run -s run-queue -- --status`, and tell the user what happened.",
  };
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  failClosed(() => {
    const input = JSON.parse(readFileSync(0, "utf8"));
    if (input?.hook_event_name === "UserPromptSubmit") {
      const outcome = promptOutcome(input);
      if (outcome?.block) {
        logFire("grant-run-queue", "block", input);
        process.stdout.write(JSON.stringify({ decision: "block", reason: outcome.block }));
      } else if (outcome) {
        logFire("grant-run-queue", "grant", input);
        process.stdout.write(JSON.stringify({ systemMessage: outcome.message, hookSpecificOutput: { hookEventName: "UserPromptSubmit", additionalContext: outcome.context } }));
      }
    } else {
      const reason = toolDenial(input);
      if (reason) {
        logFire("grant-run-queue", "deny", input);
        process.stdout.write(JSON.stringify({ hookSpecificOutput: { hookEventName: "PreToolUse", permissionDecision: "deny", permissionDecisionReason: reason } }));
      }
    }
  });
  process.exit(0);
}
