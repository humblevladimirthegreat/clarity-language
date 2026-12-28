/**
 * The runner's gate after a phase that hands off (docs/meta/procedures/queues.md#the-gate): the commands of the project's
 * `checks.full.gate` in turn, or `checks.full.command`, and for one that fails with no result, what of it is the
 * branch's. `checks.failures` lists what failed, and `checks.rerun` runs those files once more on the branch, then the
 * ones still failing on the main branch's commit; a failure that passed again, or that main has too, is dropped with a
 * log line. With no `rerun`, the check itself runs on main's commit; with no `failures`, its whole failure is one item.
 * `scripts/lib/run-queue-phases.ts` (`phaseGate`) gives it the real runs; a test gives fakes.
 */
import { tmpRel } from "../../src/tmp-paths.ts";
import { droppedLine, failedIssue, failedName, failuresIn, failuresIssue, type Rerun, resultIssues, sortFailures } from "./phase-gate.ts";
import { type CheckResult, ranToEnd } from "./project-checks.ts";
import type { ProjectChecks, RunSpec } from "./project-settings.ts";

/** What the gate reaches outside itself; a test swaps all of it. */
export interface GateDeps {
  /** The run worktree, the branch's checkout. */
  cwd: string;
  /** Runs `command` in `checkout` as `spec` says, its output kept at `log` there: its exit code, and the result it wrote. */
  run(checkout: string, command: readonly string[], spec: RunSpec, log: string, files?: readonly string[]): Promise<{ exit: number; result: CheckResult | null }>;
  /** What `checks.failures` prints of the log at `log` in `checkout`; "" when it fails. */
  failures(checkout: string, log: string): Promise<string>;
  /** The words of `command` in an issue or a log line, its placeholders filled in. */
  named(command: readonly string[]): string;
  /** The text at `log` in `checkout`, or null when there is none. */
  readLog(checkout: string, log: string): string | null;
  /** Whether `file` (repo-relative) is in `checkout`. */
  has(checkout: string, file: string): boolean;
  /** Runs `body` in a detached checkout of the main branch, removed after; resolves to what it resolves to. */
  onMain<T>(body: (checkout: string) => Promise<T>): Promise<T>;
  /** Whether a mark ended the gate: no check starts after it. */
  ended(): boolean;
  log(line: string): void;
  /** Logs a failure the gate drops, which the phase's report keeps too. */
  dropped(line: string): void;
}

/** The issue of a gate a mark ended at once, which runs again when the story goes on. */
export const GATE_ENDED = "the gate was ended at once, before its last check";

/** Where the output of the gate's command number `n` goes, from the checkout it ran in, and of the runs after it. */
const logOf = (n: number, again = ""): string => tmpRel("logs", `gate-${n}${again}.log`);

/**
 * The gate of story `id` whose handoff is `handoff`: its issues, none when it passes, and `GATE_ENDED` when a mark ended
 * it. A pass whose result says `complete` stands for the commands after it.
 */
export async function runGate(deps: GateDeps, checks: ProjectChecks, id: string, handoff: string): Promise<string[]> {
  const commands = checks.full.gate ?? [checks.full.command];
  const issues: string[] = [];
  for (const [i, command] of commands.entries()) {
    const last = i === commands.length - 1;
    const log = logOf(i + 1);
    const { exit, result } = await deps.run(deps.cwd, command, checks.full, log);
    if (!last && deps.ended()) return [GATE_ENDED];
    const name = deps.named(command);
    if (exit === 0) {
      if (!result?.complete || last) continue;
      deps.log(`run-queue: ${id}: the rest of the gate is skipped: \`${name}\` ${result.reused === null ? "says that it stands for the whole check" : `took over the pass of ${result.reused.slice(0, 12)}, which holds for the whole check`}`);
      break;
    }
    if (result !== null && ranToEnd(exit)) {
      const found = resultIssues(name, result, handoff, last);
      if (found.held) deps.log(`run-queue: ${id}: ${found.held} new error(s) of \`${name}\` are in files a cluster left still owns, so they do not fail the gate`);
      issues.push(...found.issues);
      continue;
    }
    const failed = await failedCheck(deps, checks, id, command, i + 1, exit);
    if (failed === "ended") return [GATE_ENDED];
    issues.push(...failed);
  }
  return issues;
}

/** The issues of command number `n` of the gate, `command`, which exited `exit` with no result; "ended" when a mark ended the gate before a rerun. */
async function failedCheck(deps: GateDeps, checks: ProjectChecks, id: string, command: readonly string[], n: number, exit: number): Promise<string[] | "ended"> {
  const name = deps.named(command);
  const whole = [failedIssue(name, logOf(n), deps.readLog(deps.cwd, logOf(n)))];
  // A check that found nothing out says nothing of the branch, nor would main's.
  if (!ranToEnd(exit)) return whole;
  const { rerun } = checks;
  /** The check once more in `checkout`: the files alone by `rerun`, or the command itself. */
  const again = async (checkout: string, files: readonly string[]): Promise<Rerun> => {
    const log = logOf(n, "-rerun");
    const ran = await (rerun ? deps.run(checkout, rerun.command, rerun, log, files) : deps.run(checkout, command, checks.full, log));
    return { passed: ran.exit === 0, failures: ran.exit === 0 || !ranToEnd(ran.exit) ? [] : failuresIn(await deps.failures(checkout, log)) };
  };

  if (!checks.failures) {
    if (deps.ended()) return "ended";
    const main = await deps.onMain((checkout) => deps.run(checkout, command, checks.full, logOf(n, "-main")));
    if (main.exit === 0 || !ranToEnd(main.exit)) return whole;
    deps.dropped(droppedLine(id, `\`${name}\``, "there-too"));
    return [];
  }

  const branch = failuresIn(await deps.failures(deps.cwd, logOf(n)));
  if (!branch.length) return whole;
  const filesOf = (failures: readonly { file: string }[]): string[] => [...new Set(failures.map((f) => f.file))];
  if (deps.ended()) return "ended";
  const onBranch = rerun ? await again(deps.cwd, filesOf(branch)) : null;
  const still = sortFailures(branch, onBranch, null).kept;
  let onMain: Rerun | null = null;
  if (still.length) {
    if (deps.ended()) return "ended";
    onMain = await deps.onMain(async (checkout) => {
      // A file the branch added is not on main, so none of its failures can be main's.
      const files = filesOf(still).filter((file) => deps.has(checkout, file));
      return files.length ? again(checkout, files) : null;
    });
  }
  const sorted = sortFailures(branch, onBranch, onMain);
  for (const failure of sorted.passedOnRerun) deps.dropped(droppedLine(id, failedName(failure), "rerun"));
  for (const failure of sorted.alsoOnMain) deps.dropped(droppedLine(id, failedName(failure), "there-too"));
  return sorted.kept.length ? [failuresIssue(name, onBranch ? logOf(n, "-rerun") : logOf(n), sorted)] : [];
}
