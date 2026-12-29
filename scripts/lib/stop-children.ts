/**
 * The children a script runs, stopped with it: a SIGINT, SIGTERM or SIGHUP sent to the script goes on to each child
 * that is running, and the script exits, with 128 + the signal's number, once the last of them has ended. Without it
 * the script dies at once and a child runs on as an orphan, a build with the heavy lock in its hands. No CLI.
 */

/** The signals that stop a run, each with its number. */
export const STOP_SIGNALS = { SIGINT: 2, SIGTERM: 15, SIGHUP: 1 } as const;
type StopSignal = keyof typeof STOP_SIGNALS;
const NAMES = Object.keys(STOP_SIGNALS) as StopSignal[];

/** A child as this file uses it. */
export interface StoppableChild {
  kill(signal: NodeJS.Signals): unknown;
  on(event: "error", listener: (error: Error) => void): unknown;
  on(event: "close", listener: (code: number | null) => void): unknown;
}

/** What it reaches outside itself; a test swaps either part. */
export interface StopSys {
  signals: Pick<NodeJS.EventEmitter, "on" | "off">;
  exit: (code: number) => void;
}

/**
 * Makes the function that watches a child just started: it calls `ended` with the child's exit code, or `failed` when
 * the child could not start, and neither once a signal came, so that a stopped run starts nothing more. The signals are
 * heard only while a child runs: between two children the script dies by a signal, as any script does.
 */
export function stopChildren({ signals = process, exit = (code) => process.exit(code) }: Partial<StopSys> = {}) {
  const running = new Set<StoppableChild>();
  let stopped: StopSignal | undefined;
  const onSignal = (signal: StopSignal) => {
    stopped ??= signal;
    for (const child of running) child.kill(signal);
  };
  return (child: StoppableChild, ended: (code: number | null) => void, failed: (error: Error) => void): void => {
    if (running.size === 0) for (const name of NAMES) signals.on(name, onSignal);
    running.add(child);
    /** Counts the child out, and says whether the run goes on; a child that failed to start may close too. */
    const goesOn = (): boolean => {
      if (!running.delete(child)) return false;
      const stop = stopped;
      if (running.size === 0) {
        for (const name of NAMES) signals.off(name, onSignal);
        stopped = undefined; // only a test's exit returns, and its next run is not a stopped one
        if (stop) exit(128 + STOP_SIGNALS[stop]);
      }
      return stop === undefined;
    };
    child.on("error", (error) => {
      if (goesOn()) failed(error);
    });
    child.on("close", (code) => {
      if (goesOn()) ended(code);
    });
  };
}

/** Watches each child of this process: every child it starts goes through this one watcher, so a signal reaches them all. */
export const watchChild = stopChildren();
