// A stand-in test file for scripts/lib/test-processes.test.ts: starts one process, through the spawn it is given.
import type { spawnSync } from "node:child_process";

/** Runs `node --version` once through `run`: a process that imports nothing, so it cannot multiply. */
export function spawnOnce(run: typeof spawnSync): void {
  run(process.execPath, ["--version"], { stdio: "ignore" });
}
