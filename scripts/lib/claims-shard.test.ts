/** The split of the solver's claims among processes (scripts/lib/claims-shard.ts); a fork that throws is tested in shares.test.ts. */
import assert from "node:assert/strict";
import { test } from "node:test";

import { isSolved, type ClaimRun, type FiledClaim } from "../../src/grammar/claims.js";
import type { Claim } from "../../src/grammar/types.js";
import { flagClash } from "../claims.ts";
import { inTurn, runClaims, type Answerer } from "./claims-run.ts";
import { claimsInShares, FEWEST_TO_FORK } from "./claims-shard.ts";

const filed = (file: string, claim: object): FiledClaim => ({ file, claim: { cite: { anchor: "topic.md#topic", quote: "A." }, fill: [{ group: "adjective", as: "adjective" }], ...claim } as Claim });
const solved = (n: number): FiledClaim => filed(`src/grammar/${n}.ts`, { given: `${n} ….`, follows: "…." });
/** Each claim the solver answers stands after one the parser does, so a claim's place is not its number. */
const claimsUpTo = (count: number): FiledClaim[] => Array.from({ length: count }, (_, n) => [filed("src/grammar/parsed.ts", { works: "…." }), solved(n)]).flat();
const CLAIMS = claimsUpTo(FEWEST_TO_FORK + 3);

/** Breaks every third claim, by the number its `given` starts with. */
const runOf = (claim: Claim): ClaimRun => {
  const n = parseInt((claim as { given: string }).given, 10);
  return { tried: n + 1, words: [], broken: n % 3 ? [] : [{ fill: "a", text: `${n}`, why: "no" }], empty: [], leftOut: {}, first: {}, unanswered: {} };
};
const answerer = (asked: Claim[] = []): Answerer => ({ takes: isSolved, run: (claim) => (asked.push(claim), runOf(claim)), inputs: (claim) => JSON.stringify(claim), key: "s" });
/** A share's results, copied as the message between the processes copies them. */
const answers = (claims: readonly FiledClaim[], share: number[]): ClaimRun[] => structuredClone(share.map((place) => runOf(claims[place]!.claim)));

test("failures, passes and counts come in the claims' order from any number of shares, as one process gives them", async () => {
  const by = answerer();
  const whole = await runClaims(CLAIMS, by, "w", {});
  assert.deepEqual(whole.failures.map(({ file }) => file), CLAIMS.filter(({ claim }) => isSolved(claim) && runOf(claim).broken.length).map(({ file }) => file));
  assert.ok(whole.failures.length > 3);
  for (const jobs of [2, 3, 4]) {
    const shares: number[][] = [];
    const split = await runClaims(CLAIMS, by, "w", {}, claimsInShares(CLAIMS, by, jobs, async (share) => (shares.push(share), answers(CLAIMS, share))));
    assert.deepEqual(split, whole);
    // The passes file is written from this object, so the order of its keys counts too.
    assert.equal(JSON.stringify(split.passes), JSON.stringify(whole.passes));
    assert.equal(shares.length, jobs - 1, "the first share is tried here");
  }
});

test("a claim whose pass stands goes to no share", async () => {
  const by = answerer();
  const { passes } = await runClaims(CLAIMS, by, "w", {});
  const grown = claimsUpTo(FEWEST_TO_FORK * 3);
  const asked: Claim[] = [];
  const here = answerer(asked);
  const sent: number[] = [];
  const again = await runClaims(grown, here, "w", passes, claimsInShares(grown, here, 2, async (share) => (sent.push(...share), answers(grown, share))));
  assert.equal(again.kept, Object.keys(passes).length);
  assert.ok(asked.length > 0 && sent.length > 0);
  assert.deepEqual([...asked.map((claim) => grown.findIndex((one) => one.claim === claim)), ...sent].sort((a, b) => a - b), again.ran.map((one) => grown.indexOf(one)));
  assert.deepEqual(Object.keys(again.passes), Object.keys((await runClaims(grown, by, "w", passes)).passes));
});

test("few claims, or one job, start no fork", async () => {
  const noFork = async (): Promise<never> => assert.fail("a share was forked");
  for (const [count, jobs] of [[FEWEST_TO_FORK - 1, 4], [FEWEST_TO_FORK + 3, 1], [0, 4]] as const) {
    const few = claimsUpTo(count);
    const asked: Claim[] = [];
    const by = answerer(asked);
    const run = await runClaims(few, by, "w", {}, claimsInShares(few, by, jobs, noFork));
    assert.deepEqual(run, await runClaims(few, answerer(), "w", {}, inTurn(answerer())));
    assert.equal(asked.length, count);
  }
});

test("a share that fails fails the run", async () => {
  const by = answerer();
  await assert.rejects(runClaims(CLAIMS, by, "w", {}, claimsInShares(CLAIMS, by, 2, async () => { throw new Error("broken"); })), /broken/);
});

test("`--jobs` goes with `--solver` alone, and `--every-word` without it", () => {
  assert.match(flagClash({ jobs: "2" }) ?? "", /--jobs .* only with --solver/);
  assert.match(flagClash({ jobs: "1", "every-word": true }) ?? "", /only with --solver/);
  assert.match(flagClash({ solver: true, "every-word": true }) ?? "", /--every-word .* not go with --solver/);
  for (const flags of [{}, { solver: true }, { solver: true, jobs: "4" }, { "every-word": true }]) assert.equal(flagClash(flags), undefined);
});
