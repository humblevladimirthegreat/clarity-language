/**
 * The leaf cap: how many leaves (subagents in unit worktrees) a phase owner runs at once on this machine
 * (docs/meta/procedures/planning.md#the-unit-cap).
 * `MAX_WORKERS` sets it, from the environment or else the main checkout's `.env`; unset or empty in both, it is 4,
 * which fits the cloud machine's memory.
 *
 * Usage: npm run -s unit-cap   (prints this machine's leaf cap, the default applied)
 */
import { join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

import { readEnvFile } from "./load-env.ts";
import { mainRoot } from "../unit-worktree.ts";

export const UNIT_CAP_ENV = "MAX_WORKERS";
export const DEFAULT_UNIT_CAP = 4;

/**
 * The main checkout's `.env`, which a run or unit worktree does not have (it is gitignored); `cwd`'s own when git
 * cannot name the main checkout.
 */
export function mainEnvFile(cwd: string = process.cwd()): string {
  try {
    return join(mainRoot(cwd), ".env");
  } catch {
    return join(cwd, ".env");
  }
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

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) console.log(unitCap());
