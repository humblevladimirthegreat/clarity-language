#!/usr/bin/env node
/**
 * PreToolUse hook on Bash: deny any run of prettier. The repo has no
 * prettier config, so prettier rewrites whole files in its default style and
 * buries the real edit; agents that ran it had to restore the files and redo
 * their work. Wired in .claude/settings.json; the rule is in AGENTS.md
 * (Tools and commands).
 *
 * Denied: `prettier` in command position (start of a command segment, after a
 * runner such as `npx`, `npm exec`, `pnpm dlx`, `yarn`, `bunx`, or as a path
 * ending in `/prettier`). A mention as an argument (`grep prettier`) passes.
 *
 * Prints a PreToolUse decision of "deny" on stdout; prints nothing (and the
 * call goes on) otherwise. A crash blocks the call (`failClosed`).
 */
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";

import { logFire } from "./fire-log.mjs";
import { failClosed } from "./fail-closed.mjs";

const RUNNERS = new Set(["npx", "bunx", "pnpx"]);
const RUNNER_SUBCOMMANDS = new Set(["exec", "dlx", "x"]);
const PACKAGE_MANAGERS = new Set(["npm", "pnpm", "yarn", "bun"]);

/** True when the word names the prettier binary or package. */
const isPrettier = (word) => /^(?:.*\/)?prettier(?:@[^\s]*)?$/.test(word.replace(/^['"]|['"]$/g, ""));

/** True when one command segment (no `;`, `&&`, `||`, `|`) runs prettier. */
function segmentRunsPrettier(words) {
  let i = 0;
  // Skip leading VAR=value assignments and wrappers such as `env`, `time`, `xargs` (with their flags).
  const WRAPPERS = ["env", "time", "exec", "command", "xargs", "nice", "timeout"];
  while (
    i < words.length &&
    (/^\w+=/.test(words[i]) || WRAPPERS.includes(words[i]) || (i > 0 && WRAPPERS.includes(words[0]) && words[i].startsWith("-")))
  )
    i++;
  if (i >= words.length) return false;
  if (isPrettier(words[i])) return true;
  const head = words[i];
  if (RUNNERS.has(head) || PACKAGE_MANAGERS.has(head)) {
    i++;
    // `npm exec`, `pnpm dlx`, `yarn dlx`, `bun x`; `yarn prettier` and `pnpm prettier` run it directly.
    if (PACKAGE_MANAGERS.has(head) && RUNNER_SUBCOMMANDS.has(words[i])) i++;
    while (i < words.length && words[i].startsWith("-")) {
      // `--package prettier` / `-p prettier` names the package to run.
      if ((words[i] === "--package" || words[i] === "-p") && isPrettier(words[i + 1] ?? "")) return true;
      if (/^--package=/.test(words[i]) && isPrettier(words[i].slice("--package=".length))) return true;
      i++;
    }
    if (words[i] === "--") i++;
    return i < words.length && isPrettier(words[i]);
  }
  return false;
}

/** True when a shell command runs prettier anywhere in it. */
export function runsPrettier(command) {
  return command
    .split(/&&|\|\||[;|&\n]|\$\(|`|\(/)
    .map((s) => s.trim().split(/\s+/).filter(Boolean))
    .some(segmentRunsPrettier);
}

export const REASON =
  "prettier is denied in this repo: there is no prettier config, so it rewrites whole files in its default " +
  "style and buries your edit. Match the surrounding code's formatting by hand. If you already reformatted a " +
  "file, restore it with `git checkout -- <file>` (after saving your own edits) and redo only your change. " +
  "For JSON under data/, use `npm run format-json`.";

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  failClosed(() => {
    const input = JSON.parse(readFileSync(0, "utf8"));
    const command = input?.tool_input?.command;
    if (typeof command === "string" && runsPrettier(command)) {
      logFire("deny-prettier", "deny", input);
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
