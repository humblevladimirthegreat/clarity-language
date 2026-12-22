/**
 * The leaf cap: how many leaves (subagents in unit worktrees) a phase owner runs at once on this machine
 * (docs/meta/procedures/planning.md#the-unit-cap).
 * `MAX_WORKERS` sets it, from the environment or else the main checkout's `.env`; unset or empty in both, it is 4,
 * which fits the cloud machine's memory. Run as a script, it prints this machine's cap.
 */
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

import { defineCli } from "../../src/define-cli.mjs";
import { cleanGit, type GitRun } from "./git-run.ts";
import { readEnvFile } from "./load-env.ts";

export const UNIT_CAP_ENV = "MAX_WORKERS";
export const DEFAULT_UNIT_CAP = 4;

/**
 * The main checkout's `.env`, which a run or unit worktree does not have (it is gitignored); `cwd`'s own when git
 * cannot name the main checkout. `run` is the git that asks, `cleanGit.gitRaw` when not given. It asks git as
 * `mainRoot` of unit-worktree.ts does, without importing that script, so the model registry that reads the file stays
 * out of the script's import cycles.
 */
export function mainEnvFile(cwd: string = process.cwd(), run: GitRun = cleanGit.gitRaw): string {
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
