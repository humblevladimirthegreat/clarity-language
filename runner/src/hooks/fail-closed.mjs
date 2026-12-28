/**
 * `failClosed(main)`: run a hook's body so that a crash blocks the call instead of letting it through
 * (docs/meta/code-layout.md#fail-loudly). Every hook under runner/src/hooks/ runs its body under it.
 *
 * `main` may be sync or async, and ends the process itself (`process.exit`) when it decides. When it throws or
 * its promise rejects, the error goes to stderr with a reason that names the hook, and the process exits 2: a
 * PreToolUse hook's exit 2 blocks the call and shows the reason to the model; a PostToolUse hook's shows it
 * after the call.
 *
 * A hook reads its input with `hookInput()`. When the shell parser's package is missing (`ParserMissing`), the call is
 * blocked with `npm ci` named as the fix, and a lone `npm ci` passes (`withoutParser` in shell-read.mjs).
 */
import { readFileSync } from "node:fs";
import { basename } from "node:path";

import { ParserMissing, withoutParser } from "./shell-read.mjs";

/** The hook's input, once read. */
let input = null;

/** The hook's input from stdin. */
export function hookInput() {
  input = JSON.parse(readFileSync(0, "utf8"));
  return input;
}

/** The hook's name: its script's file name without `.mjs`. */
function hookName() {
  return process.argv[1] ? basename(process.argv[1]).replace(/\.mjs$/, "") : "hook";
}

/** The reason printed for `error` thrown by hook `hook`. */
export function crashReason(hook, error) {
  const detail = error instanceof Error ? (error.stack ?? `${error.name}: ${error.message}`) : String(error);
  return (
    `Blocked: the ${hook} hook (runner/src/hooks/${hook}.mjs) crashed, and a crashed hook blocks the call rather ` +
    `than let it through. Its error:\n${detail}\n`
  );
}

/** Run `main`; on a throw or rejection, print `crashReason` to stderr and exit 2 (for a missing parser, `withoutParser`'s reason, or exit 0). */
export function failClosed(main, hook = hookName()) {
  const fail = (error) => {
    const reason = error instanceof ParserMissing ? withoutParser(input?.tool_input?.command ?? "", input?.cwd || process.cwd()) : crashReason(hook, error);
    if (reason === null) process.exit(0);
    process.stderr.write(reason);
    process.exit(2);
  };
  try {
    const out = main();
    if (out && typeof out.then === "function") out.then(undefined, fail);
  } catch (error) {
    fail(error);
  }
}
