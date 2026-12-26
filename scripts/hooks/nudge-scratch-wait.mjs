#!/usr/bin/env node
/**
 * PreToolUse hook on Bash: on a session's first foreground run of a script under `tmp/scratch/` with a timeout of 300000 ms
 * or more, add one line of context: run the cases the next edit needs, then the full set in the background. Phase owners
 * waited over 5 minutes on such a script with other work to do (OPT-243 in docs/meta/optimization-ledger.md).
 *
 * It fires at most once per session, by a marker file under tmp/cache/scratch-wait-nudge/, and never denies. A subagent
 * (`agent_id`) gets nothing: its rules have it wait in the foreground. A command the shell reader cannot read passes
 * silently. A rule of `bash.mjs`; a crash blocks the call (`rules.mjs`).
 */
import { fileURLToPath } from "node:url";

import { tmpPath } from "../../src/tmp-paths.ts";
import { firstFire } from "./nudge-read-before-edit.mjs";
import { runRules } from "./rules.mjs";
import { baseName, commandsIn, commandStart, textsOf } from "./shell-read.mjs";

export const TEXT =
  "nudge-scratch-wait: this scratch script may hold you in the foreground for minutes. If you have other work, run only the cases your next edit needs, " +
  "then the full set with `run_in_background`, and go on with that work until its completion notice. If the next step needs the whole result, wait for it here.";

/** The least Bash timeout, in ms, that says a script is expected to run long. */
const LONG = 300_000;

const RUNNERS = new Set(["bash", "sh", "zsh", "node", "tsx", "npx", "python3"]);
const SCRATCH_SCRIPT = /(?:^|\/)tmp\/scratch\/\S+\.(?:ts|mjs|js|sh|py)$/;

/** Whether a Bash command runs a script under `tmp/scratch/`, by its path or through a runner. */
export function runsScratchScript(command) {
  return commandsIn(command).some((c) => {
    const texts = textsOf(c);
    const [name = "", ...args] = texts.slice(commandStart(texts));
    return SCRATCH_SCRIPT.test(name) || (RUNNERS.has(baseName(name)) && args.some((arg) => SCRATCH_SCRIPT.test(arg)));
  });
}

/** Whether hook input `input` gets the nudge: a main session's first long foreground run, by its marker in `dir`. */
export function nudgeDue(input, dir) {
  const { command, timeout, run_in_background: background } = input?.tool_input ?? {};
  if (input?.agent_id || !input?.session_id || typeof command !== "string") return false;
  return !background && timeout >= LONG && runsScratchScript(command) && firstFire(dir, input.session_id);
}

/** The hook's rule (`rules.mjs`). */
export function rule(input) {
  return nudgeDue(input, process.env.SCRATCH_WAIT_NUDGE_DIR || tmpPath("cache", "scratch-wait-nudge")) ? { context: TEXT } : null;
}

if (process.argv[1] === fileURLToPath(import.meta.url)) runRules([["nudge-scratch-wait", rule]]);
