// How a long-lived process with nothing in flight (a watcher, the runner UI's server) answers a store call that finds
// the store at another version than its code: it starts itself again as a fresh process, once (`restartDecision`).

/**
 * The store's version error in `e` or in its causes, as its two versions, or null when there is none. It is told by
 * its name, since only the store's own modules may import its class.
 */
export function storeVersions(e: unknown): { stored: number; expected: number } | null {
  for (let at = e, depth = 0; at instanceof Error && depth < 8; at = at.cause, depth++) {
    const { stored, expected } = at as Error & { stored?: unknown; expected?: unknown };
    if (at.name === "StoreVersionError" && typeof stored === "number" && typeof expected === "number") return { stored, expected };
  }
  return null;
}

/** What a long-lived process does about an error: start itself again with `mark`, or not, and the line to log. */
export type RestartDecision = { restart: true; mark: string; line: string } | { restart: false; line: string };

/**
 * What a long-lived process with nothing in flight (`who`: the runner UI's server, a watcher) does about `e`, thrown
 * by a store call. Null when `e` is not the store at another version than the code. Else it starts itself again, the
 * same command as a fresh process on the code the checkout holds now, unless `restartedFor` (what
 * `STORE_RESTART_ENV` held at its own start) says it is itself the fresh process of an error with these versions:
 * a second start would meet the same error, so it starts none. Either way it has written nothing.
 */
export function restartDecision(e: unknown, restartedFor: string | null, who: string): RestartDecision | null {
  const versions = storeVersions(e);
  if (versions === null) return null;
  const mark = `${versions.stored}:${versions.expected}`;
  const what = `${who}: ${(e as Error).message}`;
  if (restartedFor === mark) return { restart: false, line: `${what}; started again for it once already, so not again` };
  return { restart: true, mark, line: `${what}; starting again as a fresh process` };
}

/** The restart mark this process was started with, taken out of `env` so that no process it starts inherits it. */
export function takeRestartMark(env: NodeJS.ProcessEnv = process.env): string | null {
  const mark = env[STORE_RESTART_ENV] ?? null;
  delete env[STORE_RESTART_ENV];
  return mark;
}

/**
 * The environment variable a process that starts itself again sets for the fresh one: the versions of the error it
 * met ({@link restartDecision}'s `mark`), so the fresh process does not start a third for the same error.
 */
export const STORE_RESTART_ENV = "BACKLOG_STORE_RESTARTED_FOR";
