/** The split of a run of the claims into parts (scripts/lib/claims-shard.ts); a fork that throws is tested in shares.test.ts. */
import assert from "node:assert/strict";
import { test } from "node:test";
import { setImmediate } from "node:timers/promises";

import { namedRoots } from "../../src/grammar/claim-words.js";
import { isSolved, type ClaimRun, type FiledClaim } from "../../src/grammar/claims.js";
import type { Claim } from "../../src/grammar/claim-types.ts";
import { loadDefaultTables } from "../../src/parse/default-tables.js";
import { claimsNamed, fillWords, firstFailure, flagClash, onlyNote, triesAll } from "../claims.ts";
import { runClaims, type Answerer } from "./claims-run.ts";
import { claimsInParts, dealByWeight, FEWEST_TO_FORK, partsFor, SPLIT, type PartRun, type SentClaim, type TryPart } from "./claims-shard.ts";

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
const wordsOf = (claim: Claim) => [[{ text: `${numberOf(claim)}` }]];
const answerer = (asked: Claim[] = []): Answerer => ({ who: "solver", takes: isSolved, words: wordsOf, run: (claim) => (asked.push(claim), runOf(claim)), inputs: (claim) => JSON.stringify(claim), key: "s" });
/** A part's results, copied as the message between the processes copies them. */
const answers = (claims: readonly FiledClaim[], part: SentClaim[]): PartRun => structuredClone({ runs: part.map(({ place }) => runOf(claims[place]!.claim)), seconds: part.length });
/** Other processes that have their claims at once, and tell `heard` of each part. */
const elsewhere = (claims: readonly FiledClaim[], heard: (part: SentClaim[]) => void = () => {}): TryPart => async (part, sent) => {
  sent();
  heard(part);
  return answers(claims, part);
};

test("failures, passes and counts come in the claims' order from any number of parts, as one process gives them", async () => {
  const by = answerer();
  const whole = await runClaims(CLAIMS, by, "w", {});
  assert.deepEqual(whole.failures.map(({ file }) => file), CLAIMS.filter(({ claim }) => isSolved(claim) && runOf(claim).broken.length).map(({ file }) => file));
  assert.ok(whole.failures.length > 3);
  for (const jobs of [2, 3, 4]) {
    const parts: SentClaim[][] = [];
    let took: number[] = [];
    const split = await runClaims(CLAIMS, by, "w", {}, claimsInParts(CLAIMS, by, { jobs, tryPart: elsewhere(CLAIMS, (part) => parts.push(part)), took: (seconds) => void (took = seconds) }));
    assert.deepEqual(split, whole);
    // The passes file is written from this object, so the order of its keys counts too.
    assert.equal(JSON.stringify(split.passes), JSON.stringify(whole.passes));
    assert.equal(parts.length, jobs - 1, "the first part is tried here");
    assert.deepEqual(took.slice(1), parts.map((part) => part.length), "each part says how long it took");
    // A fork finds no word itself: each claim comes to it with its own.
    for (const { place, words } of parts.flat()) assert.deepEqual(words, wordsOf(CLAIMS[place]!.claim));
  }
});

test("the first part starts once every other part's claims have gone out, and waits for no answer", async () => {
  const asked: Claim[] = [];
  const first = Promise.withResolvers<void>();
  const by: Answerer = { ...answerer(), run: (claim) => (asked.push(claim), first.resolve(), runOf(claim)) };
  const gone: (() => void)[] = [];
  const run = runClaims(CLAIMS, by, "w", {}, claimsInParts(CLAIMS, by, { jobs: 3, tryPart: async (part, sent) => {
    gone.push(sent);
    await first.promise;
    return answers(CLAIMS, part);
  } }));
  await setImmediate();
  gone[0]!();
  await setImmediate();
  assert.equal(asked.length, 0, "one part's claims are still going out");
  gone[1]!();
  await run;
  assert.ok(asked.length > 0);
});

test("other work starts once this process's own part is done, beside the parts that still run, also when no claim is left", async () => {
  const log: string[] = [];
  const by: Answerer = { ...answerer(), run: (claim) => (log.at(-1) === "tried" || log.push("tried"), runOf(claim)) };
  const began = Promise.withResolvers<void>();
  const ownDone = () => {
    log.push("other work");
    began.resolve();
  };
  await runClaims(CLAIMS, by, "w", {}, claimsInParts(CLAIMS, by, { jobs: 2, ownDone, tryPart: async (part, sent) => {
    sent();
    await began.promise; // it would wait for ever if the other work waited for this part
    log.push("the other part ends");
    return answers(CLAIMS, part);
  } }));
  assert.deepEqual(log, ["tried", "other work", "the other part ends"]);
  let calls = 0;
  await runClaims([], by, "w", {}, claimsInParts([], by, { ownDone: () => calls++ }));
  assert.equal(calls, 1);
});

