#!/usr/bin/env node
/**
 * Grants one runner command (runner/docs/queues.md#granted-commands) or one priority
 * (runner/docs/backlog.md#who-sets-a-priority) from the user's own message. Wired in .claude/settings.json on
 * UserPromptSubmit, and on PreToolUse for Bash and the tools that send or schedule a prompt.
 *
 * UserPromptSubmit: a message whose whole text is `authorize run-queue [flags]` (`grantOf` in
 * runner/src/lib/run-queue-grant.ts) writes one grant under tmp/state/queues/run-queue-grants/, which the grant
 * launcher (runner/src/run-queue-grants.ts, started with the dev container) runs within seconds as the user's
 * command. A launch always runs with `--transport process`. The message is blocked, with the reason shown to the
 * user, when its flags are refused, when the session's entry point is not one a person types into
 * (`TYPED_ENTRYPOINTS`: so a `claude -p` child cannot grant), or when no launcher's heartbeat is fresh. A granted
 * message goes on to the model with a note that names the grant and its result file; the user sees one line.
 *
 * A message whose whole text is `authorize backlog priority <id|epic file> <n|none>` (`priorityGrantOf` in
 * runner/src/lib/backlog-priority-grant.ts) sets that priority here, as the user's, and needs no launcher. It is blocked
 * on the same entry points, and the note says what the store answered.
 *
 * PreToolUse: denies a prompt the session would send or schedule that carries a grant's words (`PROMPT_TOOLS`), since
 * it would come back as a message the user did not type; and a Bash command that sets `CLAUDE_CODE_ENTRYPOINT`, runs
 * this hook by hand, or gives a `claude` command a grant's words (a child session's prompt). The commands are the shell
 * reader's (`shell-read.mjs`): what a `git` command or a heredoc's body says is not one, though a body beside a
 * `claude` command may be its prompt. A command the reader cannot read is denied. The grants folder itself is guarded by
 * deny-run-queue.mjs.
 *
 * Anything else prints nothing. On Bash the denial is a rule of `bash.mjs`. The message's part is `grant-prompt.mjs`, loaded
 * only for a message that holds a grant's words. A crash blocks the call or the message (`failClosed`).
 */
import { fileURLToPath } from "node:url";

import { GRANT_PHRASE, PRIORITY_PHRASE } from "../lib/grant-phrases.ts";
import { failClosed, hookInput } from "./fail-closed.mjs";
import { logFire } from "./fire-log.mjs";
import { answerRules } from "./rules.mjs";
import { allCommands, gitCall, ownText, readCommand, UNREAD_REASON } from "./shell-read.mjs";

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
  "only the user's own message grants a runner command or a priority (runner/docs/queues.md#granted-commands, " +
  "runner/docs/backlog.md#who-sets-a-priority).";

export const SENT_REASON =
  `A prompt this session sends or schedules may not hold ${QUOTED}: it would come back as a message the user did not type, and ${ONLY_THE_USER}`;

export const CHILD_REASON = `A command may not set CLAUDE_CODE_ENTRYPOINT, nor give a claude session a prompt holding ${QUOTED}: ${ONLY_THE_USER}`;

export const BY_HAND_REASON = `A command may not run the grant hook (runner/src/hooks/grant-run-queue.mjs) by hand: ${ONLY_THE_USER} Its tests run with npm test.`;

/** Whether `text` holds a grant's words. */
const holdsPhrase = (text) => PHRASES.some((phrase) => text.toLowerCase().includes(phrase));

/** One command's text that runs this hook: `node` or `tsx` and its file or its prompt part's, inside quotes too (`node -e "import('…')"`), or the hooks' launcher with its name. */
const RUNS_HOOK = /\b(?:node|tsx)\b[^;&|\n]*\b(?:grant-(?:run-queue|prompt)\.mjs\b|launch\.mjs\b[^;&|\n]*\bgrant-run-queue\b)/;

/** A `claude` command in a command's text, by any path to it (`~/.claude/local/claude`), and not the folder `.claude` that a path passes through. */
const RUNS_CLAUDE = /(?:^|[^\w.-])claude\b/i;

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
  if (holdsPhrase(said) && texts.some((text) => RUNS_CLAUDE.test(text))) return CHILD_REASON;
  return null;
}

/** The hook's rule on a tool call (`rules.mjs`). */
export function rule(input) {
  const reason = toolDenial(input);
  return reason === null ? null : { deny: reason };
}

/** Grants what the user's message asks for, or blocks it with the reason. A message without a grant's words loads nothing more. */
async function submitted(input) {
  if (typeof input.prompt !== "string" || !holdsPhrase(input.prompt)) return;
  const { promptOutcome } = await import("./grant-prompt.mjs");
  const outcome = promptOutcome(input);
  if (outcome?.block) {
    logFire("grant-run-queue", "block", input);
    process.stdout.write(JSON.stringify({ decision: "block", reason: outcome.block }));
  } else if (outcome) {
    logFire("grant-run-queue", "grant", input);
    process.stdout.write(JSON.stringify({ systemMessage: outcome.message, hookSpecificOutput: { hookEventName: "UserPromptSubmit", additionalContext: outcome.context } }));
  }
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  failClosed(async () => {
    const input = hookInput();
    if (input?.hook_event_name === "UserPromptSubmit") await submitted(input);
    else await answerRules([["grant-run-queue", rule]], input);
    process.exit(0);
  });
}
