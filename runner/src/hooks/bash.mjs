#!/usr/bin/env node
/**
 * The one PreToolUse hook on Bash: every rule about a Bash call, asked in one process (`rules.mjs`), so that a call starts
 * one program, which reads and parses its command once (`readCommand` keeps its last reading). Wired in
 * .claude/settings.json through `launch.mjs`.
 *
 * Each rule stays in a file of its own with its own test. A rule loads a library that only some commands need when a
 * command needs it, never at the top of its file: whatever the files here import, every Bash call waits for.
 */
import { readFileSync } from "node:fs";
import { fileURLToPath, pathToFileURL } from "node:url";
import { basename, join } from "node:path";

import { rule as denyMergeMain } from "./deny-merge-main.mjs";
import { rule as denyPatternKill } from "./deny-pattern-kill.mjs";
import { rule as denyRunQueue } from "./deny-run-queue.mjs";
import { rule as denyStdinRead } from "./deny-stdin-read.mjs";
import { rule as grantRunQueue } from "./grant-run-queue.mjs";
import { rule as guardLongOutput } from "./guard-long-output.mjs";
import { rule as guardWaitLoop } from "./guard-wait-loop.mjs";
import { rule as guardWorktreeCd } from "./guard-worktree-cd.mjs";
import { rule as injectRunStorySession } from "./inject-run-story-session.mjs";
import { rule as nudgeReadBeforeEdit } from "./nudge-read-before-edit.mjs";
import { rule as nudgeScratchWait } from "./nudge-scratch-wait.mjs";
import { rule as procedureAtEdit } from "./procedure-at-edit.mjs";
import { runRules } from "./rules.mjs";

const ROOT = fileURLToPath(new URL("../../..", import.meta.url));

/**
 * The project's own rules about Bash, which its settings name (`hooks.bash` in .runner/project.json), each a file that
 * exports `rule`, by the file's name. One that cannot be read throws, and the launcher then blocks the call.
 */
const projectRules = await Promise.all(
  (JSON.parse(readFileSync(join(ROOT, ".runner/project.json"), "utf8")).hooks?.bash ?? []).map(async (file) => {
    const { rule } = await import(pathToFileURL(join(ROOT, file)).href);
    if (typeof rule !== "function") throw new Error(`${file}: exports no \`rule\``);
    return [basename(file, ".mjs"), rule];
  }),
);

/** Each rule by its hook's name, in the order their contexts are shown; `procedure-at-edit` is last, since it fits its sections to what the others said. */
export const RULES = [
  ["guard-long-output", guardLongOutput],
  ["guard-wait-loop", guardWaitLoop],
  ["guard-worktree-cd", guardWorktreeCd],
  ["deny-run-queue", denyRunQueue],
  ["grant-run-queue", grantRunQueue],
  ["inject-run-story-session", injectRunStorySession],
  ["deny-merge-main", denyMergeMain],
  ["deny-stdin-read", denyStdinRead],
  ["deny-pattern-kill", denyPatternKill],
  ["nudge-read-before-edit", nudgeReadBeforeEdit],
  ["nudge-scratch-wait", nudgeScratchWait],
  ...projectRules,
  ["procedure-at-edit", procedureAtEdit],
];

if (process.argv[1] === fileURLToPath(import.meta.url)) runRules(RULES);
