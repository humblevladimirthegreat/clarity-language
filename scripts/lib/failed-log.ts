/** The log of the last run that failed, kept beside the log every run replaces, so that a rerun that passes leaves it. */
import { copyFileSync } from "node:fs";

/** Where a failed run's log is kept: `test-last.log` → `test-last-failed.log`. */
export const failedLogOf = (log: string): string => log.replace(/\.log$/, "-failed.log");

/** Copies a failed run's finished log to its kept name. */
export function keepFailedLog(log: string): void {
  copyFileSync(log, failedLogOf(log));
}
