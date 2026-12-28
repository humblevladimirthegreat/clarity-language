/**
 * A fake flock for a test of a wait on a lock `holdHeavyLock` takes: passed as the hold's `sys`, it stands in for
 * every process the hold would start, so the test runs in process and no script is re-run. The lock is busy at the
 * first try, as while another run holds it, and free at the second, the blocking one. Tests of heavy-lock.mjs
 * itself have their own, fuller fake (heavy-lock.test.ts).
 */
import { EventEmitter } from "node:events";

import type { HeavyLockSys } from "./heavy-lock.mjs";

export interface BusyFlock {
  /** The `sys` of the hold under test. */
  sys: Partial<HeavyLockSys>;
  /** Each flock started: its arguments and its environment. */
  runs: { args: string[]; env: NodeJS.ProcessEnv }[];
  /** Each exit code the hold asked for; the real exit never returns, this one records the code and returns. */
  exits: number[];
}

/**
 * The fake: the first flock exits 75 (busy) before the script starts; the second starts the script once `whenFree`
 * has run (what the holder did before it let the lock go) and exits 0.
 */
export function busyFlock(whenFree: () => void = () => {}): BusyFlock {
  const runs: BusyFlock["runs"] = [];
  const exits: number[] = [];
  const sys: Partial<HeavyLockSys> = {
    meminfo: () => "MemTotal: 33554432 kB\nMemAvailable: 33554432 kB\n",
    spawnSync: (() => ({})) as unknown as HeavyLockSys["spawnSync"],
    spawn: ((_command: string, args: string[], options: { env: NodeJS.ProcessEnv }) => {
      runs.push({ args, env: options.env });
      const fd3 = new EventEmitter();
      const child = Object.assign(new EventEmitter(), { pid: 0, stdio: [null, null, null, fd3] });
      const busy = runs.length === 1;
      setImmediate(() => {
        if (!busy) {
          whenFree();
          fd3.emit("data", "x");
        }
        child.emit("close", busy ? 75 : 0, null);
      });
      return child;
    }) as unknown as HeavyLockSys["spawn"],
    // Never the real kill: a signal that reached this process would be forwarded to the fake child's group.
    kill: () => {},
    exit: (code) => void exits.push(code),
  };
  return { sys, runs, exits };
}

/** A fake flock run's arguments up to its lock: the flags, then the lock. */
export const flockFlags = (run: { args: string[] }, lock: string): string[] => run.args.slice(0, run.args.indexOf(lock) + 1);
