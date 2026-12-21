/**
 * The gate's test step after the full `npm test` failed (docs/meta/procedures/queues.md#the-gate): the failing files
 * rerun once on the branch, then the files still failing rerun on a detached checkout of `main`, and each failing test
 * that passed on the rerun, or that fails on `main` too (the same test, not merely its file), is dropped with a log
 * line (`droppedTestLine`); the gate's issue (`testIssue`) quotes the failures left and names the dropped ones apart.
 * `scripts/lib/run-queue-phases.ts` (`phaseGate`) gives it the real runs; a test gives fakes.
 */
import { gateFailures, droppedTestLine, sortGateFailures, testIssue, type TestRerun } from "./phase-gate.ts";

/** What `gateTestIssues` reaches outside itself; a test swaps all of it. */
export interface GateTestDeps {
  /** The run worktree, the branch's checkout. */
  cwd: string;
  /** Runs `npm test -- files` in `checkout`; whether it passed. */
  run: (checkout: string, files: string[]) => Promise<boolean>;
  /** The test log `checkout` holds (TEST_LOG), or null when there is none. */
  readLog: (checkout: string) => string | null;
  /** Whether `file` (repo-relative) is in `checkout`. */
  has: (checkout: string, file: string) => boolean;
  /** Runs `body` in a detached checkout of `main`, removed after; resolves to what it resolves to. */
  onMain: <T>(body: (checkout: string) => Promise<T>) => Promise<T>;
  /** Whether a mark ended the gate: no test starts after it. */
  ended: () => boolean;
  log: (line: string) => void;
}

/** The distinct test files of `failures`, in order. */
const filesOf = (failures: readonly { file: string }[]): string[] => [...new Set(failures.map((f) => f.file))];

/** A rerun's result in `checkout`, its failures read from the log it left. */
async function rerun(deps: GateTestDeps, checkout: string, files: string[]): Promise<TestRerun> {
  const passed = await deps.run(checkout, files);
  const log = passed ? null : deps.readLog(checkout);
  return { passed, failures: log === null ? [] : gateFailures(log, checkout) };
}

/**
 * The gate's issues of story `id` after its full `npm test` failed, its log `log` (null: none): none when every failing
 * test passed on the rerun or fails on `main` too, else one `testIssue`; "ended" when a mark ended the gate before a rerun.
 * A log that lists no failing test (a crash before the list) gets no rerun, and its issue quotes the log's last lines.
 */
export async function gateTestIssues(deps: GateTestDeps, id: string, log: string | null): Promise<string[] | "ended"> {
  const branch = log === null ? [] : gateFailures(log, deps.cwd);
  if (!branch.length) return [testIssue(log, deps.cwd)];
  if (deps.ended()) return "ended";
  const again = await rerun(deps, deps.cwd, filesOf(branch));
  const still = sortGateFailures(branch, again, null).kept;
  let main: TestRerun | null = null;
  if (still.length) {
    if (deps.ended()) return "ended";
    main = await deps.onMain(async (checkout) => {
      // A file the branch added is not on `main`, so none of its failures can be `main`'s.
      const files = filesOf(still).filter((file) => deps.has(checkout, file));
      return files.length ? rerun(deps, checkout, files) : null;
    });
  }
  const sorted = sortGateFailures(branch, again, main);
  for (const failure of sorted.passedOnRerun) deps.log(droppedTestLine(id, failure, "rerun"));
  for (const failure of sorted.alsoOnMain) deps.log(droppedTestLine(id, failure, "main"));
  return sorted.kept.length ? [testIssue(log, deps.cwd, sorted)] : [];
}
