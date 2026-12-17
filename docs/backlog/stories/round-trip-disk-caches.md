---
{
  "epic": null,
  "after": [],
  "related": [
    "round-trip-parse-once",
    "round-trip-same-text-shortcut"
  ],
  "effort": "xhigh",
  "size": 2,
  "defer_until": null,
  "cloud": true,
  "areas": [
    "engine",
    "tooling"
  ]
}
---
**Design authority:** none (code and tooling only; output unchanged)

**Problem.** After `round-trip-parse-once`, the round trip still spends most of its time on work an earlier process already did. Two costs stand out:

1. **The parser's lookahead warm-up.** The sentence parser predicts with ALL(*) (`src/parse/allstar/`, vendored from chevrotain-allstar). Its prediction cache, one DFA per decision and predicate set (`DFACache`, `initATNSimulator` in `all-star-lookahead.ts`), starts empty in every process and fills on the miss path (`computeLookaheadTarget`, `closure`, `ATNConfigSet.add` and `getATNConfigKey` in `dfa.ts`). Every Node process that parses pays it again: each round-trip run, each test shard, each build job that parses, each `find` worker.
2. **Trips that cannot have changed.** The engine reads only `src/` and `data/` (`loadDefaultTables` reads the lexicon CSVs). Grammar pages enter the round trip only as example texts (`buildExampleIndex`). So a trip's result depends on its text and the engine, not on the page around it. Yet after a page edit, which busts the `round-trip variants` build job's key, the run reads, realizes and judges all 2473 doc examples and over 7000 variants again.

**Goals.** A process that parses starts from the lookahead state an earlier process learned for the same grammar. A round-trip run recomputes only the trips whose text, or whose engine, changed since a run that kept them. Every output stays the same.

**Evidence.** Measured on the shared 12-core machine, 2026-12-17:

- The same 2473 doc texts parsed in one fresh process: a cold pass 4.2 s and a warm pass 0.43 s (load about 6); 8.1 s and 0.8 s at load about 13. A CPU profile of the cold pass alone at load about 16: `computeLookaheadTarget` 6.8 s of the 11.0 s in `parseWithTables`.
- A CPU profile of `npm run round-trip -- --variants --check` (55 s sampled, so the shares count, not the times): `parseWithTables` about 55%, and the lookahead miss path the largest item of self time. `corpus()` (the doc corpus, which the variant run needs first) 12.5 s; `variantCorpus` beyond it about 12 s; `tripEntry` 24 s, of which `realizeAll` 16 s and `canonicalText` 6.6 s.
- In one process at load about 8: `roundTrip` 12.6 s, then `variantTrips` 13.9 s.
- In the 3 days to 2026-12-17, 97 commits changed grammar pages and nothing under `src/` or `data/`.

**The change.** Two caches, each the owner's to design under the rules below.

*The lookahead cache.* A Node-only module saves the DFA states the sentence parser learned to a file under `tmp/cache/` (`tmpPath`), and seeds the parser's DFAs from it when the parser is built (`sentenceParser` in `src/parse/sentence-parser.ts`). The site bundles the parser, so the parser's own files stay free of Node APIs, and the site neither reads nor writes the file (`docs/meta/code-layout.md#browser-entries`). Rules:

- **Keyed by the grammar.** The file's key is a hash of what the DFAs are built over: the ATN (its states, transitions and decisions) and the predicate sets. Any change to the grammar's rules misses, and a file with another key is ignored, never patched. States are stored by ATN state number, which a rebuilt ATN for the same key must give the same states.
- **A cache only.** A missing file (`ENOENT`), or one that does not parse as a saved cache, is ignored and the parser starts cold; any other error throws (`docs/meta/code-layout.md#fail-loudly`). A save is atomic (a temporary file, then a rename), so processes that save at once leave one whole file; a lost save costs only a later miss. The file stays bounded: the owner chooses when a process saves (at exit, once it learned states, or by a seeding command) and caps its size.
- **Same parse.** A parser seeded from the file returns what a cold parser returns, for every text.

If phase 1's measurements show a cheaper miss path (keys that are not built strings, say) gives most of the gain with less risk, the owner may build that instead of the file or beside it, and says why in the handoff. The Definition of Done items for the file then name what was built in its place.

*The trip cache.* `scripts/round-trip.ts` keeps each trip, and each step of building the variant corpus that parses (an original's gloss, a candidate kept or not and its gloss, `sameAsOriginal`'s verdict), by its text, under a fingerprint of everything a trip reads. Rules:

