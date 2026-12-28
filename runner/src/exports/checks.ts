/** The result file a check of the project may write for the runner's gate (`{result}` in its settings). No CLI. */

/** The shape of the file, each field with what it means to the gate. */
export { checkResultSchema } from "../lib/project-checks.ts";
/** The result that a check wrote at a path: null when it wrote none; throws on a file of another shape. */
export { readCheckResult } from "../lib/project-checks.ts";
/** What the gate makes of a failed check's result, given the handoff: the errors that fail the phase, and how many it holds back for a cluster still open. */
export { resultIssues } from "../lib/phase-gate.ts";
