/**
 * The child entry of `npm run truth-check -- --jobs N` (scripts/truth-check.ts), and the splits its parent makes. N
 * forks of this file choose the everyday pairs (`chooseInShares`), then N parse the sentences (`readInShares`). Then the
 * parent goes through the check once to list what it would ask, deals the statements among N forks, each with its own
 * solver, and runs the check on their replies (`inShares`), so its order and its counts are those of one process.
 */
import { fork } from "node:child_process";
import { fileURLToPath, pathToFileURL } from "node:url";

import { invariant } from "../../src/assert.js";
import { parserOutcome } from "../../src/grammar/claims.js";
import { GRAMMAR_SOURCES } from "../../src/grammar/index.js";
import { loadDefaultTables } from "../../src/parse/default-tables.js";
import { askSolver } from "../../src/truth-check/ask.js";
import type { Ask, Reply } from "../../src/truth-check/compare.js";
import { everydayQuestions } from "../../src/truth-check/everyday.js";
import { pairsOf, rowsInTextOrder, type PairSentence } from "../../src/truth-check/pairs.js";
import { truthRules } from "../../src/truth-check/rules.js";
import { dealShares, mergeShares } from "./engine-diff-record.js";
import { childExecArgv } from "./engine-diff-shard.js";
import { drawOf } from "./truth-check-run.js";

/** A statement with the questions to ask after it, which one process asks together since the solver keeps the last statement's log. */
export type Said = { said: string; asked: string[] };

/** What a fork is given: statements to ask about, texts to parse, or which of every `of` pairs to choose the everyday ones among, with what the solver is built from. */
type Job = { ask: readonly Said[] } | { read: readonly string[] } | { choose: Choice };
type Choice = { solver: string; at: number; of: number };

/** Why the parser refuses each text of a share, in its order; null for one it takes, since a message drops an undefined. */
export const readShare = (share: readonly string[], outcome: (text: string) => { ok: true } | { ok: false; why: string }): (string | null)[] =>
  share.map((text) => {
    const read = outcome(text);
    return read.ok ? null : read.why;
  });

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

/** Parses the texts in `jobs` shares by `read`, each once, and gives why the parser refuses a text, or undefined; it throws on a text that was not among them. */
export async function readInShares(texts: Iterable<string>, jobs: number, read: (share: string[]) => Promise<(string | null)[]>): Promise<(text: string) => string | undefined> {
  const all = [...new Set(texts)];
  const refusals = mergeShares(await Promise.all(dealShares(all, jobs).map((share) => (share.length ? read(share) : []))));
  const found = new Map(all.map((text, i) => [text, refusals[i]!]));
  return (text) => {
    const why = found.get(text);
    invariant(why !== undefined, `truth-check: no share read \`${text}\``);
    return why ?? undefined;
  };
}

/** The pairs of one share that are asked anything every day, by sentence: pair `i` is of share `i % of`. */
export const chooseShare = (sentences: readonly PairSentence[], { solver, at, of }: Choice): string[] =>
  sentences.filter((pair, i) => i % of === at && everydayQuestions(pair, drawOf(solver)).length > 0).map(({ said }) => said);

/** The everyday pairs, chosen in `jobs` shares by `choose`, in the order of `sentences`. */
export async function chooseInShares(sentences: readonly PairSentence[], solver: string, jobs: number, choose: (choice: Choice) => Promise<string[]>): Promise<PairSentence[]> {
  const chosen = new Set((await Promise.all(Array.from({ length: jobs }, (_, at) => choose({ solver, at, of: jobs })))).flat());
  return sentences.filter(({ said }) => chosen.has(said));
}

/** Asks a share in a fork of this file. */
export const forkShare = (share: Said[]): Promise<Reply[][]> => forkJob<Reply[][]>({ ask: share });

/** Parses a share in a fork of this file. */
export const forkRead = (share: string[]): Promise<(string | null)[]> => forkJob<(string | null)[]>({ read: share });

/** Chooses a share's everyday pairs in a fork of this file, which builds the pairs again. */
export const forkChoose = (choice: Choice): Promise<string[]> => forkJob<string[]>({ choose: choice });

/** Does a job in a fork of this file; rejects when the fork ends before it answers. */
function forkJob<T>(job: Job): Promise<T> {
  return new Promise((resolve, reject) => {
    const child = fork(fileURLToPath(import.meta.url), [], { execArgv: childExecArgv() });
    child.once("error", reject);
    child.once("exit", (code) => reject(new Error(`truth-check: a share's process exited (${code}) before it answered`)));
    child.once("message", (done) => {
      resolve(done as T);
      child.disconnect();
    });
    child.send(job);
  });
}

if (process.send && import.meta.url === pathToFileURL(process.argv[1] ?? "").href) {
  // `on`, not `once`: the listener keeps this process alive until its parent has the answer and disconnects. A parent busy
  // with work of its own would else see the exit before the answer.
  process.on("message", (job: Job) => {
    if ("choose" in job) return void process.send!(chooseShare(pairsOf(truthRules(GRAMMAR_SOURCES), rowsInTextOrder(GRAMMAR_SOURCES)).sentences, job.choose));
    const tables = loadDefaultTables();
    if ("read" in job) process.send!(readShare(job.read, parserOutcome(tables)));
    else void answerShare(job.ask, askSolver(tables)).then((replies) => process.send!(replies));
  });
}
