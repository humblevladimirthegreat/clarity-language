# claims-not-follow: handoff

**Status:** IN PROGRESS, 2026-12-27, phase 2: C4 done.
**Landable cut:** C4: D1, D2, D3, D4, D5, D6, D7, D8 and D9 hold through it.

## Work map

- D1 (a claim says that a sentence does not follow, with its answer and its guard): C1. Holds.
- D2 (a test for each way such a claim fails): C1. Holds.
- D3 (the reading covers the kind, with a test): C1. Holds.
- D4 (each `untestable` reason that says only what does not follow): C2. Holds.
- D5 (`--claims` lists the rule sentences): C3. Holds.
- D6 (a page listed as claimed, and the build's failure on it): C3. Holds.
- D7 (the solver's passes: the tests): C4. Holds.
- D8 (parts beside each other, more claims make more parts, the time of each): C4. Holds.
- D9 (`grammar-tables.md#claims` and `grammar-docs.md`): C3 and C4. Holds.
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
- D7: phase 2; `scripts/lib/claims-run.test.ts` (*a claim of the solver keeps its pass until it, or what the solver is built from, changes*).
- D8: phase 2; `scripts/lib/claims-shard.test.ts` (*more claims make more parts …*), and the times under **Facts**.

## Closed files

- `src/grammar/claims.ts`, `src/grammar/claims.test.ts`, `src/grammar/claim-reading.ts`, `src/grammar/claim-reading.test.ts`, `src/grammar/types.ts`, `src/grammar/word-groups.ts`
- `src/lint/claim-sentences.ts`, `src/lint/grammar-absolutes.ts`
- `scripts/grammar-rows.ts`, `scripts/lib/grammar-rows-claims.ts`, `scripts/lib/grammar-rows-claims.test.ts`
- `docs/meta/grammar-docs.md`
- the claims of every file under `src/grammar/`, and `data/claim-stamps.csv`

## Clusters left

1. C5 (D10, D11, D12): `npm run engine-diff -- --diff`, the full verify, the landing.

## Open files

None.

## Facts

- The kind: `{ given: string; notFollows: string; answer: "unknown" | "no"; yesFrom: string; unanswered? } & ({ given: Frame } | { notFollows: Frame })`. `isSolved` is true of it, so it runs with the solver's claims, and it asks the solver twice a word.
- The run's parts in `scripts/lib/claims-run.ts`: `runClaims(claims, by: Answerer, words: string, before: Passes["claims"], tryLeft: TryClaims = inTurn(by)): Promise<ClaimsRun>`; `type TryClaims = (left: readonly LeftClaim[]) => Promise<ClaimRun[]>`; `type Answerer = { takes; run; inputs; key: string }`; `byParser(options, engine, key)`; `builtFrom(entries, root, files): string`; `rowsKey(files): string`.
- In `scripts/lib/shares.ts`: `dealShares<T>(items, n): T[][]`, `mergeShares<T>(shares): T[]`, `forkJob<T>(entry: string, job: unknown, what: string): Promise<T>`.
- The time of each part with no pass kept, in a build with nothing cached and another story's tests beside it (2026-12-27): the parser's 360 claims in one part, 75.2 s; the solver's 124 in three parts, 136.4, 139.9 and 143.8 s. The build's slowest other job, `docs:publish`, took 156.8 s, and the jobs before `test` peaked at 14.6 GB.
- With less beside it, the parser's 360 took 30.1 s in one part, and 7.4, 14.7 and 16.5 s in three (`--jobs 3`).
- The parts are `SPLIT` and `partsFor` in `scripts/lib/claims-shard.ts`: one for each 400 claims of the parser, at most 2, and one for each 50 of the solver, at most 4. The solver's outgrow their 4 parts at about 200 claims: the idea `solver-claims-cost.md`.
- `--claims` lists 672 rule sentences, 599 of them with no claim and no `noise` verdict: 219 Beginner, 309 Intermediate, 71 Advanced. No page is listed as claimed yet: the stories after this one list theirs.
- A question of a claim is asked as the statement's own turn (`asker: { turn: 0 }`), so *you* and *we* are the same people in both.

## Decisions settled

- The number of parts follows from the claims left, up to a limit set by memory, and past it each part takes more claims (autonomous, code shape). Parts that wait for a free process would end later: five parts on four processes take two turns.
- The parent finds each claim's words and sends them with it (autonomous, code shape): a fork then holds 0.65 GB, not 1.0, and a third of the claims took 65 s of CPU, not 88.
- How the sixth kind is written (autonomous, code shape): `given`, `notFollows`, `answer` and `yesFrom`. One kind with an `answer` field, not two kinds, since everything but the expected word is the same.
- An *unknown* from a text the solver read only in part breaks the claim (autonomous, code shape). `yesFrom` shows that the question is read, and nothing else would show that what is said is.
- `unanswered` excuses a word the solver can't answer for, never one it answers against the sentence (autonomous): *yes*, *both*, or *no* where the claim means *unknown*.
- The gap may stand in `notFollows` alone, and a gap that stands twice takes the same word (autonomous, code shape): *claims nothing about any other individual* needs the first, and *for that one clause* the second.
- The claimed pages are `claimedPages` of a grammar file, and `grammar-rows -- --check` fails on them (autonomous, code shape): the list sits beside the claims it speaks of.
- *Any other particular individual* is in `NO_GROUP` (autonomous): it takes in *I* and *you*, which are no names.
