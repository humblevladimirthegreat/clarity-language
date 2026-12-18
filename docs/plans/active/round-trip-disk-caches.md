**Status:** IN PROGRESS, 2026-12-18, phase 2 done (a fix to C1's lookahead cache); phase 3 starts at C2.

## Work map

- D1 (before measurements): C0, holds.
- D2 (lookahead cache built): C1, holds.
- D3 (test: seeded parse equals cold): C1, holds.
- D4 (test: other key, truncated or bad file ignored): C1, holds.
- D5 (test: two saves at once leave a file that loads): C1, holds.
- D6 (trip cache built, `--no-cache`, optional parameter in `src/round-trip/`): C2.
- D7 (test: fingerprint changes with engine and data, not with pages or ratchets): C2.
- D8 (test: served trip equals fresh, its own `source`; an edited text misses): C2.
- D9 (after dump, cleared then warm, `cmp` against the before dump): C4.
- D10 (`--variants --check` same cleared, warm and `--no-cache`): C4.
- D11 (one-word page edit in a scratch worktree, warm equals `--no-cache`): C4.
- D12 (wall times again, cold, warm and after the page edit): C4.
- D13a (the parser's engine page, `docs/meta/parser-pipeline.md`, names the lookahead cache, its key and how to clear it): C1, holds.
- D13b (`docs/meta/realizer.md#round-trip` names the trip cache, what drops it and `--no-cache`): C3.
- D14 (`npm run engine-diff -- --diff`, no difference): C4.
- D15 (`npm run round-trip -- --check`): C4.
- D16 (`npm run round-trip -- --variants --check`): C4.
- D17 (`npm test`): C4.

## Done items that hold

- D1: phase 1, the measurements under **Facts**.
- D2: phase 1, `src/parse/lookahead-cache.ts`; nothing the site bundles imports it (`verify` passed).
- D3, D4, D5: `src/parse/lookahead-cache.test.ts`.
- D13a: `docs/meta/parser-pipeline.md#lookahead-cache`.

## Closed files

- `src/parse/allstar/all-star-lookahead.ts`
- `src/parse/sentence-parser.ts`
- `src/parse/lookahead-cache.ts`
- `src/parse/lookahead-cache.test.ts`
- `src/parse/llm-examples.ts`
- `docs/meta/parser-pipeline.md`
- `scripts/lib/test-cost-allow.tsv`

## Clusters left

1. C2, the trip cache (D6, D7, D8): `scripts/round-trip.ts` (the cache files, `--no-cache`, and a `useLookaheadCache()` call before the first parse, which `docs/meta/parser-pipeline.md#lookahead-cache` already says it makes), `src/round-trip/round-trip.ts` (`tripEntry` 105, `roundTrip` 132), `src/round-trip/variants.ts` (`variantOf` 96, `exampleVariants` 116, `variantCorpus` 131, `variantTrips` 151, `sameAsOriginal` 159), `src/round-trip/corpus.ts` (`corpus` 100), perhaps a new `src/round-trip/trip-cache.ts` for the cache type (no file access), each function taking the cache as an optional parameter; the fingerprint beside `readTree` and `unitKeys` (`scripts/lib/test-cache.ts:112`, `:185`); `scripts/lib/build-jobs.ts:132` (the `round-trip variants` job's `caches`, as `lint ageben` at :128 lists its own) and its record (`npm run build-job-reads -- --write "round-trip variants"`, since editing `scripts/round-trip.ts` makes it stale); their tests. Size: about 25k read (`outline --cluster`), so about 75k with the work; phase 2 read every body of these files while mapping, and their facts are under **Facts**.
2. C3, the trip cache's docs (D13b): `docs/meta/realizer.md#round-trip`.
3. C4, the after measurements and the checks (D9, D10, D11, D12, D14, D15, D16, D17): `tmp/scratch/rt-dump.ts`, `tmp/scratch/parse-pass.ts`, no tracked file. For D9, add `(await import("../../src/parse/lookahead-cache.js")).useLookaheadCache();` at the top of `tmp/scratch/rt-dump.ts`, so the warm run seeds; it prints the same JSON.

## Open files

none

## Facts

- **Before (D1), on commit `47cc27948`, 12 cores:**
  - One parse pass over the 2473 doc texts in a fresh process (`npx --no-install tsx tmp/scratch/parse-pass.ts`): cold pass 3.72 s and warm pass 0.34 s at load 5.1; 3.70 s and 0.35 s at load 5.0.
  - `npm run round-trip -- --check`: 11.5 s wall (16.4 s user), load 3.8 at its start.
  - `npm run round-trip -- --variants --check`: 48.9 s wall (53.4 s user), load 3.7 at its start and 15.4 at its end.
  - The dump is `tmp/scratch/rt-before.json` (3.1 MB) in this worktree, written by `tmp/scratch/rt-dump.ts`. The engine-diff start record is the baseline's `--harness` save (reused from the clone's store for `47cc27948`).
  - If a rebase brings engine changes (`src/` or `data/`) from `main`, the before dump no longer matches: write it again from the fork commit in a scratch worktree before D9.
- `tmp/scratch/parse-pass.ts --texts` writes the doc texts to `tmp/scratch/doc-texts.json` (in its own process, since `buildExampleIndex` parses every text); without the flag it times a cold and a warm pass over them.
- The sentence parser's ATN has 15892 states and 2932 decisions. Its strategy is the one `LLStarLookaheadStrategy` instance of `AgebenSentenceParser` (`src/parse/sentence-grammar.ts:34`), whose ALL(*) ambiguity reports go to `ambiguityReports` (`src/parse/sentence-shapes.ts:120-130`), which only `scripts/grammar-check.ts` reads.
- A DFA state is a pure function of its config set (the configs in order, `ATNConfigSet.key`), and a DFA is per decision and predicate string (`PredicateSet.toString()`), so a seeded DFA predicts what a cold one does when the ATN and the token type indices match.
- **The lookahead cache (C1):** `src/parse/lookahead-cache.ts` exports `LOOKAHEAD_CACHE_FILE` (`tmp/cache/lookahead.json`), `LOOKAHEAD_CACHE_CAP` (64 MiB of JSON), `grammarKey(host)`, `readLookahead(file, key)`, `seedLookahead(host, file?)`, `saveLookahead(host, file?, cap?)` and `useLookaheadCache(file?)`. `src/parse/sentence-parser.ts` exports `LookaheadHost` (`{ strategy, tokens }`), `lookaheadHost(parser)`, `whenSentenceParserBuilt(hook)`, and `parseSentenceTokens(input, parser?)`. The strategy gained `grammarKeyMaterial(tokens)`, `learnedStates()`, `exportDFAs()` and `seedDFAs(saved)`; `src/parse/allstar/dfa.ts` is unchanged.
- **The lookahead cache measured (C1), load 2 to 3:** the file is 21.8 MB (64 DFAs, 923 states, of which 496 accept states saved without configs); a seed takes about 140 ms (read 114 ms, key 11 ms, seed 12 ms), and a save at exit 181 ms. A fresh process's first pass over the doc texts: 3.71 s cold, 0.99 s seeded, 0.36 s for a second pass in the same process. A seeded process learned no state on the doc texts, so it saved nothing. A seeded `find` worker would start faster by the same 2.7 s, if `find` opted in.
- The test runner packs files whose imports reach `src/parse/sentence-parser.ts` into the first shards; a test file over 5 s needs a row in `scripts/lib/test-cost-allow.tsv` naming what it covers (`docs/meta/testing.md`).

- **The lookahead fix (phase 2):** `removeState` (`src/parse/allstar/atn.ts:641`) splices states out of `atn.states`, so a state's `stateNumber` is not its place and later states reuse numbers (15892 states, 13389 numbers). A `SavedState` config now names its ATN states by their place in `atn.states`, and `grammarKeyMaterial` names states and targets by place too; `lookahead-cache.ts` has `VERSION = 2`. Before the fix a seeded parser that missed rebuilt configs from the wrong states and rejected variant texts a cold one reads (7049 variants against 7070). After it, the variant corpus seeded from an empty file and seeded again from the file that run saved each equal the cold one (7070, byte for byte). The test now saves after the first half of the texts and parses the rest seeded, so it misses (24.7 s at load 12, its row in `scripts/lib/test-cost-allow.tsv` says so).
- **Phase times of a `--variants` run, seeded, load 4.8** (`tmp/scratch/rt-phases.ts`, `--cold` for no seed): imports 0.48 s, `buildExampleIndex` 3.45 s, the rest of `corpus` 0.44 s, doc trips (`tripEntry` × 2473) 8.13 s, a `parseExample` pass 0.70 s, `slotDomains` 0.73 s, the originals' glosses 0.11 s, `exampleVariants` over every entry 5.60 s, variant trips (× 7070) 12.46 s, `sameAsOriginal` 0.19 s.
- **What a trip depends on:** `buildExampleIndex` gives 2473 distinct texts, each one that parses (so `corpus().unparsed` is empty today); the variant corpus has 7070 distinct texts. The trip-reading modules read files only in `default-tables.ts` (the three lexicon CSVs), `llm-examples.ts` (the pages, `buildExampleIndex`) and `gloss-doc-misses.ts` (`spellDocMisses`, no trip). The import closure of `src/round-trip/{corpus,round-trip,variants}.ts` and `src/parse/default-tables.ts` is 344 files, none blind (`tmp/scratch/rt-closure.ts`); `ratchet-files.ts` and the ratchet data are outside it. No commit of the last 300 changed `data/` without `src/`, so hashing the whole `data/` tree (`KeyUnit.trees`) costs no real miss.
- **Serving a trip:** a fresh trip's first field is `source` in every branch of `tripEntry` and `roundTrip`, so `{ source, ...stored }` gives the same key order for `JSON.stringify`; the `unsettled` branch can set `detail: undefined`, which JSON drops, so omit it there for a deep-equal served trip. `error` is non-enumerable (`keepError`) and not stored: `--detail`, `--all-gaps` and `--prefer` run with no cache.
- **A design that fits the phase times:** one cache file per mode (`named()`, so a `--check` run does not drop the variant run's entries); sections by text: the turn (read, or the `TurnRejected` message), the trip less `source`, an original's gloss (or rejected), a candidate's verdict (kept with its gloss, or not), and `sameAsOriginal`'s verdict by original and variant; corpus and variant entries whose `readings` and `meanings` are computed only when read (a served trip never reads them), the per-process memo keyed by tables and cache. `buildExampleIndex` and the candidate texts (`placedWords`, `slotDomains`) still parse, about 5 s seeded; caching candidates by text and a hash of the slot domains would save most of it. `scripts/lib/page-cache.ts` (`PageCache`, `closureCode`, `treeKey`, used by `lint-ageben-docs.ts`) is a precedent for an atomic, keyed cache file.

## Decisions settled

- **The file, not a cheaper miss path** (autonomous, code shape): a warm pass is a tenth of a cold one (3.7 s against 0.34 s), and a cheaper config key would cut only the key strings of the miss path, not the closures, so the file gives most of the gain.
- **Opt-in** (autonomous, code shape): a process uses the lookahead cache only by calling `useLookaheadCache()` from the Node-only module. `scripts/round-trip.ts` calls it (C2) and the after dump of D9 imports it; `scripts/grammar-check.ts` never does, since an ambiguity is reported only on the miss path, the first time a sentence reaches it, and a seeded parser would hide it. Test shards, `find` workers and other build jobs are a follow-up.
- **The key** (autonomous, following the story): a sha256 over the ATN (each state's number, type, rule, decision and transitions, with each atom's token type index), the decision states, and the parser's token vocabulary (each type's name, index and category matches, and EOF). Each DFA in the file is stored under its decision and predicate string, which is how the predicate sets enter: a DFA depends on the ATN and the predicate values only, so gate code and each decision's lookahead mode are not hashed.
- **When a process saves** (autonomous, code shape): at exit, synchronously, when it learned a state (`learnedStates() > 0`); through `writeAtomic` (`scripts/lib/write-atomic.ts`, a temporary file then a rename); no save past 64 MiB, three times the doc corpus's file.
- **Lazy seed** (autonomous, code shape): a full rebuild of the 1.35 million saved configs took 2.2 s, most of a cold pass, so accept states are saved without configs (no prediction reads them), a seeded state builds its configs on its first miss, and a seeded DFA's states join its state map when the DFA first learns a state. Exports walk each DFA from its start.
- **Test cost row** (autonomous, following `docs/meta/testing.md#test-cost`): `src/parse/lookahead-cache.test.ts` runs about 8 s, since D3 parses every doc example cold and seeded and D5 races two real processes; it has a row in `scripts/lib/test-cost-allow.tsv`.
- **The lookahead fix** (autonomous, a bug in a closed file, fixed there): configs name ATN states by their place in `atn.states`, since state numbers repeat; the file's version went to 2 so a file of the old shape is ignored. The cold parser's own config key (`getATNConfigKey`, `src/parse/allstar/dfa.ts:75`) also uses the repeating numbers; that is upstream behaviour the story leaves as it is (a follow-up), and a seeded parser repeats what the parser that learned the file would predict.
