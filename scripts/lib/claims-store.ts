/**
 * The claims' passes that every checkout of the clone shares (`npm run claims`, docs/meta/grammar-tables.md#claims). A
 * new worktree starts with the passes its parent had when it was made, and what it tries stays in it, so without these
 * each worktree of a story tries every claim again on the same parser. A pass's key holds all its answer depends on
 * (claims-run.ts), so it stands in any checkout.
 */
import { arePasses, hash, NO_PASSES, type Passes } from "./claims-run.ts";
import { CLAIMS_STORE, fileRecordIn, readRecordIn, sharedStoreDir } from "./shared-store.ts";

/** Names the store's folder to a job of a build (`CLAIMS_SHARED` in build-jobs.ts), which may not ask git for it: a job that starts git runs on every build. */
export const STORE_DIR_ENV = "CLAIMS_STORE_DIR";

/** The folder of the shared passes for the checkout at `root`; undefined outside git. */
export const claimsStoreDir = (root: string): string | undefined => process.env[STORE_DIR_ENV] ?? sharedStoreDir(root, CLAIMS_STORE);

/** The passes of both, each once. */
export const joinPasses = (a: Passes, b: Passes): Passes => ({ claims: { ...a.claims, ...b.claims }, sentences: [...new Set([...a.sentences, ...b.sentences])] });

/** The passes shared in the folder `dir` by an answerer built from `key`; none when a file is missing or of an older shape. */
export function sharedPasses(dir: string | undefined, key: string): Passes {
  const kept = readRecordIn<Passes>(dir, hash(key));
  return kept && arePasses(kept) ? kept : NO_PASSES;
}

/**
 * Adds a run's passes to those shared in `dir`, read again first, since another checkout may have added its own
 * meanwhile. Two that write at once may lose one's passes, which costs only the time to try those claims again.
 */
export function sharePasses(dir: string | undefined, key: string, passes: Passes): void {
  const before = sharedPasses(dir, key);
  const after = joinPasses(before, passes);
  const count = ({ claims, sentences }: Passes) => Object.keys(claims).length + sentences.length;
  if (count(after) > count(before)) fileRecordIn(dir, CLAIMS_STORE.keep, hash(key), after);
}
