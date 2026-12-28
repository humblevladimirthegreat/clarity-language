/** Ends a printing command quietly when its reader closes the pipe (`outline … | head`), with no stack trace. */

/** From here on, a closed stdout exits 0; any other stdout error is rethrown. Never in a command that must outlive its reader. */
export function exitOnClosedPipe(): void {
  process.stdout.on("error", (err: NodeJS.ErrnoException) => {
    if (err.code === "EPIPE") process.exit(0);
    throw err;
  });
}
