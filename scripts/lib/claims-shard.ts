/**
 * The child entry of `npm run claims -- --solver --jobs N` (scripts/claims.ts), and the split its parent makes. The
 * parent alone works out each claim's key and passes over the kept ones, and deals the claims left into N shares. It tries
 * the first itself, since it holds the tables and the word pool already (over 1 GB), and each other one goes to a fork of
 * this file, which builds its own. A claim goes by its place in the grammar files' claims. The parent puts the results
 * back in the claims' order, and alone writes the passes.
 */
import { setImmediate } from "node:timers/promises";
import { pathToFileURL } from "node:url";

import { invariant } from "../../src/assert.js";
import { namedRoots } from "../../src/grammar/claim-words.js";
import { claimsOf, isTried, type ClaimRun, type FiledClaim } from "../../src/grammar/claims.js";
import { GRAMMAR_FILES, GRAMMAR_SOURCES } from "../../src/grammar/index.js";
import { loadDefaultTables } from "../../src/parse/default-tables.js";
import { inTurn, type Answerer, type TryClaims } from "./claims-run.ts";
import { bySolver } from "./claims-solver.ts";
import { dealShares, forkJob, mergeShares } from "./shares.ts";

/**
 * From how many claims left a fork pays, since it loads the tables and builds a word pool of its own first. Two processes
 * against one, 2026-12-26: 3.5 against 2.8 s for 2 claims, 8.4 against 8.3 for 4, 7.2 against 7.9 for 8, 10.9 against
 * 14.5 for 12 and 15.1 against 23.8 for 24. Under 12 a fork saves 2 s at most, for the memory of a second process.
 */
export const FEWEST_TO_FORK = 12;

/** Tries a share's claims, each by its place, in a fork of this file. */
const forkClaims = (share: number[]): Promise<ClaimRun[]> => forkJob<ClaimRun[]>(import.meta.filename, share, "claims --solver");

/**
 * Tries the claims a run has left in `jobs` shares: the first here by `by`, and each other one by `tryShare`, which is
 * given each claim's place in `claims` and gives a result for each in order. With one job, or fewer claims than
 * {@link FEWEST_TO_FORK}, `by` tries them all.
 */
export function claimsInShares(claims: readonly FiledClaim[], by: Answerer, jobs: number, tryShare: (share: number[]) => Promise<ClaimRun[]> = forkClaims): TryClaims {
  const places = new Map(claims.map((filed, place) => [filed, place]));
  const placeOf = (filed: FiledClaim): number => {
    const place = places.get(filed);
    invariant(place !== undefined, () => `${filed.file} ${filed.claim.cite.anchor}: a claim left to try is not among the run's claims`);
    return place;
  };
  return async (left) => {
    const [own, ...others] = dealShares(left, left.length < FEWEST_TO_FORK ? 1 : jobs);
    // The forks first: a share tried here holds this process between its questions.
    const forked = others.map((share) => (share.length ? tryShare(share.map(placeOf)) : []));
    return mergeShares(await Promise.all([inTurn(by)(own!), ...forked]));
  };
}

if (process.send && import.meta.url === pathToFileURL(process.argv[1] ?? "").href) {
  const claims = claimsOf(GRAMMAR_SOURCES);
  // The key is for the passes, which only the parent reads.
  const solver = bySolver({ tables: loadDefaultTables(), roots: namedRoots(GRAMMAR_FILES) }, "");
  const tryShare = async (share: number[]): Promise<ClaimRun[]> => {
    const runs: ClaimRun[] = [];
    for (const place of share) {
      const claim = claims[place]?.claim;
      invariant(claim && isTried(claim) && solver.takes(claim), () => `claim ${place} is not one the solver answers`);
      runs.push(await solver.run(claim));
      // A turn of the event loop, so a parent that has gone is noticed here and not at the share's end.
      await setImmediate();
    }
    return runs;
  };
  // `on`, not `once`: the listener keeps this process alive until its parent has the answer.
  process.on("message", (share: number[]) => void tryShare(share).then((runs) => process.send!(runs)));
}
