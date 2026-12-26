/**
 * Preloaded (`--import`) into a build job whose row in the job table says `seeds` (scripts/lib/build-jobs.ts), and into
 * the `package.json` scripts that run `grammar-rows`, `lint:ageben` and `lint:agent-summaries` by hand: the shared
 * sentence parser is seeded from the lookahead cache when it is built, and the file is never saved, which is left
 * to the test shards and `npm run round-trip` (docs/meta/parser-pipeline.md#lookahead-cache).
 */
import { useLookaheadCache } from "../../src/parse/lookahead-cache.ts";

useLookaheadCache(undefined, { save: false });
