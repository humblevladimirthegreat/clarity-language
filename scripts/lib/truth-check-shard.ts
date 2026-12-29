/**
 * The child entry of `npm run truth-check -- --jobs N` (scripts/truth-check.ts), and the splits its parent makes. N
 * forks of this file choose the everyday pairs (`chooseInShares`), then N parse the sentences (`readInShares`). Then the
 * parent goes through the check once to list what it would ask, deals the statements among N forks, each with its own
 * solver, and runs the check on their replies (`inShares`), so its order and its counts are those of one process.
 */
import { pathToFileURL } from "node:url";

import { invariant } from "../../src/assert.js";
import { parserOutcome } from "../../src/grammar/claims.js";
import { GRAMMAR_SOURCES } from "../../src/grammar/index.js";
import { loadDefaultTables } from "../../src/parse/default-tables.js";
import { askSolver } from "../../src/truth-check/ask.js";
import type { Ask, Reply } from "../../src/truth-check/compare.js";
import { everydayQuestions } from "../../src/truth-check/everyday.js";
import { pairsOf, rowsInTextOrder, type PairSentence } from "../../src/truth-check/pairs.js";
import { truthRules } from "../../src/truth-check/rules.js";
import { dealShares, forkJob, mergeShares } from "./shares.js";
import { drawOf, SolverThrew, throwText } from "./truth-check-run.js";

/** A statement with the questions to ask after it, which one process asks together since the solver keeps the last statement's log. */
export type Said = { said: string; asked: string[] };

/** What a fork is given: statements to ask about, texts to parse, or which of every `of` pairs to choose the everyday ones among, with what the solver is built from. */
type Job = { ask: readonly Said[] } | { read: readonly string[] } | { choose: Choice };
type Choice = { solver: string; at: number; of: number };

/** Why the parser refuses each text of a share, in its order; null for one it takes. */
export const readShare = (share: readonly string[], outcome: (text: string) => { ok: true } | { ok: false; why: string }): (string | null)[] =>
  share.map((text) => {
    const read = outcome(text);
    return read.ok ? null : read.why;
  });

/** What a share sends back for a question: the solver's reply, or what its throw says. */
export type Answer = Reply | { threw: string };

/** The answers to a share's questions, in its order. */
export async function answerShare(share: readonly Said[], ask: Ask): Promise<Answer[][]> {
  const out: Answer[][] = [];
  for (const { said, asked } of share) {
    const answers: Answer[] = [];
    // fallback: reported: the parent throws it again for the question that asked, and lists it
    for (const question of asked) answers.push(await ask(said, question).catch((error: unknown) => ({ threw: throwText(error) })));
    out.push(answers);
  }
  return out;
}

/**
 * Runs the check `run` with its questions answered in `jobs` shares by `answer`; `run` must ask the same whatever the replies
 * are, or less after a throw. A question the solver threw on in its share throws again, as a `SolverThrew`, where `run` asks it.
 */
export async function inShares<T>(run: (ask: Ask) => Promise<T>, jobs: number, answer: (share: Said[]) => Promise<Answer[][]>): Promise<T> {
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
    if ("threw" in reply) throw new SolverThrew(reply.threw);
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
export const forkShare = (share: Said[]): Promise<Answer[][]> => forkJobHere<Answer[][]>({ ask: share });

/** Parses a share in a fork of this file. */
export const forkRead = (share: string[]): Promise<(string | null)[]> => forkJobHere<(string | null)[]>({ read: share });

/** Chooses a share's everyday pairs in a fork of this file, which builds the pairs again. */
export const forkChoose = (choice: Choice): Promise<string[]> => forkJobHere<string[]>({ choose: choice });

/** Does a job in a fork of this file; one that ends before it answers stops the others. */
const forkJobHere = <T>(job: Job): Promise<T> => forkJob<T>(import.meta.filename, job, "truth-check");

if (process.send && import.meta.url === pathToFileURL(process.argv[1] ?? "").href) {
  // `on`, not `once`: the listener keeps this process alive until its parent has the answer and ends it. A parent busy with
  // work of its own would else see the exit before the answer.
  process.on("message", (job: Job) => {
    if ("choose" in job) return void process.send!(chooseShare(pairsOf(truthRules(GRAMMAR_SOURCES), rowsInTextOrder(GRAMMAR_SOURCES)).sentences, job.choose));
    const tables = loadDefaultTables();
    if ("read" in job) process.send!(readShare(job.read, parserOutcome(tables)));
    else void answerShare(job.ask, askSolver(tables)).then((replies) => process.send!(replies));
  });
}
