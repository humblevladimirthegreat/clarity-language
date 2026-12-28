/** A fake machine for a test of a lock judged by live-process.ts: it answers for a table of processes, a host and a boot that the test changes, so no process is started. */
import type { Machine } from "./live-process.ts";

/** A process of the fake machine: its start in clock ticks since boot, and its state letter (`S`, asleep, when none; `Z` a zombie). */
export type FakeProcess = { start: number; state?: string };

export interface FakeMachine extends Machine {
  /** The processes by pid: take one out to end it, or give a pid another start to reuse it. */
  procs: Record<number, FakeProcess>;
  /** The host's name, and the boot's id: a new one restarts the machine. */
  now: { host: string; boot: string };
}

/** An error as `process.kill` and a file read throw it. */
const failed = (code: string): Error => Object.assign(new Error(code), { code });

/** A machine with the processes `procs`, on host `here`, boot `boot-1` unless `now` says otherwise. */
export function fakeMachine(procs: Record<number, FakeProcess> = {}, now: Partial<FakeMachine["now"]> = {}): FakeMachine {
  const machine: FakeMachine = {
    procs,
    now: { host: "here", boot: "boot-1", ...now },
    signal: (pid) => {
      if (!machine.procs[pid]) throw failed("ESRCH");
    },
    read: (file) => {
      if (file.endsWith("boot_id")) return `${machine.now.boot}\n`;
      const pid = Number(/^\/proc\/(\d+)\/stat$/.exec(file)?.[1]);
      const proc = machine.procs[pid];
      if (!proc) throw failed("ENOENT");
      return `${pid} (node) ${proc.state ?? "S"} ${Array.from({ length: 18 }, () => "0").join(" ")} ${proc.start} 0 0`;
    },
    host: () => machine.now.host,
  };
  return machine;
}
