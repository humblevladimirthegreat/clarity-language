#!/usr/bin/env node
/**
 * PreToolUse rule on Bash: refuse a phase owner's `npm run verify -- --wait`, once per agent, while the start baseline
 * builds, when the same command goes on to work that does not need the baseline. Only a scoped check, the full `verify`
 * and `engine-diff -- --diff` read it, so an owner that waits before a `round-trip` or a test run stands idle for the
 * rest of the build. A pipe that trims the wait's own line, and a command that only prints (`PRINTERS`), are not work.
 *
 * The baseline builds while the checkout's heavy lock is held. Once refused, the agent is marked under
 * tmp/cache/baseline-wait/ and its next such call runs. A command the shell reader cannot read runs.
 *
 * A rule of the runner's `bash.mjs`, which `hooks.bash` of .runner/project.json names; a crash blocks the call.
 */
import { spawnSync } from "node:child_process";
import { fileURLToPath } from "node:url";

import { firstForAgent } from "../../runner/src/hooks/nudge-read-before-edit.mjs";
import { runRules } from "../../runner/src/hooks/rules.mjs";
import { commandCall, npmRun, readCommand } from "../../runner/src/hooks/shell-read.mjs";

/** Commands that only print or read, which a wait may stand before. */
const PRINTERS = new Set(["echo", "printf", "date", "true", "cat", "tail", "head", "grep"]);

/** Whether a command reads the baseline: any `verify`, and `engine-diff -- --diff`. */
const readsBaseline = (c) => {
  const run = npmRun(c);
  return run?.script === "verify" || (run?.script === "engine-diff" && run.args.includes("--diff"));
};

/** The first work a command goes on to after a `verify -- --wait`, as written, or null when it needs the baseline or there is none. */
export function idleWork(command) {
  const { commands, error } = readCommand(command);
  if (error !== null) return null;
  const at = commands.findIndex((c) => npmRun(c)?.script === "verify" && npmRun(c).args.includes("--wait"));
  if (at < 0) return null;
  const next = commands.slice(at + 1).find((c) => c.op !== "|" && c.words.length > 0 && !PRINTERS.has(commandCall(c)?.name));
  return next && !readsBaseline(next) ? next.raw : null;
}

/** Whether a heavy run, such as the baseline's build, holds the lock of the checkout at `root`. */
async function buildRuns(root) {
  const { heavyLockPath } = await import("../../runner/src/lib/heavy-lock.mjs");
  return spawnSync("flock", ["-n", "-s", heavyLockPath(root), "true"], { stdio: "ignore" }).status === 1;
}

export const reason = (work) =>
  `Denied, once: \`${work}\` does not need the start baseline, and \`npm run verify -- --wait\` would hold it back until the build ends. ` +
  "Run it now, on its own, and wait only in the call before a scoped check, the full `verify` or `npm run engine-diff -- --diff`.";

/** The refusal of a Bash call's hook input, or null; `running` says whether a build runs in a checkout, `dir` holds the agents' marks. */
export async function denial(input, running = buildRuns, dir = undefined) {
  const command = input?.tool_input?.command;
  if (typeof command !== "string" || input.agent_type !== "phase-owner" || !command.includes("--wait")) return null;
  const work = idleWork(command);
  if (work === null || !(await running(input.cwd ?? process.cwd()))) return null;
  return firstForAgent("baseline-wait", input, dir) ? reason(work) : null;
}

/** The hook's rule (`rules.mjs`). */
export async function rule(input) {
  const deny = await denial(input);
  return deny === null ? null : { deny };
}

if (process.argv[1] === fileURLToPath(import.meta.url)) runRules([["deny-baseline-wait", rule]]);
