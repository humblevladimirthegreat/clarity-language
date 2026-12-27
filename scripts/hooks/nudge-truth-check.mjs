#!/usr/bin/env node
/**
 * PreToolUse hook on Bash: when a phase owner starts a full `npm run verify` on a branch that changed the solver after its
 * last truth check, add one line of context: read a truth check first. Owners ran it only after the full `verify` had
 * passed, then paid for more full verifies to fix what it found (OPT-256 in docs/meta/optimization-ledger.md).
 *
 * The truth check is out of date when `tmp/logs/truth-check.txt` is missing, or older than a file under `src/interpret/` or
 * `src/truth-check/` that the branch changed (a test aside). It goes by when the file was written, not by its commit, so
 * a check that ran just before the commit counts.
 *
 * Fires at most once per owner, by a marker file under tmp/cache/truth-check-nudge/, and never denies. A rule of
 * `bash.mjs`; a crash blocks the call (`rules.mjs`).
 */
import { statSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";

import { tmpPath, tmpRel } from "../../src/tmp-paths.ts";
import { git } from "../lib/git-run.ts";
import { THRESHOLD_ENV } from "./count-calls.mjs";
import { isOwnerSubagent } from "./launch-of.mjs";
import { firstFire } from "./nudge-read-before-edit.mjs";
import { commandDir } from "./procedure-at-edit.mjs";
import { runRules } from "./rules.mjs";
import { commandsIn, npmRun } from "./shell-read.mjs";

export const TEXT =
  "nudge-truth-check: this branch changed the solver after its last `npm run truth-check`, or has run none. If the change can move the solver's answers, " +
  "run it and read its summary line before this full `verify`: a fix for what it finds costs another full `verify`. If one is running, wait for it first.";

/** The flags with which `npm run verify` is no full run. */
const NOT_FULL = /^--(?:changed|since|baseline|fast|last|wait|help)(?:=|$)|^-h$/;

/** Whether a Bash command runs the full `verify`. */
export const runsFullVerify = (command) =>
  commandsIn(command).some((c) => {
    const run = npmRun(c);
    return run?.script === "verify" && !run.args.some((arg) => NOT_FULL.test(arg));
  });

/** When `file` was last written, in ms, or null when it is not there. */
const writtenAt = (file) => statSync(file, { throwIfNoEntry: false })?.mtimeMs ?? null;

/** Whether the branch checked out at `root` changed a solver file after its last truth check. `run` runs git. */
export function truthCheckStale(root, run = git) {
  const changed = run(root, "diff", "--name-only", "main...HEAD", "--", "src/interpret", "src/truth-check");
  if (!changed.ok) {
    if (changed.reason === "no-such-ref") return false; // a clone with no `main` has no branch to compare
    throw new Error(`git diff main...HEAD failed in ${root}: ${changed.out}`);
  }
  const checked = writtenAt(join(root, tmpRel("logs", "truth-check.txt")));
  const files = changed.out.split("\n").filter((path) => path !== "" && !path.endsWith(".test.ts"));
  return files.map((path) => writtenAt(join(root, path))).some((at) => at !== null && (checked === null || at > checked));
}

/** Whether hook input `input` in the environment `env` gets the nudge, by its owner's marker in `dir`. */
export function nudgeDue(input, env, dir, run = git) {
  const command = input?.tool_input?.command;
  const key = isOwnerSubagent(input) ? input.agent_id : input?.agent_id || env[THRESHOLD_ENV] === undefined ? null : input?.session_id;
  if (!key || typeof command !== "string" || !runsFullVerify(command)) return false;
  return truthCheckStale(commandDir(command, input.cwd ?? process.cwd()), run) && firstFire(dir, key);
}

/** The hook's rule (`rules.mjs`). */
export const rule = (input) => (nudgeDue(input, process.env, tmpPath("cache", "truth-check-nudge")) ? { context: TEXT } : null);

if (process.argv[1] === fileURLToPath(import.meta.url)) runRules([["nudge-truth-check", rule]]);
