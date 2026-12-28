/** The main checkout's `.env`, from any checkout of the clone. No CLI. */
import { existsSync, readFileSync, realpathSync, statSync } from "node:fs";
import { dirname, join, resolve } from "node:path";

import { cleanGit, type GitRun } from "./git-run.ts";

/**
 * The folder every checkout of `cwd`'s clone shares (git's `--git-common-dir`), read from the files git keeps: the
 * first `.git` at or above `cwd` when it is a folder, else the one that the `commondir` file of the worktree folder
 * it points at names. Null when the files have neither shape: no `.git`, or one that points elsewhere (a submodule's).
 */
function commonDirOnDisk(cwd: string): string | null {
  // git answers from the real folder, so a link into another checkout is followed before the walk up.
  let dir = realpathSync(cwd);
  while (!existsSync(join(dir, ".git"))) {
    if (dirname(dir) === dir) return null;
    dir = dirname(dir);
  }
  const dotGit = join(dir, ".git");
  if (statSync(dotGit).isDirectory()) return dotGit;
  const gitDir = /^gitdir:\s*(.+)$/m.exec(readFileSync(dotGit, "utf8"))?.[1]?.trim();
  if (!gitDir) return null;
  const commonDir = join(resolve(dir, gitDir), "commondir");
  return existsSync(commonDir) ? resolve(dirname(commonDir), readFileSync(commonDir, "utf8").trim()) : null;
}

/**
 * The main checkout's `.env`, which a run or unit worktree does not have (it is gitignored); `cwd`'s own when `cwd`
 * is in no checkout. It reads git's files and starts no process, since the model registry asks on every word it
 * resolves; only where they do not name the main checkout does `run` ask git, `cleanGit.gitRaw` when not given.
 */
export function mainEnvFile(cwd: string = process.cwd(), run: GitRun = cleanGit.gitRaw): string {
  const onDisk = commonDirOnDisk(cwd);
  if (onDisk) return join(dirname(onDisk), ".env");
  const args = ["rev-parse", "--path-format=absolute", "--git-common-dir"];
  const r = run(cwd, ...args);
  if (!r.ok && r.reason === "spawn") throw new Error(`git ${args.join(" ")} did not start: ${r.out}`);
  // fallback: git failed, so `cwd` is not a git checkout: its own .env
  if (!r.ok) return join(cwd, ".env");
  return join(dirname(resolve(cwd, r.out.trim())), ".env");
}
