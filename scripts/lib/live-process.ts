/**
 * Whether the process that a lock's file names is alive. It is named by its pid, when it started, the machine's boot, and
 * its host, so that a reused pid, a restarted machine and another machine are each told apart. The queue runner has a
 * copy of its own. No CLI.
 */
import { readFileSync } from "node:fs";
import { hostname } from "node:os";

import { hasErrnoCode } from "../../src/fs-required.ts";

/** A process as a lock's file names it: its pid, its start in clock ticks since boot, the boot's id, and its host. */
export type Holder = { pid: number; start?: number | undefined; boot?: string | undefined; host?: string | undefined };

/** The machine as this module asks it: signal 0 to a pid (which throws as `process.kill` does), a file's text, and the host's name. */
export interface Machine {
  signal: (pid: number) => unknown;
  read: (file: string) => string;
  host: () => string;
}

/** The machine this runs on; a test gives its own. */
export const realMachine: Machine = {
  signal: (pid) => process.kill(pid, 0),
  read: (file) => readFileSync(file, "utf8"),
  host: () => hostname(),
};

/** The text of the /proc file `file`, or null when there is no /proc, no such process, or it may not be read. */
function procText(file: string, machine: Machine): string | null {
  try {
    return machine.read(file);
  } catch (error) {
    if (["ENOENT", "ESRCH", "EACCES"].some((code) => hasErrnoCode(error, code))) return null;
    throw error;
  }
}

/** Process `pid`'s state letter and when it started, in clock ticks since boot; null where /proc does not say. */
function procStat(pid: number, machine: Machine): { state: string | undefined; start: number | null } | null {
  const stat = procText(`/proc/${pid}/stat`, machine);
  if (stat === null) return null;
  // The command's name, in brackets, may hold spaces and brackets: the fields after its last bracket start at field 3.
  const fields = stat.slice(stat.lastIndexOf(")") + 1).trim().split(/\s+/);
  const start = Number(fields[19]);
  return { state: fields[0], start: Number.isInteger(start) && start >= 0 ? start : null };
}

/** The id of this boot of the machine, new at each restart; undefined where /proc does not say. */
function bootId(machine: Machine): string | undefined {
  return procText("/proc/sys/kernel/random/boot_id", machine)?.trim() || undefined;
}

/** Process `pid` as a lock's file is to name it: each part that can be read. */
export function holderOf(pid: number = process.pid, machine: Machine = realMachine): Holder {
  const start = procStat(pid, machine)?.start ?? undefined;
  const boot = bootId(machine);
  return { pid, ...(start === undefined ? {} : { start }), ...(boot === undefined ? {} : { boot }), host: machine.host() };
}

/**
 * Where `holder` stands: `elsewhere` when it is on another host, from where nobody can say whether it is alive;
 * `alive`; or `dead`. It is dead when the machine has restarted since, no process has its pid, that process is a zombie
 * (ended, and only waiting for its parent to ask how), or it started at another time than the holder. A holder with no
 * `start` or no `boot`, in a file an older version left, is judged by the parts it has.
 */
export function holderState(holder: Holder, machine: Machine = realMachine): "alive" | "dead" | "elsewhere" {
  if (holder.host !== undefined && holder.host !== machine.host()) return "elsewhere";
  if (!Number.isInteger(holder.pid) || holder.pid <= 0) return "dead";
  const boot = bootId(machine);
  if (holder.boot !== undefined && boot !== undefined && holder.boot !== boot) return "dead";
  try {
    machine.signal(holder.pid);
  } catch (error) {
    if (hasErrnoCode(error, "ESRCH")) return "dead";
    if (!hasErrnoCode(error, "EPERM")) throw error; // EPERM: alive, another user's
  }
  const stat = procStat(holder.pid, machine);
  if (stat === null) return "alive";
  if (stat.state === "Z" || stat.state === "X") return "dead";
  return holder.start !== undefined && stat.start !== null && stat.start !== holder.start ? "dead" : "alive";
}

/** Whether what `holder` holds is still held: it is alive, or on another host, where nobody here can say that it isn't. */
export function stillHeld(holder: Holder, machine: Machine = realMachine): boolean {
  return holderState(holder, machine) !== "dead";
}
