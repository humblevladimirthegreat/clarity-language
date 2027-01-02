#!/usr/bin/env node
/**
 * PreToolUse hook on Bash: an agent's first `grep`, `sed` or `cat` that prints from `src/grammar/`, a test aside, gets one
 * line of context, once per agent, that names `grammar-rows -- --show`: a row's claims and quoted cites are long lines. The
 * `grammar-row-edit` warning of edit-advice.mjs names it too, but only at the first row edit, when most reading is done.
 * It never denies.
 *
 * A rule of the runner's one Bash hook, which .runner/project.json names under `hooks.bash`.
 */
import { fileURLToPath } from "node:url";

import { commandCall, commandsIn, firstForAgent, runRules } from "../../.runner/node_modules/story-runner/src/exports/hooks.mjs";

export const TEXT =
  "A grammar row's claims and quoted cites are long lines. Find the row's id first (`grep -l`, or `grep -n` cut short), then read the row with " +
  "`npm run -s grammar-rows -- --show ID…`, which clips them; `--show '~REGEX'` finds rows by a quote or a witness.";

/** `src/grammar` or a path under it, relative or inside an absolute worktree path. */
const GRAMMAR_PATH = /(?:^|\/)src\/grammar(?:\/\S*)?$/;
const TEST_FILE = /\.test\.ts$/;
/** `grep` options that print no line of a file: names, counts or nothing. */
const PRINTS_NO_LINE = /^(?:-[A-Za-z]*[lLcq][A-Za-z]*|--files-with-matches|--files-without-match|--count|--quiet|--silent)$/;
const IN_PLACE = /^(?:-[A-Za-z]*i|--in-place)/;

/** True when a shell command prints lines of a `src/grammar/` file that is no test, with `grep`, `sed` or `cat`. */
export function readsRows(command) {
  return commandsIn(command).some((c) => {
    const { name, args } = commandCall(c) ?? {};
    if (name !== "grep" && name !== "sed" && name !== "cat") return false;
    if (name === "grep" && args.some((arg) => PRINTS_NO_LINE.test(arg))) return false;
    if (name === "sed" && args.some((arg) => IN_PLACE.test(arg))) return false;
    const words = args.filter((arg) => !arg.startsWith("-"));
    // The first word of a `grep` or a `sed` is its pattern or its script.
    return words.slice(name === "cat" ? 0 : 1).some((word) => GRAMMAR_PATH.test(word) && !TEST_FILE.test(word));
  });
}

/** The hook's rule (`rules.mjs`). */
export function rule(input) {
  const command = input?.tool_input?.command;
  if (typeof command !== "string" || !readsRows(command)) return null;
  return firstForAgent("row-read", input, process.env.ROW_READ_NUDGE_DIR) ? { context: TEXT } : null;
}

if (process.argv[1] === fileURLToPath(import.meta.url)) runRules([["row-read", rule]]);
