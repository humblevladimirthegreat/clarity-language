/**
 * A TypeScript script as a child process: one `node` (`process.execPath`) with the tsx loader inside it (`--import tsx`),
 * which maps the `.js` imports to `.ts` as the `tsx` launcher does, with no launcher process above it.
 */

import { existsSync } from "node:fs";
import { join, relative } from "node:path";

import { INSTALLED } from "./checkout-root.ts";
import { REPO_ROOT } from "./repo-paths.ts";

/**
 * The loader flags. A bare `tsx` resolves from the child's working directory, which holds the repo's `node_modules` or
 * sits under it; an installed runner's project may have none, so there the loader is named by its own place.
 */
export const TSX_IMPORT: readonly string[] = ["--import", INSTALLED ? import.meta.resolve("tsx") : "tsx"];

/** The command and its arguments that run `script` (from the child's working directory, or absolute) with `args`. */
export function tsxChild(script: string, args: readonly string[] = []): { command: string; args: string[] } {
  return { command: process.execPath, args: [...TSX_IMPORT, script, ...args] };
}

/** The command that runs the program `script` of checkout code (`checkoutFile`) with `args`: by `npx`, which an installed runner's project may not have the package for. */
export const tsxRun = (script: string, args: readonly string[]): { command: string; args: string[] } =>
  INSTALLED ? tsxChild(script, args) : { command: "npx", args: ["--no-install", "tsx", script, ...args] };

/** The absolute path of the runner's own program `name` (`run-queue.ts`), a path from its `src/`. */
export const runnerFile = (name: string): string => join(import.meta.dirname, "..", name);

/**
 * The path, from checkout `cwd`, of the copy of the runner's program `name` that `cwd` holds: a phase runs on its own
 * worktree's code, unless the runner is installed, one copy for every worktree. A worktree whose branch was taken before the runner had a folder of its own, and not rebased since,
 * holds it under `scripts/`.
 */
export function checkoutFile(cwd: string, name: string): string {
  if (INSTALLED) return runnerFile(name);
  const own = relative(REPO_ROOT, runnerFile(name));
  const before = `scripts/${name}`;
  return !existsSync(join(cwd, own)) && existsSync(join(cwd, before)) ? before : own;
}
