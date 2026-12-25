/**
 * The child entry of `npm run truth-check -- --jobs N` (scripts/truth-check.ts), and the split its parent makes. The
 * parent goes through the check once to list what it would ask, deals the statements among N forks of this file, each
 * with its own solver, then runs the check on their replies, so its order and its counts are those of one process.
 */
import { fork } from "node:child_process";
import { fileURLToPath, pathToFileURL } from "node:url";

import { invariant } from "../../src/assert.js";
import { loadDefaultTables } from "../../src/parse/default-tables.js";
import { askSolver } from "../../src/truth-check/ask.js";
import type { Ask, Reply } from "../../src/truth-check/compare.js";
import { dealShares, mergeShares } from "./engine-diff-record.js";
import { childExecArgv } from "./engine-diff-shard.js";

/** A statement with the questions to ask after it, which one process asks together since the solver keeps the last statement's log. */
export type Said = { said: string; asked: string[] };

/** The replies to a share's questions, in its order. */
export async function answerShare(share: readonly Said[], ask: Ask): Promise<Reply[][]> {
  const out: Reply[][] = [];
  for (const { said, asked } of share) {
    const replies: Reply[] = [];
    for (const question of asked) replies.push(await ask(said, question));
    out.push(replies);
  }
  return out;
}

/** Runs the check `run` with its questions answered in `jobs` shares by `answer`; `run` must ask the same whatever the replies are. */
export async function inShares<T>(run: (ask: Ask) => Promise<T>, jobs: number, answer: (share: Said[]) => Promise<Reply[][]>): Promise<T> {
  const wanted = new Map<string, Set<string>>();
  await run(async (said, asked) => {
    wanted.set(said, (wanted.get(said) ?? new Set()).add(asked));
    return { verdict: "unknown", left: [] };
  });
  const all = [...wanted].map(([said, asked]): Said => ({ said, asked: [...asked] }));
  const replies = mergeShares(await Promise.all(dealShares(all, jobs).map((share) => (share.length ? answer(share) : []))));
  const found = new Map(all.map(({ said, asked }, i) => [said, new Map(asked.map((question, j) => [question, replies[i]![j]!]))]));
  return run(async (said, asked) => {
    const reply = found.get(said)?.get(asked);
    invariant(reply, `truth-check: no share answered ${said} ? ${asked}`);
    return reply;
  });
}

/** Asks a share in a fork of this file; rejects when the fork ends before it answers. */
export function forkShare(share: Said[]): Promise<Reply[][]> {
  return new Promise((resolve, reject) => {
    const child = fork(fileURLToPath(import.meta.url), [], { execArgv: childExecArgv() });
    child.once("error", reject);
    child.once("exit", (code) => reject(new Error(`truth-check: a share's process exited (${code}) before it answered`)));
    child.once("message", (replies) => {
      resolve(replies as Reply[][]);
      child.disconnect();
    });
    child.send(share);
  });
}

if (process.send && import.meta.url === pathToFileURL(process.argv[1] ?? "").href) {
  process.once("message", (share: Said[]) => {
    void answerShare(share, askSolver(loadDefaultTables())).then((replies) => process.send!(replies));
  });
}
