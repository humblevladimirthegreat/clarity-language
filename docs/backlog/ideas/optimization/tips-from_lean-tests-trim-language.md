# Tips from the run of `lean-tests-trim-language.md`

**Status:** IDEA, 2026-12-15, from the retro of `lean-tests-trim-language.md` (one phase, $31.21, 67 min, 10.7M weighted tokens, nine `worker` leaves under one owner).

## Problem

Token findings:

2. **The coverage guard was written again, and its compare depended on build caches** (both measures). The owner's P1 calls 5–7, 11–15 and 21–23 (about 160k weighted) worked out again how `npm test` shards and reports lcov, and rewrote `tmp/scratch/ltl/cov.ts`. `tips-from_lean-tests-trim-engine.md` sketch 1 proposed a shared script for this, and it is not built yet. The before run had built `dist/parse/llm-examples.json` and `dist/find/docs-grammar-entries.json`, so C7 (`a9f60935`, the last leaf) saw lines as lost that were only served from those caches. It spent calls 64–69 (about 123k, about 4 critical-path minutes) finding this and running coverage twice more. The owner's call 56 (19k) checked the same caches. Total: about 300k weighted and about 4 minutes; a shared script would have cost about 20k.

## Sketch

2. **A shared coverage-diff script that controls build caches** (finding 2). Promote `tmp/scratch/ltl/cov.ts` to `scripts/coverage-diff.ts` with an `npm run coverage-diff` entry, as `tips-from_lean-tests-trim-engine.md` sketch 1 says. Add this: `run NAME FILE…` moves `dist/parse/llm-examples.json` and `dist/find/docs-grammar-entries.json` (and any other `dist/` cache a covered module builds on first use) aside for the run and puts them back after, so before and after cover the same code paths. Name it in one sentence of `docs/meta/testing.md#lean-tests`. Confidence: medium. **Tier:** deferred: a later story whose Definition of Done compares coverage before and after (this was the epic's last trimming story). **Probe:** `bash /experimental-test-coverage/`
