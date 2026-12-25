#!/usr/bin/env node
/**
 * Grants one runner command (docs/meta/procedures/queues.md#granted-commands) or one priority
 * (docs/meta/procedures/backlog.md#who-sets-a-priority) from the user's own message. Wired in .claude/settings.json on
 * UserPromptSubmit, and on PreToolUse for Bash and the tools that send or schedule a prompt.
 *
 * UserPromptSubmit: a message whose whole text is `authorize run-queue [flags]` (`grantOf` in
 * scripts/lib/run-queue-grant.ts) writes one grant under tmp/state/queues/run-queue-grants/, which the grant
 * launcher (scripts/run-queue-grants.ts, started with the dev container) runs within seconds as the user's
 * command. A launch always runs with `--transport process`. The message is blocked, with the reason shown to the
 * user, when its flags are refused, when the session's entry point is not one a person types into
 * (`TYPED_ENTRYPOINTS`: so a `claude -p` child cannot grant), or when no launcher's heartbeat is fresh. A granted
 * message goes on to the model with a note that names the grant and its result file; the user sees one line.
 *
 * A message whose whole text is `authorize backlog priority <id|epic file> <n|none>` (`priorityGrantOf` in
 * scripts/lib/backlog-priority-grant.ts) sets that priority here, as the user's, and needs no launcher. It is blocked
 * on the same entry points, and the note says what the store answered.
 *
 * PreToolUse: denies a prompt the session would send or schedule that carries a grant's words (`PROMPT_TOOLS`), since
 * it would come back as a message the user did not type; and a Bash command that sets `CLAUDE_CODE_ENTRYPOINT`, runs
 * this hook by hand, or gives a `claude` command a grant's words (a child session's prompt). The commands are the shell
 * reader's (`shell-read.mjs`): what a `git` command or a heredoc's body says is not one, though a body beside a
 * `claude` command may be its prompt. A command the reader cannot read is denied. The grants folder itself is guarded by
 * deny-run-queue.mjs.
 *
 * Anything else prints nothing. A crash blocks the call or the message (`failClosed`).
 */
import { hostname } from "node:os";
import { fileURLToPath } from "node:url";

import { PRIORITY_PHRASE, priorityGrantOf, setGrantedPriority } from "../lib/backlog-priority-grant.ts";
import { GRANT_PHRASE, grantId, grantOf, liveBeat, resultPath, TYPED_ENTRYPOINTS, writeGrant } from "../lib/run-queue-grant.ts";
import { failClosed, hookInput } from "./fail-closed.mjs";
import { logFire } from "./fire-log.mjs";
import { allCommands, gitCall, ownText, readCommand, UNREAD_REASON } from "./shell-read.mjs";

/** The main checkout: this hook runs from it (`$CLAUDE_PROJECT_DIR/scripts/hooks/`). */
const ROOT = fileURLToPath(new URL("../../", import.meta.url));

/** The tools whose input becomes a prompt later, in this session or another. */
export const PROMPT_TOOLS = new Set([
  "ScheduleWakeup",
  "CronCreate",
  "RemoteTrigger",
  "SendMessage",
  "SendToProject",
  "SendToProjectContext",
  "mcp__ccd_session__start_session",
  "mcp__ccd_session__hand_off_to_session",
  "mcp__ccd_session_mgmt__send_message",
]);

/** The words each grant's message starts with, in lower case. */
const PHRASES = [GRANT_PHRASE, PRIORITY_PHRASE];
const QUOTED = PHRASES.map((phrase) => `"${phrase}"`).join(" or ");
const ONLY_THE_USER =
  "only the user's own message grants a runner command or a priority (docs/meta/procedures/queues.md#granted-commands, " +
  "docs/meta/procedures/backlog.md#who-sets-a-priority).";

export const SENT_REASON =
  `A prompt this session sends or schedules may not hold ${QUOTED}: it would come back as a message the user did not type, and ${ONLY_THE_USER}`;

export const CHILD_REASON = `A command may not set CLAUDE_CODE_ENTRYPOINT, nor give a claude session a prompt holding ${QUOTED}: ${ONLY_THE_USER}`;

