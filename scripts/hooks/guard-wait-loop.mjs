#!/usr/bin/env node
/**
 * PreToolUse hook on Bash: deny a wait loop built on `pgrep -f`. Inside `while`, `until` or a
 * `bash -c` / `sh -c` / `zsh -c`, the loop's own command line holds the pattern, so `pgrep -f`
 * matches the loop itself and it never ends before its timeout. Three such loops in one full run
 * held its critical path for about 21 minutes. Wired in .claude/settings.json; the worker rule is in
 * .claude/agents/worker.md (Working), the phase owner's in .claude/agents/phase-owner.md.
 *
 * Denied: a command that runs `pgrep` with an `-f` flag (`-f`, `-af`, `-fl`, …) and also holds a
 * `while` or `until` loop or a `-c` shell. A lone `pgrep -f` check passes.
 *
 * Prints a PreToolUse decision of "deny" on stdout; prints nothing (and the call goes on) otherwise.
 * A crash blocks the call (`failClosed`).
 */
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";

import { logFire } from "./fire-log.mjs";
import { failClosed } from "./fail-closed.mjs";

/** `pgrep` in command position with a short-flag cluster holding `f`, before its pattern. */
const PGREP_F = /(?:^|[\s;&|(`$'"])pgrep(?:\s+-[a-zA-Z]+)*?\s+-[a-zA-Z]*f[a-zA-Z]*\b/;
/** A loop keyword in command position, or a shell given its script with `-c`. */
const LOOP = /(?:^|[\s;&|(`'"])(?:while|until)\s|(?:^|[\s;&|(`'"/])(?:ba|z|da)?sh\s+(?:-[a-zA-Z]+\s+)*-[a-zA-Z]*c\b/;

/** True when a shell command waits on `pgrep -f` inside a loop or a `-c` shell. */
export function isSelfMatchingWait(command) {
  return PGREP_F.test(command) && LOOP.test(command);
}

export const REASON =
  "Denied: a wait loop on `pgrep -f`. The loop's own command line (and the Bash tool's shell) holds the " +
  "pattern, so `pgrep -f` matches itself and the loop runs until its timeout. Run the check in the " +
  "foreground instead (`npm run engine-diff -- --diff` takes about a minute; give it a 300000 ms Bash " +
  "timeout), or start it with `run_in_background` and act on its completion notice. To wait on a background " +
  "task, make one foreground call with a 600000 ms Bash timeout, never `sleep N; tail` turns: " +
  "`until tail -n 1 FILE | grep -qE '^\\[(exited with code|killed)'; do sleep 5; done; tail -n 30 FILE`, FILE being " +
  "the task's output file. A phase owner never " +
  "waits on the start-of-phase save before it starts its leaves unless a leaf runs engine-diff, " +
  "and then runs that save in the foreground.";

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  failClosed(() => {
    const input = JSON.parse(readFileSync(0, "utf8"));
    const command = input?.tool_input?.command;
    if (typeof command === "string" && isSelfMatchingWait(command)) {
      logFire("guard-wait-loop", "deny", input);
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
  });
  process.exit(0);
}
