// Written by the queue runner's `setup`: edit nothing here. Every hook of the runner starts through this file, which is
// committed, since the runner itself is an installed package: without it Claude Code would let each call through unread.
import { existsSync, readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";

const launcher = fileURLToPath(new URL("./node_modules/story-runner/src/hooks/launch.mjs", import.meta.url));
const INSTALL = "npm ci --prefix .runner";

/** Whether the call on stdin may go on with no hook to read it: any event but the one before a tool runs, a plain read, and the install itself. */
function passes() {
  let input;
  try {
    input = JSON.parse(readFileSync(0, "utf8"));
  } catch { // fallback: input that cannot be read stays blocked
    return false;
  }
  if (input?.hook_event_name !== "PreToolUse" || input.tool_name === "Read") return true;
  return input.tool_name === "Bash" && typeof input.tool_input?.command === "string" && input.tool_input.command.trim() === INSTALL;
}

if (existsSync(launcher)) {
  process.argv[1] = launcher;
  await import(launcher);
} else if (!passes()) {
  process.stderr.write(`Blocked: the queue runner, whose hooks guard this project, is not installed in this checkout, and no call runs unguarded. Run \`${INSTALL}\` in the project's root as the whole command; a worktree gets a link to the main checkout's \`.runner/node_modules\` instead.\n`);
  process.exitCode = 2;
}
