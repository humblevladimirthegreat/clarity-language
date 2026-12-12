// Types for install.mjs, which the npm `prepare` script runs with plain `node`.
import type { GitRun } from "../lib/git-run.ts";

export interface MergeDriver {
  name: string;
  description: string;
  script: string;
  command: string;
}
export const DRIVERS: MergeDriver[];
export function installDrivers(cwd: string, git?: GitRun): string[] | null;
