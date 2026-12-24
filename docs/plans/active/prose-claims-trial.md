# prose-claims-trial

**Status:** IN PROGRESS, 2026-12-24, phase 1 (preflight).

**Landable cut:** none (no cluster is committed yet)

## Work map

The trial's sentences by the story's phrase list, counted with `proseSentences` (`src/lint/grammar-absolutes.ts`) and a backticked form: 161 on 74 stage pages (51 beginner, 92 intermediate, 18 advanced), plus the `e`-join sentence of `sentence-linkers.md#continue-x-overview`.

- D1 (types, literals, type test): C1, open
- D2 (words job in the build, solver claims in `npm test`, failure print): C1 and C3, open
- D3 (what an edit reruns): C2, open
- D4 (every word of a sample, outside the build): C2, open
- D5 (the job's time): C2, then checked again at C7, open
- D6 (whole sentences): C1, open
- D7 (no empty pass): C1, open
- D8 (named forms, a group for a group): C1, open
- D9 (a respelling respells the frames): C3, open
- D10 (`--claims` list): C3, open
- D11 (every sentence claimed): C4, C5 and C6, open
- D12 (false claims fixed or `pending`): C1 for the mark, C4, C5 and C6 for the claims, open
- D13 (Topic, Sentence linkers, `choiceJoinOpens`): C5, open
- D14 (`grammar-tables.md`, `grammar-docs.md`): C7, open
- D15 (the idea `prose-claims-everywhere.md`): C7, open
- D16 (`engine-diff -- --diff`): C7, open
- D17 (`npm run build`): C7, open
- D18 (`verify -- --since origin/main`): C7, open

- C1 (D1, D2, D6, D7, D8, D12): landable. The claim type, the words a fill tries and their kinds, the runner with its checks.
- C2 (D3, D4, D5): landable. The words job, its cache of passes, the test of every word.
- C3 (D2, D9, D10): landable. The quotes in `grammar rows`, the `--claims` list, the respelling test, the solver's claims in `npm test`.
- C4 (D11, D12): landable. The claims of the beginner pages, with the wording of the false ones.
- C5 (D11, D12, D13): landable. The claims of the intermediate pages, Topic, Sentence linkers and the message of `choiceJoinOpens` with them.
- C6 (D11, D12): landable. The claims of the advanced pages.
- C7 (D5, D14, D15, D16, D17, D18): landable. The meta docs, the idea, the measured times, the last checks.

Forecast: 3 phases, the story's size: C1 to C3 in the first, C4 and part of C5 in the second, the rest in the third.

## Done items that hold

None yet.

## Closed files

None yet.

## Clusters left

1. C1 (D1, D2, D6, D7, D8, D12): `src/grammar/types.ts`, a claims module and a word pool beside `src/grammar/check.ts`, `src/lint/grammar-literals.ts`, `src/parse/slot-match.ts` (read)
2. C2 (D3, D4, D5): the job's script, `scripts/lib/build-jobs.ts`, `scripts/lib/build-job-reads.json`
3. C3 (D2, D9, D10): `scripts/grammar-rows.ts`, `src/lint/grammar-absolutes.ts`, a solver test
4. C4 (D11, D12): the grammar files that judge the beginner pages, and those pages
5. C5 (D11, D12, D13): the same for the intermediate pages, `src/grammar/dependents/linkers.ts`
6. C6 (D11, D12): the same for the advanced pages
7. C7 (D5, D14, D15, D16, D17, D18): `docs/meta/grammar-tables.md`, `docs/meta/grammar-docs.md`, `docs/backlog/ideas/prose-claims-everywhere.md`

## Open files

None.

## Facts

- Approach check: preflight, a work list of one recipe (a claim per sentence): kept, since the claims are data the story's one general mechanism runs, and trying them one sentence at a time is what the user asked for.
- The build's slowest job is `test` (157.6 s, alone after the others) and among the jobs side by side `round-trip variants` (104.7 s), from the main checkout's `tmp/logs/build-last.log`.

## Decisions settled

- **Where a claim lives** (autonomous, code shape): in the grammar file whose rows cite its page's section, so one file holds what is said of a section.
- **What a pass is keyed by** (autonomous, code shape): the claim, the kinds it tried and the parser's own sources, never the lexicon files whole, so a new root of a kind already tried reruns nothing.
- **`pending`** (autonomous, code shape): an optional reason on each kind of claim that runs. A pending claim that comes true fails.
- **The trial's sentences** (autonomous): the story's phrases, matched outside inline code, in a prose sentence with a backticked form; the count moved from 159 to 161 with the pages.

None is the user's.
