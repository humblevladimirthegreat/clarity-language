#!/usr/bin/env node
/**
 * PreToolUse hook on Bash: on a session's first foreground run of a script under `tmp/scratch/` with a timeout of 300000 ms
 * or more, add one line of context: run the cases the next edit needs, then the full set in the background. Phase owners
 * waited over 5 minutes on such a script with other work to do (OPT-243 in docs/meta/optimization-ledger.md). On its first
 * foreground recording of every test file (`npm run test-doc-reads -- --write` with no FILE and no `--since`), whatever the
 * timeout, it says to start that in the background: it outlasts the longest foreground timeout (OPT-259). On its first
 * scratch script started behind `&` with no `wait` in the call, it says that no completion notice comes and that a log read
 * early is not whole: an owner took a sweep for clean from such logs (OPT-269).
 *
 * Each of the three fires at most once per session, by a marker file under tmp/cache/scratch-wait-nudge/, and never denies. A subagent
 * (`agent_id`) gets nothing: its rules have it wait in the foreground. A command the shell reader cannot read passes
 * silently. A rule of `bash.mjs`; a crash blocks the call (`rules.mjs`).
 */
import { join } from "node:path";
import { fileURLToPath } from "node:url";

import { tmpPath } from "../../src/tmp-paths.ts";
import { firstFire } from "./nudge-read-before-edit.mjs";
import { runRules } from "./rules.mjs";
import { baseName, commandsIn, commandStart, npmRun, textsOf } from "./shell-read.mjs";

export const TEXT =
  "nudge-scratch-wait: this scratch script may hold you in the foreground for minutes. If you have other work, run only the cases your next edit needs, " +
  "then the full set with `run_in_background`, and go on with that work until its completion notice. If the next step needs the whole result, wait for it here.";

export const RECORD_TEXT =
  "nudge-scratch-wait: recording every test file takes 8 to 27 minutes, past the longest foreground Bash timeout. Start it with `run_in_background` and a " +
  "`timeout` of 3600000, and go on with other work until its completion notice.";

export const DETACHED_TEXT =
  "nudge-scratch-wait: a script started with `&` gives no completion notice, and a log read before it ends shows only the cases done so far. " +
  "Start it with `run_in_background` and `wait`, and read the whole log for failures once it ends, before you commit.";

/** The least Bash timeout, in ms, that says a script is expected to run long. */
const LONG = 300_000;

const RUNNERS = new Set(["bash", "sh", "zsh", "node", "tsx", "npx", "python3"]);
const SCRATCH_SCRIPT = /(?:^|\/)tmp\/scratch\/\S+\.(?:ts|mjs|js|sh|py)$/;

/** Whether one command of a reading runs a script under `tmp/scratch/`. */
function isScratchRun(c) {
  const texts = textsOf(c);
  const [name = "", ...args] = texts.slice(commandStart(texts));
  return SCRATCH_SCRIPT.test(name) || (RUNNERS.has(baseName(name)) && args.some((arg) => SCRATCH_SCRIPT.test(arg)));
}

/** Whether a Bash command runs a script under `tmp/scratch/`, by its path or through a runner. */
export function runsScratchScript(command) {
  return commandsIn(command).some(isScratchRun);
}

/** Whether a Bash command starts a script under `tmp/scratch/` behind `&` and holds no `wait`, after which its result would be whole. */
export function detachesScratchScript(command) {
  const commands = commandsIn(command);
  return commands.some((c) => c.background && isScratchRun(c)) && !commands.some((c) => textsOf(c)[0] === "wait");
}

/** Whether a Bash command records every test file: `npm run test-doc-reads -- --write` with no FILE and no `--since`. */
export function recordsEveryTest(command) {
  return commandsIn(command).some((c) => {
    const run = npmRun(c);
    if (run?.script !== "test-doc-reads" || !run.args.includes("--write")) return false;
    // What is left may be only flags: a FILE, or a `--since`, narrows the recording.
    const rest = run.args.filter((arg, i) => run.args[i - 1] !== "--jobs");
    return rest.every((arg) => arg === "--" || arg === "--write" || /^--jobs(?:=|$)/.test(arg));
  });
}

/** Whether hook input `input` gets the scratch-script nudge: a main session's first long foreground run, by its marker in `dir`. */
export function nudgeDue(input, dir) {
  const { command, timeout, run_in_background: background } = input?.tool_input ?? {};
  if (input?.agent_id || !input?.session_id || typeof command !== "string") return false;
  return !background && timeout >= LONG && runsScratchScript(command) && firstFire(dir, input.session_id);
}

/** Whether `input` gets the recording nudge: a main session's first foreground recording of every test, by its marker in `dir`'s `record/`. */
export function recordNudgeDue(input, dir) {
  const { command, run_in_background: background } = input?.tool_input ?? {};
  if (input?.agent_id || !input?.session_id || typeof command !== "string") return false;
  return !background && recordsEveryTest(command) && firstFire(join(dir, "record"), input.session_id);
}

/** Whether `input` gets the detached-script nudge: a main session's first scratch script behind `&`, by its marker in `dir`'s `detached/`. */
export function detachedNudgeDue(input, dir) {
  const { command, run_in_background: background } = input?.tool_input ?? {};
  if (input?.agent_id || !input?.session_id || typeof command !== "string") return false;
  return !background && detachesScratchScript(command) && firstFire(join(dir, "detached"), input.session_id);
}

/** The hook's rule (`rules.mjs`). */
export function rule(input) {
  const dir = process.env.SCRATCH_WAIT_NUDGE_DIR || tmpPath("cache", "scratch-wait-nudge");
  const text = recordNudgeDue(input, dir) ? RECORD_TEXT : detachedNudgeDue(input, dir) ? DETACHED_TEXT : nudgeDue(input, dir) ? TEXT : null;
  return text === null ? null : { context: text };
}

if (process.argv[1] === fileURLToPath(import.meta.url)) runRules([["nudge-scratch-wait", rule]]);
