/**
 * Every PreToolUse hook that denies a Bash command, by its own function, for a command that runs outside the session
 * that asks for it, where no hook sees it: a session's command at reload (`npm run run-queue -- --at-reload`,
 * runner/src/lib/reload-commands.ts). `bash-denials.test.ts` holds the two tables against the rules of `bash.mjs`. No CLI.
 */
import { mergedIntoMain, reason as mergeReason } from "./deny-merge-main.mjs";
import { patternKill, reason as killReason } from "./deny-pattern-kill.mjs";
import { REASON as PRETTIER_REASON, runsPrettier } from "../../../scripts/hooks/deny-prettier.mjs";
import { denial as releaseDenial } from "../../../scripts/hooks/deny-release.mjs";
import { denial as runQueueDenial } from "./deny-run-queue.mjs";
import { reason as stdinReason, stdinReader } from "./deny-stdin-read.mjs";
import { toolDenial } from "./grant-run-queue.mjs";
import { denial as longOutputDenial } from "./guard-long-output.mjs";
import { isSelfMatchingWait, REASON as WAIT_REASON } from "./guard-wait-loop.mjs";
import { denial as worktreeCdDenial } from "./guard-worktree-cd.mjs";

/** `found`'s reason by `reason`, or null for none found. */
const reasonFor = (found, reason) => (found ? reason(found) : null);

/** Each denying hook's name with its function: a Bash call's hook input to the deny reason, or null. */
export const BASH_DENIALS = {
  "deny-run-queue": (input) => runQueueDenial(input),
  "deny-release": ({ tool_input: { command } }) => releaseDenial(command),
  "deny-merge-main": ({ tool_input: { command }, cwd }) => reasonFor(mergedIntoMain(command, cwd), mergeReason),
  "deny-pattern-kill": ({ tool_input: { command } }) => reasonFor(patternKill(command), killReason),
  "deny-prettier": ({ tool_input: { command } }) => (runsPrettier(command) ? PRETTIER_REASON : null),
  "deny-stdin-read": ({ tool_input: { command } }) => reasonFor(stdinReader(command), stdinReason),
  "grant-run-queue": (input) => toolDenial(input),
  "guard-long-output": (input) => longOutputDenial(input),
  "guard-wait-loop": ({ tool_input: { command } }) => (isSelfMatchingWait(command) ? WAIT_REASON : null),
  "guard-worktree-cd": (input) => worktreeCdDenial(input),
};

/** The other hooks wired on Bash, each with why it refuses no command for good. */
export const NO_DENIAL = {
  "inject-run-story-session": "sets a variable on a call the run-queue hook lets through",
  "nudge-read-before-edit": "adds context only",
  "nudge-scratch-wait": "adds context only",
  "procedure-at-edit": "adds context, or holds a call once until its sections are read",
};

/** The first deny reason a hook gives for a Bash call (`{ tool_name, tool_input: { command }, cwd, session_id }`), or null. */
export function bashDenial(input) {
  for (const denies of Object.values(BASH_DENIALS)) {
    const reason = denies(input);
    if (reason) return reason;
  }
  return null;
}
