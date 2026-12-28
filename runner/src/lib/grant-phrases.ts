/**
 * The words a grant's message starts with: a runner command's (`run-queue-grant.ts`) and a priority's
 * (`backlog-priority-grant.ts`). Kept apart from both, whose imports hold the runner's flags, since the hook that refuses
 * these words in a command (`runner/src/hooks/grant-run-queue.mjs`) runs on every Bash call.
 */

/** The words a runner command's grant starts with. */
export const GRANT_PHRASE = "authorize run-queue";

/** The words a priority grant's message starts with, in any case: a phone writes the first letter as a capital. */
export const PRIORITY_PHRASE = "authorize backlog priority";
