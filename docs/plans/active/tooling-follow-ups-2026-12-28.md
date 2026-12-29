# Handoff: tooling-follow-ups-2026-12-28

**Status:** IN PROGRESS, 2026-12-28, phase 1 done (C1 and C2).
**Landable cut:** C2: D1, D2, D3, D4, D5 and D6 hold through it.

## Work map

- D1, D2, D3 (Part 1): C1, done
- D4, D5, D6 (Part 2): C2, done
- D7, D8, D9 (Part 3): C3, C4 and C5, open
- D10, D11, D12 (Part 4): C6, open
- D13 (`npm test`), D14 (`verify -- --changed`): C6's end, by the full `verify`

- C1 (D1, D2, D3): landable. The token report and the retro pack.
- C2 (D4, D5, D6): landable. The hooks.
- C3 (D7, D8): landable. `verify`: `--wait` says when the baseline is older than the wait, and a stopped run stops its children.
- C4 (D7, D8, D9): landable. The release entry, the full check's closed pipe, the table-sources help, a throw in the truth check.
- C5 (D7, D8): landable. The claims' sentence checks beside the parts, timed with no pass kept.
- C6 (D10, D11, D12, D13, D14): landable. Paid results folded, the role letter's test, the shares' tests, `move-decl`'s imports.

Forecast: 2 phases, the story's size.

## Done items that hold

- D1, D2, D3: phase 1, C1's commit; `--agent phase-owner --gaps 2` was tried on a real driver-run story too
- D4, D5, D6: phase 1, C2's commit; its dropped items are in the story's `## Dropped`

## Closed files

- `runner/src/lib/token-report-parse.ts`, `runner/src/lib/token-report-clusters.ts`, `runner/src/lib/token-report-story.ts`, `runner/src/lib/token-report-retro.ts`, `runner/src/lib/retro-view-end.ts`, `runner/src/lib/retro-pack.ts`, `runner/src/lib/backlog-sizes.ts`, `runner/src/token-report.mjs` and their tests
- `runner/src/hooks/deny-stdin-read.mjs`, `runner/src/hooks/guard-long-output.mjs`, `runner/src/hooks/grant-run-queue.mjs`, `runner/src/hooks/project-rules.mjs`, `scripts/hooks/deny-baseline-wait.mjs` and their tests

## Clusters left

1. C3 (D7, D8), first in Part 3 as the story asks: `scripts/verify.ts` (`exec` at 289, `runTestJob` at 651, `--wait` in `main` at 932, `start` at 1056), `scripts/lib/verify.ts` (`baselineLine` at 329, `waitLines` at 357), `scripts/verify.test.ts`, `scripts/lib/verify.test.ts`
2. C4 (D7, D8, D9): `scripts/release.ts` (entry at 209), `scripts/release.test.ts`, `scripts/full-check.ts` (`runAndKeep`), `scripts/lint-table-sources.ts` (`summary`), `scripts/lib/truth-check-run.ts` (`runPairs`), `scripts/lib/truth-check-shard.ts` (`answerShare`, `inShares`), `scripts/truth-check.ts` (89), `scripts/lib/truth-check-run.test.ts`
3. C5 (D7, D8): `scripts/claims.ts` (90), `scripts/lib/claims-shard.ts`, `scripts/lib/claims-run.ts` (`checkSentences` at 139) and their tests
4. C6 (D10, D11, D12, D13, D14): `runner/src/fold-run-state.ts`, `runner/src/lib/project-settings.ts` (`worktrees`, 153), `runner/docs/project-settings.md` (95), `.runner/project.json`, `scripts/lib/design-search/sweep.test.ts`, `scripts/lib/engine-diff-shard.ts`, `scripts/lib/forms-drill-shard.ts`, `scripts/move-decl.ts` (366 to 460, 893) and their tests

## Open files

None.

## Facts

- `--wait`: `start` takes the shared heavy lock before `main`, so the time the wait began must be taken before `holdHeavyLock`. A saved baseline holds `saved` (ISO). With no build running, a baseline older than the wait is the normal case, so say it only when the wait blocked on a build that saved nothing. A `--reuse` that finds the baseline current saves it again with `reusedFrom`; check that before calling it old.
- `verify`'s children: `exec` and `runTestJob` spawn with no signal passed on; `runSnapshot` (`scripts/lib/verify-snapshot.ts`, 62 and about 227) does it with `SIGNALS = { SIGINT: 2, SIGTERM: 15, SIGHUP: 1 }`, `child.kill(signal)`, and exit 128 + the number. `--help`'s exits 130 and 143 name `--snapshot` alone today.
- `forkJob<T>(entry: string, job: unknown, what: string, sent?: () => void): Promise<T>` (`scripts/lib/shares.ts`): a fork's first message is its answer; one that ends first rejects and stops the others. `startShards(jobs: number): Shards` and `startDrillShards(jobs: number, all: boolean | undefined): { workers: SetWorker[]; close(): void }` fork their own file, load the tables or the drill's context, and `close` kills each child.
- The truth check: `Ask` is `(said, asked) => Promise<Reply>`, `Reply` holds `{ verdict, left }`; `keeping` keeps each reply, so an error sent back from a share must not pass through it as one. `inShares` runs the check once with stand-in replies to list its questions, then again on the real ones.
- The claims: `claimsInParts` runs one part in this process, so the sentences need a fork of their own (`checkSentences` is synchronous, about 9 s of one processor). `BUILD_NO_CACHE=1 CLAIMS_NO_CACHE=1 npm run build` times both jobs.
- Paid results, *never cleaned*, are in `tmp/state/llm-eval/`, `tmp/state/fresh-reader/`, `tmp/state/english-helper-eval/`, and the guess test's `tmp/state/guess-test/`. Their `results.jsonl` and `replies.jsonl` are appended to in each checkout, so a fold must join the lines (`mergeJsonl`) and never copy one file over the other. A run that was cut folds too, so this is no part of `--caches`.
- `sweep.test.ts`: *places a traded role letter* must check the word that differs between `p.witness` and `p.text`; then change `set === "form.roleLetter"` in `sweep.ts` to a name no set has, and see it fail.
- `move-decl`: `hiddenImports` copies an import whole (`addHiddenImports`), and `dropUnusedHidden` drops it from FROM only when none of its names is used; each side is to keep the names it reads.
- `verify -- --changed` runs `runner-script-names.test.ts`, which fails when code the runner reaches imports a module that names `"main"`: import nothing from the token report into the runner's own modules.
- `lostCheck` (C2), once merged, refuses `npm test … | tail` or `lint:… ;` before a commit or a `verify`: join them with `&&`.
- The grant guard of the main checkout, not yet this branch's, refuses a Bash call in this worktree that quotes a grant's words: edit such a file with Edit or Write.

## Decisions settled

- The rule on a chained `verify -- --wait` is a file of the project's (`scripts/hooks/deny-baseline-wait.mjs`, under `hooks.bash`), since the runner's hooks name nothing of this project. Autonomous, code shape.
- `lostCheck` reads the names of the `quick` and `full` checks from the settings (`checkScripts` in `project-rules.mjs`), for the same reason. Autonomous, code shape.
- A substitution in a pipe's stage stays refused beside a heredoc, since zsh gives it the shell's stdin (probe in the story's `## Dropped`). Autonomous, following the design.
- The folders of paid results are to be a setting of the project's, which the runner's fold reads. Autonomous, code shape.
