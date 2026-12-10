#!/usr/bin/env node
/**
 * PreToolUse hook on Bash: deny a heredoc (`<<`, `<<-`) or a here-string (`<<<`). When a command holds either, the
 * Bash tool runs it with the shell's stdin left open instead of `/dev/null`, so any other part of the command that
 * reads stdin (a bare `cat`, a `grep` with no file, `read`) waits forever: a stray `cat > /dev/null` before a heredoc
 * held a worker for 400 seconds and then in the background. A heredoc script also skips the Edit and Write checks and
 * is resent whole on every fix. Wired in .claude/settings.json; the agent rule is `no-inline-scripts` in
 * scripts/agent-rules.json.
 *
 * Denied: `<<` outside quotes (a heredoc's own body is dropped first, by `maskCommand`); `<<` inside a `$(…)` or
 * backticks, which run even inside double quotes (`git commit -m "$(cat <<'EOF' …)"`); and `<<` in the script of a
 * `bash -c` / `sh -c` / `zsh -c`. Passes: `<<` inside a quoted string (a grep pattern, a commit message) and a shift
 * in `((…))` or `$((…))`.
 *
 * Prints a PreToolUse decision of "deny" on stdout; prints nothing (and the call goes on) otherwise. Any internal
 * error lets the call run.
 */
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";

import { maskCommand } from "./deny-run-queue.mjs";
import { logFire } from "./fire-log.mjs";

/** Arithmetic `((…))` and `$((…))`, one level of inner parentheses, where `<<` is a shift. */
const ARITHMETIC = /\$?\(\([^()]*(?:\([^()]*\)[^()]*)*\)\)/g;

/** The command with each single-quoted string outside double quotes blanked; double-quoted text stays. */
export function blankSingleQuoted(command) {
  let out = "";
  let inDouble = false;
  for (let i = 0; i < command.length; i++) {
    const c = command[i];
    if (c === "\\") {
      out += command.slice(i, i + 2);
      i++;
    } else if (c === '"') {
      inDouble = !inDouble;
      out += c;
    } else if (c === "'" && !inDouble) {
      const end = command.indexOf("'", i + 1);
      const stop = end < 0 ? command.length : end;
      out += `'${"_".repeat(stop - i - 1)}'`;
      i = stop;
    } else {
      out += c;
    }
  }
  return out;
}

/** A shell given its script with `-c`, then a quoted script holding `<<`. */
const SHELL_C = /(?:^|[\s;&|(`/])(?:ba|z|da)?sh\s+(?:-[a-zA-Z]+\s+)*-[a-zA-Z]*c\s+(?:'[^']*<<|"[^"]*<<)/;

/** True when a shell command holds a heredoc or a here-string that the shell would run. */
export function hasHeredoc(command) {
  if (!command.includes("<<")) return false;
  if (maskCommand(command).replace(ARITHMETIC, "").includes("<<")) return true;
  if (/\$\([^)]*<<|`[^`]*<</.test(blankSingleQuoted(command).replace(ARITHMETIC, ""))) return true;
  return SHELL_C.test(command);
}

export const REASON =
  "Denied: a heredoc (`<<`) or here-string (`<<<`). When a command holds one, the Bash tool leaves the shell's stdin " +
  "open, so anything else in the command that reads stdin (a bare `cat`, a `grep` with no file, `read`) waits " +
  "forever. Write the file with the Write tool instead (a script goes in the session scratchpad or tmp/scratch/) and " +
  "run it; pass text to a program as a file argument. For a commit message use `git commit -m \"subject\" -m " +
  "\"body\"` (a double-quoted string may span lines), or Write the message to a file and use `git commit -F <file>`.";

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  try {
    const input = JSON.parse(readFileSync(0, "utf8"));
    const command = input?.tool_input?.command;
    if (typeof command === "string" && hasHeredoc(command)) {
      logFire("deny-heredoc", "deny", input);
      process.stdout.write(
        JSON.stringify({
          hookSpecificOutput: {
            hookEventName: "PreToolUse",
            permissionDecision: "deny",
            permissionDecisionReason: REASON,
          },
        }),
      );
    }
  } catch {
    // Never block on a hook failure.
  }
  process.exit(0);
}
