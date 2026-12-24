---
{
  "epic": "follow-ups.md",
  "after": [
    "summaries-drop-cues"
  ],
  "related": [],
  "effort": "high",
  "size": 2,
  "defer_until": null,
  "cloud": true,
  "areas": [
    "tooling",
    "workflow"
  ],
  "kind": "tooling",
  "audit": "review"
}
---
Fixes 21 follow-ups in the checks, the test runner, other scripts and the procedure notes, Part 1 first: its first item is urgent, since the scoped check passes a change that breaks a test.

*Its items are quoted as they were found: phase 1 [checks each one](../../meta/procedures/conducting.md#check-items) before its work map.*

It waits on `summaries-drop-cues`, which edits `scripts/grammar-sets.ts`. `recall-check-back-on` and `run-background-waits` also plan edits to `conducting.md` and `phase-owner.md`; they have no priority, so this story does not wait on them, and the one built second rebases.

Five items of Parts 2 and 4 quote an optimization tip, and four of them give a *Needs-user reason*: the user's review of this story is where each is taken or left out.

Parts, in order: Part 1, What the scoped check and `grammar-sets` miss; Part 2, Test runs, their logs and their records; Part 3, Other scripts; Part 4, Procedure pages and notes.

## Part 1: What the scoped check and `grammar-sets` miss

**Items:**

- 2026-12-23 (`forms-follow-ups-2026-12-23`, phase 1): **urgent:** the scoped check passes a change that breaks a test. `npm run verify -- --changed` passed a change of `src/forms/word.peggy` and `src/forms/word-shape-fns.ts` (123 test files run) that broke `src/forms/word-shape.test.ts` (*lays a rule's rows over a word by its rows*), and only the full `verify` failed on it. Check why the scoped check does not select that test, or does not say it left it out, for a change to the word grammar or its shape functions.
- 2026-12-24 (`point-back-hooks-all`, phase 1): `npm run grammar-sets -- --write` leaves the `HookedJoinHook` block of `src/forms/word.peggy` stale when the same run changes the hook sets: the block is written from the generated sets as they were before the run, so it takes a second `--write`, and the plain check right after the first one did not run in the phase, so the full `verify` was what found it (`lint:form-literals`, `src/forms/word.peggy:705`). Write the word grammar's blocks from the sets the run has just computed, or in a second step after they are written.
- 2026-12-24 (`point-back-hooks-all`, phase 1): `npm run grammar-sets -- --write` leaves the `HookedJoinHook` block of `src/forms/word.peggy` stale when the same run takes in a new hook of `data/closed-words.csv`. The block (`src/forms/word-blocks.ts`) is written from the form inventory loaded when the run starts, before the run writes `src/grammar/data-forms.generated.ts`, so a second `--write` changes it again (three hooks added: the same alternatives in another order), and a full `verify` fails on it at `lint:form-literals`. Write the block from the sets the run has just computed, or in a second step.

**Files:** `src/forms/word.peggy`, `src/forms/word-shape-fns.ts`, `src/forms/word-shape.test.ts`, `src/forms/word-blocks.ts`, `src/grammar/data-forms.generated.ts`, `data/closed-words.csv`

## Part 2: Test runs, their logs and their records

**Items:**

- 2026-12-23 (optimization-refill-2026-12-23, tips `tips-from_summaries-rehome-intermediate-1.md` sketch 2): a failed run's log is lost at the next run: `scripts/test.mjs` writes `tmp/logs/test-last.log` and `scripts/verify.ts` `tmp/logs/verify-last.log` whatever the result, so a rerun that passes overwrites the only record of the failure, and only a sentence in `.claude/agents/phase-owner.md` asks for a copy first. Have both also save a failing run's log under a second name that a passing run leaves alone; and when a run has many new test keys, have `verify` print the first failure's error text, or say that the log holds none. Needs-user reason: "it changes the default output and files of verify and npm test, which is none of the Unattended kinds".
- 2026-12-23 (optimization-refill-2026-12-23, tips `tips-from_forms-vowel-series-codes.md` sketch 4): `npm test -- FILE` with a path that is not on disk waits for a test slot, then crashes with an `ENOENT` stack trace from `readImportGraph` in `scripts/lib/test-imports.ts`, naming only the first missing file: `expandTestArgs` in `scripts/lib/test-files.ts` passes such a path on "for the runner to report". Refuse the run in `scripts/test.mjs` before `holdTestSlot`, listing every missing path and, for each, the test files with a like name, with a test. Needs-user reason: "it changes what an existing script does by default, which the Unattended kinds do not include".
- 2026-12-23 (retro of hygiene-split-cli-tests.md): `npm test -- FILE… --test-reporter=tap` prints no test results: a passing shard's line reads `?/? passed` and node's report is dropped, though `--help` offers `tap` and `dot`. `count` in `scripts/test.mjs` (line 317) reads its totals only from the `ℹ` lines that `spec` prints. For a named reporter, pass its output through, or read its totals and name the log that holds it.
- 2026-12-23 (retro of hygiene-split-cli-tests.md): `npm run -s test-doc-reads` lists seven test files with no current record in `scripts/lib/test-doc-reads.json`, none of them changed by that story: `scripts/hooks/deny-run-queue.test.ts`, `scripts/hooks/grant-run-queue.test.ts`, `scripts/lib/mem-guard-log.test.ts`, `scripts/lib/run-queue-grant.test.ts`, `scripts/lib/runner-lock.test.ts`, `scripts/lib/runner-status.test.ts` and `scripts/runner-ui-done.test.ts`. Record them with `npm run test-doc-reads -- --write FILE…`.
- 2026-12-23 (`build-jobs-seed-lookahead`, phase 1): `npm run build-job-reads` lists 11 build jobs with no current record in `scripts/lib/build-job-reads.json`, none of them changed by that story, so the build never skips them: `tsc runner-ui`, `lint md balance`, `lint form literals`, `lint cheat sheets`, `lint table sources`, `cheat sheet blocks`, `page readers`, `grammar exceptions`, `unassigned rows`, `lint ageben` and `round-trip variants`. Record them with `npm run build-job-reads -- --write LABEL…`.
- 2026-12-23 (retro of build-jobs-seed-lookahead.md): `scanImports` in `scripts/lib/test-imports.ts` (line 34) tests `DYNAMIC` on a module's whole text, comments included, so a comment that writes `import(` before anything but a string literal marks the module as holding an `import()` it cannot follow, and every build job or test whose imports reach it is never cached. A doc comment of `importsOf` in `scripts/lib/deps.ts` did this to `grammar rows`, `lint typed` and `page readers`; the story reworded the comment and left the scan. Leave comments out of the scan, with a case in `scripts/lib/test-imports.test.ts`.

**Files:** `scripts/test.mjs`, `scripts/verify.ts`, `scripts/lib/test-files.ts`, `scripts/lib/test-imports.ts`, `scripts/lib/test-imports.test.ts`, `scripts/lib/deps.ts`, `scripts/lib/test-doc-reads.json`, `scripts/lib/build-job-reads.json`, `.claude/agents/phase-owner.md`

## Part 3: Other scripts

**Items:**

- 2026-12-23 (`runner-follow-ups-2026-12-23`, phase 1): `npm run -s run-queue -- --status | head -20` ends with an unhandled `write EPIPE` and Node's stack trace once `head` closes the pipe, from a `console.log` in `main` of `scripts/run-queue.ts`, so a caller that reads the first lines gets about 25 lines of trace after them. End quietly when stdout closes early.
- 2026-12-23 (retro of hygiene-small-smells-2.md): `checkoutsMemory` in `scripts/lib/live-locks.ts` (line 81) guards against a `NaN` age that cannot occur: `latestSample` in `scripts/lib/machine-load.ts` passes every sample through `asSample`, which throws on a time that does not parse. Drop the `Number.isNaN(age)` test and its comment, keeping `age > SAMPLE_FRESH_MS`.
- 2026-12-23 (retro of summaries-flip.md): `npm run grammar-rows -- --summary-only` (with `--by-section`) can only report 0 pairs now: the cite check fails a quote that only an agent summary holds, on any page. Drop both flags from `scripts/grammar-rows.ts`, their report from `scripts/lib/grammar-rows-own-text.ts`, `summaryOnlyPairs` in `src/grammar/summary-only.ts` with the parts only it uses, their tests, and the flag's bullet in `docs/meta/grammar-tables.md` (line 273).
- 2026-12-24 (retro of argument-sides.md): `src/agent/permissions/fixtures/log.txt` holds Ageben that `src/agent/permissions/cli.test.ts` reads, but `retie-docs` respells fixtures only under `src/interpret/fixtures/` and `src/spec/fixtures/` (`fixtureDir` and `specFixtureDir` in `scripts/lib/retie-inputs.ts`), so a retie that moves one of its roots leaves the file as it was. Its header says it is in the solver fixture's line format: walk its folder too, or move its lines into the test.
- 2026-12-24 (retro of kin-numbers-closeness.md): the *Cluster growth* section of `token-report` leaves a span out of the mean ratio only when its context fell overall, so a compaction inside a span that still ends higher is counted as small growth: C2 of phase 2 shows growth 31k and ratio 0.2, though its context went from 49k to about 367k and, after the compaction, from 37k to 80k. `sessionGrowth` and `ratioOf` in `scripts/lib/token-report-clusters.ts` should sum the growth on both sides of a compaction, or give such a span no ratio.

**Files:** `scripts/run-queue.ts`, `scripts/lib/live-locks.ts`, `scripts/lib/machine-load.ts`, `scripts/grammar-rows.ts`, `scripts/lib/grammar-rows-own-text.ts`, `src/grammar/summary-only.ts`, `docs/meta/grammar-tables.md`, `scripts/lib/retie-inputs.ts`, `src/agent/permissions/fixtures/log.txt`, `src/agent/permissions/cli.test.ts`, `scripts/lib/token-report-clusters.ts`

## Part 4: Procedure pages and notes

**Items:**

- 2026-12-23 (`hygiene-refill-2026-12-23`, session build): `docs/meta/procedures/session-builds.md` says a session build does everything the runner does for a story, but no step of its *Building* or *Landing* starts the auditor, which the runner starts on a refill's new stories (`queues.md#the-loop` step 6), and `.claude/agents/auditor.md` says it is started by `npm run run-queue` and for no other work. So the `auto` stories of a refill built in session land with no audit and no priority. Add the audit as a step before `--land` for a refill story, and name the session build in the agent's description, or say on the page that such stories wait for the user.
- 2026-12-23 (optimization-refill-2026-12-23, tips `tips-from_fragment-tags-same-form-pass.md` sketch 1): leaves that make only a change one tool writes and checks (fragment tags by `npm run forms -- --tag-fragments --apply`) each run `verify -- --changed`, though the owner's check after the merge covers them all: seven at once took about 6 minutes each and found nothing. Say in `docs/meta/procedures/conducting.md#running-with-subagents`, step 2, that the prompt of such a leaf says *no `verify -- --changed`* and names the quick check in its place (the diff is empty once the tags are stripped), and that the owner's next check covers them: the full `verify` when it comes next, else one `verify -- --since <the commit before the merge>`. Needs-user reason: "it skips a check in the leaves. An error would surface only after the merge, where the owner must trace it to a leaf".
- 2026-12-23 (optimization-refill-2026-12-23, tips `tips-from_wizard-place-query.md` sketch 2): *Fix it instead* in `docs/meta/procedures/backlog.md#follow-ups` does not say what holds once the phase's full `verify` has started, so an owner stopped its own to try a small fix outside the story, lost its place in the heavy-slot queue and took the fix back (about 5.5 critical-path minutes). Add there: decide it before the phase's full `verify` starts; once that runs or waits, a fault the story did not cause is an item. In `.claude/agents/phase-owner.md`, *Check a cluster scoped*, add "and settle there which noticed faults you fix" to the sentence that puts every other edit before the full `verify`. A fault in the story's own work still stops the verify. Needs-user reason: "it narrows when a phase owner fixes a small fault, and the rule is on a procedure page that wins over the agent file".
- 2026-12-23 (optimization-refill-2026-12-23, tips `tips-from_realizer-new-member-walk.md` open question 1): the opportunity `heavy-slot-wait` in `docs/meta/optimization-ledger.md` is `done`, so it is never notified again, though its fix covers only a leaf's wait for the start baseline and retros still add runs where the owner's own `engine-diff` and full `verify` waited (15 retros, 144.7 critical-path minutes in all). Set its **Status:** back to `open`, saying in **Fix size:** what the merged fix leaves. The file gives no needs-user reason, since it is an open question; its recommendation: "(b), medium: this run's waits were the owner's own runs, which the merged fix does not touch."
- 2026-12-23 (optimization-refill-2026-12-23, session build): the S4 lens in `docs/backlog/epics/optimization.md`, `### The scouts`, tells the scout to delete a tips file in which no live `needs-user` sketch is left, as if `npm run optimize` had processed every file. Where it has not, the file still holds sketches and `## Ledger watch` lines that would be lost, so three refills in a row (2026-12-18, 2026-12-20, 2026-12-23) settled the same exception as a review-later decision. Add the condition to the lens: delete a file only when the applier has processed it too (its `optimization: trim` commit), and list each file kept for that reason in `S4.md` with the sketches already sorted.
- 2026-12-23 (retro of unused-results-signature-first.md): the Definition of Done of `letter-sheet-forms-memo.md` asks for its times "in the merge commit", but the runner writes that commit with a fixed message (`docs/meta/procedures/runs.md`), so no phase owner can meet it as written; the owner of `unused-results-signature-first.md` met the same line and put its counts in the cluster's commit. Say *the cluster's commit message* in the story.
- 2026-12-23 (retro of build-jobs-seed-lookahead.md): the refills of `optimization.md` keep writing a Definition of Done item that wants its times "in the merge commit" (`build-jobs-seed-lookahead.md`, `unused-results-signature-first.md`, `letter-sheet-forms-memo.md`), which no phase owner can meet, since the runner writes that commit with a fixed message (`docs/meta/procedures/runs.md`). Say in the `## Refill` or `## Kinds` section of `docs/backlog/epics/optimization.md` that a story asks for its figures in the cluster's commit message.

**Files:** `docs/meta/procedures/session-builds.md`, `.claude/agents/auditor.md`, `docs/meta/procedures/conducting.md`, `docs/meta/procedures/backlog.md`, `.claude/agents/phase-owner.md`, `docs/meta/optimization-ledger.md`, `docs/backlog/epics/optimization.md`, `letter-sheet-forms-memo.md`

## Dropped

- 2026-12-23 (retro of unused-results-signature-first.md), Part 4: `letter-sheet-forms-memo.md` is done (`836232028`), so its Definition of Done is no longer read; the general rule goes into `optimization.md` with the next item.

## Definition of Done

- Part 1: every item is fixed, or listed under `## Dropped` with its reason
- Part 1: a test shows that a change of `src/forms/word.peggy` or `src/forms/word-shape-fns.ts` makes the scoped check run `src/forms/word-shape.test.ts`, or say that it left it out
- Part 1: a test shows that one `npm run grammar-sets -- --write` after a new hook leaves nothing for a second to change
- Part 2: every item is fixed, or listed under `## Dropped` with its reason
- Part 2: each fix of a script has a test that shows it, and `npm test -- scripts/lib/test-files.test.ts scripts/lib/test-imports.test.ts scripts/verify.test.ts` passes
- Part 2: `npm run -s test-doc-reads` and `npm run -s build-job-reads` list none of the files and jobs the items name
- Part 3: every item is fixed, or listed under `## Dropped` with its reason
- Part 3: each fix of a script has a test that shows it, and `npm test -- scripts/run-queue.test.ts scripts/lib/token-report-clusters.test.ts src/agent/permissions/cli.test.ts` passes
- Part 3: `npm run -s typecheck` passes
- Part 4: every item is fixed, or listed under `## Dropped` with its reason
- Part 4: `npm test -- scripts/backlog.test.ts` passes
- `npm run verify -- --changed`
