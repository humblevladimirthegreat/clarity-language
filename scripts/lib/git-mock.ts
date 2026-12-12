/**
 * A mocked `GitRun` for tests: `mockGit` answers each git command from a table, as `node:test`'s `mock.fn`, so a
 * test asserts the commands a module ran (`gitCalls`) and what it made of the answers, with no repo and no process.
 */
import { mock, type Mock } from "node:test";

import type { GitFailure, GitResult, GitRun } from "./git-run.ts";

/** An answer: a string is git's stdout on success, a result is returned as is, a function answers from the command. */
export type GitAnswer = string | GitResult | ((args: string[], cwd: string) => string | GitResult);

/** A mocked `GitRun`, its calls on `.mock.calls`. */
export type GitMock = Mock<GitRun>;

/** A failed result, as git gives one: `out` its message, `reason` why ({@link GitFailure}). */
export function gitFail(out: string, reason: GitFailure = "other"): GitResult {
  return { ok: false, out, reason };
}

/**
 * A `GitRun` answering each command by the longest key its arguments start with, whole words joined by spaces
 * (`"rev-parse HEAD"` answers `git rev-parse HEAD` and `git rev-parse HEAD^{tree}` alike, not `rev-parse HEADS`), else
 * by `fallback`. A command with neither throws, naming it, so a test sees a command it did not expect.
 */
export function mockGit(answers: Readonly<Record<string, GitAnswer>> = {}, fallback?: GitAnswer): GitMock {
  const keys = Object.keys(answers).sort((a, b) => b.length - a.length);
  return mock.fn<GitRun>((cwd, ...args) => {
    const line = args.join(" ");
    const key = keys.find((k) => line === k || line.startsWith(`${k} `));
    const answer = key === undefined ? fallback : answers[key];
    if (answer === undefined) throw new Error(`mockGit: no answer for git ${line} (in ${cwd})`);
    const given = typeof answer === "function" ? answer(args, cwd) : answer;
    return typeof given === "string" ? { ok: true, out: given } : given;
  });
}

/** The commands a mocked `GitRun` ran, in order, each its arguments joined by spaces. */
export function gitCalls(run: GitMock): string[] {
  return run.mock.calls.map((call) => call.arguments.slice(1).join(" "));
}