export const BY_HAND_REASON = `A command may not run the grant hook (scripts/hooks/grant-run-queue.mjs) by hand: ${ONLY_THE_USER} Its tests run with npm test.`;

/** Whether `text` holds a grant's words. */
const holdsPhrase = (text) => PHRASES.some((phrase) => text.toLowerCase().includes(phrase));

/** One command's text that runs this hook: `node` or `tsx` and its file, inside quotes too (`node -e "import('…')"`). */
const RUNS_HOOK = /\b(?:node|tsx)\b[^;&|\n]*\bgrant-run-queue\.mjs\b/;

/** The deny reason for a PreToolUse call, or null to let it run. */
export function toolDenial(input) {
  const tool = input?.tool_name;
  const toolInput = input?.tool_input ?? {};
  if (PROMPT_TOOLS.has(tool)) return holdsPhrase(JSON.stringify(toolInput)) ? SENT_REASON : null;
  if (tool !== "Bash" || typeof toolInput.command !== "string") return null;
  const read = readCommand(toolInput.command);
  if (read.error !== null) return UNREAD_REASON(read.error);
  const commands = allCommands(read).filter((c) => gitCall(c) === null);
  const texts = commands.map(ownText);
  if (texts.some((text) => /\bCLAUDE_CODE_ENTRYPOINT=/.test(text))) return CHILD_REASON;
  if (texts.some((text) => RUNS_HOOK.test(text))) return BY_HAND_REASON;
  const said = [...texts, ...commands.flatMap((c) => c.redirects.map((r) => r.body ?? ""))].join("\n");
  if (holdsPhrase(said) && texts.some((text) => /(?:^|[^\w-])claude\b/i.test(text))) return CHILD_REASON;
  return null;
}

/** Why a message sent from this entry point grants nothing, or null when a person types into it. */
function untypedBlock(env) {
  const entry = env.CLAUDE_CODE_ENTRYPOINT ?? "";
  if (TYPED_ENTRYPOINTS.includes(entry)) return null;
  return { block: `Not granted: this session's entry point is ${entry || "unknown"}, not one a person types into (${TYPED_ENTRYPOINTS.join(", ")}). Nothing was run.` };
}

/** What the hook prints for a message read as a priority grant: the priority is set here, by `set`. */
function priorityOutcome(read, env, root, set) {
  if (!read.ok) return { block: `Not granted: ${read.why}. Nothing was set.` };
  const blocked = untypedBlock(env);
  if (blocked) return blocked;
  const command = `npm run backlog -- priority ${read.subject} ${read.value}`;
  const { status, output } = set(root, read.subject, read.value);
  const [line, note] = {
    set: ["Granted", "It is set; do not run it again."],
    refused: ["Granted, but the backlog refused it", "The backlog refused it, so nothing was set."],
    unknown: ["Granted, but the backlog did not answer in time", `It did not end in time, so it may be set or not: look with \`npm run -s run-queue -- --status\`, and if it is not, ask the user to send the message again.`],
  }[status];
  return {
    message: `${line}: ${output}`,
    context: `The user granted one priority, and the hook ran \`${command}\` as the user's. ${note} It printed: ${output}\nTell the user what happened.`,
  };
}

/**
 * What the hook prints for a submitted message: null for no grant, `{ block }` with the reason to show the user, or
 * `{ grant, context, message }` once the grant is written: the note for the model and the line for the user. A priority
 * grant has no `grant`: `set` has set it already.
 */
export function promptOutcome(input, env = process.env, root = ROOT, now = new Date(), set = setGrantedPriority) {
  const prompt = typeof input?.prompt === "string" ? input.prompt : "";
  const priority = priorityGrantOf(prompt);
  if (priority !== null) return priorityOutcome(priority, env, root, set);
  const read = grantOf(prompt);
  if (read === null) return null;
  if (!read.ok) return { block: `Not granted: ${read.why}. Nothing was run.` };
  const blocked = untypedBlock(env);
  if (blocked) return blocked;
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
    const input = hookInput();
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
