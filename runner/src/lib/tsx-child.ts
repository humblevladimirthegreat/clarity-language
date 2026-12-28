/**
 * A TypeScript script as a child process: one `node` (`process.execPath`) with the tsx loader inside it (`--import tsx`),
 * which maps the `.js` imports to `.ts` as the `tsx` launcher does, with no launcher process above it.
 */

import { existsSync } from "node:fs";
import { join, relative } from "node:path";

import { REPO_ROOT } from "./repo-paths.ts";

/** The loader flags: `tsx` resolves from the child's working directory, which holds the repo's `node_modules` or sits under it. */
export const TSX_IMPORT: readonly string[] = ["--import", "tsx"];

/** The command and its arguments that run `script` (from the child's working directory, or absolute) with `args`. */
export function tsxChild(script: string, args: readonly string[] = []): { command: string; args: string[] } {
  return { command: process.execPath, args: [...TSX_IMPORT, script, ...args] };
}

/** The absolute path of the runner's own program `name` (`run-queue.ts`), a path from its `src/`. */
export const runnerFile = (name: string): string => join(import.meta.dirname, "..", name);

/**
 * The path, from checkout `cwd`, of the copy of the runner's program `name` that `cwd` holds: a phase runs on its own
 * worktree's code. A worktree whose branch was taken before the runner had a folder of its own, and not rebased since,
 * holds it under `scripts/`.
 */
export function checkoutFile(cwd: string, name: string): string {
  const own = relative(REPO_ROOT, runnerFile(name));
  const before = `scripts/${name}`;
  return !existsSync(join(cwd, own)) && existsSync(join(cwd, before)) ? before : own;
}
