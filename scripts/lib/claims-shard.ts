/**
 * The split of a run of the claims (scripts/claims.ts) into parts that run beside each other, and the child entry that
 * tries one, or checks each sentence's claims together beside them. How many parts there are follows from how many claims
 * are left to try, so nobody keeps a list of them. The parent alone works out each claim's key, passes over the kept ones,
 * finds the words of those left and deals them into parts that ask about as much. It tries the first itself, and sends
 * each other one to a fork of this file with its words. The parent puts the results back in the claims' order, and alone
 * writes the passes.
 */
import { setImmediate } from "node:timers/promises";
import { pathToFileURL } from "node:url";

import { invariant } from "../../src/assert.js";
import { namedRoots } from "../../src/grammar/claim-words.js";
import { claimsOf, framesOf, isTried, parserOutcome, type ClaimRun, type FiledClaim, type TriedText } from "../../src/grammar/claims.js";
import { GRAMMAR_FILES, GRAMMAR_SOURCES } from "../../src/grammar/index.js";
import { loadDefaultTables } from "../../src/parse/default-tables.js";
import { byParser, problemsAt, type Answerer, type LeftClaim, type TryClaims } from "./claims-run.ts";
import { bySolver } from "./claims-solver.ts";
import { forkJob } from "./shares.ts";

/**
 * From how many claims of the solver a fork pays, since it loads the tables and learns to parse of its own first. Two
 * processes against one, 2026-12-26: 3.5 against 2.8 s for 2 claims, 8.4 against 8.3 for 4, 7.2 against 7.9 for 8, 10.9
 * against 14.5 for 12 and 15.1 against 23.8 for 24. Under 12 a fork saves 2 s at most, for the memory of a second process.
 */
export const FEWEST_TO_FORK = 12;

/**
 * How each answerer's claims are split: into one part for each `perPart` claims, and at least `fewest` once a fork pays.
 * There are never more than `most` parts, and past that each takes more claims. Memory sets `most`, since each part is a
 * process with a parser of its own: with the solver's claims in up to 5 parts, a build with no pass kept held 16.8 to
 * 17.0 GB (2026-12-27) of the 18.7 at which the memory guard stops it (runner/src/lib/mem-guard.mjs), and left other
 * checkouts' checks too little. The solver's 1,677 claims run alone with no pass kept (2026-12-28): 3 parts held 5.0 GB
 * and took 160 s, 5 parts 6.6 GB and 125 s. The parser's parts have one process more beside them, which checks the
 * sentences and ends long before they do.
 */
export const SPLIT: Readonly<Record<Answerer["who"], { perPart: number; fewest: number; most: number }>> = {
  parser: { perPart: 400, fewest: 1, most: 2 },
  solver: { perPart: 50, fewest: 2, most: 3 },
};

/** Into how many parts `left` claims of an answerer go. */
export function partsFor(who: Answerer["who"], left: number): number {
  const { perPart, fewest, most } = SPLIT[who];
  if (left < FEWEST_TO_FORK) return 1;
  return Math.min(most, Math.max(fewest, Math.ceil(left / perPart)));
}

/** A claim as a fork is given it: its place in the grammar files' claims, and the words it tries. */
export type SentClaim = { place: number; words: TriedText[][] };
/** What a fork of this file is given: a part's claims to try, or the places of the sentences to check (claims-run.ts, `sentencesLeft`). */
type Sent = { who: Answerer["who"]; part: SentClaim[] } | { sentences: number[] };
/** A result for each claim of a part in order, and how long the part took, a fork's start included. */
export type PartRun = { runs: ClaimRun[]; seconds: number };

/** How many claims a process has under way at once: while the last answers of one come back from Clingo, the next one's texts are read. */
const CLAIMS_AT_ONCE = 2;

/** A part's claims tried in order by `run`, {@link CLAIMS_AT_ONCE} under way at once, each result in its claim's place. */
async function runEach<T>(part: readonly T[], run: (item: T) => ClaimRun | Promise<ClaimRun>): Promise<ClaimRun[]> {
  const runs: ClaimRun[] = [];
  const left = part.entries();
  const worker = async (): Promise<void> => {
    for (const [at, item] of left) {
      runs[at] = await run(item);
      // A turn of the event loop: a part of the parser never rests, and only here sees that a fork has failed or its parent has gone.
      await setImmediate();
    }
  };
  await Promise.all(Array.from({ length: CLAIMS_AT_ONCE }, worker));
  return runs;
}

/**
 * Deals items of the given weights into `n` parts that weigh about the same, the heaviest first, each to the lightest
 * part so far; gives each part's items by their number, in order. Dealt in turn, a part could hold the few claims that
 * try thousands of words, and the slowest part is the time of the run.
 */
export function dealByWeight(weights: readonly number[], n: number): number[][] {
  const parts = Array.from({ length: n }, () => ({ weight: 0, items: [] as number[] }));
  for (const at of [...weights.keys()].sort((a, b) => weights[b]! - weights[a]!)) {
    const lightest = parts.reduce((least, part) => (part.weight < least.weight ? part : least));
    lightest.weight += weights[at]!;
    lightest.items.push(at);
  }
  return parts.map(({ items }) => items.sort((a, b) => a - b));
}

