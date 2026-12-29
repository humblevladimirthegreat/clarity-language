/** What a printing command does when its reader closes the pipe (`outline … | head`): it ends quietly or goes on, with no stack trace. */

/** From here on, a closed stdout exits 0; any other stdout error is rethrown. In a command that must outlive its reader, {@link outliveClosedPipe}. */
export function exitOnClosedPipe(): void {
  process.stdout.on("error", (err: NodeJS.ErrnoException) => {
    if (err.code === "EPIPE") process.exit(0);
    throw err;
  });
}

/**
 * From here on, a closed stdout is ignored and the command goes on to its own exit code; any other stdout error is
 * rethrown. Each later print fails the same way, so the listener stays.
 */
export function outliveClosedPipe(): void {
  process.stdout.on("error", (err: NodeJS.ErrnoException) => {
    if (err.code !== "EPIPE") throw err;
  });
}
