#!/usr/bin/env node
/**
 * PreToolUse hook on Bash: deny stopping processes by name or command line. `pkill -f "verify.*--snapshot"` matches
 * the processes of every checkout and every session on the machine, and it missed the ones its caller meant: the
 * runaway test went on and the machine froze. Wired in .claude/settings.json.
 *
 * Denied, in command position (after `sudo`, `xargs`, `env` and the like too):
 * - `killall`, whatever its arguments;
 * - `pkill` with no selector that names an id (`-P` / `--parent`, `-g` / `--pgroup`, `-s` / `--session`,
 *   `-F` / `--pidfile`);
 * - `kill` in a command that also runs `pgrep` or `pidof` by name, when a target of the kill is not a literal pid or
 *   `-<pgid>` (`kill $(pgrep -f x)`, `pgrep x | xargs kill`: a substitution leaves the kill no target word);
 * - `kill` with the target `-1`, every process the user may signal.
 *
 * Passes: `kill <pid>`, `kill -- -<pgid>`, `pkill -P <pid>`, `pgrep` alone (it only lists), `pgrep -af x; kill 123 456`
 * (the pids written out), and any mention as an argument or inside quotes or a heredoc (`grep pkill`, a commit message).
 *
 * Prints a PreToolUse decision of "deny" on stdout; prints nothing (and the call goes on) otherwise. A crash blocks
 * the call (`failClosed`).
 */
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";

import { segments, unquote, WRAPPERS } from "./deny-run-queue.mjs";
import { logFire } from "./fire-log.mjs";
import { failClosed } from "./fail-closed.mjs";

/** Words that run the command after them, beside the shared wrappers. */
const RUNNERS = new Set([...WRAPPERS, "sudo", "doas", "xargs"]);

/** A `pkill` or `pgrep` selector that names a process id, a group, a session or a pid file. */
const ID_SELECTOR = /^(?:-[Pgs]\d*|-F.*|--(?:parent|pgroup|session|pidfile)(?:=.*)?)$/;

/** A `kill` word that names the signal: `-9`, `-KILL`, `-SIGKILL`. `-s` and `-n` take the next word. */
const SIGNAL_WORD = /^-(?:\d+|[A-Z][A-Z0-9+-]*)$/;

/** The command of one segment and the words after it, past assignments, runners and their flags; null when it has none. */
function call(words) {
  let i = 0;
  while (i < words.length && (/^\w+=/.test(words[i]) || RUNNERS.has(unquote(words[i])) || (i > 0 && /^-|^\d+[smh]?$/.test(words[i])))) i++;
  if (i >= words.length) return null;
  return { name: unquote(words[i]).replace(/^.*\//, ""), args: words.slice(i + 1).map(unquote) };
}

/** The targets of a `kill`: its words after the signal. */
function killTargets(args) {
  let i = 0;
  if (args[i] === "-s" || args[i] === "-n") i += 2;
  else if (SIGNAL_WORD.test(args[i] ?? "")) i += 1;
  if (args[i] === "--") i += 1;
  return args.slice(i);
}

/** True when a `kill`'s targets are all written out as pids or `-<pgid>`; false for none (a substitution or `xargs` feeds them). */
const literalTargets = (args) => {
  const targets = killTargets(args);
  return targets.length > 0 && targets.every((t) => /^-?\d+$/.test(t));
};

/** Why a shell command is denied, or null: the way it picks processes by name, or `kill -1`. */
export function patternKill(command) {
  const calls = segments(command).map(call).filter(Boolean);
  const byName = (name) => calls.find((c) => c.name === name && !c.args.some((a) => ID_SELECTOR.test(a)));
  if (calls.some((c) => c.name === "killall")) return "killall";
  if (byName("pkill")) return "pkill by name or command line";
  const kills = calls.filter((c) => c.name === "kill");
  if (kills.some((c) => killTargets(c.args).includes("-1"))) return "kill -1, every process you may signal";
  const lister = byName("pgrep") ?? calls.find((c) => c.name === "pidof");
  if (lister && kills.some((c) => !literalTargets(c.args))) return `kill on what ${lister.name} finds by name`;
  return null;
}

export const reason = (what) =>
  `${what} is denied in this repo: it picks processes by name or command line, so it stops the processes of every ` +
  "checkout and session on this machine that match, and can miss the ones you meant. Stop only what you started, by " +
  "its id: a background task with TaskStop and its task id, one process with `kill <pid>` (the pid the launch " +
  "printed, or `$!`), a whole tree with `kill -- -<pgid>` or `pkill -P <pid>`. To find a pid, list with `pgrep -af " +
  "<pattern>` in a call of its own and read the lines.";

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  failClosed(() => {
    const input = JSON.parse(readFileSync(0, "utf8"));
    const command = input?.tool_input?.command;
    const what = typeof command === "string" ? patternKill(command) : null;
    if (what) {
      logFire("deny-pattern-kill", "deny", input);
      process.stdout.write(
        JSON.stringify({
          hookSpecificOutput: {
            hookEventName: "PreToolUse",
            permissionDecision: "deny",
            permissionDecisionReason: reason(what),
          },
        }),
      );
    }
  });
  process.exit(0);
}
