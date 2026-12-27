#!/usr/bin/env node
/**
 * The one PreToolUse hook on Bash: every rule about a Bash call, asked in one process (`rules.mjs`), so that a call starts
 * one program, which reads and parses its command once (`readCommand` keeps its last reading). Wired in
 * .claude/settings.json through `launch.mjs`.
 *
 * Each rule stays in a file of its own with its own test. A rule loads a library that only some commands need when a
 * command needs it, never at the top of its file: whatever the files here import, every Bash call waits for.
 */
import { fileURLToPath } from "node:url";

import { rule as denyMergeMain } from "./deny-merge-main.mjs";
import { rule as denyPatternKill } from "./deny-pattern-kill.mjs";
import { rule as denyPrettier } from "./deny-prettier.mjs";
import { rule as denyRelease } from "./deny-release.mjs";
import { rule as denyRunQueue } from "./deny-run-queue.mjs";
import { rule as denyStdinRead } from "./deny-stdin-read.mjs";
import { rule as grantRunQueue } from "./grant-run-queue.mjs";
import { rule as guardLongOutput } from "./guard-long-output.mjs";
import { rule as guardWaitLoop } from "./guard-wait-loop.mjs";
import { rule as guardWorktreeCd } from "./guard-worktree-cd.mjs";
import { rule as injectRunStorySession } from "./inject-run-story-session.mjs";
import { rule as nudgeReadBeforeEdit } from "./nudge-read-before-edit.mjs";
import { rule as nudgeScratchWait } from "./nudge-scratch-wait.mjs";
import { rule as nudgeTruthCheck } from "./nudge-truth-check.mjs";
import { rule as procedureAtEdit } from "./procedure-at-edit.mjs";
import { runRules } from "./rules.mjs";

/** Each rule by its hook's name, in the order their contexts are shown; `procedure-at-edit` is last, since it fits its sections to what the others said. */
export const RULES = [
  ["guard-long-output", guardLongOutput],
  ["guard-wait-loop", guardWaitLoop],
  ["guard-worktree-cd", guardWorktreeCd],
  ["deny-prettier", denyPrettier],
  ["deny-run-queue", denyRunQueue],
  ["grant-run-queue", grantRunQueue],
  ["inject-run-story-session", injectRunStorySession],
  ["deny-release", denyRelease],
  ["deny-merge-main", denyMergeMain],
  ["deny-stdin-read", denyStdinRead],
  ["deny-pattern-kill", denyPatternKill],
  ["nudge-read-before-edit", nudgeReadBeforeEdit],
  ["nudge-scratch-wait", nudgeScratchWait],
  ["nudge-truth-check", nudgeTruthCheck],
  ["procedure-at-edit", procedureAtEdit],
];

if (process.argv[1] === fileURLToPath(import.meta.url)) runRules(RULES);