/** The claims to deal as one, by their number: those of one sentence that ask the solver of the same texts, which it then reads once ({@link bySolver}). */
function askedTogether(left: readonly LeftClaim[]): number[][] {
  const groups = new Map<string, number[]>();
  for (const [at, { claim }] of left.entries()) {
    const key = "given" in claim ? JSON.stringify([claim.cite, claim.given, claim.fill]) : `${at}`;
    const group = groups.get(key);
    if (group) group.push(at);
    else groups.set(key, [at]);
  }
  return [...groups.values()];
}

/** Tries a part's claims in another process, and calls `sent` once they have all gone out to it. */
export type TryPart = (part: SentClaim[], sent: () => void) => Promise<PartRun>;

/** Tries a part's claims in a fork of this file. */
const forkPart = (who: Answerer["who"]): TryPart => (part, sent) =>
  forkJob<PartRun>(import.meta.filename, { who, part } satisfies Sent, who === "solver" ? "claims --solver" : "claims", sent);

/** Checks the sentences at `places` in a fork of this file, and gives what is wrong with each, in order; `sent` as for {@link TryPart}. */
export const forkSentences = (places: number[], sent: () => void): Promise<string[][]> =>
  forkJob<string[][]>(import.meta.filename, { sentences: places } satisfies Sent, "claims", sent);

/**
 * How a run is split when not by {@link partsFor} and {@link forkPart}, and who is told how long each part took, in order.
 * `beside` starts other work in a process of its own, which the run waits for too, and calls `sent` once its job has gone
 * out. It is called only when there is more than one part: a run in one process starts no other.
 */
export type SplitOptions = { jobs?: number | undefined; tryPart?: TryPart; took?: (seconds: number[]) => void; beside?: ((sent: () => void) => Promise<void>) | undefined };

/**
 * Tries the claims a run has left in parts: the first here by `by`, and each other one by `tryPart`. The first starts once
 * the others have gone out. The parser never rests, so a fork whose claims were still going out got them only bit by bit
 * between this process's own, a minute late (115 and 205 s, 2026-12-27).
 */
export function claimsInParts(claims: readonly FiledClaim[], by: Answerer, { jobs, tryPart = forkPart(by.who), took, beside }: SplitOptions = {}): TryClaims {
  const places = new Map(claims.map((filed, place) => [filed, place]));
  const sent = (filed: LeftClaim): SentClaim => {
    const place = places.get(filed);
    invariant(place !== undefined, () => `${filed.file} ${filed.claim.cite.anchor}: a claim left to try is not among the run's claims`);
    return { place, words: by.words(filed.claim) };
  };
  return async (left) => {
    // The parent finds every claim's words, its own too, before the parts start: what a claim asks is known only then.
    const found = left.map(sent);
    const tryHere = async (part: number[]): Promise<PartRun> => {
      const started = performance.now();
      const runs = await runEach(part, (at) => by.run(left[at]!.claim, found[at]!.words));
      return { runs, seconds: (performance.now() - started) / 1000 };
    };
    const parts = Math.max(1, Math.min(jobs ?? partsFor(by.who, left.length), left.length));
    const together = askedTogether(left);
    const weight = (at: number): number => found[at]!.words.flat().length * framesOf(left[at]!.claim).length;
    const dealt = dealByWeight(together.map((group) => group.reduce((sum, at) => sum + weight(at), 0)), parts).map((part) => part.flatMap((nth) => together[nth]!).sort((a, b) => a - b));
    const [own, ...others] = dealt;
    const gone: Promise<void>[] = [];
    const goesOut = <T>(start: (sent: () => void) => Promise<T>): Promise<T> => {
      const { promise, resolve } = Promise.withResolvers<void>();
      gone.push(promise);
      return start(resolve);
    };
    const forked = others.map((part) => goesOut((sent) => tryPart(part.map((at) => found[at]!), sent)));
    const besides = beside && others.length ? goesOut(beside) : undefined;
    const [done] = await Promise.all([Promise.all([Promise.all(gone).then(() => tryHere(own!)), ...forked]), besides]);
    took?.(done.map(({ seconds }) => seconds));
    const runs: ClaimRun[] = [];
    for (const [nth, part] of dealt.entries()) for (const [i, at] of part.entries()) runs[at] = done[nth]!.runs[i]!;
    return runs;
  };
}

if (process.send && import.meta.url === pathToFileURL(process.argv[1] ?? "").href) {
  const claims = claimsOf(GRAMMAR_SOURCES);
  const tables = loadDefaultTables();
  const options = { tables, roots: namedRoots(GRAMMAR_FILES) };
  const answer = async (sent: Sent): Promise<PartRun | string[][]> => {
    if ("sentences" in sent) return problemsAt(sent.sentences, claims, options);
    const { who, part } = sent;
    // The key is for the passes, which only the parent reads.
    const by = who === "solver" ? bySolver(options, "") : byParser(options, { parse: parserOutcome(tables) }, "");
    const runs = await runEach(part, ({ place, words }) => {
      const claim = claims[place]?.claim;
      invariant(claim && isTried(claim) && by.takes(claim), () => `claim ${place} is not one the ${who} answers`);
      return by.run(claim, words);
    });
    return { runs, seconds: performance.now() / 1000 };
  };
  // `on`, not `once`: the listener keeps this process alive until its parent has the answer.
  process.on("message", (sent: Sent) => void answer(sent).then((done) => process.send!(done)));
}