- **The fingerprint** hashes the import closure of the round trip's code and the data files it reads, by the build job cache's recipe (`scripts/lib/build-job-cache.ts`, `readTree` and `unitKeys` in `scripts/lib/test-cache.ts`), with Node's version and `package-lock.json`, and without the grammar pages and the ratchet files (`src/round-trip/*ratchet*`), which no trip reads. A changed fingerprint drops the whole cache.
- **Same output.** A cached trip is the trip a fresh run makes, field for field, its `source` that of the entry it is served for (one text may stand on two pages). A mode that needs what a trip does not store (`--detail`'s gap site, from the trip's non-enumerable `error`; `--all-gaps`; `--prefer`) computes what it needs fresh. `--no-cache` runs with no cache.
- **Tests run fresh.** The functions in `src/round-trip/` take the cache as an optional parameter and do no file access for it; `npm test` calls them without one, so the ratchet test (`round-trip-ratchet.test.ts`) still checks the uncached path.
- **Bounded.** The cache keeps only the entries of the current fingerprint, and a run rewrites it with the entries it used, so trips of texts no longer in the corpus drop out.

**Files:** `src/parse/sentence-parser.ts`, `src/parse/allstar/all-star-lookahead.ts`, `src/parse/allstar/dfa.ts`, a new Node-only module under `src/parse/`, `scripts/round-trip.ts`, `src/round-trip/round-trip.ts`, `src/round-trip/variants.ts`, `src/round-trip/corpus.ts`, perhaps `scripts/lib/build-job-cache.ts` or `scripts/lib/test-cache.ts` to share the fingerprint, with their tests; `docs/meta/realizer.md`, and the meta page that `docs/meta/meta-docs.md` places the lookahead cache on.

**Effort.** `xhigh`: a cache key that misses a change of grammar or engine would serve stale predictions or stale trips that every check reads as passing.

**Related:** the idea file `parser-optimization.md` found worker threads in `find` gained little, each worker taking over a second to get ready. The lookahead warm-up may be much of that; the owner notes in the handoff whether a seeded worker starts faster.

## Definition of Done

- Before the change: `npm run engine-diff -- --save --reuse`; a scratch script `tmp/scratch/rt-dump.ts` that prints `JSON.stringify({ doc: roundTrip(tables), variants: variantTrips(tables), same: sameAsOriginal(tables).map((v) => v.source) }, null, 1)` for `tables = loadDefaultTables()`, run to `tmp/scratch/rt-before.json`; the wall times of `npm run round-trip -- --check` and `npm run round-trip -- --variants --check`, and of one parse pass over the doc texts in a fresh process, all recorded in the handoff with the load.
- The lookahead cache is built as the body's rules say: a Node-only module saves and seeds the sentence parser's DFAs under `tmp/cache/`, keyed by the grammar, and nothing the site bundles imports it.
- A test: a parser seeded from a saved file parses each doc example as a cold parser does (the same result, and the same rejection for a text it rejects).
- A test: a file saved under another key is not loaded; a truncated file, or one that does not parse as a saved cache, is ignored and the parser starts cold.
- A test: two saves at once leave a file that loads.
- The trip cache is built as the body's rules say, in `scripts/round-trip.ts`, with `--no-cache`, and `src/round-trip/` takes it as an optional parameter.
- A test: the fingerprint changes when an engine source file or a data file the trips read changes, and not when a grammar page or a ratchet file changes.
- A test: a trip served from the cache equals the fresh trip, its `source` that of the entry it is served for; a text edited on a page misses.
- After the change: the same dump to `tmp/scratch/rt-after.json` run twice, the first with both caches cleared and the second with them warm, and `cmp tmp/scratch/rt-before.json` against each prints nothing.
- `npm run round-trip -- --variants --check` prints the same with the caches cleared, warm, and with `--no-cache`, apart from its timing line.
- After a one-word edit to a grammar page's prose in a scratch worktree, `npm run round-trip -- --variants --check` with a warm cache prints what `--no-cache` prints, apart from its timing line.
- The wall times of the first item measured again, cold and warm, and after the one-word page edit, recorded in the handoff beside the earlier ones.
- `docs/meta/realizer.md#round-trip` names the trip cache, what drops it, and `--no-cache`; the meta page `docs/meta/meta-docs.md` places it on names the lookahead cache, its key, and how to clear it.
- `npm run engine-diff -- --diff` (no difference).
- `npm run round-trip -- --check` (no change).
- `npm run round-trip -- --variants --check` (no change).
- `npm test`.
