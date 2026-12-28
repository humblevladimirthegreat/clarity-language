/** What a hook of the project's own is made of: how it reads a Bash command and gives its answer. Plain JavaScript that loads no package at once, since a hook runs before every Bash call. No CLI. */

/** Runs a hook's rules on the input Claude Code gives on stdin, prints the one joined answer, and ends the process. */
export { runRules } from "../hooks/rules.mjs";
/** Runs a hook's main function, and refuses the call with the reason when it throws. */
export { failClosed } from "../hooks/fail-closed.mjs";
/** What a Bash call prints: each file a `cat` or a `sed -n 'A,Bp'` prints whole or in part, with its path in its checkout and the count of its lines (`printed`), beside what the runner's own rule asks. */
export { checkCall } from "../hooks/guard-long-output.mjs";
/** Whether a nudge, by its name, has not yet been given to the agent that a call is of; it then counts as given. */
export { firstForAgent } from "../hooks/nudge-read-before-edit.mjs";
/** Adds a line to the log of hook answers. */
export { logFire } from "../hooks/fire-log.mjs";
/** A shell command parsed, with an error in place of its commands when the shell could not read it either. */
export { readCommand } from "../hooks/shell-read.mjs";
/** Every command that a parsed text runs, those in its substitutions included. */
export { allCommands } from "../hooks/shell-read.mjs";
/** Every command that a text runs, and none for a text that does not parse. */
export { commandsIn } from "../hooks/shell-read.mjs";
/** The words of a command as text. */
export { textsOf } from "../hooks/shell-read.mjs";
/** Where the name of a command is among its words, past variables and wrappers such as `timeout 60`. */
export { commandStart } from "../hooks/shell-read.mjs";
/** The program a command runs past its wrappers, with its arguments; null for none. */
export { commandCall } from "../hooks/shell-read.mjs";
/** The git subcommand a command runs, with its arguments and folder; null when it runs no git. */
export { gitCall } from "../hooks/shell-read.mjs";
/** The word that starts the named npm script or its file, by its index; -1 when the command does not start it. */
export { scriptWordIndex } from "../hooks/deny-run-queue.mjs";
/** The reason to refuse a command that does not parse. */
export { UNREAD_REASON } from "../hooks/shell-read.mjs";
