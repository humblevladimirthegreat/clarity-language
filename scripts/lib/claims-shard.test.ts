/** The split of a run of the claims into parts (scripts/lib/claims-shard.ts); a fork that throws is tested in shares.test.ts. */
import assert from "node:assert/strict";
import { test } from "node:test";
import { setImmediate } from "node:timers/promises";

import { isSolved, type ClaimRun, type FiledClaim } from "../../src/grammar/claims.js";
import type { Claim } from "../../src/grammar/types.js";
import { flagClash } from "../claims.ts";
import { runClaims, type Answerer } from "./claims-run.ts";
import { claimsInParts, FEWEST_TO_FORK, partsFor, SPLIT, type PartRun, type SentClaim } from "./claims-shard.ts";

const filed = (file: string, claim: object): FiledClaim => ({ file, claim: { cite: { anchor: "topic.md#topic", quote: "A." }, fill: [{ group: "adjective", as: "adjective" }], ...claim } as Claim });
const solved = (n: number): FiledClaim => filed(`src/grammar/${n}.ts`, { given: `${n} ….`, follows: "…." });
/** Each claim the solver answers stands after one the parser does, so a claim's place is not its number. */
const claimsUpTo = (count: number): FiledClaim[] => Array.from({ length: count }, (_, n) => [filed("src/grammar/parsed.ts", { works: "…." }), solved(n)]).flat();
const CLAIMS = claimsUpTo(FEWEST_TO_FORK + 3);

const numberOf = (claim: Claim): number => parseInt((claim as { given: string }).given, 10);
/** Breaks every third claim, by the number its `given` starts with. */
const runOf = (claim: Claim): ClaimRun => {
  const n = numberOf(claim);
  return { tried: n + 1, words: [], broken: n % 3 ? [] : [{ fill: "a", text: `${n}`, why: "no" }], empty: [], leftOut: {}, first: {}, unanswered: {} };
};
/** The word a claim of the solver tries here: its number. */
const wordsOf = (claim: Claim) => [[{ text: `${numberOf(claim)}`, kind: "n", words: [] }]];
const answerer = (asked: Claim[] = []): Answerer => ({ who: "solver", takes: isSolved, words: wordsOf, run: (claim) => (asked.push(claim), runOf(claim)), inputs: (claim) => JSON.stringify(claim), key: "s" });
/** A part's results, copied as the message between the processes copies them. */
const answers = (claims: readonly FiledClaim[], part: SentClaim[]): PartRun => structuredClone({ runs: part.map(({ place }) => runOf(claims[place]!.claim)), seconds: part.length });

test("failures, passes and counts come in the claims' order from any number of parts, as one process gives them", async () => {
  const by = answerer();
  const whole = await runClaims(CLAIMS, by, "w", {});
  assert.deepEqual(whole.failures.map(({ file }) => file), CLAIMS.filter(({ claim }) => isSolved(claim) && runOf(claim).broken.length).map(({ file }) => file));
  assert.ok(whole.failures.length > 3);
  for (const jobs of [2, 3, 4]) {
    const parts: SentClaim[][] = [];
    let took: number[] = [];
    const split = await runClaims(CLAIMS, by, "w", {}, claimsInParts(CLAIMS, by, { jobs, tryPart: async (part) => (parts.push(part), answers(CLAIMS, part)), took: (seconds) => void (took = seconds) }));
    assert.deepEqual(split, whole);
    // The passes file is written from this object, so the order of its keys counts too.
    assert.equal(JSON.stringify(split.passes), JSON.stringify(whole.passes));
    assert.equal(parts.length, jobs - 1, "the first part is tried here");
    assert.deepEqual(took.slice(1), parts.map((part) => part.length), "each part says how long it took");
    // A fork finds no word itself: each claim comes to it with its own.
    for (const { place, words } of parts.flat()) assert.deepEqual(words, wordsOf(CLAIMS[place]!.claim));
  }
});

test("the other parts get their claims while the first is tried, and not after it", async () => {
  // As the parser does, it answers with no wait, so only the split itself can give the forks a turn.
  const asked: Claim[] = [];
  const by = answerer(asked);
  let before = -1;
  await runClaims(CLAIMS, by, "w", {}, claimsInParts(CLAIMS, by, { jobs: 2, tryPart: async (part) => {
    await setImmediate();
    before = asked.length;
    return answers(CLAIMS, part);
  } }));
  assert.ok(before < asked.length, `the fork had its claims after ${before} of ${asked.length} were tried`);
});

test("a claim whose pass stands goes to no part", async () => {
  const by = answerer();
  const { passes } = await runClaims(CLAIMS, by, "w", {});
  const grown = claimsUpTo(FEWEST_TO_FORK * 3);
  const asked: Claim[] = [];
  const here = answerer(asked);
  const sent: number[] = [];
  const again = await runClaims(grown, here, "w", passes, claimsInParts(grown, here, { tryPart: async (part) => (sent.push(...part.map(({ place }) => place)), answers(grown, part)) }));
  assert.equal(again.kept, Object.keys(passes).length);
  assert.ok(asked.length > 0 && sent.length > 0);
  assert.deepEqual([...asked.map((claim) => grown.findIndex((one) => one.claim === claim)), ...sent].sort((a, b) => a - b), again.ran.map((one) => grown.indexOf(one)));
  assert.deepEqual(Object.keys(again.passes), Object.keys((await runClaims(grown, by, "w", passes)).passes));
});

test("more claims make more parts, with no list of them, up to what the memory allows", async () => {
  for (const who of ["parser", "solver"] as const) {
    const { perPart, most } = SPLIT[who];
    assert.deepEqual(Array.from({ length: most + 2 }, (_, n) => partsFor(who, n * perPart + 1)).slice(1), [...Array.from({ length: most - 1 }, (_, n) => n + 2), most, most]);
  }
  // Few claims start no fork, and once a fork pays, the solver's go to two parts.
  assert.deepEqual([0, 1, FEWEST_TO_FORK - 1, FEWEST_TO_FORK].map((left) => partsFor("solver", left)), [1, 1, 1, 2]);
  // The run itself makes as many.
  for (const count of [0, FEWEST_TO_FORK - 1, FEWEST_TO_FORK, SPLIT.solver.perPart * 2 + 1]) {
    const claims = claimsUpTo(count);
    const by = answerer();
    let forks = 0;
    const run = await runClaims(claims, by, "w", {}, claimsInParts(claims, by, { tryPart: async (part) => (forks++, answers(claims, part)) }));
    assert.equal(forks, partsFor("solver", count) - 1);
    assert.equal(run.ran.length, count);
  }
});

test("a part that fails fails the run", async () => {
  const by = answerer();
  await assert.rejects(runClaims(CLAIMS, by, "w", {}, claimsInParts(CLAIMS, by, { jobs: 2, tryPart: async () => { throw new Error("broken"); } })), /broken/);
});

test("`--every-word` goes with neither `--jobs` nor `--solver`", () => {
  assert.match(flagClash({ jobs: "1", "every-word": true }) ?? "", /--every-word .* not go with --jobs/);
  assert.match(flagClash({ solver: true, "every-word": true }) ?? "", /--every-word .* not go with --solver/);
  for (const flags of [{}, { jobs: "2" }, { solver: true }, { solver: true, jobs: "4" }, { "every-word": true }]) assert.equal(flagClash(flags), undefined);
});
