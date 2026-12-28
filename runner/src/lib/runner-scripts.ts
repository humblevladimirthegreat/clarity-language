/** The names of the runner's npm scripts, which its code and its pages may name. No CLI. */

/** The runner's own commands, which its code and its pages may name. */
export const RUNNER_SCRIPTS: ReadonlySet<string> = new Set([
  "agent-rules", "backlog", "conduct", "doctor", "fold-run-state", "handoff-check", "init", "launch-driver", "optimization-ledger",
  "optimize", "outline", "procedure", "run-queue", "run-story", "runner-ui", "setup", "token-report",
]);

/** Those, and the ones that a person or an agent runs and the runner's code does not name. */
export const PAGE_SCRIPTS: ReadonlySet<string> = new Set([...RUNNER_SCRIPTS, "land", "machine-load", "record-runs", "run-queue-grants", "run-stats", "unit-cap", "unit-worktree", "usage-window"]);
