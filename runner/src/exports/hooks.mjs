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
/** The npm script a command has npm run, itself or through another program, with its arguments; `short` when it is `npm test`, and null when it runs none. */
export { npmCall } from "../hooks/procedure-at-edit.mjs";
/** The npm script a command starts itself, with its arguments; null when it starts none. */
export { npmRun } from "../hooks/shell-read.mjs";
/** What comes after a command in its own list: the commands it pipes into, and those after them. */
export { after } from "../hooks/procedure-at-edit.mjs";
/** A reading and every reading inside it: its substitutions and the texts it hands a shell. */
export { readingsIn } from "../hooks/procedure-at-edit.mjs";
/** The shell loop with which a foreground call waits for a background task's output file to end. */
export { WAIT_LOOP } from "../hooks/guard-wait-loop.mjs";
/** The project's own advice as the edit-time hook loads it from the settings: `warnings`, and `notes` for a call. */
export { projectAdvice } from "../hooks/project-rules.mjs";
/** What a hook's input edits and runs, and in which checkout; null for a call that no warning is for. */
export { callOf } from "../hooks/procedure-at-edit.mjs";
/** The paths in its checkout that a Bash command writes. */
export { bashEdits } from "../hooks/procedure-at-edit.mjs";
/** The names of the npm scripts that a Bash command runs. */
export { runNames } from "../hooks/procedure-at-edit.mjs";
/** The warnings of a list that are due for a call, with the key that marks each as given. */
export { warningsFor } from "../hooks/procedure-at-edit.mjs";
/** The reason to refuse a command that does not parse. */
export { UNREAD_REASON } from "../hooks/shell-read.mjs";
