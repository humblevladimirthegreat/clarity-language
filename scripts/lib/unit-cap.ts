/**
 * The leaf cap: how many leaves (subagents in unit worktrees) a phase owner runs at once on this machine
 * (docs/meta/procedures/planning.md#the-unit-cap).
 * `MAX_WORKERS` sets it, from the environment or else the main checkout's `.env`; unset or empty in both, it is 4,
 * which fits the cloud machine's memory. Run as a script, it prints this machine's cap.
 */
import { existsSync, readFileSync, realpathSync, statSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

import { defineCli } from "../../src/define-cli.mjs";
import { cleanGit, type GitRun } from "./git-run.ts";
import { readEnvFile } from "./load-env.ts";

export const UNIT_CAP_ENV = "MAX_WORKERS";
export const DEFAULT_UNIT_CAP = 4;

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

/**
 * This machine's leaf cap: `MAX_WORKERS` from `env`, else from the env file `dotenv` (the main checkout's
 * `.env`), else 4. Throws on a value that is not a whole number of at least 1.
 */
export function unitCap(env: NodeJS.ProcessEnv = process.env, dotenv: Record<string, string> | (() => Record<string, string>) = () => readEnvFile(mainEnvFile())): number {
  const raw = env[UNIT_CAP_ENV]?.trim() || (typeof dotenv === "function" ? dotenv() : dotenv)[UNIT_CAP_ENV]?.trim();
  if (!raw) return DEFAULT_UNIT_CAP;
  if (!/^[1-9]\d*$/.test(raw)) throw new Error(`${UNIT_CAP_ENV} must be a whole number of at least 1, not "${raw}"`);
  return Number(raw);
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  defineCli({
    summary: `This machine's leaf cap: how many leaves a phase owner runs at once. ${UNIT_CAP_ENV} sets it, from the\nenvironment or else the main checkout's .env; unset, it is ${DEFAULT_UNIT_CAP}.`,
    exits: { 0: "the cap printed", 1: `${UNIT_CAP_ENV} is not a whole number of at least 1` },
  }).parse(process.argv.slice(2));
  console.log(unitCap());
}