test("the parts weigh about the same, each with its items in order", () => {
  assert.deepEqual(dealByWeight([1, 1, 1, 1, 1], 2), [[0, 2, 4], [1, 3]]);
  // They weigh 10, 9 and 12; dealt in turn, they would weigh 14, 8 and 9.
  assert.deepEqual(dealByWeight([9, 1, 8, 5, 7, 1], 3), [[0, 5], [1, 2], [3, 4]]);
  assert.deepEqual(dealByWeight([], 2), [[], []]);
});

test("a claim whose pass stands goes to no part", async () => {
  const by = answerer();
  const { passes } = await runClaims(CLAIMS, by, "w", {});
  const grown = claimsUpTo(FEWEST_TO_FORK * 3);
  const asked: Claim[] = [];
  const here = answerer(asked);
  const sent: number[] = [];
  const again = await runClaims(grown, here, "w", passes, claimsInParts(grown, here, { tryPart: elsewhere(grown, (part) => sent.push(...part.map(({ place }) => place))) }));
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
    const run = await runClaims(claims, by, "w", {}, claimsInParts(claims, by, { tryPart: elsewhere(claims, () => forks++) }));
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

test("`--words` prints the words of each kind a fill picks, says when it finds none, and goes with no other flag", () => {
  const options = { tables: loadDefaultTables(), roots: namedRoots([]) };
  const plan = fillWords('{"group":"plan"}', options);
  assert.match(plan[0]!, /^\{"group":"plan"\}: 3 word\(s\) of 3 kind\(s\)$/);
  assert.equal(plan.length, 4);
  const both = fillWords('[{"group":"plan","as":"bare"},{"group":"noun","as":"subject"}]', options);
  assert.equal(both[0], '{"group":"plan","as":"bare"} finds no word to try');
  assert.match(both[2]!, /^ {2}\S+ \S+ \S+ and \d+ more$/);
  assert.match(both.at(-1)!, /^ {2}and \d+ more kind\(s\)/);
  assert.throws(() => fillWords('{"group":"none"}', options), /no group none; the groups: noun, /);
  assert.throws(() => fillWords('{"group":"noun"}', options), /says where its words stand/);
  assert.throws(() => fillWords("5", options), /5 is no pick/);
  for (const other of [{ solver: true }, { jobs: "2" }, { only: ["topic.md#topic"] }, { "every-word": true }, { "no-cache": true }]) assert.match(flagClash({ words: "{}", ...other }) ?? "", /--words .* no other flag/);
});

test("the last line of an `--only` run says which whole run is still to come, and before which check", () => {
  assert.match(onlyNote(7, false), /the other 7 claim\(s\) not tried: .* run `npm run claims` whole before the first scoped check$/);
  assert.match(onlyNote(7, true), /run `npm run claims -- --solver` whole before the full `verify`$/);
});

test("the last line of a run with failures names the first one's section and the first line of its problem", () => {
  assert.equal(firstFailure([]), "");
  assert.equal(firstFailure([{ anchor: "topic.md#one", problem: "2 of 9 words break it:\n    a: no" }, { anchor: "topic.md#two", problem: "another" }]), "; the first failure: topic.md#one: 2 of 9 words break it:");
});

test("`--only` takes the claims of the sections named, in order, and gives back a name no claim cites", () => {
  const at = (anchor: string): FiledClaim => filed("src/grammar/topic.ts", { cite: { anchor, quote: "A." }, works: "…." });
  const claims = [at("topic.md#topic"), at("clause.md#subject"), at("topic.md#topic"), at("topic.md#other")];
  assert.deepEqual(claimsNamed(claims, ["topic.md#topic"]), { named: [claims[0], claims[2]], unknown: [] });
  assert.deepEqual(claimsNamed(claims, ["clause.md#subject", "topic.md#none"]), { named: [claims[1]], unknown: ["topic.md#none"] });
  assert.deepEqual(claimsNamed(claims, undefined), { named: claims, unknown: [] });
  assert.match(flagClash({ only: [] }) ?? "", /--only wants a section/);
  assert.match(flagClash({ only: ["topic.md#topic"], "every-word": true }) ?? "", /--every-word .* not go with --only/);
  assert.equal(flagClash({ only: ["topic.md#topic"], solver: true }), undefined);
});

test("CLAIMS_NO_CACHE tries every claim as `--no-cache` does", () => {
  assert.deepEqual([triesAll({}, {}), triesAll({}, { BUILD_NO_CACHE: "1" }), triesAll({ "no-cache": true }, {}), triesAll({}, { CLAIMS_NO_CACHE: "1" })], [false, false, true, true]);
});
