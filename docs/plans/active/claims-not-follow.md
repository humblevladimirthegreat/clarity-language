# claims-not-follow: handoff

**Status:** IN PROGRESS, 2026-12-27, phase 1 done.
**Landable cut:** C3: D1, D2, D3, D4, D5, D6 and D9 hold through it.

## Work map

- D1 (a claim says that a sentence does not follow, with its answer and its guard): C1. Holds.
- D2 (a test for each way such a claim fails): C1. Holds.
- D3 (the reading covers the kind, with a test): C1. Holds.
- D4 (each `untestable` reason that says only what does not follow): C2. Holds.
- D5 (`--claims` lists the rule sentences): C3. Holds.
- D6 (a page listed as claimed, and the build's failure on it): C3. Holds.
- D7 (the solver's passes: the tests): C4. Open: the tests in `scripts/lib/claims-run.test.ts` show all of it for the parser's claims with a key given by hand, and none for the solver's key.
- D8 (parts beside each other, more claims make more parts, the time of each): C4. Open.
- D9 (`grammar-tables.md#claims` and `grammar-docs.md`): C3. Holds; C4 edits what `#claims-words` says of the two jobs.
- D10 (`engine-diff -- --diff`): C5. Open; no engine file changed so far, only `claims`, and `NO_GROUP` in the word groups.
- D11 (`npm run build`): C5. Open.
- D12 (`verify -- --since origin/main`): C5. Open.

- C1 (D1, D2, D3): landable.
- C2 (D4): landable.
- C3 (D5, D6, D9): landable.
- C4 (D7, D8): landable.
- C5 (D10, D11, D12): landable.

## Done items that hold

- D1, D2: phase 1; `src/grammar/claims.test.ts` (*a claim that a sentence does not follow …*) and `scripts/lib/claims-solver.test.ts`.
- D3: phase 1; `src/grammar/claim-reading.test.ts`.
- D4: phase 1; of the 18 reasons, 14 are claims and 4 say why the solver can't answer (`collectives.md#adjectives-g`, `permission-consent.md#say-words`, `try.md#trying`, `topic.md#topic-return`). Two readers compared them, and every difference is settled and stamped.
- D5, D6: phase 1; `scripts/lib/grammar-rows-claims.test.ts`.
- D9: phase 1; `docs/meta/grammar-tables.md#claims-not-follow` and `#claimed-pages`, `docs/meta/grammar-docs.md#rule-sentences`.

## Closed files

- `src/grammar/claims.ts`, `src/grammar/claims.test.ts`, `src/grammar/claim-reading.ts`, `src/grammar/claim-reading.test.ts`, `src/grammar/types.ts`, `src/grammar/word-groups.ts`
- `src/lint/claim-sentences.ts`, `src/lint/grammar-absolutes.ts`
- `scripts/grammar-rows.ts`, `scripts/lib/grammar-rows-claims.ts`, `scripts/lib/grammar-rows-claims.test.ts`
- `docs/meta/grammar-docs.md`
- the claims of every file under `src/grammar/`, and `data/claim-stamps.csv`

## Clusters left

1. C4 (D7, D8): `scripts/claims.ts`, `scripts/lib/claims-shard.ts`, `scripts/lib/claims-shard.test.ts`, `scripts/lib/claims-run.ts`, `scripts/lib/claims-run.test.ts`, `scripts/lib/claims-solver.ts`, `scripts/lib/claims-solver.test.ts`, `scripts/lib/build-jobs.ts` (the rows `claims` and `claims for the solver`, with their notes), `docs/meta/grammar-tables.md` (`#claims-words`).
   - The parts: `claimsInShares(claims, by, jobs, tryShare)` takes a fixed `jobs`, which the job's row sets to 2, and the parser's job runs in one process. Make the count follow from the claims left to try, so that more claims make more parts, for both jobs. Each process holds over 1 GB, so the parts that run at once need a limit, as the note above `word test` weighs it (the jobs before `test` peak at 12.1 GB). The epic adds about 1,100 claims.
   - The parser's run in shares needs a fork that builds `byParser` (now `claims-shard.ts` builds `bySolver` alone), and `checkSentences`, which runs after it in the parent, is part of its time.
   - The tests of D7, on the solver's own key (`solverBuiltFrom` in `scripts/claims.ts`, which is not exported): a changed claim runs alone, a changed page or prose of a grammar file runs none, a changed solver file runs them all. `builtFrom` reads from a `root` it is given, so a test can copy or fake one.
   - Put the time of each part with no pass kept under **Facts**.
2. C5 (D10, D11, D12), at the end of C4: `docs/backlog/epics/prose-claims.md` (its `#not-follow` says that the sentence on *almost never* stays `untestable`: asked with `zazozon vowurol hal.` it is answered *no*, and it is claimed; its table asks `zazozon ….` of the wish, and the claim asks `zazozon valom dorl zazozon ….`; its `#time` and `#sentences` hold old counts), `npm run engine-diff -- --diff`, the full verify, the landing.

## Open files

- `scripts/lib/claims-run.ts`: C4's; phase 1 added `claimedPages` to `SAID` alone.
- `scripts/lib/claims-run.test.ts`: C4's; the tests of D7.
- `scripts/lib/claims-solver.ts`, `scripts/lib/claims-solver.test.ts`: C4's, when the fork or the key needs them; the answers are done.
- `docs/meta/grammar-tables.md`: the two bullets of `#claims-words` on `npm run claims` and `--solver` (*two processes (`--jobs 2`)*, *1 to 2 minutes*).

## Facts

- The kind: `{ given: string; notFollows: string; answer: "unknown" | "no"; yesFrom: string; unanswered? } & ({ given: Frame } | { notFollows: Frame })`. `isSolved` is true of it, so it runs with the solver's claims, and it asks the solver twice a word.
- The run's parts in `scripts/lib/claims-run.ts`: `runClaims(claims, by: Answerer, words: string, before: Passes["claims"], tryLeft: TryClaims = inTurn(by)): Promise<ClaimsRun>`; `type TryClaims = (left: readonly LeftClaim[]) => Promise<ClaimRun[]>`; `type Answerer = { takes; run; inputs; key: string }`; `byParser(options, engine, key)`; `builtFrom(entries, root, files): string`; `rowsKey(files): string`.
- In `scripts/lib/shares.ts`: `dealShares<T>(items, n): T[][]`, `mergeShares<T>(shares): T[]`, `forkJob<T>(entry: string, job: unknown, what: string): Promise<T>`.
- With no pass kept: 360 claims of the parser on 74,110 words in 23.2 s, in one process; 121 of the solver on 20,143 words in 120.9 s, in two processes, beside other work. Three changed claims of the solver ran alone in 10.8 s.
- The build's slowest other job is `docs:publish`: 124.0 s in the full verify of phase 1's end, where both claims jobs kept every pass (4.7 s and 5.5 s).
- `--claims` lists 672 rule sentences, 599 of them with no claim and no `noise` verdict: 219 Beginner, 309 Intermediate, 71 Advanced. No page is listed as claimed yet: the stories after this one list theirs.
- A question of a claim is asked as the statement's own turn (`asker: { turn: 0 }`), so *you* and *we* are the same people in both.

## Decisions settled

- How the sixth kind is written (autonomous, code shape): `given`, `notFollows`, `answer` and `yesFrom`. One kind with an `answer` field, not two kinds, since everything but the expected word is the same.
- An *unknown* from a text the solver read only in part breaks the claim (autonomous, code shape). `yesFrom` shows that the question is read, and nothing else would show that what is said is.
- `unanswered` excuses a word the solver can't answer for, never one it answers against the sentence (autonomous): *yes*, *both*, or *no* where the claim means *unknown*.
- The gap may stand in `notFollows` alone, and a gap that stands twice takes the same word (autonomous, code shape): *claims nothing about any other individual* needs the first, and *for that one clause* the second.
- The claimed pages are `claimedPages` of a grammar file, and `grammar-rows -- --check` fails on them (autonomous, code shape): the list sits beside the claims it speaks of.
- *Any other particular individual* is in `NO_GROUP` (autonomous): it takes in *I* and *you*, which are no names.
