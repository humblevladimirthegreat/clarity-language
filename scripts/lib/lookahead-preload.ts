/**
 * Preloaded (`--import`) into a test shard that runs its files in one process (`scripts/test.mjs`, `runShard`): the
 * shared sentence parser is seeded from the lookahead cache when it is built, and the shard saves what it learned
 * once, when it exits (docs/meta/parser-pipeline.md#lookahead-cache). `LOOKAHEAD_CACHE_FILE` names another file (a
 * test's).
 */
import { LOOKAHEAD_CACHE_FILE, useLookaheadCache } from "../../src/parse/lookahead-cache.ts";

useLookaheadCache(process.env["LOOKAHEAD_CACHE_FILE"] || LOOKAHEAD_CACHE_FILE);
