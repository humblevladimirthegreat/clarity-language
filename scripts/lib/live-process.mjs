// Whether a process is alive, asked by every lock, lease and pid file of the runner, and the clock a length of time is
// read from. A holder is named by its pid, when it started, the machine's boot, and its host, so that a reused pid, a
// restarted machine and another machine are each told apart. Plain JavaScript, since hooks and `.mjs` scripts run by
// `node` read it too; its types are in live-process.d.mts.
import { readFileSync } from "node:fs";
import { hostname } from "node:os";

/** The machine as this module asks it; a test gives its own. */
export const realMachine = {
  signal: (pid) => process.kill(pid, 0),
  read: (file) => readFileSync(file, "utf8"),
  host: () => hostname(),
  steady: () => Number(process.hrtime.bigint() / 1_000_000n),
};

/** The text of the /proc file `file`, or null when there is no /proc, no such process, or it may not be read. */
function procText(file, machine) {
  try {
    return machine.read(file);
  } catch (error) {
    if (["ENOENT", "ESRCH", "EACCES"].includes(error?.code)) return null;
    throw error;
  }
}

/** Process `pid`'s state letter and when it started, in clock ticks since boot; null where /proc does not say. */
function procStat(pid, machine) {
  const stat = procText(`/proc/${pid}/stat`, machine);
  if (stat === null) return null;
  // The command's name, in brackets, may hold spaces and brackets: the fields after its last bracket start at field 3.
  const fields = stat.slice(stat.lastIndexOf(")") + 1).trim().split(/\s+/);
  const start = Number(fields[19]);
  return { state: fields[0], start: Number.isInteger(start) && start >= 0 ? start : null };
}

/** The id of this boot of the machine, new at each restart; undefined where /proc does not say. */
export function bootId(machine = realMachine) {
  return procText("/proc/sys/kernel/random/boot_id", machine)?.trim() || undefined;
}

/** Process `pid` as a lock, a lease or a pid file is to name it: each part that can be read. */
export function holderOf(pid = process.pid, machine = realMachine) {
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
export function holderState(holder, machine = realMachine) {
  if (holder.host !== undefined && holder.host !== machine.host()) return "elsewhere";
  if (!Number.isInteger(holder.pid) || holder.pid <= 0) return "dead";
  const boot = bootId(machine);
  if (holder.boot !== undefined && boot !== undefined && holder.boot !== boot) return "dead";
  try {
    machine.signal(holder.pid);
  } catch (error) {
    if (error?.code === "ESRCH") return "dead";
    if (error?.code !== "EPERM") throw error; // EPERM: alive, another user's
  }
  const stat = procStat(holder.pid, machine);
  if (stat === null) return "alive";
  if (stat.state === "Z" || stat.state === "X") return "dead";
  return holder.start !== undefined && stat.start !== null && stat.start !== holder.start ? "dead" : "alive";
}

/** Whether what `holder` holds is still held: it is alive, or on another host, where nobody here can say that it isn't. */
export function stillHeld(holder, machine = realMachine) {
  return holderState(holder, machine) !== "dead";
}

/**
 * A moment on the steady clock, for a file another process reads: milliseconds since the machine started, the same for
 * every process on it, which no change of the date moves, with the boot they count from.
 */
export function steadyStamp(machine = realMachine) {
  const boot = bootId(machine);
  return { at: machine.steady(), ...(boot === undefined ? {} : { boot }) };
}

/** Milliseconds since `stamp` (`steadyStamp`); null when the machine has restarted since, so no clock spans the two. */
export function sinceStamp(stamp, machine = realMachine) {
  return stamp.boot === bootId(machine) ? Math.max(0, machine.steady() - stamp.at) : null;
}
