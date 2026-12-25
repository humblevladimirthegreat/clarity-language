#!/usr/bin/env node
/**
 * PreToolUse hook on Bash: deny a wait loop built on `pgrep -f`. Inside `while`, `until` or a
 * `bash -c` / `sh -c` / `zsh -c`, the loop's own command line holds the pattern, so `pgrep -f`
 * matches the loop itself and it never ends before its timeout. Three such loops in one full run
 * held its critical path for about 21 minutes. Wired in .claude/settings.json; the worker rule is in
 * .claude/agents/worker.md (Working), the phase owner's in .claude/agents/phase-owner.md.
 *
 * Denied: `pgrep` with an `-f` flag (`-f`, `-af`, `-fl`, …) that runs in the condition or the body of a
 * `while` or `until` loop, or in the text of a `-c` shell, a substitution there too. A lone `pgrep -f` check
 * passes, and so do a loop in quotes or a heredoc's body and a command the shell reader cannot read.
 *
 * Prints a PreToolUse decision of "deny" on stdout; prints nothing (and the call goes on) otherwise.
 * A crash blocks the call (`failClosed`).
 */
import { fileURLToPath } from "node:url";

import { logFire } from "./fire-log.mjs";
import { failClosed, hookInput } from "./fail-closed.mjs";
import { commandCall, readCommand } from "./shell-read.mjs";

/** True when a command runs `pgrep` with `--full` or a short-flag cluster holding `f`. */
function isPgrepF(command) {
  const call = commandCall(command);
  return call?.name === "pgrep" && call.args.some((a) => a === "--full" || /^-[a-zA-Z]*f[a-zA-Z]*$/.test(a));
}

/** True when a reading runs `pgrep -f` in a loop or a `-c` shell; `inside` when the reading itself stands in one. */
const waits = ({ commands }, inside) =>
  commands.some((c) => {
    const here = inside || c.blocks.some((b) => b.keyword === "while" || b.keyword === "until");
    return (here && isPgrepF(c)) || c.subs.some((s) => !s.prose && waits(s.reading, here)) || (c.handed !== null && waits(c.handed, true));
  });

/** True when a shell command waits on `pgrep -f` inside a loop or a `-c` shell. */
export function isSelfMatchingWait(command) {
  const reading = readCommand(command);
  return reading.error === null && waits(reading, false);
}

/** The loop that waits for a background task to end, FILE being its output file. */
export const WAIT_LOOP = "until tail -n 1 FILE | grep -qE '^\\[(exited with code|killed)'; do sleep 5; done; tail -n 30 FILE";

export const REASON =
  "Denied: a wait loop on `pgrep -f`. The loop's own command line (and the Bash tool's shell) holds the " +
  "pattern, so `pgrep -f` matches itself and the loop runs until its timeout. Run the check in the " +
  "foreground instead (`npm run engine-diff -- --diff` takes about a minute; give it a 300000 ms Bash " +
  "timeout, or 175000 ms in a subagent other than a phase owner), or start it with `run_in_background` and act on its completion notice. To wait on a background " +
  "task, make one foreground call with a 600000 ms Bash timeout, never `sleep N; tail` turns: " +
  `\`${WAIT_LOOP}\`, FILE being ` +
  "the task's output file. A subagent other than a phase owner waits in calls of at most 170 s instead, a longer turn " +
  "outliving its prompt cache: `timeout 170 bash -c '…'` around that loop. A phase owner never " +
  "waits on the start-of-phase save before it starts its leaves unless a leaf runs engine-diff, " +
  "and then runs that save in the foreground.";

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  failClosed(() => {
    const input = hookInput();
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
