// Types for live-process.mjs, which plain `node` scripts import too.

/** A process as a lock, a lease or a pid file names it: its pid, its start in clock ticks since boot, the boot's id, and its host. */
export type Holder = { pid: number; start?: number | undefined; boot?: string | undefined; host?: string | undefined };
export type HolderState = "alive" | "dead" | "elsewhere";
/** A moment on the steady clock: milliseconds since the machine started, and the boot's id. */
export type SteadyStamp = { at: number; boot?: string | undefined };

/** The machine as the module asks it: signal 0 to a pid (which throws as `process.kill` does), a file's text, the host's name, and the steady clock in ms. */
export interface Machine {
  signal: (pid: number) => unknown;
  read: (file: string) => string;
  host: () => string;
  steady: () => number;
}
export const realMachine: Machine;

export function bootId(machine?: Machine): string | undefined;
export function holderOf(pid?: number, machine?: Machine): Holder;
export function holderState(holder: Holder, machine?: Machine): HolderState;
export function stillHeld(holder: Holder, machine?: Machine): boolean;
export function steadyStamp(machine?: Machine): SteadyStamp;
export function sinceStamp(stamp: SteadyStamp, machine?: Machine): number | null;
