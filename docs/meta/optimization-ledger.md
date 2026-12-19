# Optimization ledger

This page records the optimizations applied to the workflow and the opportunities retros have found, as [the optimizations procedure](procedures/optimizations.md) describes. Only the `optimization-applier` agent and the user edit it, except an opportunity's **Status:** line, which the backlog also sets for a story it wrote ([ledger opportunities](procedures/optimizations.md#ledger-opportunities)).

## Opportunities

<!--
One opportunity per H3, headed by its cause key. Status is open, queued, queued: <story id>,
dismissed or done; only the user, or the backlog for a story it wrote, sets queued or dismissed.
Notified is none until the first notice.

### <cause key>

- **Cause:** what costs the tokens or the time
- **Estimate:** <cost per run> per run, <N> retros, <total> in total
- **Fix size:** small, medium or large, and what the fix touches
- **Source:** `tips-from_x.md`, `tips-from_y.md`
- **Notified:** <YYYY-MM-DD>, <total at that notice>
- **Status:** open
-->

### conductor-reads-unused-procedure-steps

- **Cause:** every process conductor reads all of `conducting.md` *Running with workers*, though steps 2 to 4, 6 to 8, 13 and 15 do not apply to a `claude -p` conductor or are built by `npm run brief`; the read stays in context to the end (low confidence)
- **Estimate:** about 70k to 150k weighted tokens per run, 4 retros, about 415k weighted tokens in total
- **Fix size:** small, one line of `.claude/agents/conductor.md` naming the steps to read
- **Source:** `tips-from_grammar-tables-first-leftovers.md`, `tips-from_grammar-tables-clause.md`, `tips-from_grammar-tables-speech-dependents.md`, `tips-from_grammar-tables-compounds-pronouns.md`
- **Notified:** none
- **Status:** done

### tests-run-twice-at-phase-end

- **Cause:** at each phase end the conductor runs `npm test` and then `npm run verify -- --allow-generate`, which runs the same suite again as its `test` job; `tips-from_grammar-tables-knowing-frames.md` measured it too (4.8 min) but did not propose a fix, calling it a deliberate trade-off
- **Estimate:** about 3.7 to 6.8 critical-path minutes per run, 9 retros, about 48 critical-path minutes in total
- **Fix size:** small, `conducting.md` *Commits* step 6 and *Running with workers* step 11, and `.claude/agents/conductor.md`; it removes a step, so it is for the user
- **Source:** `tips-from_grammar-tables-first-leftovers.md`, `tips-from_grammar-tables-clause.md`, `tips-from_grammar-tables-speech-dependents.md`, `tips-from_grammar-tables-compounds-pronouns.md`, `tips-from_grammar-tables-predication-questions.md`, `tips-from_grammar-tables-spans-causation.md`, `tips-from_grammar-tables-sakes-restrictors.md`, `tips-from_grammar-tables-numbers.md`, `tips-from_grammar-tables-comparatives-relations.md`
- **Notified:** 2026-12-05, about 33 critical-path minutes
- **Status:** done

### plan-outlier-fails-planned-check

- **Cause:** a plan's *Findings* count an outlier (1 of 104 plain rejects, a lexicon miss) that one of the plan's own checks must refuse, but no unit gets the field that resolves it and no open decision names it, so the phase's conductor finds the clash late and adds a unit after the merge (low confidence: one case, seen with hindsight)
- **Estimate:** about 500k weighted tokens and 7 critical-path minutes per run, 1 retro, about 500k weighted tokens and 7 critical-path minutes in total
- **Fix size:** small, a sentence in `docs/meta/procedures/planning.md` where it describes *Findings*; it is a rule on what a plan holds, so it is for the user
- **Source:** `tips-from_word-rejection-ids.md`
- **Notified:** none
- **Status:** done

### heavy-slot-wait

- **Cause:** stories run at once share the one heavy slot, so a phase's baseline, `engine-diff` save and full verify wait for other stories' builds, and the workers start after them; `tips-from_who-knows-what.md` (9.9 minutes) and `tips-from_word-shape-leftovers.md` (17.6 minutes) measured the same cause
- **Estimate:** about 11.5 critical-path minutes per run, 8 retros, 92.0 critical-path minutes in total (ending-grades-principle 10.2, who-knows-what 9.9, word-shape-leftovers 17.6, bounded-evaluator 19.0, mind-map-view 14.4, vowel-series-principle 8.3, scope-traits-glossary 6.3, rulings-close-tables-refactor 6.3)
- **Fix size:** small to medium, `scripts/unit-worktree.ts`, `scripts/verify.ts`, `scripts/engine-diff.ts` and the conductor's and worker's agent files: `unit-worktree add` stops waiting for the phase's start baseline, and a unit reads its parent's baseline at its first check. A second slot gated on free memory does not fit: one heavy run takes about 8 to 10 GB at its peak (`tmp/state/machine-load.jsonl`), and two at once ran the 31 GB machine out of memory on 2026-12-07
- **Source:** `tips-from_ending-grades-principle.md`, `tips-from_who-knows-what.md`, `tips-from_word-shape-leftovers.md`, `tips-from_bounded-evaluator.md`, `tips-from_mind-map-view.md`, `tips-from_vowel-series-principle.md`, `tips-from_scope-traits-glossary.md`, `tips-from_rulings-close-tables-refactor.md`
- **Notified:** 2026-12-07, 85.7 critical-path minutes
- **Status:** done

### unit-engine-diff-queue

- **Cause:** in a phase whose engine units change no behavior, each unit runs `engine-diff -- --diff` in its worktree, and each run takes the parent checkout's heavy lock exclusive, so the five diffs (66 to 78 s each) ran in series and the units' scoped verifies waited behind them; the conductor's diff after the merge covers every unit's change (medium confidence: a difference found after the merge costs up to five more runs to attribute)
- **Estimate:** 5.1 critical-path minutes per run, 1 retro, 5.1 critical-path minutes in total
- **Fix size:** small, the digest rule in `docs/meta/procedures/planning.md` and `.claude/agents/planner.md`; it drops a per-unit check, so it is for the user
- **Source:** `tips-from_exact-optional-property-types.md`
- **Notified:** none
- **Status:** open

### refill-candidates-dropped-by-cap

- **Cause:** a refill's four scouts may write up to 5 candidates each and the synthesizer only 5 stories, so candidates it leaves out (6 of 11 here: all of S1's and 2 of S3's) live only in the run-state files and the plan, which are deleted when the plan lands; the next refill's scouts pay for them again or pass them by (medium confidence)
- **Estimate:** 550k weighted tokens per run, 1 retro, 550k weighted tokens in total
- **Fix size:** medium, a kept file of left-out candidates that the synthesizer appends to and the scouts read first, in the epic's `## Refill` template of `optimization.md`; it changes an epic, so it is for the user
- **Source:** `tips-from_optimization-refill-2026-12-08.md`
- **Notified:** none
- **Status:** done

### runner-test-folded-plan-fixture

- **Cause:** `planWith` in `scripts/lib/run-queue-world.ts` builds only plans with unit phases, so a runner test that needs a folded phase writes its own `replace` (five test files hold one), and nothing says that in a plan of one phase the phase's unit blocks must go with its bullet; a conductor set up such a plan in `run-queue-leftover.test.ts` by trial and error, with four reworks and a scratch probe of `planPhases` (medium confidence: the retro did not rerun the probe)
- **Estimate:** 120k weighted tokens per run, 1 retro, 120k weighted tokens in total
- **Fix size:** small, a `foldPhase(plan, n)` fixture of about 10 lines beside `planWith` in `scripts/lib/run-queue-world.ts` and one changed test; it is the runner's machinery, so it is for the user
- **Source:** `tips-from_last-phase-plan-cleanup.md`
- **Notified:** none
- **Status:** open

### stop-before-plan-check-replans

- **Cause:** `queueRunChecked` (`scripts/lib/run-queue-planning.ts`) checks for a stop before the first plan check, so a stop set while the planner runs leaves the story `todo` with a committed plan, and the next launch starts a new planner with the same prompt, which plans the story again, research included; `tips-from_md-balance-headless-editor.md` saw the same cause one story earlier at about 75k weighted tokens (medium confidence: read from the code and both logs, the change not tried)
- **Estimate:** about 830k weighted tokens and 2.7 critical-path minutes per run, 1 retro, about 830k weighted tokens and 2.7 critical-path minutes in total
- **Fix size:** small, about 5 lines in `queueRunChecked` (call `checkStop` only before a revision's launch) and one test; it is the runner's machinery, so it is for the user
- **Source:** `tips-from_find-mass-edit.md`
- **Notified:** 2026-12-08, about 830k weighted tokens and 2.7 critical-path minutes
- **Status:** done

### gate-reruns-owner-verify

- **Cause:** each phase owner ends with a passing full `npm run verify`, whose build runs the test suite, then commits only the handoff and follow-ups; the runner's gate in `phaseGate` (`scripts/lib/run-queue-phases.ts`) then runs the full `npm test` and `npm run verify -- --since main` on the same code; in `backlog-store-types.md` the gate took 4, 4, 6, 8 and 2 minutes after phases 1 to 5 (medium confidence: timed from `tmp/logs/queue/runner.log`, the reuse not tried)
- **Estimate:** up to about 7 to 24 critical-path minutes per run, 4 retros, up to about 62 critical-path minutes in total (backlog-store-types 24, registry-leaf-entries 7, interactive-claims 9, simplify-hooks-relations-landmarks 21.6, about 7.4 of it a heavy-slot wait behind another checkout); an upper bound, since it is the gate's whole time and only phases whose record holds save it, and it counts again the heavy-lock waits before a gate that `heavy-lock-outside-queue` counts (backlog-store-types phase 4, 2.0 minutes)
- **Fix size:** small to medium, about 30 lines in `phaseGate` (`scripts/lib/run-queue-phases.ts`) and their tests: when `reuseDecision` (`scripts/lib/verify-reuse.ts`) accepts the run worktree's `tmp/state/verify-last-full.json`, the gate reruns the reader jobs as `verify --baseline --reuse` does (`READER_JOBS` and the doc-reading tests of the changed backlog and plan paths, seconds) and merges their keys with `reusedKeys`; the record has no pass flag, so the gate skips the full `npm test` only when the merged keys hold no `test | ` key, and skips `verify --since main` only when the keys new against the worktree's `verify-baseline.json` pass the Closed-files rule, which means taking the key loop of `closedFileErrors` (`scripts/lib/phase-gate.ts`) out into a function of keys rather than log text; otherwise both run in full, as now. It logs each reuse with the record's `head`. It is the runner's machinery, so it is for the user
- **Source:** `tips-from_backlog-store-types.md`, `tips-from_registry-leaf-entries.md`, `tips-from_interactive-claims.md`, `tips-from_simplify-hooks-relations-landmarks.md`
- **Notified:** 2026-12-11, about 62 critical-path minutes
- **Status:** done

### heavy-lock-outside-queue

- **Cause:** a queue run's start baselines and gate tests wait on the heavy lock for builds of sessions outside the queue; in `backlog-store-types.md` phase 4's baseline waited 4.1 minutes, its gate test 2.0 and phase 5's baseline 0.7, behind `verify-and-token-report-fixes`, `script-small-fixes` and `cli-spec-helper`; and the other way round, in `runner-and-cloud-fixes.md` the session build's start baseline waited 10.4 minutes, and a later full verify 2.7, behind the queue runs `simplify-clause-words-attachment` and `drift-guards`, while the no-edits-before-baseline rule held the session (low confidence on a fix)
- **Estimate:** about 7 to 23 critical-path minutes per run, 3 retros, about 43 critical-path minutes in total (backlog-store-types 7, runner-and-cloud-fixes 13, interactive-claims 23)
- **Fix size:** medium, the queue asks other sessions to hold off heavy runs while a story's baseline or gate waits, or reports the holder by name, or `verify -- --baseline --snapshot` runs a session's start baseline in a detached worktree of `HEAD` so it can edit while the baseline waits (medium-low confidence: generated files must land in the snapshot); the first two touch the heavy lock and the runner's machinery, so it is for the user
- **Source:** `tips-from_backlog-store-types.md`, `tips-from_runner-and-cloud-fixes.md`, `tips-from_interactive-claims.md`
- **Notified:** 2026-12-11, about 43 critical-path minutes
- **Status:** done

### heavy-slot-wait-order

- **Cause:** waiters on the heavy slot race (each retries `flock -n` and sleeps between rounds), so a later asker can take a freed slot first; in `cli-spec-lint.md` the start baseline asked at 20:14:30, a `build.mjs` in another worktree that asked 77 s later took the slot when it freed at about 20:18 and held it 1688 s, and the baseline, holding the checkout lock, kept both scoped verifies and the C2 leaf's polls waiting behind it (medium confidence: it helps only when runs overlap; strict first-come recommended over a baseline-first order)
- **Estimate:** about 28 critical-path minutes and 80k weighted tokens per run, 1 retro, about 28 critical-path minutes and 80k weighted tokens in total
- **Fix size:** small to medium, `scripts/lib/heavy-lock.mjs` and its test: a waiter writes a ticket (pid and asked time) to `heavy-slots/` and takes a free slot only when no live waiter has an earlier ticket; it changes the shared lock every checkout uses, so it is for the user
- **Source:** `tips-from_cli-spec-lint.md`
- **Notified:** none
- **Status:** done

### leaf-sized-past-its-context

- **Cause:** leaves that rewrite large test files, or that depend on a shared helper another leaf changes, run out of context or get blocked and need continuations that re-read their predecessors' files; in `lean-tests-recorded-git.md` five continuations spent 116k to 388k each (1.17M) before their first edit, with `run-queue-world.ts` carried 262k across 7 agents (low evidence: one run; sizing a leaf by the tokens of the files it rewrites, and giving a shared helper its own leaf first, is a planning rule)
- **Estimate:** about 400k weighted tokens per run with a large test-conversion leaf, 1 retro, about 400k weighted tokens in total
- **Fix size:** medium, a sizing and ordering rule in `docs/meta/procedures/planning.md` (a leaf's rewrite tokens, a shared helper's leaf first), perhaps backed by `token-report -- --unit-sizes`
- **Source:** `tips-from_lean-tests-recorded-git.md`
- **Notified:** none
- **Status:** open

### leaf-redoes-researcher-survey

- **Cause:** an editing leaf briefed with a researcher's survey folder and no edit list (file, line, old form → new form) maps again what the researcher and the owner already mapped; in `decision-records.md` the C4 leaf re-read about 240k of files they had read and repeated its citation searches, and took 12 of P2's 15 critical-path minutes while the owner sat idle (low confidence: one run, and part of the re-reading was a verbatim check its brief required)
- **Estimate:** about 150k weighted tokens and 5 critical-path minutes per run where a researcher feeds an editing leaf, 1 retro, about 150k weighted tokens and 5 critical-path minutes in total
- **Fix size:** small, a sentence in `docs/meta/procedures/conducting.md#run-leaf`: the owner asks the researcher for an edit list in a file and briefs the leaf with it
- **Source:** `tips-from_decision-records.md`
- **Notified:** none
- **Status:** open

### worker-lookup-chains

- **Cause:** workers make one small independent lookup per turn at high context, and the `lookup-chain` nudge fires only in main sessions (`chainDue` in `scripts/hooks/context-threshold.mjs`); in `decision-records.md` the C4 leaf's chains at calls 65-67 and 79-82 cost 111k where batched they would have cost about 30k; in `prose-in-step-judge-intermediate-1` 21 of 22 leaves made 86 chains of three to six one-lookup turns, 3.2M weighted where batched about 1.2M; in `runner-ui-done-panel` leaves C1, C2 and C3 made 10 chains, 369k weighted where batched about 150k (waits on the user's call on the `regressed` OPT-065)
- **Estimate:** about 80k to 330k weighted tokens per run, or about 1.8M with eight or more judging or settling leaves, 4 retros, about 2.4M weighted tokens in total (grammar-follow-ups-2026-12-17 330k, six of eight leaves)
- **Fix size:** small, `chainDue` in `scripts/hooks/context-threshold.mjs` fires once per worker transcript, keyed by agent id
- **Source:** `tips-from_decision-records.md`, `tips-from_prose-in-step-judge-intermediate-1.md`, `tips-from_runner-ui-done-panel.md`, `tips-from_grammar-follow-ups-2026-12-17.md`
- **Notified:** 2026-12-17, about 1.88M weighted tokens
- **Status:** open

### test-leaf-cap-serializes-waves

- **Cause:** at most two test-running leaves may run at once (`conducting.md#running-with-subagents`, rule 1), so a phase of many leaves that each run only scoped tests and coverage runs goes in waves of two; in `lean-tests-trim-engine.md` nine leaves went in about five waves, the owner waited in 9 gaps of 2.4 to 14.7 minutes (about 45 minutes), the heavy lock was never waited on, and the phase took 73 minutes against a 32-minute critical path (the cap is a spending rule)
- **Estimate:** about 25 to 30 critical-path minutes per run for a phase of seven or more test-running leaves, 2 retros, about 55 critical-path minutes in total
- **Fix size:** medium, the cap in `conducting.md#running-with-subagents` (a leaf whose tests are scoped to its own files may not count against it the way a full `npm test` does), and the OPT-085 nudge that counts leaves
- **Source:** `tips-from_lean-tests-trim-engine.md`, `tips-from_lean-tests-trim-language.md`
- **Notified:** 2026-12-15, about 55 critical-path minutes
- **Status:** done

### scoped-verify-before-full-verify

- **Cause:** `conducting.md#quiet-verification` asks for `verify --changed` before each cluster's commit and one full `verify` at the phase's end, so the phase's last cluster is checked twice (in a one-cluster phase every scoped run is a repeat); the scoped runs also fail first on a stale read-by block or section stamp that only a `--write` or a `--confirm` refreshes, so owners run them again after it; and a scoped run can pass where the full `verify` then fails, since `--changed` passes as expected the stale blocks its change explains and never selects the tests that read every row file through `GRAMMAR_FILES` (`solve-fns.test.ts`)
- **Estimate:** about 2.6 to 14 critical-path minutes per run, 7 retros, about 47 critical-path minutes in total
- **Fix size:** small, `conducting.md#quiet-verification` (drop `--changed` for the last cluster when the full `verify` comes next, and run every `--write` the change touches before `verify --changed`); the scoped check's own gaps are the story `verify-changed-owner-gaps`
- **Source:** `tips-from_rulings-comparatives-relations.md`, `tips-from_rulings-stand-ins.md`, `tips-from_rulings-compounds-pronouns.md`, `tips-from_rulings-realizer-gaps.md`, `tips-from_gap-classes-clause-composition.md`, `tips-from_trait-tables-boxes.md`, `tips-from_prose-in-step-witness-examples.md`
- **Notified:** none
- **Status:** queued: verify-changed-owner-gaps

### design-decision-row-order

- **Cause:** no tool adds a D-row to `design-decisions.md`, so an owner that settles a rejection writes its own insert; in `rulings-numbers-special-values` the P1 owner's scratch insert put a new row out of numeric order twice, and each time it wrote another script to move it, at 157k–171k of context (low confidence that it recurs at this size)
- **Estimate:** about 60k weighted tokens per run that settles two or more rejections, 1 retro, about 60k weighted tokens in total
- **Fix size:** small, a flag on an existing script that writes a D-row at its numeric place given its id and cells, or a sentence in `conducting.md#settling-a-decision` on where a D-row goes
- **Source:** `tips-from_rulings-numbers-special-values.md`
- **Notified:** none
- **Status:** open

### worktree-agents-md-reloaded

- **Cause:** phase owners run as subagents of the driver session, whose cwd is the main checkout, so their first Read or Edit under the run worktree adds that worktree's `AGENTS.md` as nested memory, about 7k to 13k tokens of the same text the system prompt already holds, carried to the phase's end; `tips-from_rulings-compounds-pronouns.md` measured it at about 180k weighted (high confidence on the cause, low on which fix works)
- **Estimate:** about 160k to 400k weighted tokens per run the driver launches owners for, 4 retros, about 990k weighted tokens in total (rulings-compounds-pronouns 180k, rulings-close-tables-refactor 250k, grammar-follow-ups-2026-12-17 160k, runner-idle-and-pause 400k over six phases)
- **Fix size:** small, a `claudeMdExcludes` pattern for `.claude/worktrees/*/AGENTS.md` in `.claude/settings.json`, once a `claude -p` owner started inside a worktree is shown to keep its own copy; or launching the driver's owners with the run worktree as their cwd (`scripts/lib/launch-requests.ts`), the runner's machinery; either is for the user
- **Source:** `tips-from_rulings-compounds-pronouns.md`, `tips-from_rulings-close-tables-refactor.md`, `tips-from_grammar-follow-ups-2026-12-17.md`, `tips-from_runner-idle-and-pause.md`
- **Notified:** none
- **Status:** open

## Entries

<!--
One entry per H3, headed by its id and a short title. Tier is unattended or user-applied. Status is
one of: trial; kept; deferred: <trigger>; reverted <commit> <YYYY-MM-DD>: <reason>; regressed;
superseded by OPT-NNN. Runs holds one sub-item per observed run, or none before the first.

### OPT-001 <short title>

- **Tier:** unattended
- **Applied:** <YYYY-MM-DD>, `<commit>`, `tips-from_x.md` #<finding>
- **Cause:** what the change addresses
- **Change:** `path/to/file`, `path/to/other`
- **Expected:** the saving, in weighted tokens or critical-path minutes per run
- **Watch:** the check a retro runs
- **Harm:** what would show harm
- **Status:** trial
- **Runs:**
  - <plan> <YYYY-MM-DD>: <verdict>, <evidence>
-->

### OPT-001 Nudge once after 20 calls with no write

- **Tier:** unattended
- **Applied:** 2026-12-04, `291c6dcd`, `tips-from_grammar-tables-knowing-frames.md` #1
- **Cause:** a worker read engine code for every item before writing any, reached its cap with nothing written, and its continuation read the same files again (P2 KN1, about 350k weighted tokens)
- **Change:** `scripts/hooks/count-calls.mjs`, `scripts/hooks/count-calls.test.ts`
- **Expected:** about 350k weighted tokens per run that has a rows unit surveying before it writes
- **Watch:** `count-calls-idle` fires in the *Hook fires* section; after each fire, whether the worker writes an item within a few calls, and whether any worker still reaches the context threshold with nothing written
- **Harm:** a survey or read-heavy worker that stops early on the nudge with nothing worth reporting and needs a continuation it would not have needed
- **Status:** kept
- **Runs:**
  - grammar-tables-first-leftovers 2026-12-04: not exercised, 0 `count-calls-idle` fires; no worker went 20 calls without a write (most was 18, F2), none reached its cap with nothing written
  - grammar-tables-clause 2026-12-04: helped, 7 `count-calls-idle` fires (S1–S3, R1–R3, E2). R2, S2 and E2 wrote within 1–3 calls after their nudge, and R1, R3 and S3 within 7–12. No worker reached the 40-call cap with nothing written, and none needed a continuation.
  - grammar-tables-speech-dependents 2026-12-04: helped, 12 `count-calls-idle` fires (S1–S4, R1–R8). R3, R4 and R7 wrote within 1–2 calls of the nudge, R2, R5 and R6 within 7–8, and R1 and R8 within 10–13. S1–S4 wrote their worklists at calls 42–55, as surveys do. No worker hit the cap with nothing written, and none needed a continuation.
  - grammar-tables-compounds-pronouns 2026-12-04: helped, 8 `count-calls-idle` fires (S1 to S4, R1, R2, R4, R5). R4 and R5 wrote within 4 and 5 calls of the nudge, R1 within 8 and R2 within 15. S1 to S4 wrote their surveys at calls 40 to 50, as surveys do. No worker hit the cap with nothing written, and none needed a continuation.

### OPT-002 Worker reads for one item at a time, not a survey

- **Tier:** unattended
- **Applied:** 2026-12-04, `5675204c`, `tips-from_grammar-tables-knowing-frames.md` #2
- **Cause:** a worker surveyed the engine code for all 13 ids before writing any row, and stopped at its cap with nothing written (P2 KN1)
- **Change:** `.claude/agents/worker.md`
- **Expected:** about 350k weighted tokens per run that has a rows unit surveying before it writes, shared with OPT-001
- **Watch:** in rows units, the calls before a worker's first write, and whether any worker reaches its cap with nothing written
- **Harm:** workers that write an item before reading what it must match and redo it, costing more calls than the survey did
- **Status:** kept
- **Runs:**
  - grammar-tables-first-leftovers 2026-12-04: helped, in 11 rows and field units the first file write came at call 4 to 19 (median 11), with no survey before writing and no unit at its cap with nothing written (KN1 had gone 40 calls before)
  - grammar-tables-clause 2026-12-04: no effect, in the rows units, R1 and R3 first wrote at call 32 (of 46 and 64), after about 30 reading calls. R2 first wrote at 23 and R4 at 12, a median of about 27 against 11 last run. None reached its cap.
  - grammar-tables-speech-dependents 2026-12-04: no effect, the rows units R1–R8 first wrote at calls 22–33 (median about 28), against about 27 last run. None reached its cap with nothing written.

### OPT-003 Brief warns on a rows unit with no engine-site probe

- **Tier:** unattended
- **Applied:** 2026-12-04, `fc1561ca`, `tips-from_grammar-tables-knowing-frames.md` #3
- **Cause:** a rows unit's notes gave no probe output for the engine sites its rows must match, so its worker read engine code for every item before writing (P2 KN1)
- **Change:** `scripts/brief.ts`
- **Expected:** part of the 350k weighted tokens OPT-001 and OPT-002 target, saved before launch rather than after the waste starts
- **Watch:** the `probe` warning on brief summary lines, and whether the conductor added probe output before launch
- **Harm:** the warning firing on units whose notes are fine, so conductors learn to ignore it
- **Probe:** `worker: edit src/grammar/*/**/*.ts`
- **Status:** superseded by OPT-057
- **Runs:**
  - grammar-tables-first-leftovers 2026-12-04: not exercised, its trigger did not happen: no rows unit spent its cap reading engine code
  - grammar-tables-clause 2026-12-04: not exercised, no rows unit spent its cap reading engine code
  - grammar-tables-speech-dependents 2026-12-04: not exercised, no rows unit spent its cap reading engine code: all 8 had written by call 33.
  - grammar-tables-compounds-pronouns 2026-12-04: not exercised, R1 to R5 first wrote at calls 24 to 37, and their early reads were the row schema and `judged` handling, not engine sites. The P2 and P3 notes carried probe output.
  - grammar-tables-predication-questions 2026-12-05: not exercised, no `probe` warning on the 7 brief summary lines (P2, P3), and no rows unit ran out its cap (R1 to R5 finished in 39 to 51 calls)
  - grammar-tables-spans-causation 2026-12-05: not exercised, no rows unit spent its cap on engine code: R1 to R5 made 0 to 6 reads under `src/parse/` or `src/interpret/` each
  - grammar-tables-sakes-restrictors 2026-12-05: not exercised, trigger not met: the 5 rows units (R1 to R5) made 0 to 3 engine-code calls out of 27 to 39, and none came near its cap
  - grammar-tables-numbers 2026-12-05: not exercised, no rows unit spent its cap on engine code: R1 to R6 finished in 22 to 32 calls with 0 to 3 engine reads each
  - grammar-tables-comparatives-relations 2026-12-05: not exercised, no rows unit came near its cap (R1 to R6 peaked at 48k to 76k), so the trigger was not met
  - grammar-tables-roles-intention 2026-12-05: not exercised, no rows unit came near its cap on engine code: R1 to R4 made 25 to 41 tool calls with 1 to 3 engine-code calls each, and first wrote at calls 10 to 17
  - grammar-tables-feelings-topic 2026-12-05: not exercised, the rows units R1 to R4 peaked at 45k to 62k over 16 to 37 calls, and none spent its cap reading engine code
  - grammar-tables-close 2026-12-05: not exercised, no rows unit came near its cap: R1 to R4 ran 10 to 23 calls and peaked at 28k to 50k.
  - grammar-tables-close-tables 2026-12-05: not exercised, trigger not met: the rows units (R1, R4 to R7, Q1 to Q5) first wrote at calls 7 to 22 and peaked at 29k to 85k. None needed a continuation, and R1 (57 tool calls) spent its early calls on row schema and grammar files.
  - grammar-tables-close-refactor 2026-12-05: not exercised, no rows unit spent its cap on engine code: the 17 rows transcripts made their first grammar edit by calls 11 to 26, with 1 to 19 engine reads each. R15 reached its cap at 68 calls with 10 engine reads, after its first edit at call 20.
  - word-rejection-ids 2026-12-06: not exercised, no rows unit spent its cap reading engine code: R1 to R5 shaped all their rows in 29 to 59 calls (R4 first edited at call 12, R3 at call 25), and the P3 notes carried the conductor's probe output
  - blockers-on-main 2026-12-06: not exercised, the plan had no rows unit: its 6 units were 4 code units on `scripts/` and 2 docs units.
  - runner-ui 2026-12-06: not exercised, the run had no rows unit: its 9 units were code and docs units.
  - lint-line-index 2026-12-07: not exercised, its trigger did not happen: the run had no rows unit (1 unit, L1, a code change that first edited at call 3 of 11).
  - solve-clingo-questions-split 2026-12-07: not exercised, the run had 1 unit (V1, a move), no rows unit
  - shared-interpretation 2026-12-07: not exercised, R1 (the run's one row unit, a solver row in a code unit) read engine code for 36 calls before its first edit and stopped at its cap, but its notes carried the conductor's probe output, so the trigger (a rows unit with no probe) was not met
  - split-run-queue 2026-12-07: not exercised, 0 workers and no rows unit; the conductor did the one unit itself
  - runner-parallel-slots 2026-12-07: not exercised, no rows unit: all 13 units edited runner scripts or procedure pages
  - engine-diff-reuse-plan-only 2026-12-07: not exercised, no rows unit: the plan's one unit, W, edits three files under `scripts/`
  - harness-diff-wait 2026-12-07: not exercised, the run's one unit (W1) is a tooling unit, not a rows unit
  - split-survey-units 2026-12-07: not exercised, no rows unit (2 units, one on `scripts/brief.ts` and one on two procedure pages)
  - ending-grades-principle 2026-12-07: not exercised, neither phase had a rows unit (the 8 units were one parser unit, six page units and the style tail), and no brief summary line carried a `probe` warning
  - cloud-launch-hold 2026-12-07: not exercised, no rows unit (8 workers, all on `scripts/` code and procedure pages)
  - parse-cli-rejection-id 2026-12-07: not exercised, the run had one code unit and no rows unit
  - simplify-page-fixes 2026-12-08: not exercised, no rows unit and no worker read engine code at its cap
  - lexicon-search-index-split 2026-12-07: not exercised, no rows unit: the 3 worker runs were two runs of a move unit (L1) and a tooling unit (M1)
  - runner-no-auto-reload-parallel 2026-12-08: not exercised, no rows unit
  - runner-hardening 2026-12-07: not exercised, no rows unit among the 13 units
  - scope-traits-reading-changes 2026-12-07: not exercised, no rows unit spent its cap reading engine code; the conductor's `brief --phase 1` (call 25) printed no `probe` warning, and its notes carried probe output (calls 14 to 21)
  - runner-hardening-core 2026-12-08: not exercised, no rows unit in the plan
  - runner-dependency-sync 2026-12-08: not exercised, no rows unit (5 units, all on scripts, tests and procedure pages)
  - unit-worktree-skips-baseline-wait 2026-12-08: not exercised, no rows unit (4 units: 3 on scripts, 1 on procedure pages)
  - exact-optional-property-types 2026-12-08: not exercised, no rows unit
  - scope-traits-row-fields 2026-12-08: not exercised, no `probe` warning on the planner's or conductors' brief lines; the rows units F1, F2 and F3 took 7 to 9 calls and 45k to 57k each
  - scope-traits-badges 2026-12-08: not exercised, no rows unit and no `probe` warning on the planner's or the conductor's brief lines (3 units and a style tail)
  - optimization-refill-2026-12-08 2026-12-08: not exercised, no rows unit and no `probe` warning on the 5 brief lines
  - last-phase-plan-cleanup 2026-12-08: not exercised, no rows unit in the run
  - md-balance-headless-editor 2026-12-08: not exercised, no rows unit; the one unit edited `scripts/lint-md-balance.mjs`
  - find-mass-edit 2026-12-08: not exercised, no rows unit in either phase
  - runner-one-stop 2026-12-08: not exercised, no rows unit among the 6 units
  - runner-story-stage 2026-12-08: not exercised, no rows unit in either phase
  - runner-stop-at-time-and-story 2026-12-08: not exercised, probe matched nothing
  - verify-worktree-fixes 2026-12-08: not exercised, probe matched nothing
  - simplify-numbers-prefix-rule 2026-12-08: not exercised, probe matched nothing
  - realizer-tidy-order 2026-12-08: not exercised, probe matched nothing
  - parse-solve-spec-fixes 2026-12-08: not exercised, probe matched nothing
  - reader-fixes 2026-12-08: not exercised, rows units A3 (24 calls) and B2 (44 calls) ended within their cap with no continuation; trigger not met
  - mind-map-gloss-fixes 2026-12-08: not exercised, probe matched nothing
  - standing-refill-on-demand 2026-12-08: not exercised, probe matched nothing
  - realizer-gaps-numbers-cites 2026-12-09: not exercised, probe matched nothing
  - realizer-gaps-stances-joins 2026-12-09: not exercised, probe matched nothing
  - browser-checks 2026-12-09: not exercised, probe matched nothing
  - simplify-numbers-magnitude-and-spelling 2026-12-09: not exercised, no rows unit read engine code: Z2 (31 calls) and E1 (35 calls) read only their pages and row files
  - backlog-store-cloud 2026-12-10: not exercised, probe matched nothing
  - backlog-store-parks 2026-12-10: not exercised, probe matched nothing

### OPT-004 Wait-loop hook catches for loops

- **Tier:** unattended
- **Applied:** 2026-12-04, `4877ba5a`, `tips-from_numeric-prefix-bodies.md` #1
- **Cause:** a worker waited on a background engine-diff with a `for` loop on `pgrep -f`, which matched itself and ran out its 60 tries; `guard-wait-loop` only knew `while`, `until` and `-c` shells (P1 S2, about 2.75 critical-path minutes)
- **Change:** `scripts/hooks/guard-wait-loop.mjs`, `scripts/hooks/guard-wait-loop.test.ts`
- **Expected:** about 3 critical-path minutes per run where a worker polls a background check with a `for` loop
- **Watch:** `guard-wait-loop` fires in the *Hook fires* section on `for` loops, and whether the worker then runs the check in the foreground or acts on the completion notice; any `for` wait loop on `pgrep -f` that still runs out
- **Harm:** a deny on a command that does not wait on itself, such as a one-shot `pgrep -f` next to an unrelated `for` loop, or a write whose text holds the word `for` and `pgrep -f`
- **Status:** reverted 3bf08fc7 2026-12-05: one harm, a deny on a one-shot `pgrep -f` next to a `for` loop that kills, not a wait loop (grammar-tables-roles-intention P1)
- **Runs:**
  - grammar-tables-first-leftovers 2026-12-04: not exercised, 0 `guard-wait-loop` fires and no `for` or `pgrep` wait loop in the 26 transcripts searched (all but the trial planner)
  - grammar-tables-clause 2026-12-04: not exercised, 0 `guard-wait-loop` fires, and no wait loops in any transcript
  - grammar-tables-speech-dependents 2026-12-04: not exercised, 0 `guard-wait-loop` fires, and no `for`, `while` or `pgrep` wait loop in the 22 transcripts.
  - grammar-tables-compounds-pronouns 2026-12-04: not exercised, 0 `guard-wait-loop` fires.
  - grammar-tables-predication-questions 2026-12-05: not exercised, 0 `guard-wait-loop` fires and no `for` wait loop in any transcript
  - grammar-tables-spans-causation 2026-12-05: not exercised, 0 `guard-wait-loop` fires and 0 `pgrep` calls in 20 transcripts
  - grammar-tables-sakes-restrictors 2026-12-05: not exercised, 0 `guard-wait-loop` fires and no `for` wait loop on `pgrep -f` in 3 conductors and 10 workers; the conductors used background tasks with completion notices
  - grammar-tables-numbers 2026-12-05: not exercised, 0 `guard-wait-loop` fires, and no `for` wait loop on `pgrep -f` in 3 conductors and 12 workers
  - grammar-tables-comparatives-relations 2026-12-05: not exercised, 0 `guard-wait-loop` fires, and no `for` wait loop on `pgrep -f` in 4 conductors and 12 workers
  - grammar-tables-roles-intention 2026-12-05: harm, its 1 fire (P1 conductor, call 55) denied `pgrep -f 'engine-diff-shard' | head; for p in 1684254 1684255; do kill $p …; done`, a one-shot `pgrep -f` next to a `for` loop that kills, not a wait loop; the retry without `pgrep` cost 1 call (about 13k tokens, 3 s)

### OPT-005 Tell the planner where a landed plan is

- **Tier:** unattended
- **Applied:** 2026-12-04, `6367d5df`, `tips-from_grammar-tables-clause.md` #1
- **Cause:** a landed plan is gone from the tree, and nothing told the planner where to find one; it ran ten `git log` searches for two earlier batch plans (about 137k weighted tokens)
- **Change:** `docs/meta/procedures/queues.md`
- **Expected:** about 120k weighted tokens per run whose planner uses an earlier batch's plan as a model
- **Watch:** the planner's `git log` and `git show` calls for earlier plans: whether it runs the lookup command once per plan, and the tokens those calls cost
- **Harm:** the planner reads earlier plans it did not need, or a lookup that finds nothing and starts a longer search than before
- **Status:** kept
- **Runs:**
  - grammar-tables-speech-dependents 2026-12-04: helped, the planner ran one `git log --grep` and one `git show` for the one earlier plan (calls 10–12, one of them a retry after a missing `tmp/scratch`): about 30k, against ten searches (137k) before.
  - grammar-tables-compounds-pronouns 2026-12-04: helped, the planner looked up 1 earlier plan with a single `git log --grep -1` (call 10) and a single `git show` (call 11). It read about 12k tokens and started no wider search.
  - grammar-tables-predication-questions 2026-12-05: helped, the planner found 1 earlier plan in 3 calls (one failed because `tmp/scratch/` did not exist), against 10 `git log` searches for 2 plans before

### OPT-006 Workers know the stale-block noise in a scoped verify

- **Tier:** unattended
- **Applied:** 2026-12-04, `19ba4b2c`, `tips-from_grammar-tables-speech-dependents.md` #1
- **Cause:** in a unit worktree, `verify --changed` failed `page readers` and `grammar rows` on stale generated blocks only, listed every judged page's `--prose` line as new (about 50), and nine workers spent 2 to 6 calls each digging through `tmp/logs/verify-last.log` for the two real lines (454k weighted tokens)
- **Change:** `.claude/agents/worker.md`
- **Expected:** about 350k weighted tokens per run whose rows units cite pages with generated blocks
- **Watch:** in units with rows in `src/grammar/`, the calls after a `verify --changed` FAIL of 40 or more new lines: whether the worker runs the one `grep -n 'stale'` and reports the blocks, or still digs through the log
- **Harm:** a worker that dismisses a real `page readers` or `grammar rows` failure as stale-block noise, so the full verify after the merge catches it
- **Status:** kept: worker sentence retired 2026-12-07 by story changed-scope-stale-block-keys; verify --changed now counts the stale blocks as expected (scripts/lib/changed-scope.ts)
- **Runs:**
  - grammar-tables-compounds-pronouns 2026-12-04: helped, 7 units (R1 to R5, E1, E3) had a `verify --changed` FAIL of 58 to 68 new lines. Each ran the one `grep -n 'stale'` on the next call and dug no further. No dismissed failure surfaced later: P3's stale block on `pronouns.md` came after the conductor's own post-merge edit.
  - grammar-tables-predication-questions 2026-12-05: helped, all 5 rows units (R1 to R5) failed the scoped verify on 67 to 74 stale-block lines, ran one combined `grep -n stale` and `--last` filter (R4 two), and then reported, against 2 to 6 calls each before
  - grammar-tables-spans-causation 2026-12-05: helped, R2 and R5 hit `verify --changed` FAILs of 78 and 84 new lines; each spent 2 log calls (about 17k) filtering the `(judged)` lines, then reported without digging into source

### OPT-007 Say the shell is zsh

- **Tier:** unattended
- **Applied:** 2026-12-04, `3088d55b`, `tips-from_grammar-tables-speech-dependents.md` #2
- **Cause:** an unquoted glob that matched nothing (`--include=*.ts`, `--exclude=*.test.ts`, an empty path glob) failed the whole command under zsh with `no matches found`, and the agent ran it again; 36 calls across 21 transcripts, 30 of them in workers (about 320k weighted tokens)
- **Change:** `.claude/agents/worker.md`, `.claude/agents/conductor.md`
- **Expected:** about 300k weighted tokens per run, the part in workers and conductors; the planner and plan checker do not read these files
- **Watch:** `no matches found` failures in worker and conductor transcripts, against 30 in workers this run
- **Harm:** workers that spend calls checking globs that would have matched, or quote a glob the shell must expand, so a command finds no files
- **Status:** kept
- **Runs:**
  - grammar-tables-compounds-pronouns 2026-12-04: helped, there were 2 `no matches found` failures across 13 workers (S1, R3) and 0 in the conductors, against 30 in the workers of the run it came from.
  - grammar-tables-predication-questions 2026-12-05: helped, 3 `no matches found` failures in 10 workers (S2, S3, R5, one each) against 30 before, and 0 in the 4 conductors
  - grammar-tables-spans-causation 2026-12-05: helped, at most 5 `no matches found` results across 4 of 13 workers (S2, R1, R5, E1), against 30 in workers in the run that set it

### OPT-008 grammar-rows --page takes the page's file name with .md

- **Tier:** unattended
- **Applied:** 2026-12-04, `1c4710ba`, `tips-from_grammar-tables-speech-dependents.md` #3
- **Cause:** `grammar-rows --page` printed `0 ids` for a page name without `.md` or for a path, and the docs said only `PAGE`; the four survey workers spent 18 calls finding the form that works (about 150k weighted tokens)
- **Change:** `docs/meta/grammar-tables.md`
- **Expected:** about 150k weighted tokens per run with survey units
- **Watch:** `grammar-rows --page` calls that print `0 ids` for a page with rows, and the calls a worker spends after one finding the right form
- **Harm:** none expected; a worker that passes the file name with `.md` where a later fix of `runPage` wants another form
- **Status:** kept
- **Runs:**
  - grammar-tables-compounds-pronouns 2026-12-04: helped, 6 `grammar-rows --page` calls in S1, S3, R1 and R2 all passed the `.md` name. Their `0 ids` lines were for pages with no ids (`root-tails.md`, `resume-sense.md`), and no worker spent a call looking for the right form.
  - grammar-tables-predication-questions 2026-12-05: helped, every `grammar-rows --page` call (planner, plan checker, S1, S3) used the `.md` form, and 0 calls were spent finding it. The one `0 ids` result was `fill-ask-roles.md`, which had no rows yet
  - grammar-tables-spans-causation 2026-12-05: helped, every `grammar-rows --page` call in the run used the `.md` form; the only `0 ids` lines were for `quote-contents.md`, a page with no rows, and no worker spent calls finding the form

### OPT-009 Conductors read only the steps of Running with workers they use

- **Tier:** unattended
- **Applied:** 2026-12-05, `d478a4da`, `tips-from_grammar-tables-predication-questions.md` #1
- **Cause:** every conductor read all of `conducting.md` *Running with workers* (about 15k tokens) and carried it to the end of its phase, though step 2's brief contents and steps 3, 4, 6, 7, 8, 10, 13 and 15 are covered by `npm run brief` and `conductor.md` or used only by workers; the `conductor-reads-unused-procedure-steps` opportunity
- **Change:** `.claude/agents/conductor.md`
- **Expected:** about 70k to 90k weighted tokens per run of four phases
- **Watch:** the conductors' opening reads of `conducting.md`: whether they read only steps 1, 5, 9, 11, 12, 14 and 16 of *Running with workers*, and the tokens that read carries
- **Harm:** a conductor that gets a stub, reserved-list or brief rule wrong that a skipped step holds, or reads the skipped steps later anyway at a higher cost
- **Status:** kept
- **Runs:**
  - grammar-tables-spans-causation 2026-12-05: helped, all four conductors read *Running with workers* by its step lines (200, 225 to 233, 237 to 239, 243 to 258), not whole; the largest opening procedure read carried about 8k tokens
  - grammar-tables-sakes-restrictors 2026-12-05: helped, all 3 conductors read *Running with workers* by its step lines (P1: 200, 225, 237, 243–253; P2: 195–199, 237–258; P3: 200, 237–239, 243–258), and the largest opening `conducting.md` read carried about 8k
  - grammar-tables-numbers 2026-12-05: helped, all 3 conductors read *Running with workers* by its step lines or one short range (P1: 237–239, 243–251; P2: 237–258; P3: 200, 225, 237, 243–247, 251, 253–258), and the opening read was about 9k to 10k

### OPT-010 Gate the conductor's rebase on a real count

- **Tier:** unattended
- **Applied:** 2026-12-05, `61a7ef81`, `tips-from_grammar-tables-spans-causation.md` #1
- **Cause:** the P2, P3 and P4 conductors chained `git log --oneline HEAD..origin/main | wc -l && git rebase origin/main`; `wc -l` exits 0 on `0`, so the rebase always ran, flattened the branch's merge commits, and each conductor spent two calls proving the trees matched and restoring the branch (about 91k weighted tokens)
- **Change:** `.claude/agents/conductor.md`
- **Expected:** about 90k weighted tokens per run of four phases, and no rewritten history pushed
- **Watch:** the conductors' rebase commands before the final check: whether they gate on `git rev-list -1 HEAD..origin/main`, and any `reset --keep` or `reset --hard ORIG_HEAD` after a rebase that was not needed
- **Harm:** a conductor that skips a needed rebase because its gate reads empty when `main` has moved, so the full verify runs on a stale base
- **Status:** kept
- **Runs:**
  - grammar-tables-sakes-restrictors 2026-12-05: helped, P1 (call 83) and P2 (call 91) gated on `git rev-list -1 HEAD..origin/main`, with no rebase and no `reset`; P3 ran no rebase check before its verify
  - grammar-tables-numbers 2026-12-05: helped, P1 (call 46) and P2 (call 38) gated on `git rev-list -1 HEAD..origin/main`, with no rebase and no `reset`
  - grammar-tables-comparatives-relations 2026-12-05: helped, P1 (12:39:40), P2 (call 43) and P3 (call 42) gated on `git rev-list -1 HEAD..origin/main`, with no rebase and no `reset`; `main` did not move during the run; P4 ran no rebase check

### OPT-011 Name the stdin hang and the leftover background task

- **Tier:** unattended
- **Applied:** 2026-12-05, `5574b5fc`, `tips-from_grammar-tables-spans-causation.md` #2
- **Cause:** the P2 conductor ran `grep -n '…' $f` with `$f` empty, so grep read stdin until the 120 s Bash timeout; the call moved to the background, `pkill` missed it, and it kept the `claude -p` process idle after the final report until it was killed (about 8.3 critical-path minutes)
- **Change:** `.claude/agents/conductor.md`
- **Expected:** about 8 critical-path minutes per run where a conductor's variable file list is empty
- **Watch:** Bash calls in phase owner transcripts that run to the timeout on a command with an empty file variable, and the time between a phase owner's final report and its process's exit
- **Harm:** a phase owner that stops a background task it still needed, such as the baseline or the recall check, and has to rerun it
- **Probe:** `phase-owner: bash /\$\{?[a-z]\w*|tail -f|pkill|\bkill\b/`
- **Status:** dormant (was trial)
- **Runs:**
  - grammar-tables-sakes-restrictors 2026-12-05: not exercised, no Bash call ran to its timeout, and each of the 3 conductors exited 6 to 7 s after writing its report
  - grammar-tables-numbers 2026-12-05: not exercised, no Bash call ran to its timeout, and the 3 conductors exited 0.3 s to 5 s after writing their reports
  - grammar-tables-comparatives-relations 2026-12-05: not exercised, no Bash call ran to its timeout, and the 4 conductors exited 3 to 7 s after writing their reports
  - grammar-tables-roles-intention 2026-12-05: not exercised, no Bash call ran to its timeout, and the 3 conductors exited 4.5 s to 5.6 s after their last call
  - grammar-tables-feelings-topic 2026-12-05: not exercised, no Bash call in the four conductors ran to its timeout, and each process exited within 0.4 s of its final report, with no task left in the background
  - grammar-tables-close 2026-12-05: helped, the one call that ran to its timeout (P1 call 54, a `tail -f` wait, not an empty file variable) was moved to the background, and the conductor killed it (call 55) before it went on. P1's process exited 10 s after its report, and the other 3 conductors left no task running.
  - grammar-tables-close-tables 2026-12-05: not exercised, no Bash call in the 7 conductors ran to its timeout, and each process exited within 0.35 s of its transcript's last entry.
  - grammar-tables-close-refactor 2026-12-05: not exercised, no Bash call in the 11 conductors ran to its timeout, and each process exited within 0.3 s of its transcript's last entry.
  - word-rejection-ids 2026-12-06: not exercised, no Bash call ran to its timeout (the longest was a full verify, 2.4 minutes), and the 4 conductors exited within about 1 s of their last call
  - blockers-on-main 2026-12-06: not exercised, no Bash call ran to its timeout (the longest was the full verify, 138 s), and the 2 conductors exited 0.8 s and 1.2 s after their last call.
  - runner-ui 2026-12-06: not exercised, no Bash call of the 3 conductors ran to its timeout, and each conductor's process ended 0.3 to 0.4 s after its last call.
  - lint-line-index 2026-12-07: not exercised, no Bash call ran to its timeout (the longest, the start-of-phase `engine-diff --save --reuse`, took 104 s of a 600 s timeout), and the 1 conductor's process exited about 1 s after its last transcript line.
  - solve-clingo-questions-split 2026-12-07: not exercised, no Bash call ran to its timeout (the longest, the full verify, took 92 s), and the P1 conductor exited 0.4 s after its last call
  - shared-interpretation 2026-12-07: not exercised, no Bash call of the 3 conductors ran to its timeout (the longest was P2's full verify, 112 s), and each process ended 0.3 s after its transcript's last entry
  - split-run-queue 2026-12-07: not exercised, none of the conductor's 29 Bash calls ran to its timeout (the longest took 96 s), its one background task (the 83 s baseline) had finished, and the process exited 0.3 s after its final report
  - runner-parallel-slots 2026-12-07: not exercised, no Bash call ran to its timeout (the longest was the full verify, 75 s), and the 4 conductors exited within 6 s of their last call
  - engine-diff-reuse-plan-only 2026-12-07: not exercised, conductor transcript absent, so Bash timeouts were not counted; the conductor's process ended 10 s after its consolidate commit (18:49:11 to 18:49:21)
  - harness-diff-wait 2026-12-07: not exercised, conductor transcript absent, so Bash timeouts were not counted; the conductor's process ended 10 s after its last commit (22:13:46 to 22:13:56), and the one hang the report names is W1's test run
  - split-survey-units 2026-12-07: not exercised, no conductor Bash call ran to its timeout (the longest, the full verify, took 127 s of a 600 s timeout), the one background task (the baseline) had ended before the units launched, and the conductor's process exited 0.3 s after its transcript's last entry
  - ending-grades-principle 2026-12-07: not exercised, no Bash call of either conductor ran to its timeout (the longest were the `engine-diff` save, 387 s, and `unit-worktree add`, 272 s), and the two processes ended 0.6 s and 0.9 s after their last entry
  - cloud-launch-hold 2026-12-07: not exercised, 0 Bash calls ran to their timeout in 3 conductors, and each process exited within 0.4 s of its report with no background task left
  - parse-cli-rejection-id 2026-12-07: not exercised, no conductor Bash call ran to its timeout (the longest, the `engine-diff` save, took 244 s of a 600 s timeout), the one background task (the 159 s baseline) had ended before R1 launched, and the process exited 0.3 s after its transcript's last entry
  - simplify-page-fixes 2026-12-08: helped, 0 Bash calls ran to a timeout in 2 conductors (88 calls); P2 call 37 guarded its file variable with `[ -n "$f" ]`; both processes exited within 1 s of the final report
  - lexicon-search-index-split 2026-12-07: not exercised, no conductor Bash call ran to its timeout (the longest, the `engine-diff` save, took 343 s of 600 s, 229 s of it behind the conductor's own baseline), the background baseline had ended before L1 launched, and the process exited 0.3 s after its last entry
  - runner-no-auto-reload-parallel 2026-12-08: not exercised, no Bash call ran to its timeout; the two conductors that finished exited 7 s and 9 s after their last call
  - runner-hardening 2026-12-07: not exercised, no conductor Bash call ran to its timeout, and no background task was open at either conductor's end (exits 1 s and 0 s after the last call)
  - scope-traits-reading-changes 2026-12-07: not exercised, no conductor Bash call ran to its timeout (the longest, the `engine-diff` save, took 294 s of 600 s, 197 s of it behind the conductor's own baseline), the background baseline had ended before the units launched, and the process exited within 5 s of its last entry
  - runner-hardening-core 2026-12-08: not exercised, no Bash call of the 4 conductors ran to its timeout (the longest, the full verify, took 75 s), and each process exited within 1 s of its last entry
  - runner-dependency-sync 2026-12-08: not exercised, no conductor Bash call ran to its timeout, and both conductor processes exited within 1 s of their last transcript line (P1 06:00:21, P2 06:07:14)
  - unit-worktree-skips-baseline-wait 2026-12-08: not exercised, no conductor Bash call ran to its timeout (the longest were `unit-worktree add` at 57 s and the full verify at 72 s), and the P1 conductor's process exited under 1 s after it wrote its report
  - exact-optional-property-types 2026-12-08: not exercised, no conductor call ran to its timeout, and the conductor's process ended 1 s after its report
  - scope-traits-row-fields 2026-12-08: not exercised, no conductor Bash call ran to its timeout, and all three conductor processes exited within 1 s of their report
  - scope-traits-badges 2026-12-08: not exercised, no conductor Bash call ran to its timeout (the longest, the full verify, took 72 s), the one background task (the 89 s baseline) had ended, and the process exited 4 s after the report
  - optimization-refill-2026-12-08 2026-12-08: not exercised, no conductor call ran to a timeout (longest 67 s, the full verify); the conductor exited with its last call, 08:40:19
  - last-phase-plan-cleanup 2026-12-08: not exercised, no conductor Bash call ran to its timeout (longest 84 s, the full verify), the one background task (the baseline) had ended, and the process exited 5 s after the last call
  - md-balance-headless-editor 2026-12-08: not exercised, no conductor Bash call ran to its timeout (longest 104 s, the foreground baseline), no background task ran, and the process exited about 9 s after the landing commit
  - find-mass-edit 2026-12-08: not exercised, no conductor call reached its timeout, and both conductors exited 4 s and 6 s after their reports with no background task left
  - runner-one-stop 2026-12-08: not exercised, no conductor Bash call ran to its timeout (the longest was a 96 s full verify), and each of the 3 conductor processes ended within 1 s of its transcript's last entry
  - runner-story-stage 2026-12-08: not exercised, 0 Bash calls of the 2 conductors ran to a timeout (longest the full verify, about 1.8 min), each background baseline had ended, and both processes exited 0.2 s after their last entry
  - runner-stop-at-time-and-story 2026-12-08: not exercised, probe matched nothing
  - verify-worktree-fixes 2026-12-08: not exercised, probe matched nothing
  - simplify-numbers-prefix-rule 2026-12-08: not exercised, probe matched nothing
  - realizer-tidy-order 2026-12-08: not exercised, 0 Bash calls ran to their timeout in the 3 conductors, and the 3 matched `$f` calls had their variable set
  - parse-solve-spec-fixes 2026-12-08: not exercised, probe matched nothing
  - reader-fixes 2026-12-08: not exercised, probe matched nothing
  - mind-map-gloss-fixes 2026-12-08: not exercised, probe matched nothing
  - standing-refill-on-demand 2026-12-08: not exercised, probe matched nothing
  - realizer-gaps-numbers-cites 2026-12-09: not exercised, probe matched nothing
  - realizer-gaps-stances-joins 2026-12-09: not exercised, probe matched nothing
  - browser-checks 2026-12-09: not exercised, probe matched nothing
  - simplify-numbers-magnitude-and-spelling 2026-12-09: not exercised, no Bash call ran to its timeout in the 3 conductors, and their 2 `$f` commands guarded the empty case with `[ -n "$f" ]`
  - backlog-store-cloud 2026-12-10: not exercised, probe matched nothing
  - backlog-store-parks 2026-12-10: not exercised, probe matched nothing
  - code-doc-comments 2026-12-10: not exercised, probe matched nothing
  - done-sections 2026-12-10: not exercised, probe matched nothing
  - follow-ups-refill-2026-12-11 2026-12-10: not exercised, probe matched nothing
  - registry-leaf-entries 2026-12-11: not exercised, probe matched nothing
  - simplify-clause-words-reach-and-seams 2026-12-11: not exercised, probe matched nothing
  - runner-and-cloud-fixes 2026-12-11: not exercised, probe matched nothing
  - interactive-claims 2026-12-11: not exercised, probe matched nothing
  - simplify-hooks-relations-merges 2026-12-11: not exercised, probe matched nothing
  - simplify-joins-endings-arity 2026-12-11: not exercised, probe matched nothing
  - test-cost-tool-tests 2026-12-11: not exercised, probe matched nothing
  - simplify-hooks-relations-landmarks 2026-12-11: not exercised, its `kill` clause matched P2 call 45, which stopped a slow `find.mjs` loop (six queries, about 7 s each with stdin closed) with no empty file variable; no owner idled after its report
  - simplify-speech-spans-turn-words 2026-12-11: not exercised, probe matched nothing
  - lean-tests-mock-clock 2026-12-12: not exercised, probe matched nothing
  - simplify-speech-spans-replies 2026-12-12: not exercised, probe matched nothing
  - lean-tests-trim-workflow 2026-12-13: not exercised, the probe matched heredocs and loops; no phase owner call ran to its timeout, and P1 crashed before any final report
  - lean-tests-recorded-git 2026-12-13: not exercised, probe matched nothing
  - lean-tests-shard-load 2026-12-14: not exercised, probe matched nothing
  - token-report-story-sessions 2026-12-14: not exercised, probe matched nothing
  - story-effort-required 2026-12-14: not exercised, no Bash call ran to its timeout on an empty variable, and no owner held on after its report
  - urgent-follow-ups 2026-12-15: not exercised, the probe matched P1's guarded `$f` (call 15) and its heredoc edit scripts; no Bash call ran to a timeout and no gap followed P1's final report (call 69)
  - hygiene-untangle-interpret 2026-12-15: not exercised, no Bash call ran to a timeout (its `$f` was set) and no background task was left over after the final report
  - rulings-clause 2026-12-15: not exercised, no Bash call ran to its timeout on an empty variable, and no `tail -f`, `pkill` or `kill` was used; the probe matched only `$WT`-style variables
  - hygiene-dedupe-tooling 2026-12-15: not exercised, no Bash call ran to a timeout and the longest gap was 1.3 min; the probe matched only `$f`/`$id` shell variables that were set
  - story-model 2026-12-15: not exercised, its probe matched only heredoc edit scripts; no Bash call reached its timeout, and the pack shows no gaps between calls or after the last call
  - decision-records 2026-12-15: not exercised, the probe matched heredocs only; no Bash call ran to its timeout
  - rulings-roles-intention 2026-12-15: not exercised, no phase owner's Bash call ran to its timeout; the matches were JS heredocs holding `${`
  - hygiene-eslint-code 2026-12-15: not exercised, no Bash call ran to its timeout in either owner; the probe matched only heredoc `${…}` text
  - agent-decision-ledger 2026-12-15: not exercised, no Bash call ran to its timeout in either owner session or the three leaves
  - hygiene-untangle-parse 2026-12-15: not exercised, no Bash call ran to its timeout; the probe matched only two heredoc scratch edits (calls 9, 13), and the phase had no gap over 2 min
  - lean-tests-trim-engine 2026-12-15: not exercised, no owner Bash call hit its timeout among 88 calls; the matches were `$f`/`$W` variables that held values
  - lean-tests-trim-language 2026-12-15: not exercised, no owner Bash call ran to its timeout and P1's last call came at its end (67 min)
  - hygiene-dedupe-engine 2026-12-15: not exercised, the probe matched a heredoc's `${…}`; no Bash call ran to a timeout and both owners exited at their report
  - rulings-speech-dependents 2026-12-16: not exercised, no Bash call ran to a timeout and no phase owner left a background task running; the probe matched only `$var` uses in commands that finished
  - rulings-numbers 2026-12-16: not exercised, no Bash call ran to its timeout and no owner was left waiting at exit; the probe matched `$` in heredoc edit scripts
  - rulings-comparatives-relations 2026-12-16: not exercised, the probe matched only `f=` path variables in heredoc edit scripts; no Bash call ran to its timeout, and the phase owners are driver subagents with no process of their own to exit
  - rulings-stand-ins 2026-12-16: not exercised, no phase owner's Bash call ran to its timeout and each owner ended at its handback; the probe matched only commands holding a `$var`
  - rulings-predication-questions 2026-12-16: not exercised, no Bash call ran to its timeout; the probe matched 29 owner calls only on shell variables
  - rulings-numbers-special-values 2026-12-16: not exercised, no Bash call ran to its timeout and no `kill` or `tail -f`; the probe matched only `$var` uses in scripts
  - rulings-close-tables-refactor 2026-12-16: not exercised, no Bash call of the 7 owners ran to its timeout; the probe matched `$f` and loop variables set in the same command, and heredoc edit scripts
  - rulings-pages-and-data 2026-12-17: not exercised, no Bash call ran to its timeout in the 7 owner sessions; the probe matched `$f` and heredoc scripts that set their variables in the same command, and each background run (baselines, P3's `engine-diff`) ended before its owner's report
  - gap-classes-member-claims 2026-12-17: not exercised, no Bash call ran to its timeout; the probe matched only a `for n in …` loop (P1 call 14) and the `${…}` template literals inside two heredoc edit scripts (calls 37, 38); the owner ended right after its report (call 57)
  - prose-in-step-judge-intermediate-1 2026-12-17: not exercised, the probe matched owner loops over `$p` and `$i`, but no phase-owner Bash call ran to its timeout and both owners exited right after their reports
  - runner-ui-done-panel 2026-12-18: not exercised, the probe matched the owner's `for u in C1 C2` loop (call 61), which set its variable in the same command and ran in seconds; no Bash call ran to its timeout
  - verify-changed-owner-gaps 2026-12-18: not exercised, no Bash call ran to its timeout and nothing was killed; the probe matched `f=` variables and heredoc edit scripts that set their variables in the same command
  - grammar-follow-ups-2026-12-17 2026-12-18: not exercised, the 10 matches are ordinary shell variables in the owners' commit and merge commands; no owner Bash call ran to its timeout
  - forms-word-drill 2026-12-19: not exercised, the probe matched 25 calls by `${…}` paths, but no Bash call ran to its timeout in any of the 4 owners (the owners run as subagents, so there is no exit gap)
  - forms-role-letters 2026-12-19: not exercised, no Bash call of the owner ran to its timeout, and the owner's report (call 110) was followed at once by its hand-back
  - focus-epic 2026-12-19: not exercised, probe matched nothing
  - runner-idle-and-pause 2026-12-19: not exercised, the probe matched loop variables and `pkill` of hung tests; no stdin hang on an empty variable, and no wait after a final report

### OPT-012 One test run at phase end, the full verify's test job

- **Tier:** user-applied
- **Applied:** 2026-12-05, `36ddc90f`, `tips-from_grammar-tables-numbers.md` #1
- **Cause:** each conductor ran `npm test` after the merge and then `npm run verify -- --allow-generate`, whose `test` job runs the same suite again, and some reran `npm test` with no edit only to see which shards failed; the `tests-run-twice-at-phase-end` opportunity
- **Change:** `docs/meta/procedures/conducting.md`, `.claude/agents/conductor.md`
- **Expected:** about 3.5 to 6.8 critical-path minutes per run of three or four phases
- **Watch:** the conductors' calls between the merge and the full verify: whether any runs a whole-suite `npm test` there, and whether a failing verify is fixed with its `rerun: npm test -- …` line and one more full verify
- **Harm:** a phase whose full verify fails on a test the old `npm test` would have caught first, and then needs more than one extra full verify to clear it
- **Status:** kept
- **Runs:**
  - grammar-tables-roles-intention 2026-12-05: helped, P1 and P3 ran no whole-suite `npm test` between the merge and the full verify. P2 ran one (call 46, 1.1 min) because `.claude/agents/conductor.md` line 38 still says to, which contradicts line 41. The P1 conductor named the contradiction too. P2's second full verify came from a stale read-by block, not a test, so it is no harm
  - grammar-tables-feelings-topic 2026-12-05: helped, none of the 3 working phases ran a whole-suite `npm test` between the merge and the full verify; each ran one full verify (2.0, 2.3 and 2.4 min), and all passed the first time (19 check runs, 0 failed)
  - grammar-tables-close 2026-12-05: helped, none of the 4 phases ran a whole-suite `npm test` between the merge and the full verify. P2's failing verify was fixed with its one test file (`npm test -- <file>`, call 85) and one more full verify (2.1 min). The other 3 passed on the first try.

### OPT-013 Conductors drop finished phases from the Phases list

- **Tier:** unattended
- **Applied:** 2026-12-05, `2ab5feec`, `tips-from_grammar-tables-feelings-topic.md` #1
- **Cause:** P2's consolidation folded both finished phases into one bullet (`**P1 Surveys** and **P2 The four row files.** Done`), which the runner read as phase P1 with 0 units and relaunched; the conductor spent about 70k weighted tokens finding P1 done and overwrote P1's phase report
- **Change:** `.claude/agents/conductor.md`
- **Expected:** about 70k weighted tokens and 0.6 critical-path minutes per run whose consolidation would keep a finished phase's bullet
- **Watch:** the plan's Phases list after each consolidation commit: whether any bullet still names a finished phase, and whether the runner relaunched a finished phase
- **Harm:** a conductor that deletes the bullet of a phase not yet finished, so the runner skips it
- **Status:** kept
- **Runs:**
  - grammar-tables-close 2026-12-05: helped, after each of the 3 consolidations (`07c98dba`, `3da212b8`, `1686f869`) the Phases list held only the phases still to run, and the runner launched each of P1 to P4 once.
  - grammar-tables-close-tables 2026-12-05: helped, after each of the 6 consolidations (`7a964950` to `9576f48e`) the Phases list held only the phases still to run, and the runner launched each of P1 to P7 once.
  - grammar-tables-close-refactor 2026-12-05: helped, after each of the 10 consolidations (`5085e15f` to `f8bd7467`) the Phases list held only the phases still to run, and the runner launched each of P1 to P11 once.

### OPT-014 Conductors run the callers check on each code unit's file list

- **Tier:** unattended
- **Applied:** 2026-12-05, `fafe6ee1`, `tips-from_grammar-tables-close-refactor.md` #2
- **Cause:** the P3 and P8 conductors never ran `npm run -s deps -- --importers` on a code unit's files, since `conductor.md` told them to skip step 2's list of brief contents, where the check lives, and `npm run brief` does not run it; two site units (P3 E2, P8 E10) could not switch their site without another unit's file (about 245k weighted tokens, plus a reapply after the merge)
- **Change:** `.claude/agents/conductor.md`
- **Expected:** about 245k weighted tokens per run whose phase splits a site from its only caller
- **Watch:** the conductors' calls before briefing code units: whether they run `deps -- --importers` and `grep -rl` on each unit's files, and any site unit that stops or writes a patch it cannot apply because its caller is in another unit's file
- **Harm:** a conductor that spends many calls on the check for units whose list was fine, or moves units between phases when the importers it found need no edit
- **Status:** kept
- **Runs:**
  - word-rejection-ids 2026-12-06: helped, the 3 conductors with code units each ran `deps -- --importers` on their units' files in one call (P1 on 4 files, P2 on 6, P3 on 6) before briefing, at 11k to 14k each; none ran `grep -rl`; no unit of the 13 stopped or wrote a patch for a caller in another unit's file
  - blockers-on-main 2026-12-06: helped, both conductors ran `deps -- --importers` and `grep -rln` on their code units' files in one call before briefing (P1 on 2 files, P2 on 3; 8 s and about 0.5k tokens of result each), P2 put the callers it found in W1's notes, and none of the 6 units stopped or wrote a patch for a caller in another unit's file.
  - runner-ui 2026-12-06: helped, the P1 and P2 conductors ran `deps -- --importers` and `grep -rln` on their code units' files in one call before briefing (P1 on 4 files, P2 on 1; about 0.6k and 0.1k tokens of result), and P1 put what it found in L1's notes (K1 adds a `StopWhen` that L1's `askStop` must handle). P3 ran neither for V1, whose file is new. None of the 9 units stopped or wrote a patch for a caller in another unit's file.

### OPT-015 List the steps by title

- **Tier:** unattended
- **Applied:** 2026-12-06, `895dd759`, `tips-from_word-rejection-ids.md` #2
- **Cause:** `conductor.md` told the conductor to find the steps of *Running with workers* with `grep -n '^[0-9]*\. \*\*'`, which prints each step's whole first paragraph (about 4.2k tokens) that every conductor carried to its end, and three of four then read the steps again by range (about 100k weighted tokens over 4 conductors)
- **Change:** `.claude/agents/conductor.md`
- **Expected:** about 95k weighted tokens per run of four phases
- **Watch:** the conductors' first calls: whether they list the steps with `grep -no` (line and title only, about 700 characters), and the carry of that call
- **Harm:** a conductor that misses a step's content it needed because the listing no longer shows it, and reads `conducting.md` more widely later at a higher cost
- **Status:** kept
- **Runs:**
  - blockers-on-main 2026-12-06: helped, both conductors listed the steps with `grep -no` in their first call (about 0.4k tokens of result with the outline, about 2.5k weighted of carry each, against about 25k each before), then read only the steps `conductor.md` names, by range, in one call; neither read `conducting.md` more widely later, except the *Consolidate* section when it reached that step.
  - runner-ui 2026-12-06: helped, all 3 conductors listed the steps with `grep -no` in their first call (about 1.5k characters of result with the outline, about 3k weighted of carry each), then read the steps `conductor.md` names by range once; none read `conducting.md` more widely later, except P3's 20 lines at the consolidation.
  - lint-line-index 2026-12-07: helped, the 1 conductor listed the steps with `grep -no` in its first call (1.8k characters of result with two outlines, about 3k weighted of carry, against about 25k before), read the steps `conductor.md` names by range in one call, and read `conducting.md` again only for 20 lines at the landing (call 33). That one range call printed 38k characters, over the inline limit, so its output was saved and took two more calls to read (calls 4 and 5, about 11k weighted): below the threshold, and not from the listing.

### OPT-016 No second engine-diff save in a continuation

- **Tier:** unattended
- **Applied:** 2026-12-07, `53d6e7e3`, `tips-from_shared-interpretation.md` #2
- **Cause:** R1's second worker (P2 of `shared-interpretation.md`) ran `engine-diff --save --reuse` because its brief still said to; the conductor had committed the first worker's edits in the worktree, so `HEAD` was no longer the fork commit, the save ran 89 s and wrote a new record, `--diff` refused it, and the conductor copied the fork commit's record back
- **Change:** `.claude/agents/conductor.md`
- **Expected:** about 1.8 critical-path minutes per run with a continuation of a unit that runs `engine-diff`
- **Watch:** continuation briefs and notes for units that run `engine-diff`: whether they tell the worker not to save, and whether any continuation worker runs `--save --reuse` or has `--diff` refuse its record
- **Harm:** a continuation in a fresh worktree, or one whose record is missing, that runs `--diff` with no record and must save one late
- **Probe:** `worker: bash /npm run (-s )?engine-diff\b/`
- **Status:** superseded by OPT-057
- **Runs:**
  - split-run-queue 2026-12-07: not exercised, no `engine-diff` call and no continuation in either transcript
  - runner-parallel-slots 2026-12-07: not exercised, the one continuation (C1, P3) belongs to a unit that runs no `engine-diff`: 0 `engine-diff` calls in either C1 worker
  - engine-diff-reuse-plan-only 2026-12-07: not exercised, the phase report names 1 unit and no continuation, and the plan's digest forbids W to run `engine-diff`
  - harness-diff-wait 2026-12-07: not exercised, the phase report names 1 unit and no continuation, and the plan's digest forbids W1 to run `engine-diff` on the corpus
  - split-survey-units 2026-12-07: not exercised, no continuation and no unit that runs `engine-diff`
  - ending-grades-principle 2026-12-07: not exercised, no unit had a continuation; E1, the one unit that ran `engine-diff`, ran `--diff` once as a first worker
  - cloud-launch-hold 2026-12-07: not exercised, no continuation and no unit that ran `engine-diff`
  - parse-cli-rejection-id 2026-12-07: not exercised, no continuation ran
  - simplify-page-fixes 2026-12-08: not exercised, no continuation worker and no unit ran `engine-diff`
  - lexicon-search-index-split 2026-12-07: not exercised, no continuation: the first L1 worker committed nothing and its worktree was removed. The L1 rerun started in a fresh worktree, its `--save --reuse` reused the record at once, and `--diff` accepted it
  - runner-no-auto-reload-parallel 2026-12-08: not exercised, no `engine-diff` and no continuation
  - runner-hardening 2026-12-07: not exercised, no unit ran `engine-diff`; the one continuation (Q2) was docs and a test
  - scope-traits-reading-changes 2026-12-07: not exercised, no continuation ran; C1 and F1, first workers in fresh worktrees, ran `--save --reuse` and it reused the record in 3 to 4 s
  - runner-hardening-core 2026-12-08: not exercised, no unit of the plan runs `engine-diff`
  - runner-dependency-sync 2026-12-08: not exercised, no continuation and no unit that runs `engine-diff`
  - unit-worktree-skips-baseline-wait 2026-12-08: not exercised, no continuation (4 units, one worker each), and no worker ran `engine-diff --save --reuse`
  - exact-optional-property-types 2026-12-08: not exercised, no continuation
  - scope-traits-row-fields 2026-12-08: not exercised, no unit needed a continuation
  - scope-traits-badges 2026-12-08: not exercised, no continuation and no unit that runs `engine-diff`
  - optimization-refill-2026-12-08 2026-12-08: not exercised, no continuation and no `engine-diff` run
  - last-phase-plan-cleanup 2026-12-08: not exercised, no continuation and no `engine-diff` unit
  - md-balance-headless-editor 2026-12-08: not exercised, no continuation and no `engine-diff` run
  - find-mass-edit 2026-12-08: not exercised, no `engine-diff` in the plan and no continuation
  - runner-one-stop 2026-12-08: not exercised, the one continuation (R1) ran no `engine-diff`; 0 `engine-diff` commands in the 3 conductors and 8 workers
  - runner-story-stage 2026-12-08: not exercised, no unit ran `engine-diff`
  - runner-stop-at-time-and-story 2026-12-08: not exercised, probe matched nothing
  - verify-worktree-fixes 2026-12-08: not exercised, probe matched nothing
  - simplify-numbers-prefix-rule 2026-12-08: not exercised, probe matched nothing
  - realizer-tidy-order 2026-12-08: not exercised, the one continuation (N1's second run) ran no `engine-diff`; only T1, a first run, saved and diffed
  - parse-solve-spec-fixes 2026-12-08: not exercised, probe matched nothing
  - reader-fixes 2026-12-08: not exercised, no continuation in the run; each worker's `engine-diff --save --reuse` was its unit's first save
  - mind-map-gloss-fixes 2026-12-08: not exercised, probe matched nothing
  - standing-refill-on-demand 2026-12-08: not exercised, probe matched nothing
  - realizer-gaps-numbers-cites 2026-12-09: not exercised, probe matched nothing
  - realizer-gaps-stances-joins 2026-12-09: not exercised, probe matched nothing
  - browser-checks 2026-12-09: not exercised, probe matched nothing
  - simplify-numbers-magnitude-and-spelling 2026-12-09: not exercised, no continuation: S1, Z1 and V2 ran `engine-diff --save --reuse` once each in their first worker
  - backlog-store-cloud 2026-12-10: not exercised, probe matched nothing
  - backlog-store-parks 2026-12-10: not exercised, probe matched nothing

### OPT-017 Check move targets and anchors where the plan states them

- **Tier:** unattended
- **Applied:** 2026-12-07, `14d519f6`, `tips-from_shared-interpretation.md` #1
- **Cause:** two first workers corrected facts their plan handed them, late and at 80k to 120k of context: R1 was told to move `sayRules` to a file that would close an import cycle (9 calls), and S1 found 8 of its 40 row anchors resolve to no page, one from K1's research table (8 calls); about 265k weighted tokens
- **Change:** `.claude/agents/planner.md`: when a unit moves a declaration, the planner or its research unit runs `npm run -s deps` on the target first, and a research unit that reports a table of page anchors checks each one resolves before it reports
- **Expected:** about 250k weighted tokens per run whose plan names a move target or an anchor table
- **Watch:** units that spend 5 or more calls correcting a move target or an anchor their plan or a research table gave them
- **Harm:** a planner or research unit that spends many calls checking targets and anchors that were fine
- **Probe:** `worker: bash /npm run (-s )?move-decl\b/` or `worker: bash /forward-links/`
- **Status:** superseded by OPT-057
- **Runs:**
  - split-run-queue 2026-12-07: not exercised, 0 workers; the conductor ran the plan's three moves with 0 calls spent correcting a target (the planner had tried each target first)
  - runner-parallel-slots 2026-12-07: not exercised, no phase report names a move target or an anchor that a worker had to correct, and the page units D1 and D2 finished in 23 and 16 calls
  - engine-diff-reuse-plan-only 2026-12-07: not exercised, the plan names no move target and no anchor table, and the phase report's *Inefficient* is *none*
  - harness-diff-wait 2026-12-07: not exercised, the plan names no move target and no anchor table, and neither *Inefficient* line is a corrected target
  - split-survey-units 2026-12-07: not exercised, neither unit (29 and 14 tool calls) corrected a move target or an anchor; the planner fixed three line numbers and two example paths that `plan-check` named, in 2 calls before its commit
  - ending-grades-principle 2026-12-07: not exercised, no unit corrected a move target or an anchor; the phase 2 conductor spent 3 calls (26 to 28) after the merge retargeting one link to `consonants.md#ending-exceptions`, under the trigger's 5
  - cloud-launch-hold 2026-12-07: not exercised, no unit moved a declaration or spent calls correcting an anchor
  - parse-cli-rejection-id 2026-12-07: not exercised, R1 spent 1 call (`sed -n 277p`) on the anchor line its plan gave, which was right
  - simplify-page-fixes 2026-12-08: not exercised, no unit corrected a move target or an anchor its plan gave it
  - lexicon-search-index-split 2026-12-07: not exercised, trigger not met: no unit corrected a move target or an anchor. L1's lost run was a `move-decl` crash, and the planner's `deps --split` target was right
  - runner-no-auto-reload-parallel 2026-12-08: not exercised, no unit moved a declaration or corrected an anchor
  - runner-hardening 2026-12-07: not exercised, no wrong move target or anchor in the phase reports or in the 6 workers read call by call
  - scope-traits-reading-changes 2026-12-07: not exercised, no unit corrected a move target or an anchor; F1's 6 calls (25 to 30) went on finding `grammar-tables.md`, a procedure file its brief named without a path
  - runner-hardening-core 2026-12-08: not exercised, no unit spent 5 calls correcting a line number or an anchor the plan gave
  - runner-dependency-sync 2026-12-08: not exercised, none of the 5 units corrected a move target or an anchor
  - unit-worktree-skips-baseline-wait 2026-12-08: not exercised, no unit corrected a move target or an anchor (E1 replaced a lock call its brief gave it, which is neither)
  - exact-optional-property-types 2026-12-08: not exercised, no unit moved a declaration or used a research table's anchors
  - scope-traits-row-fields 2026-12-08: not exercised, no unit corrected a move target or an anchor; B1 checked its three anchors in 1 call
  - scope-traits-badges 2026-12-08: not exercised, no unit corrected a move target or an anchor (G1 spent 3 calls, 7 to 9, finding the epic's folder, under the trigger of 5)
  - optimization-refill-2026-12-08 2026-12-08: not exercised, no unit was given a move target or an anchor (0 of 5)
  - last-phase-plan-cleanup 2026-12-08: not exercised, no unit corrected a move target or an anchor (3 units, 6 to 31 calls)
  - md-balance-headless-editor 2026-12-08: not exercised, H1 finished in 12 calls and corrected no move target or anchor
  - find-mass-edit 2026-12-08: not exercised, no unit moved a declaration; the phase 2 conductor fixed W1's test importers in one edit (call 15)
  - runner-one-stop 2026-12-08: not exercised, no unit corrected a move target or an anchor
  - runner-story-stage 2026-12-08: not exercised, no unit spent calls correcting a move target or anchor (V2's `move-decl` ran once with `--dry-run` and once for real)
  - runner-stop-at-time-and-story 2026-12-08: not exercised, L1 ran one `move-decl` dry run and then the move (calls 16 and 17), and spent no calls correcting a target
  - verify-worktree-fixes 2026-12-08: not exercised, probe matched nothing
  - simplify-numbers-prefix-rule 2026-12-08: not exercised, no unit corrected a move target or anchor from its plan; the 13 `forward-links` calls were routine checks, and B2's 5 calls (11 to 15) went on the `--from/--to` page-key format (0 of 8 units)
  - realizer-tidy-order 2026-12-08: not exercised, no unit spent 5 calls on a target or anchor; the P1 conductor fixed D1's one broken anchor (`#pointing-back`) in 2 calls
  - parse-solve-spec-fixes 2026-12-08: not exercised, probe matched nothing
  - reader-fixes 2026-12-08: not exercised, probe matched nothing
  - mind-map-gloss-fixes 2026-12-08: not exercised, probe matched nothing
  - standing-refill-on-demand 2026-12-08: not exercised, probe matched nothing
  - realizer-gaps-numbers-cites 2026-12-09: not exercised, probe matched nothing
  - realizer-gaps-stances-joins 2026-12-09: not exercised, probe matched nothing
  - browser-checks 2026-12-09: not exercised, probe matched nothing
  - simplify-numbers-magnitude-and-spelling 2026-12-09: not exercised, no unit spent 5 or more calls correcting a move target or anchor; E1 used about 4 calls on the `hash-redirect.ts` rows its item asked for
  - backlog-store-cloud 2026-12-10: not exercised, trigger not met: S1's 5 `move-decl` calls (P2) were about a target file that did not exist yet, not a target its plan gave wrong
  - backlog-store-parks 2026-12-10: not exercised, `move-decl` ran in S1, S1-B and M1, and its refusals were the tool's limits (a class with private members, an import conflict; follow-up filed), not a wrong target or anchor from the plan

### OPT-018 Planners try moves with dry runs, and give a trial's count as about N

- **Tier:** unattended
- **Applied:** 2026-12-07, `c62372bf`, `tips-from_split-run-queue.md` #1
- **Cause:** the planner of `split-run-queue.md` applied all three moves of its story in the worktree, checked them, counted the lines and restored the files (about 115k weighted tokens, 90k avoidable); its *exactly 25 lines* left out item 5's doc comments, and the conductor spent two calls on the 37 it found
- **Change:** `.claude/agents/planner.md`: try each move with `npm run -s move-decl -- --dry-run` and do not apply the story's change to measure it; a count from a trial goes in the plan as *about N* unless the trial ran every item that edits those files
- **Expected:** about 90k weighted tokens per run whose planner would apply a tool-driven story to measure it, and the calls a conductor or worker spends on a wrong count
- **Watch:** planners that apply their story's change in the worktree and restore it, and conductor or worker calls spent on a count a planner's trial got wrong
- **Harm:** a plan that, without the applied trial, misjudges a move or a size and gives a `PARTIAL` phase or a revision
- **Probe:** `planner: bash /npm run (-s )?move-decl\b(?![^\n]*--dry-run)|git (checkout|restore|stash)\b/` or `planner: edit src/**` or `planner: edit scripts/**` or `planner: edit data/**` or `planner: edit docs/grammar/**`
- **Status:** superseded by OPT-057
- **Runs:**
  - runner-parallel-slots 2026-12-07: not exercised, the planner wrote only the plan and its state file in 31 calls, and applied nothing under `scripts/`
  - engine-diff-reuse-plan-only 2026-12-07: not exercised, planner transcript absent; planning took 2.6 minutes, its commit holds only the 84-line plan, and the plan gives no count from a trial
  - harness-diff-wait 2026-12-07: not exercised, planner transcript absent; planning took 3.0 minutes, its commit holds only the 60-line plan, and the plan gives no count from a trial
  - split-survey-units 2026-12-07: not exercised, the planner (22 calls) made no trial in the worktree, and no check went on a count from one
  - ending-grades-principle 2026-12-07: not exercised, the planner wrote only the plan and its state file in 43 calls and applied nothing under `src/`, `data/` or `docs/grammar/`
  - cloud-launch-hold 2026-12-07: not exercised, the planner edited only the plan (32 calls) and no check was spent on a planner's count
  - parse-cli-rejection-id 2026-12-07: not exercised, the planner probed `parse.mjs` on the unchanged tree and applied nothing, and no later check went on a count of its
  - simplify-page-fixes 2026-12-08: not exercised, the planner applied no change in the worktree and gave no trial count
  - lexicon-search-index-split 2026-12-07: not exercised, trigger not met: the planner (36 calls) wrote only the plan and its state file, and no check went on a count of its. It also ran no `move-decl -- --dry-run`, which is finding 1 (about 95k)
  - runner-no-auto-reload-parallel 2026-12-08: not exercised, no planner agent (the runner planned in-session) and no applied trial
  - runner-hardening 2026-12-07: not exercised, the planner edited only the plan (39 calls), and no conductor or worker call went on a planner's count
  - scope-traits-reading-changes 2026-12-07: not exercised, the planner applied nothing in the worktree (`git status` clean at call 19), and no count from a trial came up
  - runner-hardening-core 2026-12-08: not exercised, the planner applied no change in the worktree
  - runner-dependency-sync 2026-12-08: not exercised, the planner (29 calls) made no trial in the worktree, and no check went on a count from one
  - unit-worktree-skips-baseline-wait 2026-12-08: not exercised, the planner (21 calls) made no trial in the worktree, and no check went on a count from one
  - exact-optional-property-types 2026-12-08: not exercised, the planner set only the flag line to list the errors (call 7, 9k) and restored it; no worker or conductor call went on a wrong count
  - scope-traits-row-fields 2026-12-08: not exercised, the planner applied nothing in the worktree, and no count from a trial was wrong
  - scope-traits-badges 2026-12-08: not exercised, the planner (36 calls) applied nothing in the worktree; its count of mixed headings (4, against the 11 G1 rendered) came from a research unit, and no conductor or worker check went on it
  - optimization-refill-2026-12-08 2026-12-08: not exercised, no planner ran; the runner wrote the plan from the epic
  - last-phase-plan-cleanup 2026-12-08: not exercised, the planner applied no change in the worktree and gave no count from a trial
  - md-balance-headless-editor 2026-12-08: not exercised, neither planner applied the story's change in the worktree (greps and `sed -n` slices of the script only), and no count was wrong
  - find-mass-edit 2026-12-08: not exercised, neither planner applied the story's change in the worktree
  - runner-one-stop 2026-12-08: not exercised, the planner changed 1 file, the plan, and applied no trial in the worktree
  - runner-story-stage 2026-12-08: not exercised, the planner applied no trial change; the P1 conductor's recount of `merging` sites (calls 10 to 13) matched the plan's 29 files
  - runner-stop-at-time-and-story 2026-12-08: not exercised, probe matched nothing
  - verify-worktree-fixes 2026-12-08: not exercised, probe matched nothing
  - simplify-numbers-prefix-rule 2026-12-08: not exercised, probe matched nothing
  - realizer-tidy-order 2026-12-08: not exercised, the planner applied no change in its worktree (its matched call was `move-decl --help`)
  - parse-solve-spec-fixes 2026-12-08: not exercised, probe matched nothing
  - reader-fixes 2026-12-08: not exercised, probe matched nothing
  - mind-map-gloss-fixes 2026-12-08: not exercised, probe matched nothing
  - standing-refill-on-demand 2026-12-08: not exercised, probe matched nothing
  - realizer-gaps-numbers-cites 2026-12-09: not exercised, probe matched nothing
  - realizer-gaps-stances-joins 2026-12-09: not exercised, probe matched nothing
  - browser-checks 2026-12-09: not exercised, probe matched nothing
  - simplify-numbers-magnitude-and-spelling 2026-12-09: not exercised, probe matched nothing
  - backlog-store-cloud 2026-12-10: not exercised, probe matched nothing
  - backlog-store-parks 2026-12-10: not exercised, probe matched nothing

### OPT-019 Workers read again after a Bash edit, and read ranges with Read

- **Tier:** unattended
- **Applied:** 2026-12-07, `5bbb8361c`, `tips-from_runner-parallel-slots.md` #1
- **Cause:** eleven Edit calls in 5 of 13 workers were refused, each followed by a Read and the same Edits again: two workers ran a scratch script or a python edit on `run-queue.ts` after their Read, and three read the file only with `sed -n` or `outline` (about 100k weighted tokens, 85k avoidable)
- **Change:** `.claude/agents/worker.md`: Edit also refuses a file a Bash command changed after the last Read, so Read a few lines of it in the response that runs the command; read the ranges of a file to Edit with the Read tool, not `sed -n`
- **Expected:** about 85k weighted tokens per run of this size, about 7k for each worker that would have hit it
- **Watch:** tool results that hold *modified since read* or *has not been read yet* in each worker's transcript
- **Harm:** workers that spend extra Read calls on files they never Edit, or a refused Edit count that does not drop
- **Status:** kept
- **Runs:**
  - engine-diff-reuse-plan-only 2026-12-07: not exercised, not measurable: W's transcript is absent, so refused Edits were not counted
  - harness-diff-wait 2026-12-07: not exercised, not measurable: W1's transcript is absent, so refused Edits were not counted
  - split-survey-units 2026-12-07: helped, 0 of 2 workers had an Edit refused, in 10 Edit calls (5 each): both read the ranges they edited with the Read tool, not `sed -n`. C1 changed `scripts/brief.ts` twice with a python script and made no Edit on it afterwards, so the read-again-after-a-Bash-edit half did not come up. No Read went on a file the worker did not change.
  - ending-grades-principle 2026-12-07: helped, 0 refused Edits in 8 workers, against 11 in 5 of 13 in the run that raised it; W1 ran `sed -i` on want-and-decide.md (call 5), read one line of it with Read in the next response (call 7), and its 6 Edits went through
  - cloud-launch-hold 2026-12-07: helped, 0 refused Edits in 8 workers over 53 Edit calls; W1 read the file again after each Bash edit (calls 9 to 11 and 32 to 34)
  - parse-cli-rejection-id 2026-12-07: helped, 0 refused Edits in 1 worker: R1 read the lines of `grammar-tables.md` with Read (call 8) before its one Edit (call 9), and no result holds *modified since read* or *has not been read yet*. It changed the three code files with two scratch scripts (calls 5 and 6) and made no Edit on them afterwards.
  - simplify-page-fixes 2026-12-08: helped, 0 refused Edits in 9 worker and tail transcripts (185 calls); B read `phonotactics.md` after its scratch-script edit (calls 30 to 33) and F after its `sed -i` (calls 9 to 13)

### OPT-020 Workers check a judged page's absolutes before the scoped verify

- **Tier:** unattended
- **Applied:** 2026-12-07, `b4cfa9168`, `tips-from_ending-grades-principle.md` #1; extended 2026-12-08, `41b09bae5`, `tips-from_simplify-page-fixes.md` #1
- **Cause:** a new sentence with *always*, *never*, *only*, *every* or *no* on a judged grammar page had no verdict, so the `grammar rows` job failed; T1 and the style tail S9 each learned it from a scoped verify, reworded and ran the verify again (about 100k weighted tokens, 80k avoidable, and 3.9 critical-path minutes). In simplify-page-fixes four agents met it again, or broke a noise entry by rewording the sentence it quotes, and spent 2 to 4 calls each finding the `no verdict` line among about 130 passing `(judged)` lines in the verify log (about 134k weighted tokens, 95k avoidable, 2.7 critical-path minutes)
- **Change:** `.claude/agents/worker.md`: after writing or rewording prose on a page under `docs/grammar/`, run `npm run -s grammar-rows -- --prose <pages>` before the scoped verify, and reword or give a verdict to a sentence it counts *with no verdict*, and fix each noise entry it lists; on a failed `grammar rows` job, grep the log for `no verdict on a judged page`
- **Expected:** about 40k weighted tokens and up to 1 critical-path minute for each worker that would have hit it
- **Watch:** workers whose scoped verify fails the `grammar rows` job on a sentence with no verdict, and whether they ran `grammar-rows --prose` on the page before it
- **Harm:** workers that run `--prose` on pages they did not touch, or a `grammar rows` failure on no verdict that a worker still meets in a scoped verify after running it
- **Probe:** `worker: edit docs/grammar/**` or `agent style-editor`
- **Status:** kept
- **Runs:**
  - parse-cli-rejection-id 2026-12-07: not exercised, R1's one page edit was `docs/meta/grammar-tables.md`, not a judged grammar page, and its scoped verify passed with 0 pages
  - lexicon-search-index-split 2026-12-07: not exercised, no worker edited prose on a judged grammar page: L1's scoped verify passed with 0 pages
  - runner-no-auto-reload-parallel 2026-12-08: not exercised, no grammar page changed
  - runner-hardening 2026-12-07: not exercised, no grammar page edited and no `grammar rows` failure
  - scope-traits-reading-changes 2026-12-07: not exercised, no sentence lacked a verdict: C1, F1, W1 and S9 each ran `grammar-rows --prose` on their pages before the scoped verify (0 with no verdict each time), and 0 of 6 scoped verifies failed the `grammar rows` job
  - runner-hardening-core 2026-12-08: not exercised, no unit touched a judged page
  - runner-dependency-sync 2026-12-08: not exercised, no unit edited a judged grammar page, and no scoped verify failed the `grammar rows` job (H1's one failed scoped verify was `tsc`)
  - unit-worktree-skips-baseline-wait 2026-12-08: not exercised, no grammar page edited
  - exact-optional-property-types 2026-12-08: not exercised, no grammar page changed
  - scope-traits-row-fields 2026-12-08: no effect, the style tail S1 (a `style-editor`, told to run no verify) reworded a badge label to *takes no part* and ran no `grammar-rows --prose`; phase 3's full verify failed on it (76 s, then 3 conductor calls and 33k to find the line); B1, the one worker on judged pages, ran `--prose` after its scoped verify with 0 no verdict
  - scope-traits-badges 2026-12-08: helped, the worker D1 ran `grammar-rows --prose clause.md` (call 17) before its scoped verify, saw *only gives* with no verdict, reworded once (call 18), and its one scoped verify passed. The style tail S1, a `style-editor`, whose agent file does not carry the rule, then made the same *only gives* edit with no `--prose` run: its scoped verify failed the `grammar rows` job (81 s, calls 23 to 28, about 31k weighted tokens and 1.6 critical-path minutes avoidable), as the style tail of `scope-traits-row-fields.md` did
  - optimization-refill-2026-12-08 2026-12-08: not exercised, no judged page changed; 14 check runs, 0 failed
  - last-phase-plan-cleanup 2026-12-08: not exercised, no unit edited a page under `docs/grammar/`
  - md-balance-headless-editor 2026-12-08: not exercised, no judged page edited; the worker's scoped verify passed
  - find-mass-edit 2026-12-08: not exercised, no unit edited a judged grammar page (0 files under `docs/grammar/`)
  - runner-one-stop 2026-12-08: not exercised, no unit edited a judged grammar page and no `grammar rows` job failed
  - runner-story-stage 2026-12-08: not exercised, no unit touched a judged page
  - runner-stop-at-time-and-story 2026-12-08: not exercised, probe matched nothing
  - verify-worktree-fixes 2026-12-08: not exercised, probe matched nothing
  - simplify-numbers-prefix-rule 2026-12-08: helped, B2 found its 1 no-verdict sentence with `grammar-rows --check`/`--prose` (calls 61, 68) and fixed it before its scoped verify, which passed first time in 44 s; none of the 7 grammar-page units' scoped verifies failed `grammar rows` on a no-verdict sentence (P2's failure was a cite, M2's a stale block)

### OPT-021 Planner waits for its research units' answers

- **Tier:** unattended
- **Applied:** 2026-12-07, `76b8f95d9`, `tips-from_cloud-launch-hold.md` #1
- **Cause:** while its four research units ran, the planner read the same files and ranges itself (calls 13 to 21), so that ground was paid for twice (about 160k weighted tokens, 120k avoidable)
- **Change:** `.claude/agents/planner.md`: *Research* step 2, while the units run, read none of the files named in their prompts and wait for the answers
- **Expected:** about 120k weighted tokens per run whose planner starts research units
- **Watch:** the planner's Read and `sed -n` calls between starting its research units and their answers: whether any reads a file a unit's prompt names, and the tokens those calls cost
- **Harm:** a planner that idles past its units and then reads more after the answers than before, or a plan that misses a fact the early reads used to catch
- **Status:** kept
- **Runs:**
  - lexicon-search-index-split 2026-12-07: not exercised, the planner started no research unit (0 subagents)
  - runner-no-auto-reload-parallel 2026-12-08: not exercised, no planner and no research units
  - runner-hardening 2026-12-07: helped, between starting its 7 research units (calls 14 to 20) and their answers the planner made 3 calls (21 to 23), none on a file a unit's prompt named: a `git log` and two slices of an earlier plan for its shape (about 4.4k result tokens), then it waited
  - scope-traits-reading-changes 2026-12-07: helped, between starting its 4 research units (calls 11 to 14) and their answers 2.1 minutes later, the planner made 4 calls (15 to 18) on `grammar-tables.md` and `conducting.md`, about 3k tokens, and none on a file a unit's prompt names (the entry's cause: 9 calls, about 160k); after the answers it read 7 slices (calls 20 to 26, about 5k tokens)
  - runner-hardening-core 2026-12-08: helped, between starting its 8 research units (04:19:07) and their answers (04:20:09) the planner made 3 calls (`unit-cap`, a `git show`, a grep of the follow-ups, about 1k tokens), none on a file a unit's prompt named, then waited

### OPT-022 Workers run a test file under a time limit

- **Tier:** unattended
- **Applied:** 2026-12-07, `0c38020b5`, `tips-from_cloud-launch-hold.md` #2
- **Cause:** a worker's test fake looped, and `npm test -- FILE | tail -30` ran with no time limit: Bash moved it to the background at 120 s and the worker waited 200 s more on its output file, holding P3's critical path for 5.6 minutes (about 4.6 avoidable, and about 40k weighted tokens)
- **Change:** `.claude/agents/worker.md`: run one test file as `timeout 90 npm test -- FILE`; a run that reaches the limit or moves to the background is hung, so kill it, find the test with `--test-name-pattern`, and never wait for it or poll its output file
- **Expected:** about 4.5 critical-path minutes and 40k weighted tokens per run with a hung test run
- **Watch:** worker `npm test -- FILE` calls: whether they run under `timeout`, and the time from a hung run's start to its kill
- **Harm:** a test file that passes but is cut off by the limit and rerun, or a worker that reports a hang for a slow but healthy file
- **Status:** kept
- **Runs:**
  - lexicon-search-index-split 2026-12-07: not exercised, no test run hung: every worker test-file call (M1's on `scripts/move-decl.test.ts` and the L1 rerun's 2) ran under `timeout 90`, each ended in under 5 s, and none was cut off
  - runner-no-auto-reload-parallel 2026-12-08: helped, all 11 `npm test -- FILE` calls of the 3 workers that ran tests (R1, M1, S2) ran under `timeout 90` or `timeout 120`, and none hung
  - runner-hardening 2026-12-07: helped, 14 of 14 workers ran all 83 `npm test -- FILE` calls under `timeout` (90, 120 or 200 s); no exit 124, so no hung run and no passing file cut off
  - scope-traits-reading-changes 2026-12-07: not exercised, no test run hung: all 4 worker test-file calls (C1 calls 28 and 53, F1 calls 44 and 52) ran under `timeout 90`, each ended in under 8 s, and none was cut off
  - runner-hardening-core 2026-12-08: helped, all 47 `npm test -- FILE` calls of the 15 workers that ran tests ran under `timeout` (90 to 290 s); no exit 124, so no hung run and no passing file cut off

### OPT-023 brief --phase names an empty phase

- **Tier:** unattended
- **Applied:** 2026-12-07, `cc5916943`, `tips-from_parse-cli-rejection-id.md` #1; extended 2026-12-08, `2f3d7ded5`, `tips-from_simplify-page-fixes.md` #2
- **Cause:** a phase line whose prose held *no unit* parsed as no wave, so `brief --phase P1 --write DIR` briefed nothing, printed nothing and exited 0; the planner spent 7 calls finding out why (about 77k weighted tokens, 65k avoidable, and 0.4 minutes). In simplify-page-fixes the planner's bullet said "no unit needs another's output", and it spent 6 calls on the same silence (about 85k weighted tokens, 70k avoidable)
- **Change:** `scripts/brief.ts`, `scripts/lib/brief-plan.ts`: when `--phase` gives no job, print `phase <id>: no units to brief` on stderr, with the reason when the phase's line reads as no wave, quoting the words that matched and saying to reword the line if the phase has units, and still exit 0
- **Expected:** about 65k weighted tokens and 0.4 planning minutes for each plan whose phase line trips the no-wave pattern
- **Watch:** planner or conductor transcripts where `brief --phase` printed *no units to brief*, and how many calls went on the phase line after it
- **Harm:** the line on a phase meant to have no units that makes a conductor halt or question it, or a caller that reads `brief`'s stderr and breaks on it
- **Probe:** `planner: bash /(^|&&|;|\bdo|\bthen)\s*(npm run (-s )?brief|npx --no-install tsx scripts\/brief\.ts)\b[^\n]*--phase/` or `conductor: bash /(^|&&|;|\bdo|\bthen)\s*(npm run (-s )?brief|npx --no-install tsx scripts\/brief\.ts)\b[^\n]*--phase/`
- **Status:** superseded by OPT-057
- **Runs:**
  - lexicon-search-index-split 2026-12-07: not exercised, the planner's one `brief --phase P1 --write` (call 34) and the conductor's two briefs printed a brief line with `[split]`, never *no units to brief*
  - runner-no-auto-reload-parallel 2026-12-08: not exercised, no `brief --phase` printed *no units to brief*
  - runner-hardening 2026-12-07: helped, at planner call 32 `brief --phase P1` printed *no units to brief* and named the phase line's wording; one Edit of that line (call 33) and the rerun (call 37) briefed all 7 units
  - scope-traits-reading-changes 2026-12-07: not exercised, the planner's 2 `brief --phase 1 --write` calls (33, 37) and the conductor's one (25) printed brief lines, never *no units to brief*
  - runner-hardening-core 2026-12-08: not exercised, the planner's 2 rounds of `brief --phase` (4 phases each) printed a brief line for every unit, never *no units to brief*
  - runner-dependency-sync 2026-12-08: not exercised, the planner ran `brief --phase` for P1 and P2 and the P1 conductor for P1, and no transcript of the run has *no units to brief*
  - unit-worktree-skips-baseline-wait 2026-12-08: not exercised, `brief --phase P1` briefed 4 units for the planner and for the conductor
  - exact-optional-property-types 2026-12-08: not exercised, `brief --phase` briefed 8 units
  - scope-traits-row-fields 2026-12-08: not exercised, the planner's 6 `brief --phase` runs and the conductors' runs each printed brief lines, never *no units to brief*
  - scope-traits-badges 2026-12-08: not exercised, `brief --phase 1` listed four briefs in each of its 3 runs and never printed *no units to brief*
  - optimization-refill-2026-12-08 2026-12-08: not exercised, `brief --phase P1` briefed 5 units and printed no *no units to brief*
  - last-phase-plan-cleanup 2026-12-08: not exercised, `brief --phase P1` printed no *no units to brief* line (planner call 23)
  - md-balance-headless-editor 2026-12-08: not exercised, the 4 `brief --phase P1` runs (planner calls 13 and 20, second planner call 9, conductor call 11) each printed a brief line, never *no units to brief*
  - find-mass-edit 2026-12-08: not exercised, `brief --phase` printed no *no units to brief* in 4 transcripts
  - runner-one-stop 2026-12-08: not exercised, no `brief --phase` printed *no units to brief*; the phase 2 conductor found its phase's unit paragraphs missing by grep (call 8) before it ran `brief`
  - runner-story-stage 2026-12-08: not exercised, `brief --phase` printed no *no units to brief* in the planner's 2 runs or either conductor's
  - runner-stop-at-time-and-story 2026-12-08: not exercised, probe matched nothing
  - verify-worktree-fixes 2026-12-08: not exercised, probe matched nothing
  - simplify-numbers-prefix-rule 2026-12-08: not exercised, probe matched nothing
  - realizer-tidy-order 2026-12-08: not exercised, all 3 phases had units, and the planner's 2 `brief --phase` loops and the conductor's 1 printed no *no units to brief*
  - parse-solve-spec-fixes 2026-12-08: not exercised, probe matched nothing
  - reader-fixes 2026-12-08: not exercised, probe matched nothing
  - mind-map-gloss-fixes 2026-12-08: not exercised, probe matched nothing
  - standing-refill-on-demand 2026-12-08: not exercised, probe matched nothing
  - realizer-gaps-numbers-cites 2026-12-09: not exercised, probe matched nothing
  - realizer-gaps-stances-joins 2026-12-09: not exercised, probe matched nothing
  - browser-checks 2026-12-09: not exercised, probe matched nothing
  - simplify-numbers-magnitude-and-spelling 2026-12-09: not exercised, the planner's 2 `brief --phase` loops and the conductors' briefs never printed *no units to brief*
  - backlog-store-cloud 2026-12-10: not exercised, probe matched nothing
  - backlog-store-parks 2026-12-10: not exercised, probe matched nothing

### OPT-024 Workers run the tests of a changed data file

- **Tier:** unattended
- **Applied:** 2026-12-08, `7196c6061`, `tips-from_simplify-page-fixes.md` #3
- **Cause:** unit H changed cues in `data/closed-words.csv`, but in a wave `verify --changed` ran 0 test files for it, so H reported a pass; `src/closed-words.test.ts` failed P2's first full verify, and the conductor spent a 126 s verify and 4 calls finding the pages (about 56k weighted tokens and 2.5 critical-path minutes)
- **Change:** `.claude/agents/worker.md`: the scoped check runs no test for a changed `data/` file while unit worktrees exist, so find the tests that read it with `grep -rl`, run them, and report a failure whose fix is off the unit's list
- **Expected:** about 56k weighted tokens and 2.5 critical-path minutes per run where a unit's data edit breaks a test
- **Watch:** workers that edit a file under `data/`: whether they run the tests that read it, and full verifies that fail on such a test after the leaf reported a pass
- **Harm:** workers that run long test files for data edits no test reads, or that fix pages off their list to make the test pass
- **Probe:** `worker: edit data/**` or `worker: bash /format-json/`
- **Status:** trial
- **Runs:**
  - runner-no-auto-reload-parallel 2026-12-08: not exercised, no worker edited `data/`
  - runner-hardening 2026-12-07: not exercised, no worker edited a file under `data/`
  - scope-traits-reading-changes 2026-12-07: not exercised, no worker edited a file under `data/`
  - runner-hardening-core 2026-12-08: not exercised, no worker edited a file under `data/`
  - runner-dependency-sync 2026-12-08: not exercised, no unit edited a file under `data/`
  - unit-worktree-skips-baseline-wait 2026-12-08: not exercised, no file under `data/` edited
  - exact-optional-property-types 2026-12-08: not exercised, no unit edited a file under `data/`
  - scope-traits-row-fields 2026-12-08: not exercised, no worker edited a file under `data/`
  - scope-traits-badges 2026-12-08: not exercised, no unit edited a file under `data/`
  - optimization-refill-2026-12-08 2026-12-08: not exercised, no worker edited a file under `data/` (0 of 5)
  - last-phase-plan-cleanup 2026-12-08: not exercised, no unit edited a file under `data/`
  - md-balance-headless-editor 2026-12-08: not exercised, no file under `data/` edited
  - find-mass-edit 2026-12-08: not exercised, 0 files changed under `data/`
  - runner-one-stop 2026-12-08: not exercised, no worker edited a file under `data/`
  - runner-story-stage 2026-12-08: not exercised, no unit edited a file under `data/`
  - runner-stop-at-time-and-story 2026-12-08: not exercised, probe matched nothing
  - verify-worktree-fixes 2026-12-08: not exercised, probe matched nothing
  - simplify-numbers-prefix-rule 2026-12-08: not exercised, no unit edited `data/`; the probe matched M2's `format-json` on `scripts/site-redirects.json` (0 of 8 units)
  - realizer-tidy-order 2026-12-08: not exercised, probe matched nothing
  - parse-solve-spec-fixes 2026-12-08: not exercised, probe matched nothing
  - reader-fixes 2026-12-08: not exercised, probe matched nothing
  - mind-map-gloss-fixes 2026-12-08: not exercised, probe matched nothing
  - standing-refill-on-demand 2026-12-08: not exercised, probe matched nothing
  - realizer-gaps-numbers-cites 2026-12-09: not exercised, probe matched nothing
  - realizer-gaps-stances-joins 2026-12-09: not exercised, probe matched nothing
  - browser-checks 2026-12-09: not exercised, probe matched nothing
  - simplify-numbers-magnitude-and-spelling 2026-12-09: not exercised, probe matched nothing
  - backlog-store-cloud 2026-12-10: not exercised, probe matched nothing
  - backlog-store-parks 2026-12-10: not exercised, probe matched nothing
  - code-doc-comments 2026-12-10: not exercised, probe matched nothing
  - done-sections 2026-12-10: not exercised, probe matched nothing
  - follow-ups-refill-2026-12-11 2026-12-10: not exercised, probe matched nothing
  - registry-leaf-entries 2026-12-11: not exercised, probe matched nothing
  - simplify-clause-words-reach-and-seams 2026-12-11: not exercised, probe matched nothing
  - runner-and-cloud-fixes 2026-12-11: not exercised, probe matched nothing
  - interactive-claims 2026-12-11: not exercised, probe matched nothing
  - simplify-hooks-relations-merges 2026-12-11: not exercised, probe matched nothing
  - simplify-joins-endings-arity 2026-12-11: not exercised, probe matched nothing
  - test-cost-tool-tests 2026-12-11: not exercised, probe matched nothing
  - simplify-hooks-relations-landmarks 2026-12-11: not exercised, probe matched nothing
  - simplify-speech-spans-turn-words 2026-12-11: not exercised, probe matched nothing
  - lean-tests-mock-clock 2026-12-12: not exercised, probe matched nothing
  - simplify-speech-spans-replies 2026-12-12: not exercised, probe matched nothing
  - lean-tests-trim-workflow 2026-12-13: not exercised, probe matched nothing
  - lean-tests-recorded-git 2026-12-13: not exercised, probe matched nothing
  - lean-tests-shard-load 2026-12-14: not exercised, probe matched nothing
  - token-report-story-sessions 2026-12-14: not exercised, probe matched nothing
  - story-effort-required 2026-12-14: not exercised, probe matched nothing
  - urgent-follow-ups 2026-12-15: not exercised, probe matched nothing
  - hygiene-untangle-interpret 2026-12-15: not exercised, probe matched nothing
  - rulings-clause 2026-12-15: not exercised, probe matched nothing
  - hygiene-dedupe-tooling 2026-12-15: not exercised, probe matched nothing
  - story-model 2026-12-15: not exercised, probe matched nothing
  - decision-records 2026-12-15: not exercised, probe matched nothing
  - rulings-roles-intention 2026-12-15: not exercised, probe matched nothing
  - hygiene-eslint-code 2026-12-15: not exercised, probe matched nothing
  - agent-decision-ledger 2026-12-15: not exercised, probe matched nothing
  - hygiene-untangle-parse 2026-12-15: not exercised, probe matched nothing
  - lean-tests-trim-engine 2026-12-15: not exercised, probe matched nothing
  - lean-tests-trim-language 2026-12-15: not exercised, probe matched nothing
  - hygiene-dedupe-engine 2026-12-15: not exercised, probe matched nothing
  - rulings-speech-dependents 2026-12-16: not exercised, probe matched nothing
  - rulings-numbers 2026-12-16: not exercised, probe matched nothing
  - rulings-comparatives-relations 2026-12-16: not exercised, probe matched nothing
  - rulings-stand-ins 2026-12-16: not exercised, probe matched nothing
  - rulings-predication-questions 2026-12-16: not exercised, probe matched nothing
  - rulings-numbers-special-values 2026-12-16: not exercised, probe matched nothing
  - rulings-close-tables-refactor 2026-12-16: not exercised, probe matched nothing
  - rulings-pages-and-data 2026-12-17: not exercised, probe matched nothing
  - gap-classes-member-claims 2026-12-17: not exercised, probe matched nothing
  - prose-in-step-judge-intermediate-1 2026-12-17: helped, C11c ran `npm test -- src/closed-words.test.ts` right after each of its two `data/closed-words.csv` edits (calls 139, 142)
  - runner-ui-done-panel 2026-12-18: not exercised, probe matched nothing
  - verify-changed-owner-gaps 2026-12-18: not exercised, probe matched nothing
  - grammar-follow-ups-2026-12-17 2026-12-18: helped, C5 edited `data/closed-words.csv` and ran its test file (calls 21 and 53); P1's full verify failed on no test that reads it
  - forms-word-drill 2026-12-19: not exercised, probe matched nothing
  - forms-role-letters 2026-12-19: not exercised, probe matched nothing
  - focus-epic 2026-12-19: not exercised, probe matched nothing
  - runner-idle-and-pause 2026-12-19: not exercised, probe matched nothing

### OPT-025 A failed grammar rows job lists only its no-verdict lines

- **Tier:** unattended
- **Applied:** 2026-12-08, `4f19d4b85`, `tips-from_simplify-page-fixes.md` #1
- **Cause:** a failed `grammar rows` job in `verify --changed` lists about 130 passing `grammar-rows --prose <page> (judged)` lines as new and hides the one `no verdict` line, so four agents spent 2 to 4 calls each on the log (part of about 95k avoidable weighted tokens; low confidence, since other code may read those keys)
- **Change:** `scripts/verify.ts`: in `--changed`, a failed `grammar rows` job lists only its `no verdict` lines as new
- **Expected:** a few calls per worker whose scoped verify fails on `grammar rows`, beyond what OPT-020 saves
- **Watch:** workers that spend 3 or more calls finding a `no verdict` sentence in the verify log
- **Harm:** a failed `grammar rows` job whose cause the shorter list hides, or code that read the dropped keys
- **Probe:** `worker: bash /verify-last\.log|verify -- --last/` or `worker: read tmp/logs/verify-last.log` or `style-editor: bash /verify-last\.log|verify -- --last/` or `style-editor: read tmp/logs/verify-last.log`
- **Status:** dormant (was deferred: a later retro finds another worker that spent 3 or more calls finding a `no verdict` sentence in the verify log)
- **Runs:**
  - runner-no-auto-reload-parallel 2026-12-08: not exercised, no `grammar rows` failure
  - runner-hardening 2026-12-07: not exercised, no `grammar rows` failure
  - scope-traits-reading-changes 2026-12-07: not exercised, no `grammar rows` job failed; C1 and F1 each spent 1 call on the verify log, for a stale read-by block
  - runner-hardening-core 2026-12-08: not exercised, no `grammar rows` failure
  - runner-dependency-sync 2026-12-08: not exercised, no `grammar rows` failure in any verify
  - unit-worktree-skips-baseline-wait 2026-12-08: not exercised, no `grammar rows` job failed
  - exact-optional-property-types 2026-12-08: not exercised, no `grammar rows` job failed
  - scope-traits-row-fields 2026-12-08: not exercised, no worker met a `no verdict` line; the phase 3 conductor spent 3 calls (46 to 48) finding one under 129 `(judged)` lines of a full verify, which the entry's `--changed` change does not cover
  - scope-traits-badges 2026-12-08: not exercised, S1's failed `grammar rows` job listed 129 new keys, and S1 found the cause in 1 call (27), under the trigger of 3
  - optimization-refill-2026-12-08 2026-12-08: not exercised, no `grammar rows` failure
  - last-phase-plan-cleanup 2026-12-08: not exercised, no `grammar rows` job failed
  - md-balance-headless-editor 2026-12-08: not exercised, no `grammar rows` failure
  - find-mass-edit 2026-12-08: not exercised, no `grammar rows` failure in any worker's verify
  - runner-one-stop 2026-12-08: not exercised, no `grammar rows` failure
  - runner-story-stage 2026-12-08: not exercised, no `grammar rows` failure
  - runner-stop-at-time-and-story 2026-12-08: not exercised, A1's 2 greps of `verify-last.log` looked for a test diff, not a `no verdict` sentence
  - verify-worktree-fixes 2026-12-08: not exercised, the 3 matched worker greps of `verify-last.log` (T1 twice, S2 once) looked for tsc errors and test files; no `no verdict` line came up
  - simplify-numbers-prefix-rule 2026-12-08: not exercised, no unit looked for a no-verdict sentence in the verify log; the 5 matched calls looked for `read-by`, `tsc vitepress` and `--render` lines
  - realizer-tidy-order 2026-12-08: not exercised, probe matched nothing
  - parse-solve-spec-fixes 2026-12-08: not exercised, probe matched nothing
  - reader-fixes 2026-12-08: not exercised, verify-log greps (A3 2 calls, B1 1, A2 1) looked for `new since the baseline` and `realizer files import only`, not a `no verdict` sentence
  - mind-map-gloss-fixes 2026-12-08: not exercised, the 5 matched worker calls (A2 1, B3 2, B4 2) looked up `tsc` or `vue-tsc` errors in `verify-last.log`, not a `no verdict` sentence
  - standing-refill-on-demand 2026-12-08: not exercised, one worker grep of `verify-last.log` (C1), no search for a `no verdict` sentence in any of 14 workers
  - realizer-gaps-numbers-cites 2026-12-09: not exercised, the matched verify-log greps (U1 6, U2 3, U3 6, U4 3) looked for the 16 `lint ageben` keys, not a `no verdict` sentence
  - realizer-gaps-stances-joins 2026-12-09: not exercised, the matched verify-log greps (U1, U3, U6) looked for the 16 `lint ageben` keys, not for a `no verdict` sentence
  - browser-checks 2026-12-09: not exercised, probe matched nothing
  - simplify-numbers-magnitude-and-spelling 2026-12-09: not exercised, the workers' log searches (E1, S2, K1, Z2) were for old `lint ageben` keys, not a `no verdict` sentence
  - backlog-store-cloud 2026-12-10: not exercised, trigger not met: the 7 matched `verify-last.log` lookups (R1, S1, C1) were after test failures and job lists, none after a `no verdict` sentence
  - backlog-store-parks 2026-12-10: not exercised, no grammar rows job; the 4 matched calls were X2's `verify --last` on its own tsc errors and scripts that only quote the log name
  - code-doc-comments 2026-12-10: not exercised, probe matched nothing
  - done-sections 2026-12-10: not exercised, probe matched nothing
  - follow-ups-refill-2026-12-11 2026-12-10: not exercised, probe matched nothing
  - registry-leaf-entries 2026-12-11: not exercised, no grammar rows job; the 7 matched `verify-last.log` lookups (C1 calls 61, 68, 69; C5 43, 44) followed a failing test, tsc errors and job lists, none a `no verdict` sentence
  - simplify-clause-words-reach-and-seams 2026-12-11: not exercised, probe matched nothing
  - runner-and-cloud-fixes 2026-12-11: not exercised, probe matched nothing
  - interactive-claims 2026-12-11: not exercised, probe matched nothing
  - simplify-hooks-relations-merges 2026-12-11: not exercised, probe matched nothing
  - simplify-joins-endings-arity 2026-12-11: not exercised, probe matched nothing
  - test-cost-tool-tests 2026-12-11: not exercised, probe matched nothing
  - simplify-hooks-relations-landmarks 2026-12-11: not exercised, probe matched nothing
  - simplify-speech-spans-turn-words 2026-12-11: not exercised, probe matched nothing
  - lean-tests-mock-clock 2026-12-12: not exercised, probe matched nothing
  - simplify-speech-spans-replies 2026-12-12: not exercised, probe matched nothing
  - lean-tests-trim-workflow 2026-12-13: not exercised, the one match is a C10 heredoc of test source; no worker searched the verify log for a no-verdict line
  - lean-tests-recorded-git 2026-12-13: not exercised, probe matched nothing
  - lean-tests-shard-load 2026-12-14: not exercised, probe matched nothing
  - token-report-story-sessions 2026-12-14: not exercised, probe matched nothing
  - story-effort-required 2026-12-14: not exercised, probe matched nothing
  - urgent-follow-ups 2026-12-15: not exercised, probe matched nothing
  - hygiene-untangle-interpret 2026-12-15: not exercised, probe matched nothing
  - rulings-clause 2026-12-15: not exercised, the leaf's verify-log greps (C1 calls 89–92) looked for deferred test files, not for a `no verdict` sentence
  - hygiene-dedupe-tooling 2026-12-15: not exercised, probe matched nothing
  - story-model 2026-12-15: not exercised, probe matched nothing
  - decision-records 2026-12-15: not exercised, probe matched nothing
  - rulings-roles-intention 2026-12-15: not exercised, probe matched nothing
  - hygiene-eslint-code 2026-12-15: not exercised, probe matched nothing
  - agent-decision-ledger 2026-12-15: not exercised, probe matched nothing
  - hygiene-untangle-parse 2026-12-15: not exercised, probe matched nothing
  - lean-tests-trim-engine 2026-12-15: not exercised, probe matched nothing
  - lean-tests-trim-language 2026-12-15: not exercised, probe matched nothing
  - hygiene-dedupe-engine 2026-12-15: not exercised, probe matched nothing
  - rulings-speech-dependents 2026-12-16: not exercised, probe matched nothing
  - rulings-numbers 2026-12-16: not exercised, probe matched nothing
  - rulings-comparatives-relations 2026-12-16: not exercised, probe matched nothing
  - rulings-stand-ins 2026-12-16: not exercised, probe matched nothing
  - rulings-predication-questions 2026-12-16: not exercised, the style-editor's 3 `verify-last.log` calls looked for a stale render stamp, not a `no verdict` sentence
  - rulings-numbers-special-values 2026-12-16: not exercised, probe matched nothing
  - rulings-close-tables-refactor 2026-12-16: not exercised, probe matched nothing
  - rulings-pages-and-data 2026-12-17: not exercised, probe matched nothing
  - gap-classes-member-claims 2026-12-17: not exercised, probe matched nothing
  - prose-in-step-judge-intermediate-1 2026-12-17: not exercised, C7 and C8 grepped `verify-last.log` to filter out the expected no-verdict lines; no leaf searched for a no-verdict sentence
  - runner-ui-done-panel 2026-12-18: not exercised, probe matched nothing
  - verify-changed-owner-gaps 2026-12-18: not exercised, probe matched nothing
  - grammar-follow-ups-2026-12-17 2026-12-18: not exercised, C3's 3 and C7's 4 `verify-last.log` calls looked for stale stamps and read-by blocks their own row edits caused; no `no verdict` sentence
  - forms-word-drill 2026-12-19: not exercised, probe matched nothing
  - forms-role-letters 2026-12-19: not exercised, probe matched nothing
  - focus-epic 2026-12-19: not exercised, probe matched nothing
  - runner-idle-and-pause 2026-12-19: not exercised, probe matched nothing

### OPT-026 Runner reads only the slice of another procedure page

- **Tier:** unattended
- **Applied:** 2026-12-08, `09e791d2a`, `tips-from_runner-no-auto-reload-parallel.md` #2
- **Cause:** a session runner read `queues.md` whole (244 lines, 19k tokens) at 61k of context to learn what to do with a story that has no plan, and carried it through 43 more calls, about 105k avoidable weighted tokens; only *The planner* (about 0.6k tokens) touched its question
- **Change:** `docs/meta/procedures/runs.md`: the *stays lean* list in *Roles* says the runner reads another procedure page only by its outline and the section it needs, never `queues.md` whole
- **Expected:** about 100k weighted tokens per session run whose runner consults another procedure page
- **Watch:** runner transcripts: Read or `cat` calls on a whole procedure page (`queues.md` above all), against outline-then-range reads
- **Harm:** a runner that misses a rule outside the slice it read and takes a wrong step, or spends more calls on outline and ranges than the whole page would have cost
- **Probe:** `runner: read docs/meta/procedures/queues.md`
- **Status:** dormant (was trial)
- **Runs:**
  - runner-hardening 2026-12-07: not exercised, a queue run with no runner session
  - runner-hardening-core 2026-12-08: not exercised, `npm run run-queue` ran the plan, with no runner session
  - runner-dependency-sync 2026-12-08: not exercised, no runner session: `npm run run-queue` ran the run
  - unit-worktree-skips-baseline-wait 2026-12-08: not exercised, `run-queue` ran the plan, so there was no runner session
  - exact-optional-property-types 2026-12-08: not exercised, the queue ran with no runner session
  - scope-traits-row-fields 2026-12-08: not exercised, a queue run has no runner session
  - scope-traits-badges 2026-12-08: not exercised, the queue ran the plan with no runner session
  - optimization-refill-2026-12-08 2026-12-08: not exercised, no runner session (`run-queue` ran the plan)
  - last-phase-plan-cleanup 2026-12-08: not exercised, a queue run has no runner session; the planner read `queues.md` by its outline and one range (lines 131 to 245)
  - md-balance-headless-editor 2026-12-08: not exercised, a queue run has no runner session
  - find-mass-edit 2026-12-08: not exercised, `run-queue` ran the plan, with no runner session
  - runner-one-stop 2026-12-08: not exercised, a queue run with no runner session
  - runner-story-stage 2026-12-08: not exercised, a queue run has no runner session
  - runner-stop-at-time-and-story 2026-12-08: not exercised, a queue run with no runner session; the planner read `queues.md` by slices (calls 6, 12, 13)
  - verify-worktree-fixes 2026-12-08: not exercised, a queue run has no runner session; the planner read `queues.md` by its outline and one 34-line slice
  - simplify-numbers-prefix-rule 2026-12-08: not exercised, a queue run has no runner session (4 sessions: the planner and 3 conductors)
  - realizer-tidy-order 2026-12-08: not exercised, a run-queue run with no runner session
  - parse-solve-spec-fixes 2026-12-08: not exercised, no runner session ran (a `run-queue` run); the 2 planners read `queues.md` by outline and one 34-line range
  - reader-fixes 2026-12-08: not exercised, a `run-queue` run has no runner transcript
  - mind-map-gloss-fixes 2026-12-08: not exercised, a queue run has no runner session; the planner read `queues.md` by its outline and one 36-line range
  - standing-refill-on-demand 2026-12-08: not exercised, a queue run with no runner session transcript to judge
  - realizer-gaps-numbers-cites 2026-12-09: not exercised, a queue run with no runner session
  - realizer-gaps-stances-joins 2026-12-09: not exercised, no runner session in this run-queue run; the planner and conductors read procedure pages in slices
  - browser-checks 2026-12-09: not exercised, a queue run with no runner session (planner and conductor only)
  - simplify-numbers-magnitude-and-spelling 2026-12-09: not exercised, a queue run with no runner session
  - backlog-store-cloud 2026-12-10: not exercised, a queue run has no runner session; the 5 conductors and the planner read procedure pages by `npm run procedure` slices
  - backlog-store-parks 2026-12-10: not exercised, `run-queue` ran the plan, with no runner session
  - calculated-points 2026-12-10: not exercised, a run-queue run has no runner session transcript
  - code-doc-comments 2026-12-10: not exercised, `npm run run-queue` ran the story, so there was no runner session
  - done-sections 2026-12-10: not exercised, a run-queue run has no runner session
  - follow-ups-refill-2026-12-11 2026-12-10: not exercised, a queue run with no runner transcript among the story's sessions
  - backlog-store-folders 2026-12-10: not exercised, no runner transcript among the run's sessions
  - backlog-store-types 2026-12-10: not exercised, a queue run has no runner session; the six phase owners loaded only `conducting` and `queues` sections by id
  - registry-leaf-entries 2026-12-11: not exercised, the story's sessions are the two phase owners and their leaves; no runner transcript was in the pack
  - simplify-clause-words-reach-and-seams 2026-12-11: not exercised, a `run-queue` run has no runner session; the phase owner made no whole-page procedure read (all its procedure reads were slices)
  - runner-and-cloud-fixes 2026-12-11: not exercised, a session build has no runner session
  - interactive-claims 2026-12-11: not exercised, a queue run: no runner session among the story's 4 sessions
  - simplify-hooks-relations-merges 2026-12-11: not exercised, no runner session in this run (one session build and a run-merger)
  - simplify-joins-endings-arity 2026-12-11: not exercised, a queue run with no runner session
  - cli-spec-lint 2026-12-11: not exercised, a session build with no runner session
  - test-cost-tool-tests 2026-12-11: not exercised, no runner session; the session build read procedure slices only (call 6, 8k)
  - simplify-hooks-relations-landmarks 2026-12-11: not exercised, a queue run with no runner session
  - simplify-speech-spans-turn-words 2026-12-11: not exercised, a queue run has no runner session
  - fail-loudly-find-realize 2026-12-12: not exercised, a session build with no runner session
  - lean-tests-mock-clock 2026-12-12: not exercised, a queue run and a session build with no runner session
  - simplify-speech-spans-replies 2026-12-12: not exercised, a queue run with no runner session
  - lean-tests-trim-workflow 2026-12-13: not exercised, no runner session (a crashed phase, then a session build)
  - lean-tests-recorded-git 2026-12-13: not exercised, a session build has no runner session; its 9 procedure reads were all sections through `npm run procedure`
  - lean-tests-shard-load 2026-12-14: not exercised, a session build with no runner transcript
  - token-report-story-sessions 2026-12-14: not exercised, probe matched nothing
  - story-effort-required 2026-12-14: not exercised, probe matched nothing
  - urgent-follow-ups 2026-12-15: not exercised, probe matched nothing
  - hygiene-untangle-interpret 2026-12-15: not exercised, probe matched nothing
  - rulings-clause 2026-12-15: not exercised, probe matched nothing
  - hygiene-dedupe-tooling 2026-12-15: not exercised, probe matched nothing
  - story-model 2026-12-15: not exercised, probe matched nothing
  - decision-records 2026-12-15: not exercised, probe matched nothing
  - rulings-roles-intention 2026-12-15: not exercised, probe matched nothing
  - hygiene-eslint-code 2026-12-15: not exercised, probe matched nothing
  - agent-decision-ledger 2026-12-15: not exercised, probe matched nothing
  - hygiene-untangle-parse 2026-12-15: not exercised, probe matched nothing
  - lean-tests-trim-engine 2026-12-15: not exercised, probe matched nothing
  - lean-tests-trim-language 2026-12-15: not exercised, probe matched nothing
  - hygiene-dedupe-engine 2026-12-15: not exercised, probe matched nothing
  - rulings-speech-dependents 2026-12-16: not exercised, probe matched nothing
  - rulings-numbers 2026-12-16: not exercised, probe matched nothing
  - rulings-comparatives-relations 2026-12-16: not exercised, probe matched nothing
  - rulings-stand-ins 2026-12-16: not exercised, probe matched nothing
  - rulings-predication-questions 2026-12-16: not exercised, probe matched nothing
  - rulings-numbers-special-values 2026-12-16: not exercised, probe matched nothing
  - rulings-close-tables-refactor 2026-12-16: not exercised, probe matched nothing
  - rulings-pages-and-data 2026-12-17: not exercised, probe matched nothing
  - gap-classes-member-claims 2026-12-17: not exercised, probe matched nothing
  - prose-in-step-judge-intermediate-1 2026-12-17: not exercised, probe matched nothing
  - runner-ui-done-panel 2026-12-18: not exercised, probe matched nothing
  - verify-changed-owner-gaps 2026-12-18: not exercised, probe matched nothing
  - grammar-follow-ups-2026-12-17 2026-12-18: not exercised, probe matched nothing
  - forms-word-drill 2026-12-19: not exercised, probe matched nothing
  - forms-role-letters 2026-12-19: not exercised, probe matched nothing
  - focus-epic 2026-12-19: not exercised, probe matched nothing
  - runner-idle-and-pause 2026-12-19: not exercised, probe matched nothing

### OPT-027 A conductor that outlives its runner session

- **Tier:** unattended
- **Applied:** 2026-12-08, `f7ccca64a`, `tips-from_runner-no-auto-reload-parallel.md` #3
- **Cause:** a process conductor runs as a background Bash task of the runner's session, so when that session ended the conductor was killed (exit 143) 37 s into its phase's full verify; a `--rest` conductor spent about 90k weighted tokens redoing its setup and restarted the verify about 2 minutes later, and the workers' reports were lost (low confidence: the first run to show it, and the user ended the session)
- **Change:** `scripts/conduct.ts`: start the conductor process detached from the runner's process group (`setsid` or `detached: true`), and have `npm run conduct` wait on the report file or the launch log line, so the runner's background Bash call still exits when the phase ends
- **Expected:** about 90k weighted tokens and 2 critical-path minutes per run whose session ends while a conductor runs
- **Watch:** phase owners killed (exit 143 or 130) by the end of the session that launched them, and the `--rest` owner's setup cost after one
- **Harm:** a detached phase owner left running after the user meant to stop the run, or a `npm run conduct` call that never exits
- **Probe:** `phase-owner: report /(phase owner|conductor) (died|was killed)|exit (143|130)\b|--rest\b/i`
- **Status:** dormant (was deferred: a later retro finds another phase owner killed (exit 143 or 130) by the end of the session that launched it)
- **Runs:**
  - runner-hardening 2026-12-07: not exercised, both conductors exited 0
  - runner-hardening-core 2026-12-08: not exercised, the 4 conductors exited 0
  - runner-dependency-sync 2026-12-08: not exercised, the planner and both conductors exited 0
  - unit-worktree-skips-baseline-wait 2026-12-08: not exercised, the P1 conductor exited 0
  - exact-optional-property-types 2026-12-08: not exercised, the conductor exited 0
  - scope-traits-row-fields 2026-12-08: not exercised, the planner and the three conductors exited 0
  - scope-traits-badges 2026-12-08: not exercised, the planner and the conductor both exited 0
  - optimization-refill-2026-12-08 2026-12-08: not exercised, the conductor exited 0
  - last-phase-plan-cleanup 2026-12-08: not exercised, the 1 conductor exited 0
  - md-balance-headless-editor 2026-12-08: not exercised, the 1 conductor exited 0 under `run-queue`
  - find-mass-edit 2026-12-08: not exercised, both conductors exited 0
  - runner-one-stop 2026-12-08: not exercised, the 3 conductors exited 0
  - runner-story-stage 2026-12-08: not exercised, both conductors exited 0
  - runner-stop-at-time-and-story 2026-12-08: not exercised, probe matched nothing
  - verify-worktree-fixes 2026-12-08: not exercised, probe matched nothing
  - simplify-numbers-prefix-rule 2026-12-08: not exercised, probe matched nothing
  - realizer-tidy-order 2026-12-08: not exercised, probe matched nothing
  - parse-solve-spec-fixes 2026-12-08: not exercised, probe matched nothing
  - reader-fixes 2026-12-08: not exercised, probe matched nothing
  - mind-map-gloss-fixes 2026-12-08: not exercised, probe matched nothing
  - standing-refill-on-demand 2026-12-08: not exercised, probe matched nothing
  - realizer-gaps-numbers-cites 2026-12-09: not exercised, probe matched nothing
  - realizer-gaps-stances-joins 2026-12-09: not exercised, probe matched nothing
  - browser-checks 2026-12-09: not exercised, probe matched nothing
  - simplify-numbers-magnitude-and-spelling 2026-12-09: not exercised, probe matched nothing
  - backlog-store-cloud 2026-12-10: not exercised, probe matched nothing
  - backlog-store-parks 2026-12-10: not exercised, probe matched nothing
  - code-doc-comments 2026-12-10: not exercised, probe matched nothing
  - done-sections 2026-12-10: not exercised, probe matched nothing
  - follow-ups-refill-2026-12-11 2026-12-10: not exercised, probe matched nothing
  - registry-leaf-entries 2026-12-11: not exercised, probe matched nothing
  - simplify-clause-words-reach-and-seams 2026-12-11: not exercised, probe matched nothing
  - runner-and-cloud-fixes 2026-12-11: not exercised, probe matched nothing
  - interactive-claims 2026-12-11: not exercised, probe matched nothing
  - simplify-hooks-relations-merges 2026-12-11: not exercised, probe matched nothing
  - simplify-joins-endings-arity 2026-12-11: not exercised, probe matched nothing
  - test-cost-tool-tests 2026-12-11: not exercised, probe matched nothing
  - simplify-hooks-relations-landmarks 2026-12-11: not exercised, probe matched nothing
  - simplify-speech-spans-turn-words 2026-12-11: not exercised, probe matched nothing
  - lean-tests-mock-clock 2026-12-12: not exercised, probe matched nothing
  - simplify-speech-spans-replies 2026-12-12: not exercised, probe matched nothing
  - lean-tests-trim-workflow 2026-12-13: not exercised, probe matched nothing
  - lean-tests-recorded-git 2026-12-13: not exercised, probe matched nothing
  - lean-tests-shard-load 2026-12-14: not exercised, probe matched nothing
  - token-report-story-sessions 2026-12-14: not exercised, probe matched nothing
  - story-effort-required 2026-12-14: not exercised, probe matched nothing
  - urgent-follow-ups 2026-12-15: not exercised, probe matched nothing
  - hygiene-untangle-interpret 2026-12-15: not exercised, probe matched nothing
  - rulings-clause 2026-12-15: not exercised, probe matched nothing
  - hygiene-dedupe-tooling 2026-12-15: not exercised, probe matched nothing
  - story-model 2026-12-15: not exercised, probe matched nothing
  - decision-records 2026-12-15: not exercised, probe matched nothing
  - rulings-roles-intention 2026-12-15: not exercised, probe matched nothing
  - hygiene-eslint-code 2026-12-15: not exercised, probe matched nothing
  - agent-decision-ledger 2026-12-15: not exercised, probe matched nothing
  - hygiene-untangle-parse 2026-12-15: not exercised, probe matched nothing
  - lean-tests-trim-engine 2026-12-15: not exercised, probe matched nothing
  - lean-tests-trim-language 2026-12-15: not exercised, probe matched nothing
  - hygiene-dedupe-engine 2026-12-15: not exercised, probe matched nothing
  - rulings-speech-dependents 2026-12-16: not exercised, probe matched nothing
  - rulings-numbers 2026-12-16: not exercised, probe matched nothing
  - rulings-comparatives-relations 2026-12-16: not exercised, probe matched nothing
  - rulings-stand-ins 2026-12-16: not exercised, probe matched nothing
  - rulings-predication-questions 2026-12-16: not exercised, probe matched nothing
  - rulings-numbers-special-values 2026-12-16: not exercised, probe matched nothing
  - rulings-close-tables-refactor 2026-12-16: not exercised, probe matched nothing
  - rulings-pages-and-data 2026-12-17: not exercised, probe matched nothing
  - gap-classes-member-claims 2026-12-17: not exercised, probe matched nothing
  - prose-in-step-judge-intermediate-1 2026-12-17: not exercised, probe matched nothing
  - runner-ui-done-panel 2026-12-18: not exercised, probe matched nothing
  - verify-changed-owner-gaps 2026-12-18: not exercised, probe matched nothing
  - grammar-follow-ups-2026-12-17 2026-12-18: not exercised, probe matched nothing
  - forms-word-drill 2026-12-19: not exercised, probe matched nothing
  - forms-role-letters 2026-12-19: not exercised, probe matched nothing
  - focus-epic 2026-12-19: not exercised, probe matched nothing
  - runner-idle-and-pause 2026-12-19: not exercised, probe matched nothing

### OPT-028 Nudge at a worker's first Bash read of a file

- **Tier:** unattended
- **Applied:** 2026-12-08, `12d1fc752`, `tips-from_runner-hardening.md` #2
- **Cause:** five of 14 workers each had an Edit refused with *has not been read yet* on a file they had read only through Bash, then read it with Read and made the same Edits again (about 62k weighted tokens); one relapse of the `worker.md` rule OPT-019 put in place
- **Change:** `scripts/hooks/nudge-read-before-edit.mjs`, `.claude/settings.json`: a nudge-only `PreToolUse` hook for Bash that, on a subagent's first `sed -n`, `cat` or `head` of one file under `scripts/`, `src/` or `docs/`, adds one line of context: Edit and Write refuse a file read only through Bash, so read the ranges you will change with Read; it fires once per agent and never denies
- **Expected:** about 60k weighted tokens per run whose workers read files through Bash before editing them
- **Watch:** worker Edits refused with *has not been read yet*, and whether the nudge fired in those workers before the refusal
- **Harm:** workers that Read whole files they only meant to inspect, or a nudge that fires more than once per agent
- **Status:** kept
- **Runs:**
  - runner-hardening-core 2026-12-08: promote, 4 Edits refused with *has not been read yet* in 3 workers of P3, each on `scripts/lib/run-queue-life.ts` after a `cat` of it: F3 (call 28), its first continuation (calls 12 and 13) and its second (call 14)
  - runner-dependency-sync 2026-12-08: helped, the nudge fired once in each of the 5 workers and none had an Edit refused (0 *has not been read yet* in the run). After it, S1, W1, D2 and R2 made Reads (4, 3, 2 and 6, all ranged but R2's one of the 63-line `scripts/lib/run-queue-deps.ts`) of the files they then edited; H1 had already Read its files, and did not Read `scripts/build.mjs`, the file it only inspected when the nudge fired. No worker Read whole a file it only inspected. The nudge also fired once in each of 5 of the planner's 6 read-only research units, which never edit; none changed its reads after it
  - unit-worktree-skips-baseline-wait 2026-12-08: helped, the nudge fired once in each of the 4 workers (after call 3, 3, 4 and 13) and 0 of their 46 Edit and Write calls were refused; after it, V1, D1 and E1 made a short Read (1 to 128 lines) of each range before editing it, and no worker read a whole file. It also fired once in each of the planner's 4 read-only research units, which make no Edit; none read a whole file after it
  - exact-optional-property-types 2026-12-08: helped, 8 fires in 8 workers (one each), 0 Edits refused with *has not been read yet*, and no whole-file Read after a fire (peak context 31k to 80k)

### OPT-029 brief warns large on a unit of over 15 files

- **Tier:** unattended
- **Applied:** 2026-12-08, `d3c1cf36f`, `tips-from_runner-hardening-core.md` #1
- **Cause:** F3 and M4 each named over 20 files on **May edit** and were planned as one worker each, then took ten workers between them (about 700k weighted tokens and 5 to 8 minutes of P3's critical path); `brief` warned `split` on 8 of the plan's 10 units, so the tag marked nothing about these two
- **Change:** `scripts/brief.ts`: `unitWarnings` adds `large` when a unit's **May edit** line names more than 15 files outside the editor notes (`LARGE_MAX_FILES`), named in the header comment's list of warnings
- **Expected:** with a planning rule that acts on it, about 600k weighted tokens and 5 critical-path minutes per run with a unit too large for one worker; the tag alone may change no plan
- **Watch:** planner `brief --phase` summary lines with `[large]`, and whether the planner split or resequenced those units; units of over 15 files that still needed continuations
- **Harm:** `large` on units that one worker finished, so the planner splits needlessly or learns to ignore the tag
- **Status:** superseded by OPT-035
- **Runs:**
  - runner-dependency-sync 2026-12-08: not exercised, the planner's `brief --phase` lines for P1 and P2 had `split` warnings and no `[large]`; the widest unit (R2) changed 7 files, and no unit needed a continuation
  - unit-worktree-skips-baseline-wait 2026-12-08: not exercised, the planner's `brief --phase` summary warned `split` on U1, V1 and E1 and `[large]` on none; each unit named 3 files at most
  - exact-optional-property-types 2026-12-08: not exercised, no `[large]` tag on the planner's 8 brief lines and no continuation
  - scope-traits-row-fields 2026-12-08: not exercised, the planner's first brief lines had `[split]` on T1 and B1, `[realize]` on F1 and no `[large]`; no unit needed a continuation
  - scope-traits-badges 2026-12-08: no effect, `[large]` was on G1 in the planner's 2 `brief --phase` runs and the conductor's 1 (38 files on **May edit**, 35 of them pages that `grammar-rows --render --write` writes); the planner spent 0 calls on it and neither split nor resequenced, and one worker finished G1 in 48 calls and 5.2 minutes with no continuation
  - optimization-refill-2026-12-08 2026-12-08: not exercised, no planner ran and no unit lists over 15 files
  - last-phase-plan-cleanup 2026-12-08: not exercised, no `[large]` on the planner's `brief --phase` lines, and no unit of over 15 files
  - md-balance-headless-editor 2026-12-08: not exercised, a one-file unit; no brief line had `[large]`
  - find-mass-edit 2026-12-08: no effect, no `[large]` on the planners' 6 brief lines; W1 got `[split] [large]` in the phase 2 conductor's brief only after the conductor added 2 test files (16 on **May edit**), and one worker finished it in 49 calls with no continuation and no split
  - runner-one-stop 2026-12-08: no effect, `[large]` was on R1 (26 files on **May edit**) in the planner's 2 `brief --phase` runs; the planner spent 0 calls on it and neither split nor resequenced, and R1 needed a continuation (53 and 57 calls, 1,066k weighted tokens). The first run in which the tagged unit did overrun; superseded by OPT-035, the refinement the source's sketch #1 names, rather than reverted as ineffective: the revert would remove the `large` tag that OPT-035's advice line reads

### OPT-030 Conductor notes say to read a long code file by its outline

- **Tier:** unattended
- **Applied:** 2026-12-08, `82827a0c0`, `tips-from_runner-hardening-core.md` #2
- **Cause:** M4's first worker read `scripts/run-queue.ts` (1,400 lines) whole in four consecutive ranges, though its item gave the ranges it needed (about 120k weighted tokens; about 40k needed); the worker's agent file already says to list headings and read ranges
- **Change:** `.claude/agents/conductor.md`: when a unit's list holds a code file of over 1,000 lines, the notes say to list it with `npm run -s outline -- FILE` and read ranges, never the whole file
- **Expected:** about 80k weighted tokens per worker that would read a long code file whole
- **Watch:** workers that read a code file of over 1,000 lines whole, in one Read or in consecutive ranges, and whether their notes named the outline
- **Harm:** workers that spend more calls on outlines and small ranges than the whole file would have cost, or notes that grow with a line per long file
- **Probe:** `worker: read {scripts/run-queue.test.ts,scripts/run-queue.ts,src/interpret/translate.ts,src/interpret/read.test.ts,scripts/english-helper-recall.ts,src/parse/resolve.ts,src/interpret/read.ts,src/parse/parse.test.ts,src/grammar/sets.generated.ts,src/parse/sentence-build.ts,scripts/runner-ui/page.ts,src/english-helper/analyze.ts}`
- **Status:** superseded by OPT-057
- **Runs:**
  - runner-dependency-sync 2026-12-08: not exercised, no worker read a code file of over 1,000 lines whole: R2 read one 46-line range of `scripts/run-queue.ts` (1,411 lines)
  - unit-worktree-skips-baseline-wait 2026-12-08: not exercised, the longest code file a worker read whole was `scripts/unit-worktree.ts` at 562 lines (U1, one Read, before its 18 edits to that file and its test)
  - exact-optional-property-types 2026-12-08: not exercised, no worker read a code file of over 1,000 lines whole (largest worker result 6k tokens)
  - scope-traits-row-fields 2026-12-08: not exercised, no worker read a code file of over 1,000 lines whole; B1 read `render.ts` and `scripts/grammar-rows.ts` in ranges of about 1k tokens
  - scope-traits-badges 2026-12-08: not exercised, no worker read a code file of over 1,000 lines whole (the longest, `src/grammar/types.ts` at 936 lines, was read in two slices)
  - optimization-refill-2026-12-08 2026-12-08: not exercised, no worker read a code file of over 1,000 lines whole (largest code read 3k tokens, by range, in S3)
  - last-phase-plan-cleanup 2026-12-08: not exercised, R1 read `scripts/run-queue.ts` (1,413 lines) only in `sed` ranges; the one file it read whole has 680 lines
  - md-balance-headless-editor 2026-12-08: not exercised, the worker read one range of `scripts/lint-md-balance.mjs` (477 lines); no code file over 1,000 lines
  - find-mass-edit 2026-12-08: not exercised, the longest file read whole was `src/find/pass.ts` at 583 to 621 lines (F1 call 4, W1 call 4), under 1,000
  - runner-one-stop 2026-12-08: not exercised, no worker read a code file of over 1,000 lines whole: the largest read results in the 8 workers were a brief (9k tokens) and `queues.md` (8k), and `scripts/run-queue.ts` (1,462 lines) was read by ranges
  - runner-story-stage 2026-12-08: not exercised, V2 read `scripts/runner-ui/page.ts` (1,054 lines) in 3 ranges of 100 to 130 lines, never whole
  - runner-stop-at-time-and-story 2026-12-08: not exercised, the trigger was not met: L1, A1 and U1 read `run-queue.ts`, `run-queue.test.ts` and `page.ts` by grep and ranges (L1 read about 590 of 1487 lines, U1 about 330 of 1087), and no worker read one whole
  - verify-worktree-fixes 2026-12-08: not exercised, probe matched nothing
  - simplify-numbers-prefix-rule 2026-12-08: not exercised, probe matched nothing
  - realizer-tidy-order 2026-12-08: not exercised, D2 and one research unit read only 2 ranges (17 and 13 lines) of the 1,156-line `src/interpret/read.ts`
  - parse-solve-spec-fixes 2026-12-08: not exercised, probe matched nothing
  - reader-fixes 2026-12-08: not exercised, A1, B1 and B4 read `src/interpret/read.ts` (1,186 lines) and `read.test.ts` in targeted ranges of 1–90 lines, never whole or in a run of consecutive ranges
  - mind-map-gloss-fixes 2026-12-08: not exercised, probe matched nothing
  - standing-refill-on-demand 2026-12-08: not exercised, C1 and E2 read `scripts/run-queue.ts` (1502 lines), `run-queue.test.ts` (1689) and `runner-ui/page.ts` (1099) only in targeted slices, at most 290 lines, never whole or in consecutive ranges
  - realizer-gaps-numbers-cites 2026-12-09: not exercised, probe matched nothing
  - realizer-gaps-stances-joins 2026-12-09: not exercised, probe matched nothing
  - browser-checks 2026-12-09: not exercised, probe matched nothing
  - simplify-numbers-magnitude-and-spelling 2026-12-09: not exercised, probe matched nothing
  - backlog-store-cloud 2026-12-10: not exercised, trigger not met: all 15 worker and research reads of `scripts/run-queue.ts` (1,498 lines) and `scripts/run-queue.test.ts` (1,811) were ranges (N2's largest 390 lines), none whole
  - backlog-store-parks 2026-12-10: not exercised, the 85 matched reads of `scripts/run-queue.ts`, `scripts/run-queue.test.ts` and `scripts/runner-ui/page.ts` were ranges of 10 to 40 lines (K2's calls 21 and 33, D2's call 38), never a whole file

### OPT-031 The conductor saves the start record on a clean tree

- **Tier:** unattended
- **Applied:** 2026-12-08, `272398ea8`, `tips-from_exact-optional-property-types.md` #2
- **Cause:** the conductor started the baseline and the start-of-phase `engine-diff -- --save` in one message; the baseline's build rewrote `src/generated/word-parser.js`, so the save recorded `clean: false` and was not filed, and U2's `--save --reuse` ran the engines for 71 s under the parent's lock while U1, U3, U4 and U5 waited 77 s for it (about 1.3 critical-path minutes)
- **Change:** `.claude/agents/conductor.md`: run the start-of-phase save after the start baseline has ended, first run `git status --short`, and restore a generated file the build rewrote (`git checkout -- <file>`)
- **Expected:** about 1.3 critical-path minutes per run whose units run `engine-diff` and whose baseline's build rewrites a tracked file
- **Watch:** start-of-phase saves whose record says `clean: false`, unit `--save --reuse` calls that ran the engines rather than reusing the record, and whether the conductor ran `git status --short` before the save
- **Harm:** a unit launch delayed by waiting for a full start baseline that the save would not otherwise have waited for, or a `git checkout --` that discards a change the phase meant to keep
- **Probe:** `conductor: bash /engine-diff.*--save/`
- **Status:** kept
- **Runs:**
  - scope-traits-row-fields 2026-12-08: helped, 3 of 3 conductors ran the start save after the baseline ended, with `git status --short` first; phase 1 restored `src/generated/word-parser.js` (1 call), phase 2's save reused its record, no unit ran the engines, and no launch waited (phase 1's workers started 58 s in)
  - scope-traits-badges 2026-12-08: not exercised, the phase ran no `engine-diff` save; the baseline's build did leave `src/generated/word-parser.js` modified, and `unit-worktree add` refused once (1 call, 4 s), as `follow-ups.md` already lists
  - optimization-refill-2026-12-08 2026-12-08: not exercised, the phase ran no `engine-diff` save; the baseline's build did leave `src/generated/word-parser.js` modified and `unit-worktree add` refused once (main calls 12 and 13), as `follow-ups.md` already lists
  - last-phase-plan-cleanup 2026-12-08: not exercised, the phase ran no `engine-diff` save; the baseline's build did leave `src/generated/word-parser.js` modified and `unit-worktree add` refused once (conductor calls 13 to 15, 5 s), as `follow-ups.md` already lists
  - md-balance-headless-editor 2026-12-08: not exercised, the phase ran no `engine-diff` save; the conductor ran `git status --short` after the baseline (call 11) and restored `src/generated/word-parser.js` before `unit-worktree add` (call 12), which did not refuse
  - find-mass-edit 2026-12-08: not exercised, no start-of-phase `engine-diff` save in either phase
  - runner-one-stop 2026-12-08: not exercised, no phase ran an `engine-diff` save; phase 1's baseline build did leave `src/generated/word-parser.js` modified and `unit-worktree add` refused once, as `follow-ups.md` already lists
  - runner-story-stage 2026-12-08: not exercised, no `engine-diff` save. P1's baseline build left `src/generated/word-parser.js` modified, `unit-worktree add` refused once, and the classifier denied `git checkout --` and `git restore` on the file (calls 19 to 24, about 50k), so the conductor stashed it instead
  - runner-stop-at-time-and-story 2026-12-08: not exercised, probe matched nothing
  - verify-worktree-fixes 2026-12-08: not exercised, probe matched nothing
  - simplify-numbers-prefix-rule 2026-12-08: not exercised, probe matched nothing
  - realizer-tidy-order 2026-12-08: helped, the P1 conductor ran `git status --short` (call 14) before its start save (86.7 s), and T1's `--save --reuse` printed `record reused` at once
  - parse-solve-spec-fixes 2026-12-08: not exercised, probe matched nothing
  - reader-fixes 2026-12-08: not exercised, probe matched nothing
  - mind-map-gloss-fixes 2026-12-08: not exercised, probe matched nothing
  - standing-refill-on-demand 2026-12-08: not exercised, probe matched nothing
  - realizer-gaps-numbers-cites 2026-12-09: not exercised, probe matched nothing
  - realizer-gaps-stances-joins 2026-12-09: not exercised, probe matched nothing
  - browser-checks 2026-12-09: not exercised, probe matched nothing
  - simplify-numbers-magnitude-and-spelling 2026-12-09: helped, the P1 and P2 conductors ran their start `engine-diff --save --reuse` after the baseline, with `git status --short` first, and launched workers about 3 and 2 minutes in

### OPT-032 Planner writes two items per unit before brief's split warning

- **Tier:** unattended
- **Applied:** 2026-12-08, `fcf75e42e`, `tips-from_scope-traits-row-fields.md` #1
- **Cause:** the planner's first plan gave T1 and B1 more than two items over more than one file; `brief --phase` warned `split` on both, and the planner merged the items in five edits, renumbered a cross-reference and ran `brief` again (four calls at 134k to 138k of context, about 55k weighted tokens avoidable); the merge changed the item count, not the work: T1 took 36 calls and B1 37 (low confidence: the first run to show it, and two earlier planners left their `split` warnings in place with no continuation)
- **Change:** `.claude/agents/planner.md`: a unit editing more than one file outside the editor notes gets at most two items in the first draft, and a `split` warning is answered by splitting the unit or by one clause on the unit's line saying why it stays whole, never by merging items
- **Expected:** about 55k weighted tokens per run whose planner would merge items after a `split` warning
- **Watch:** planner calls after a `split` warning on its `brief --phase` lines: edits that merge or renumber a unit's items, against a split or a one-clause reason on the unit's line
- **Harm:** units whose first draft packs more work into fewer items, so workers pass the 25-call checkpoint or need continuations more often
- **Probe:** `planner: bash /(^|&&|;|\bdo|\bthen)\s*(npm run (-s )?brief|npx --no-install tsx scripts\/brief\.ts)\b[^\n]*--phase/`
- **Status:** superseded by OPT-048
- **Runs:**
  - scope-traits-badges 2026-12-08: not exercised, the planner's brief lines had `[large]` and `[survey]` and no `split` warning
  - optimization-refill-2026-12-08 2026-12-08: not exercised, no planner ran
  - last-phase-plan-cleanup 2026-12-08: not exercised, after the 1 `split` warning the planner made 1 edit, a one-clause reason on the unit's line, and merged or renumbered no items
  - md-balance-headless-editor 2026-12-08: promote, after the 1 `[split]` warning on H1 (planner `f9fc3c1a` call 13, a four-item unit) the planner made 4 edits (calls 16 to 19) that merged items (3) and (4) into (2), and ran `brief` again (call 20): calls 14 to 20, about 46k weighted tokens and 21 s; the edits also dropped a second file from **May edit**, and H1 then took 12 calls; not applied, it fails the envelope: an edit to `.claude/agents/planner.md`, which is not among the unattended kinds' agent files, at **low** confidence in its sketch and open question, whose answer to a `split` warning the source leaves to the user
  - find-mass-edit 2026-12-08: not exercised, `[split]` on F1, K1 and W1 in both planners' brief lines, and neither planner merged or renumbered a unit's items after it (0 calls)
  - runner-one-stop 2026-12-08: promote, after `[split]` on R1, D1, C1 and T1 (planner call 26) the planner merged item (3) into (2) on D1 and T1 with a grep, a read and 3 edits (calls 27 to 31) and ran `brief` again (call 32): 4 API calls, about 77k weighted tokens and 22 s; R1 and C1 kept the tag with no reason on their lines; not applied, it fails the envelope: an edit to `.claude/agents/planner.md`, which is not among the unattended kinds' agent files, as the source's open question 1 says of its option (b)
  - runner-story-stage 2026-12-08: not exercised, `brief` warned `split` on 5 units; the planner put reason clauses on the lines (calls 23 to 25) and merged or renumbered no items
  - runner-stop-at-time-and-story 2026-12-08: not exercised, probe matched nothing
  - verify-worktree-fixes 2026-12-08: not exercised, probe matched nothing
  - simplify-numbers-prefix-rule 2026-12-08: not exercised, probe matched nothing
  - realizer-tidy-order 2026-12-08: not exercised, the planner's `brief --phase` runs printed no `split` warning (call 47's stderr filter printed nothing)
  - parse-solve-spec-fixes 2026-12-08: not exercised, probe matched nothing
  - reader-fixes 2026-12-08: not exercised, probe matched nothing
  - mind-map-gloss-fixes 2026-12-08: not exercised, probe matched nothing
  - standing-refill-on-demand 2026-12-08: not exercised, probe matched nothing
  - realizer-gaps-numbers-cites 2026-12-09: not exercised, probe matched nothing
  - realizer-gaps-stances-joins 2026-12-09: not exercised, probe matched nothing
  - browser-checks 2026-12-09: not exercised, probe matched nothing
  - simplify-numbers-magnitude-and-spelling 2026-12-09: not exercised, the planner's brief lines had no `split` warning

### OPT-033 Tell the conductor that a last phase lands the plan

- **Tier:** unattended
- **Applied:** 2026-12-08, `05a8a8135`, `tips-from_optimization-refill-2026-12-08.md` #3
- **Cause:** at the end of a plan's only phase the conductor rewrote the plan as a `DONE` stub (the plan's *Commits* section, copied from the epic's Refill template, ends *Then the consolidated plan*, and `conductor.md` spoke only of *the consolidated plan's commit*), so the runner stopped with *the plan was not consolidated away* and the queue waited 4 h 17 min for a hand repair
- **Change:** `.claude/agents/conductor.md`: when the phase finished is the plan's last, `git rm` the plan and its run-state folder in the phase's last commit instead of consolidating to a stub, and put what a Status line would hold in the report
- **Expected:** the stop's whole length, 257 critical-path minutes here, per run whose last phase would leave a stub, plus the repair session
- **Watch:** conductors that finish a plan's last phase: whether the phase's last commit removes the plan and its run-state folder, and runner stops with *the plan was not consolidated away*
- **Harm:** a conductor that removes a plan which still has a phase left, or drops unreviewed *Decided by agent* entries instead of moving them to the epic's Status line
- **Status:** kept
- **Runs:**
  - last-phase-plan-cleanup 2026-12-08: helped, the 1 conductor finished the plan's last phase, removed the plan with `git rm` in 8b639b3c4 (*the plan lands*; no run-state folder existed), and the runner did not stop on *the plan was not consolidated away* (exit 0); 1 call, 4 s. The removal was the next-to-last commit: the follow-ups line came after it, in d50e384f7
  - md-balance-headless-editor 2026-12-08: helped, the 1 conductor finished the plan's last phase and removed the plan in the phase's last commit, 6585c8e6e (no run-state folder existed); 3 calls (20 to 22), and the runner logged `DONE` with no *the plan was not consolidated away* stop
  - find-mass-edit 2026-12-08: helped, the phase 2 conductor read *When a plan lands* at setup (call 15) and its last commit `e5d88f906` removed the plan (122 lines; no run-state folder existed); the runner did not stop on *the plan was not consolidated away*

### OPT-034 Planner looks for a kept plan before its research

- **Tier:** unattended
- **Applied:** 2026-12-08, `57e96b2d4`, `tips-from_find-mass-edit.md` #1
- **Cause:** a stop set while the planner ran fell before the plan check, so the next launch started a planner with the same prompt; it started five research units matching the first planner's questions (427k) before it found the committed plan, then edited and committed it a second time (about 830k weighted tokens and 2.7 critical-path minutes); the runner's side is the `stop-before-plan-check-replans` opportunity
- **Change:** `.claude/agents/planner.md`: *Research* opens with the kept-plan case: a committed plan and a `planned` result file mean no research units, only `plan-check`, `brief --phase` and a `git diff --stat` over the **May edit** files, fixing only what they name, and research only for units the diff touches
- **Expected:** about 750k weighted tokens per run whose planner launch meets a finished plan left by a stop
- **Watch:** planner launches that meet a plan already committed on the branch: whether they start research units, read the planning page whole, or edit the plan beyond what `plan-check`, `brief` or the diff named, and the tokens they cost
- **Harm:** a planner that keeps a plan the diff or check showed stale and the phase fails on it, or one that skips research for a story with no kept plan
- **Probe:** `planner: bash /git diff --stat/`
- **Status:** superseded by OPT-057
- **Runs:**
  - runner-one-stop 2026-12-08: not exercised, the planner met no kept plan (a new plan of 155 lines)
  - runner-story-stage 2026-12-08: not exercised, the planner met no kept plan (one launch, no revise)
  - runner-stop-at-time-and-story 2026-12-08: not exercised, probe matched nothing
  - verify-worktree-fixes 2026-12-08: not exercised, probe matched nothing
  - simplify-numbers-prefix-rule 2026-12-08: not exercised, probe matched nothing
  - realizer-tidy-order 2026-12-08: not exercised, probe matched nothing
  - parse-solve-spec-fixes 2026-12-08: not exercised, probe matched nothing
  - reader-fixes 2026-12-08: not exercised, probe matched nothing
  - mind-map-gloss-fixes 2026-12-08: not exercised, probe matched nothing
  - standing-refill-on-demand 2026-12-08: not exercised, probe matched nothing
  - realizer-gaps-numbers-cites 2026-12-09: not exercised, probe matched nothing
  - realizer-gaps-stances-joins 2026-12-09: not exercised, probe matched nothing
  - browser-checks 2026-12-09: not exercised, probe matched nothing
  - simplify-numbers-magnitude-and-spelling 2026-12-09: not exercised, probe matched nothing
  - backlog-store-cloud 2026-12-10: not exercised, probe matched nothing
  - backlog-store-parks 2026-12-10: not exercised, probe matched nothing

### OPT-035 brief says what a large tag asks for

- **Tier:** unattended
- **Applied:** 2026-12-08, `d3c5f0834`, `tips-from_runner-one-stop.md` #1
- **Cause:** refines OPT-029, whose bare `[large]` tag changed no plan in three exercised runs: here R1 kept `[split] [large]` with 26 files on **May edit**, the planner spent no call on it, and R1 needed a continuation (53 and 57 calls, about 1,066k weighted tokens, about 250k of them avoidable with the tests as a unit of their own)
- **Change:** `scripts/brief.ts`: `largeAdvice` and, after the summary lines, one stderr line per `large` unit: the unit, its count of files on **May edit**, that units this wide have needed a second worker, and the three answers (split into units that share no file, move its tests to a unit of the next wave, or say on its line why one worker finishes it)
- **Expected:** about 250k weighted tokens and 1 critical-path minute per run with a `large` unit that one worker cannot finish
- **Watch:** planner `brief --phase` runs that print the advice line: whether the planner then split the unit, moved its tests, or added a reason clause on its line, and whether the units with the line still needed continuations
- **Harm:** planners that split units one worker would have finished (the tag was wrong twice before: a unit of generated pages, a unit of 16 files), or that merge items or drop files from **May edit** to clear the tag
- **Probe:** `planner: bash /(^|&&|;|\bdo|\bthen)\s*(npm run (-s )?brief|npx --no-install tsx scripts\/brief\.ts)\b[^\n]*--phase/`
- **Status:** superseded by OPT-057
- **Runs:**
  - runner-story-stage 2026-12-08: helped, `brief` printed the advice line for R1 (29 files); the planner added a reason on R1's line (call 23), and R1 finished in one worker (15 calls, 128k) with no continuation
  - runner-stop-at-time-and-story 2026-12-08: not exercised, probe matched nothing
  - verify-worktree-fixes 2026-12-08: not exercised, probe matched nothing
  - simplify-numbers-prefix-rule 2026-12-08: not exercised, probe matched nothing
  - realizer-tidy-order 2026-12-08: not exercised, no `large` advice line on the planner's 2 `brief --phase` loops
  - parse-solve-spec-fixes 2026-12-08: not exercised, probe matched nothing
  - reader-fixes 2026-12-08: not exercised, probe matched nothing
  - mind-map-gloss-fixes 2026-12-08: not exercised, probe matched nothing
  - standing-refill-on-demand 2026-12-08: not exercised, probe matched nothing
  - realizer-gaps-numbers-cites 2026-12-09: not exercised, probe matched nothing
  - realizer-gaps-stances-joins 2026-12-09: not exercised, probe matched nothing
  - browser-checks 2026-12-09: not exercised, probe matched nothing
  - simplify-numbers-magnitude-and-spelling 2026-12-09: not exercised, no brief line was `large` and no advice line printed
  - backlog-store-cloud 2026-12-10: not exercised, probe matched nothing
  - backlog-store-parks 2026-12-10: not exercised, probe matched nothing

### OPT-036 The conductor runs plan-check on the consolidated plan

- **Tier:** unattended
- **Applied:** 2026-12-08, `2aed1dd45`, `tips-from_runner-one-stop.md` #2
- **Cause:** phase 1's conductor consolidated with a scratch script whose pattern ran from `**R1 Rename` to the next heading, so it deleted the unit paragraphs of phases 2 and 3 (155 lines to 104); it checked the commit with `verify`, which reads no plan, and the phase 2 conductor restored the paragraphs from the planner's commit (about 95k weighted tokens and 1.3 critical-path minutes)
- **Change:** `.claude/agents/conductor.md`: after consolidating, run `npm run -s plan-check -- <plan>` before the commit and restore any unit paragraph it says is missing
- **Expected:** about 95k weighted tokens and 1.3 critical-path minutes per run whose consolidation deletes a later phase's units
- **Watch:** conductors that consolidate a plan: whether they ran `plan-check` before the consolidated plan's commit, what it printed, and later conductors that find their phase's unit paragraphs missing
- **Harm:** conductors that spend calls on `plan-check` issues unrelated to the consolidation, or that edit later phases' units to clear issues the planner left
- **Probe:** `conductor: bash /consolidat/`
- **Status:** kept
- **Runs:**
  - runner-story-stage 2026-12-08: helped, the P1 conductor ran `plan-check` on the consolidated plan (call 47) before its commit (call 48), and the P2 conductor found every unit paragraph
  - runner-stop-at-time-and-story 2026-12-08: not exercised, probe matched nothing
  - verify-worktree-fixes 2026-12-08: not exercised, probe matched nothing
  - simplify-numbers-prefix-rule 2026-12-08: not exercised, probe matched nothing
  - realizer-tidy-order 2026-12-08: no effect, 2 consolidations (the P1 conductor's calls 67 to 69, the P2 conductor's calls 41 to 43) were committed with 0 `plan-check` runs; the later conductors found no unit paragraphs missing
  - parse-solve-spec-fixes 2026-12-08: not exercised, probe matched nothing
  - reader-fixes 2026-12-08: not exercised, probe matched nothing
  - mind-map-gloss-fixes 2026-12-08: not exercised, probe matched nothing
  - standing-refill-on-demand 2026-12-08: not exercised, probe matched nothing
  - realizer-gaps-numbers-cites 2026-12-09: not exercised, probe matched nothing
  - realizer-gaps-stances-joins 2026-12-09: not exercised, probe matched nothing
  - browser-checks 2026-12-09: not exercised, probe matched nothing
  - simplify-numbers-magnitude-and-spelling 2026-12-09: helped, P1 ran `plan-check` on the consolidated plan (call 59) before its commit; P2 committed its consolidation without it (calls 42 to 44), and the P2 and P3 conductors briefed every unit

### OPT-037 Name one owner for a mapping that two units of a phase both need

- **Tier:** unattended
- **Applied:** 2026-12-08, `146487377`, `tips-from_runner-story-stage.md` #1
- **Cause:** phase 2's V1 (`scripts/lib/run-story-record.ts`, `cloudLines`) and V2 (`scripts/runner-ui/cloud-view.ts`, `cloudStep`) each built the cloud `StageInput` from the record's `seen`, as the plan told both, and mapped a parked stop differently (`stopped at X` against `parked at X`); the units shared no file, so neither plan check caught it, and the conductor replaced V1's builder after the merge (about 90k weighted tokens, about 80k avoidable, and about 0.5 critical-path minutes)
- **Change:** `.claude/agents/planner.md`, *Writing the plan*: one sentence saying that when two units of one phase each turn the same input into the same value (a builder, a mapping, a format), the plan names one function for it, in a unit of an earlier phase or a module both import, and the other unit's items call it
- **Expected:** about 80k weighted tokens and 0.5 critical-path minutes per run whose plan has two units of one phase building the same mapping
- **Watch:** plans whose units of one phase each build the same mapping or format: whether the plan names one function for it, and conductor fixes after the merge that reconcile two builders
- **Harm:** planners that spend research calls hunting shared mappings, or that add a phase or an earlier unit only to hold a small helper
- **Probe:** `conductor: edit src/**` or `conductor: edit scripts/**` or `conductor: bash /(python3? -|node -e)[\s\S]*['"](src|scripts)\/[\w\/.-]+\.(ts|mjs)['"]|sed -i[^\n]* (src|scripts)\/\S+\.(ts|mjs)/`
- **Status:** superseded by OPT-057
- **Runs:**
  - runner-stop-at-time-and-story 2026-12-08: not exercised, probe matched nothing
  - verify-worktree-fixes 2026-12-08: not exercised, probe matched nothing
  - simplify-numbers-prefix-rule 2026-12-08: not exercised, probe matched nothing
  - realizer-tidy-order 2026-12-08: not exercised, probe matched nothing
  - parse-solve-spec-fixes 2026-12-08: not exercised, probe matched nothing
  - reader-fixes 2026-12-08: not exercised, probe matched nothing
  - mind-map-gloss-fixes 2026-12-08: not exercised, probe matched nothing
  - standing-refill-on-demand 2026-12-08: not exercised, probe matched nothing
  - realizer-gaps-numbers-cites 2026-12-09: not exercised, probe matched nothing
  - realizer-gaps-stances-joins 2026-12-09: not exercised, probe matched nothing
  - browser-checks 2026-12-09: not exercised, probe matched nothing
  - simplify-numbers-magnitude-and-spelling 2026-12-09: not exercised, the conductor's post-merge fixes (P1 `roles.ts` quote, P2 `word.test.ts`, P3 U3's line) reconciled no shared mapping that two units built
  - backlog-store-cloud 2026-12-10: not exercised, probe matched nothing
  - backlog-store-parks 2026-12-10: not exercised, probe matched nothing

### OPT-038 Workers cap a flake reproduction at 3 runs

- **Tier:** unattended
- **Applied:** 2026-12-08, `2609f59fd`, `tips-from_verify-worktree-fixes.md` #1
- **Cause:** phase 2's F1 worker, fixing a test that had failed once in a full verify and passed alone, looped the test's shard company until a failure or 20 passes (all 20 passed, about 12 minutes) after it had already found the cause from the code and small race scripts; the conductor waited on it with nothing else to do (about 10 critical-path minutes avoidable, about 35k weighted tokens)
- **Change:** `.claude/agents/worker.md`: beside the flake sentence, a worker fixing a test that failed once and passes alone gives a reproduction at most 3 runs or 3 minutes, then fixes the cause it can show and lets the brief's proof check the fix
- **Expected:** about 10 critical-path minutes per run with a flaky-test item on the critical path
- **Watch:** workers whose item is a test that failed once and passes alone: whether they loop the suite until it fails, and how many runs or minutes the reproduction took before the fix
- **Harm:** workers that report a flaky-test item fixed after a short reproduction while the flake comes back in a later full verify, or that stop at 3 runs with no cause found and need a continuation
- **Probe:** `worker: bash /until grep -qE? "[^"]*FAILED/` or `report /flak/i`
- **Status:** dormant (was trial)
- **Runs:**
  - simplify-numbers-prefix-rule 2026-12-08: not exercised, probe matched nothing
  - realizer-tidy-order 2026-12-08: not exercised, probe matched nothing
  - parse-solve-spec-fixes 2026-12-08: not exercised, probe matched nothing
  - reader-fixes 2026-12-08: not exercised, probe matched nothing
  - mind-map-gloss-fixes 2026-12-08: not exercised, probe matched nothing
  - standing-refill-on-demand 2026-12-08: not exercised, probe matched nothing
  - realizer-gaps-numbers-cites 2026-12-09: not exercised, probe matched nothing
  - realizer-gaps-stances-joins 2026-12-09: not exercised, probe matched nothing
  - browser-checks 2026-12-09: not exercised, probe matched nothing
  - simplify-numbers-magnitude-and-spelling 2026-12-09: not exercised, probe matched nothing
  - backlog-store-cloud 2026-12-10: not exercised, probe matched nothing
  - backlog-store-parks 2026-12-10: not exercised, probe matched nothing
  - code-doc-comments 2026-12-10: not exercised, probe matched nothing
  - done-sections 2026-12-10: not exercised, probe matched nothing
  - follow-ups-refill-2026-12-11 2026-12-10: not exercised, probe matched nothing
  - registry-leaf-entries 2026-12-11: not exercised, probe matched nothing
  - simplify-clause-words-reach-and-seams 2026-12-11: not exercised, probe matched nothing
  - runner-and-cloud-fixes 2026-12-11: not exercised, probe matched nothing
  - interactive-claims 2026-12-11: not exercised, probe matched nothing
  - simplify-hooks-relations-merges 2026-12-11: not exercised, probe matched nothing
  - simplify-joins-endings-arity 2026-12-11: not exercised, probe matched nothing
  - test-cost-tool-tests 2026-12-11: not exercised, probe matched nothing
  - simplify-hooks-relations-landmarks 2026-12-11: not exercised, probe matched nothing
  - simplify-speech-spans-turn-words 2026-12-11: not exercised, probe matched nothing
  - lean-tests-mock-clock 2026-12-12: not exercised, probe matched nothing
  - simplify-speech-spans-replies 2026-12-12: not exercised, probe matched nothing
  - lean-tests-trim-workflow 2026-12-13: not exercised, probe matched nothing
  - lean-tests-recorded-git 2026-12-13: not exercised, probe matched nothing
  - lean-tests-shard-load 2026-12-14: not exercised, probe matched nothing
  - token-report-story-sessions 2026-12-14: not exercised, probe matched nothing
  - story-effort-required 2026-12-14: not exercised, probe matched nothing
  - urgent-follow-ups 2026-12-15: not exercised, probe matched nothing
  - hygiene-untangle-interpret 2026-12-15: not exercised, probe matched nothing
  - rulings-clause 2026-12-15: not exercised, probe matched nothing
  - hygiene-dedupe-tooling 2026-12-15: not exercised, probe matched nothing
  - story-model 2026-12-15: not exercised, probe matched nothing
  - decision-records 2026-12-15: not exercised, probe matched nothing
  - rulings-roles-intention 2026-12-15: not exercised, probe matched nothing
  - hygiene-eslint-code 2026-12-15: not exercised, probe matched nothing
  - agent-decision-ledger 2026-12-15: not exercised, probe matched nothing
  - hygiene-untangle-parse 2026-12-15: not exercised, probe matched nothing
  - lean-tests-trim-engine 2026-12-15: not exercised, probe matched nothing
  - lean-tests-trim-language 2026-12-15: not exercised, probe matched nothing
  - hygiene-dedupe-engine 2026-12-15: not exercised, probe matched nothing
  - rulings-speech-dependents 2026-12-16: not exercised, probe matched nothing
  - rulings-numbers 2026-12-16: not exercised, probe matched nothing
  - rulings-comparatives-relations 2026-12-16: not exercised, probe matched nothing
  - rulings-stand-ins 2026-12-16: not exercised, probe matched nothing
  - rulings-predication-questions 2026-12-16: not exercised, probe matched nothing
  - rulings-numbers-special-values 2026-12-16: not exercised, probe matched nothing
  - rulings-close-tables-refactor 2026-12-16: not exercised, probe matched nothing
  - rulings-pages-and-data 2026-12-17: not exercised, probe matched nothing
  - gap-classes-member-claims 2026-12-17: not exercised, probe matched nothing
  - prose-in-step-judge-intermediate-1 2026-12-17: not exercised, probe matched nothing
  - runner-ui-done-panel 2026-12-18: not exercised, probe matched nothing
  - verify-changed-owner-gaps 2026-12-18: not exercised, probe matched nothing
  - grammar-follow-ups-2026-12-17 2026-12-18: not exercised, probe matched nothing
  - forms-word-drill 2026-12-19: not exercised, probe matched nothing
  - forms-role-letters 2026-12-19: not exercised, probe matched nothing
  - focus-epic 2026-12-19: not exercised, probe matched nothing
  - runner-idle-and-pause 2026-12-19: not exercised, probe matched nothing

### OPT-039 A --since mode for round-trip --check

- **Tier:** unattended
- **Applied:** 2026-12-08, `48d1787d2`, `tips-from_realizer-tidy-order.md` #1
- **Cause:** P1's V1 sorted each risen variant key into *new text* or *regression* by building a worktree at an earlier commit, running `round-trip` there with `--detail`, `--lower`, `--texts …` and `--texts ok`, and writing five scratch comparers in `tmp/scratch/v1/` (calls 8 to 28, about 210k weighted tokens, about 170k avoidable); a single command would have taken about 3 calls
- **Change:** `scripts/round-trip.ts`: with `--check`, `--since <commit>` runs the same corpus (`--variants` included) at the commit in a temporary worktree (the setup of `makeWorktree` in `scripts/lib/run-queue-procs.ts`), prints per risen or new key the counts of trips absent, failing and `ok` then, lists the `ok then` texts, and saves the full table to `tmp/logs/`
- **Expected:** about 170k weighted tokens per run whose unit or planner sorts ratchet rises against an earlier commit
- **Watch:** leaves or phase owners that build a worktree at an earlier commit and write scratch scripts to compare round-trip runs with the current tree's, and the calls and tokens they spend on it
- **Harm:** a `--since` table that sorts a trip wrongly, so a regression is waved through as new text, or a leftover temporary worktree
- **Probe:** `worker: bash /git worktree add --detach/` or `phase-owner: bash /git worktree add --detach/`
- **Status:** dormant (was deferred: a later retro finds another leaf or phase owner that builds a worktree at an earlier commit and writes scratch scripts to compare round-trip runs with the current tree's)
- **Runs:**
  - parse-solve-spec-fixes 2026-12-08: not exercised, probe matched nothing
  - reader-fixes 2026-12-08: not exercised, probe matched nothing
  - mind-map-gloss-fixes 2026-12-08: not exercised, probe matched nothing
  - standing-refill-on-demand 2026-12-08: not exercised, probe matched nothing
  - realizer-gaps-numbers-cites 2026-12-09: not exercised, probe matched nothing
  - realizer-gaps-stances-joins 2026-12-09: not exercised, probe matched nothing
  - browser-checks 2026-12-09: not exercised, probe matched nothing
  - simplify-numbers-magnitude-and-spelling 2026-12-09: not exercised, probe matched nothing
  - backlog-store-cloud 2026-12-10: not exercised, probe matched nothing
  - backlog-store-parks 2026-12-10: not exercised, probe matched nothing
  - code-doc-comments 2026-12-10: not exercised, probe matched nothing
  - done-sections 2026-12-10: not exercised, probe matched nothing
  - follow-ups-refill-2026-12-11 2026-12-10: not exercised, probe matched nothing
  - registry-leaf-entries 2026-12-11: not exercised, probe matched nothing
  - simplify-clause-words-reach-and-seams 2026-12-11: not exercised, probe matched nothing
  - runner-and-cloud-fixes 2026-12-11: not exercised, probe matched nothing
  - interactive-claims 2026-12-11: not exercised, probe matched nothing
  - simplify-hooks-relations-merges 2026-12-11: not exercised, probe matched nothing
  - simplify-joins-endings-arity 2026-12-11: not exercised, probe matched nothing
  - test-cost-tool-tests 2026-12-11: not exercised, probe matched nothing
  - simplify-hooks-relations-landmarks 2026-12-11: not exercised, probe matched nothing
  - simplify-speech-spans-turn-words 2026-12-11: not exercised, probe matched nothing
  - lean-tests-mock-clock 2026-12-12: not exercised, probe matched nothing
  - simplify-speech-spans-replies 2026-12-12: not exercised, probe matched nothing
  - lean-tests-trim-workflow 2026-12-13: not exercised, probe matched nothing
  - lean-tests-recorded-git 2026-12-13: not exercised, probe matched nothing
  - lean-tests-shard-load 2026-12-14: not exercised, probe matched nothing
  - token-report-story-sessions 2026-12-14: not exercised, probe matched nothing
  - story-effort-required 2026-12-14: not exercised, probe matched nothing
  - urgent-follow-ups 2026-12-15: not exercised, probe matched nothing
  - hygiene-untangle-interpret 2026-12-15: not exercised, probe matched nothing
  - rulings-clause 2026-12-15: not exercised, P4's detached worktree (calls 86–88) compared `engine-diff` records, not round-trip runs, and wrote no scratch compare script
  - hygiene-dedupe-tooling 2026-12-15: not exercised, probe matched nothing
  - story-model 2026-12-15: not exercised, probe matched nothing
  - decision-records 2026-12-15: not exercised, probe matched nothing
  - rulings-roles-intention 2026-12-15: not exercised, probe matched nothing
  - hygiene-eslint-code 2026-12-15: not exercised, probe matched nothing
  - agent-decision-ledger 2026-12-15: not exercised, probe matched nothing
  - hygiene-untangle-parse 2026-12-15: not exercised, probe matched nothing
  - lean-tests-trim-engine 2026-12-15: not exercised, probe matched nothing
  - lean-tests-trim-language 2026-12-15: not exercised, probe matched nothing
  - hygiene-dedupe-engine 2026-12-15: not exercised, probe matched nothing
  - rulings-speech-dependents 2026-12-16: not exercised, probe matched nothing
  - rulings-numbers 2026-12-16: not exercised, probe matched nothing
  - rulings-comparatives-relations 2026-12-16: not exercised, probe matched nothing
  - rulings-stand-ins 2026-12-16: not exercised, probe matched nothing
  - rulings-predication-questions 2026-12-16: not exercised, probe matched nothing
  - rulings-numbers-special-values 2026-12-16: not exercised, probe matched nothing
  - rulings-close-tables-refactor 2026-12-16: not exercised, probe matched nothing
  - rulings-pages-and-data 2026-12-17: not exercised, probe matched nothing
  - gap-classes-member-claims 2026-12-17: not exercised, probe matched nothing
  - prose-in-step-judge-intermediate-1 2026-12-17: not exercised, probe matched nothing
  - runner-ui-done-panel 2026-12-18: not exercised, probe matched nothing
  - verify-changed-owner-gaps 2026-12-18: not exercised, probe matched nothing
  - grammar-follow-ups-2026-12-17 2026-12-18: not exercised, probe matched nothing
  - forms-word-drill 2026-12-19: not exercised, probe matched nothing
  - forms-role-letters 2026-12-19: not exercised, probe matched nothing
  - focus-epic 2026-12-19: not exercised, probe matched nothing
  - runner-idle-and-pause 2026-12-19: not exercised, probe matched nothing

### OPT-040 Workers save sweep before their first edit

- **Tier:** unattended
- **Applied:** 2026-12-08, `1148e3b93`, `tips-from_reader-fixes.md` #1
- **Cause:** `npm run sweep -- --diff` compares against `tmp/state/sweep-accounting.json`, which carries no commit stamp and no start-of-phase save refreshes; in each unit worktree it was from an older tree, so `--diff` showed unrelated moves, and six workers and a conductor reran it with other filters, read `scripts/sweep.ts`, set their edits aside, saved and diffed again (about 170k weighted tokens); P3's B4, told to save first, needed no rerun
- **Change:** `.claude/agents/worker.md`: in the harness bullet, a worker whose checks name `npm run sweep -- --diff` runs `npm run sweep -- --save` before its first edit, in the same call as `engine-diff --save --reuse`; `docs/meta/procedures/conducting.md` step 9 mirrors it in the worker paragraph
- **Expected:** about 165k weighted tokens per run whose units run `sweep --diff`
- **Watch:** workers whose checks name `sweep --diff`: whether they ran `sweep --save` before their first edit, and whether any reran `--diff`, read `scripts/sweep.ts` or set edits aside to resave
- **Harm:** a worker that saves `sweep` after its first edit, so its `--diff` hides its own moves, or a sweep save that adds a long wait at the unit's start
- **Probe:** `worker: bash /npm run (-s )?sweep -- --(diff|save)/`
- **Status:** trial
- **Runs:**
  - mind-map-gloss-fixes 2026-12-08: not exercised, probe matched nothing
  - standing-refill-on-demand 2026-12-08: not exercised, probe matched nothing
  - realizer-gaps-numbers-cites 2026-12-09: not exercised, probe matched nothing
  - realizer-gaps-stances-joins 2026-12-09: not exercised, probe matched nothing
  - browser-checks 2026-12-09: not exercised, probe matched nothing
  - simplify-numbers-magnitude-and-spelling 2026-12-09: not exercised, probe matched nothing
  - backlog-store-cloud 2026-12-10: not exercised, probe matched nothing
  - backlog-store-parks 2026-12-10: not exercised, probe matched nothing
  - calculated-points 2026-12-10: not exercised, no worker ran `sweep`
  - code-doc-comments 2026-12-10: not exercised, probe matched nothing
  - done-sections 2026-12-10: not exercised, probe matched nothing
  - follow-ups-refill-2026-12-11 2026-12-10: not exercised, probe matched nothing
  - registry-leaf-entries 2026-12-11: not exercised, probe matched nothing
  - simplify-clause-words-reach-and-seams 2026-12-11: not exercised, probe matched nothing
  - runner-and-cloud-fixes 2026-12-11: not exercised, probe matched nothing
  - interactive-claims 2026-12-11: not exercised, probe matched nothing
  - simplify-hooks-relations-merges 2026-12-11: not exercised, probe matched nothing
  - simplify-joins-endings-arity 2026-12-11: not exercised, probe matched nothing
  - test-cost-tool-tests 2026-12-11: not exercised, probe matched nothing
  - simplify-hooks-relations-landmarks 2026-12-11: not exercised, probe matched nothing
  - simplify-speech-spans-turn-words 2026-12-11: not exercised, probe matched nothing
  - lean-tests-mock-clock 2026-12-12: not exercised, probe matched nothing
  - simplify-speech-spans-replies 2026-12-12: not exercised, probe matched nothing
  - lean-tests-trim-workflow 2026-12-13: not exercised, probe matched nothing
  - lean-tests-recorded-git 2026-12-13: not exercised, probe matched nothing
  - lean-tests-shard-load 2026-12-14: not exercised, probe matched nothing
  - token-report-story-sessions 2026-12-14: not exercised, probe matched nothing
  - story-effort-required 2026-12-14: not exercised, probe matched nothing
  - urgent-follow-ups 2026-12-15: not exercised, probe matched nothing
  - hygiene-untangle-interpret 2026-12-15: not exercised, probe matched nothing
  - rulings-clause 2026-12-15: not exercised, probe matched nothing
  - hygiene-dedupe-tooling 2026-12-15: not exercised, probe matched nothing
  - story-model 2026-12-15: not exercised, probe matched nothing
  - decision-records 2026-12-15: not exercised, probe matched nothing
  - rulings-roles-intention 2026-12-15: not exercised, probe matched nothing
  - hygiene-eslint-code 2026-12-15: not exercised, probe matched nothing
  - agent-decision-ledger 2026-12-15: not exercised, probe matched nothing
  - hygiene-untangle-parse 2026-12-15: not exercised, probe matched nothing
  - lean-tests-trim-engine 2026-12-15: not exercised, probe matched nothing
  - lean-tests-trim-language 2026-12-15: not exercised, probe matched nothing
  - hygiene-dedupe-engine 2026-12-15: not exercised, probe matched nothing
  - rulings-speech-dependents 2026-12-16: not exercised, probe matched nothing
  - rulings-numbers 2026-12-16: not exercised, probe matched nothing
  - rulings-comparatives-relations 2026-12-16: not exercised, probe matched nothing
  - rulings-stand-ins 2026-12-16: not exercised, probe matched nothing
  - rulings-predication-questions 2026-12-16: not exercised, probe matched nothing
  - rulings-numbers-special-values 2026-12-16: not exercised, probe matched nothing
  - rulings-close-tables-refactor 2026-12-16: not exercised, probe matched nothing
  - rulings-pages-and-data 2026-12-17: not exercised, probe matched nothing
  - gap-classes-member-claims 2026-12-17: not exercised, probe matched nothing
  - prose-in-step-judge-intermediate-1 2026-12-17: no effect, C11e ran `sweep --diff` with no `--save`, and the diff computed the fork's counts itself (about 2 minutes); its one rerun came from a shell `timeout 170`, not from a save
  - runner-ui-done-panel 2026-12-18: not exercised, probe matched nothing
  - verify-changed-owner-gaps 2026-12-18: not exercised, probe matched nothing
  - grammar-follow-ups-2026-12-17 2026-12-18: not exercised, probe matched nothing
  - forms-word-drill 2026-12-19: not exercised, probe matched nothing
  - forms-role-letters 2026-12-19: not exercised, probe matched nothing
  - focus-epic 2026-12-19: not exercised, probe matched nothing
  - runner-idle-and-pause 2026-12-19: not exercised, probe matched nothing

### OPT-041 The conductor passes on earlier phases' Inefficient lines

- **Tier:** unattended
- **Applied:** 2026-12-08, `f32b1fd9e`, `tips-from_standing-refill-on-demand.md` #1a
- **Cause:** a refill story fixture with no **Design authority:** line fails `next`'s readiness check; P3's C1 found it from failing tests and named it under *Inefficient*, but P4's conductor did not pass it on in E1's notes, and E1 found it again (about 40k weighted tokens); nothing told a conductor to read the *Inefficient* lines of earlier phases
- **Change:** `.claude/agents/conductor.md`: in the bullet that says *write only the notes*, the conductor reads the *Inefficient* line of each earlier phase report of the plan and copies into a unit's notes any that touches its files, fixtures or checks
- **Expected:** about 40k weighted tokens per run whose later phase repeats a cost an earlier phase's report named
- **Watch:** conductors of a phase after one whose report's *Inefficient* line is not *none*: whether they read the earlier reports before the notes, whether a unit's notes carry a lesson that touches it, and whether a worker paid again for a cost an earlier report named
- **Harm:** notes padded with lessons unrelated to the unit, or a conductor that spends more reading earlier reports than the notes save
- **Probe:** `report /Inefficient: (?!none)/`
- **Status:** superseded by OPT-057
- **Runs:**
  - realizer-gaps-numbers-cites 2026-12-09: not exercised, probe matched nothing
  - realizer-gaps-stances-joins 2026-12-09: not exercised, probe matched nothing
  - browser-checks 2026-12-09: not exercised, probe matched nothing
  - simplify-numbers-magnitude-and-spelling 2026-12-09: not exercised, probe matched nothing
  - backlog-store-cloud 2026-12-10: not exercised, probe matched nothing
  - backlog-store-parks 2026-12-10: no effect, the phase 4 conductor copied phase 3's *Inefficient* lesson into the notes of all 11 of its units (grep the tests for each symbol changed), yet phase 4's full verify still ran twice: D2's new doctor line was not a changed symbol (the triage saw no phase reports, so its *probe matched nothing* was wrong)
  - calculated-points 2026-12-10: helped, the P2 conductor read P1's *Inefficient* line (call 7) and the P3 conductor read P2's; the baseline-`tsc` lesson reached all 5 P2 units and 4 P3 units, and P2's lesson about other units' tests reached all 4 P3 units; no P3 report names either cost again

### OPT-042 verify notes new keys from jobs the baseline did not run

- **Tier:** unattended
- **Applied:** 2026-12-09, `f89ff3bee`, `tips-from_realizer-gaps-numbers-cites.md` #1
- **Cause:** the start baseline's build stopped early (no `vue-tsc` in the shared `node_modules`), so `lint ageben` never ran in it; every scoped verify then counted that job's 16 old keys as new, with nothing saying the baseline had not run the job, and five agents spent about 135k weighted tokens finding out the keys were not theirs
- **Change:** `scripts/verify.ts`: `--baseline` saves `ran` (the jobs its build reached) in `verify-baseline.json` and names the jobs it did not reach on its summary line; a scoped verify prints `N of the new keys come from <job>, which the baseline did not run (build stopped early): they may predate this change`, still failing; `scripts/lib/verify.ts`: `compare()` returns those keys as `unbaselined`, and `buildJobLabels()` reads `build.mjs`'s job labels
- **Expected:** about 125k weighted tokens per run whose start baseline's build stopped early
- **Watch:** runs whose start baseline did not reach some jobs: whether the scoped verifies print the note, and whether workers or the conductor still set edits aside or rerun the job on the unchanged tree to learn whether the keys are theirs
- **Harm:** a note on keys that the change did cause, after which an agent leaves a real new error unfixed, or a baseline summary that names jobs it did run
- **Probe:** `worker: bash /lint.ageben/` or `report /lint ageben.*(baseline|new)/i`
- **Status:** superseded by OPT-046
- **Runs:**
  - realizer-gaps-stances-joins 2026-12-09: helped, the note printed in 5 of 7 unit verifies (U3, U4, U5, U7, S1). U4, U5, U7 and S1 moved on with 0 extra calls. U1 and U6 piped verify through `tail -15`, which cut the summary and the note off the top. They and U3 spent 3, 2 and 2 calls on it (about 32k weighted), against about 135k across 5 agents in the run before
  - browser-checks 2026-12-09: not exercised, probe matched nothing
  - simplify-numbers-magnitude-and-spelling 2026-12-09: no effect, 5 of 9 unit verifies (E1, S2, K1, Z2, Y9) spent about 136k over 20 calls learning the `lint ageben` keys predated them; every unit piped through `tail -15` or `tail -25`, which cuts the note (Sketch 1)

### OPT-043 brief warns when a plan's checks repeat a check

- **Tier:** unattended
- **Applied:** 2026-12-09, `e076a9cd5`, `tips-from_realizer-gaps-stances-joins.md` #1
- **Cause:** the plan's `### Checks` told each conductor to run `round-trip -- --check` and `--variants --check` right after `--lower` and `--variants --lower`, which make the same comparison, and `npm test -- src/realize` before the full verify, whose test job runs it; the three conductors made 10 extra calls (about 75k weighted tokens, about 4.9 critical-path minutes)
- **Change:** `scripts/brief.ts`: `checksWarnings()` reads the plan's *Checks* section once per run and adds a `checks` warning to each brief line for a top-level step that runs `round-trip -- (--variants )?--check` after `--lower` of the same kind, or `npm test --` before the full `verify` (conducting.md#commits, steps 3 and 6); `docs/meta/procedures/conducting.md` step 2 lists the warning
- **Expected:** about 75k weighted tokens and about 5 critical-path minutes per run whose plan writes such a step
- **Watch:** planner `brief --phase` runs that print a `checks` warning: whether the planner dropped the step; and conductors after the merge: whether they still run `round-trip -- --check` after `--lower`, or `npm test --` before the full verify
- **Harm:** a `checks` warning on a step that repeats nothing, after which a planner drops a check the phase needed, or a planner that spends calls rewording Checks to clear a misfire
- **Probe:** `bash /round-trip -- (--variants )?--lower/`
- **Status:** superseded by OPT-057
- **Runs:**
  - browser-checks 2026-12-09: not exercised, probe matched nothing
  - simplify-numbers-magnitude-and-spelling 2026-12-09: not exercised, no `checks` warning printed; the probe matched only plan text inside P2's consolidation script
  - backlog-store-cloud 2026-12-10: not exercised, probe matched nothing
  - backlog-store-parks 2026-12-10: not exercised, probe matched nothing
  - calculated-points 2026-12-10: not exercised, the planner's `brief --phase` printed no `checks` warning; no `round-trip` ran

### OPT-044 The conductor settles a rule, not an unmeasured value

- **Tier:** unattended
- **Applied:** 2026-12-09, `c5eeede33`, `tips-from_browser-checks.md` #1a
- **Cause:** S4's worker stopped on a `table-too-tall` series table; the conductor settled the split by naming its place ("split before **Order series**") without measuring the rows, the continuation that tried it came out 82px over and restored the sheet, and a second note with a rule (split at series boundaries, one split first) and a second continuation followed (about 70k weighted tokens avoidable)
- **Change:** `.claude/agents/conductor.md`: in *Open decisions*, after the class bullets, when the settled answer is a value the next worker can measure and the conductor has not, it settles the rule and its bounds and lets the worker pick the value by trying it
- **Expected:** about 70k weighted tokens per run whose open decision settles a measurable value (a split point, a size, a count)
- **Watch:** conductors that settle an open decision whose answer is a measurable value: whether the note gives a rule and its bounds or a named value, and whether a continuation failed on a value the conductor named without measuring
- **Harm:** a rule so loose that the worker spends more lint runs or calls trying values than a measured value would have cost, or a worker that stops again to ask for the value
- **Probe:** `bash /briefs\/notes\/.*[Ss]ettled/`
- **Status:** superseded by OPT-057
- **Runs:**
  - simplify-numbers-magnitude-and-spelling 2026-12-09: not exercised, probe matched nothing
  - backlog-store-cloud 2026-12-10: not exercised, probe matched nothing
  - backlog-store-parks 2026-12-10: not exercised, probe matched nothing
  - calculated-points 2026-12-10: not exercised, no conductor settled a decision whose answer was a measurable value

### OPT-045 Read cheat-sheet print heights from one saved report

- **Tier:** unattended
- **Applied:** 2026-12-09, `7e4bf3423`, `tips-from_browser-checks.md` #1b
- **Cause:** workers ran `lint:cheat-sheet-print` twice with no edit between to read heights (S2, S3, S4 and S4's second continuation), because each first run piped `--json --report` through `tail -60` or through `npm run` without `-s`, so the JSON came back cut off or unparseable (about 27k weighted tokens); it is also the measuring step OPT-044 points a worker to
- **Change:** `docs/meta/procedures/cheat-sheets.md`: a *Heights* bullet under *Print breaks*: save `npm run -s lint:cheat-sheet-print -- --only ID --report --json` to `tmp/scratch/<ID>-print.json`, query that file, never pipe the JSON through `tail`, and do not run the lint again just to measure
- **Expected:** about 27k weighted tokens per run whose workers fix cheat-sheet print breaks
- **Watch:** workers that run `lint:cheat-sheet-print` with `--json`: whether they save it to a file with `-s` and query it, or pipe it through `tail`, and whether they rerun the lint with no edit between
- **Harm:** a worker that reads a stale saved report after an edit instead of running the lint again, and so misjudges a split
- **Probe:** `bash /lint:cheat-sheet-print.*--json/`
- **Status:** dormant (was trial)
- **Runs:**
  - simplify-numbers-magnitude-and-spelling 2026-12-09: not exercised, probe matched nothing
  - backlog-store-cloud 2026-12-10: not exercised, probe matched nothing
  - backlog-store-parks 2026-12-10: not exercised, probe matched nothing
  - calculated-points 2026-12-10: not exercised, no `lint:cheat-sheet-print` ran
  - code-doc-comments 2026-12-10: not exercised, probe matched nothing
  - done-sections 2026-12-10: not exercised, probe matched nothing
  - follow-ups-refill-2026-12-11 2026-12-10: not exercised, probe matched nothing
  - backlog-store-folders 2026-12-10: not exercised, no `lint:cheat-sheet-print` call
  - backlog-store-types 2026-12-10: not exercised, probe matched nothing
  - registry-leaf-entries 2026-12-11: not exercised, probe matched nothing
  - simplify-clause-words-reach-and-seams 2026-12-11: not exercised, probe matched nothing
  - runner-and-cloud-fixes 2026-12-11: not exercised, probe matched nothing
  - interactive-claims 2026-12-11: not exercised, probe matched nothing
  - simplify-hooks-relations-merges 2026-12-11: not exercised, probe matched nothing
  - simplify-joins-endings-arity 2026-12-11: not exercised, probe matched nothing
  - test-cost-tool-tests 2026-12-11: not exercised, probe matched nothing
  - simplify-hooks-relations-landmarks 2026-12-11: not exercised, probe matched nothing
  - simplify-speech-spans-turn-words 2026-12-11: not exercised, probe matched nothing
  - lean-tests-mock-clock 2026-12-12: not exercised, probe matched nothing
  - simplify-speech-spans-replies 2026-12-12: not exercised, probe matched nothing
  - lean-tests-trim-workflow 2026-12-13: not exercised, probe matched nothing
  - lean-tests-recorded-git 2026-12-13: not exercised, probe matched nothing
  - lean-tests-shard-load 2026-12-14: not exercised, probe matched nothing
  - token-report-story-sessions 2026-12-14: not exercised, probe matched nothing
  - story-effort-required 2026-12-14: not exercised, probe matched nothing
  - urgent-follow-ups 2026-12-15: not exercised, probe matched nothing
  - hygiene-untangle-interpret 2026-12-15: not exercised, probe matched nothing
  - rulings-clause 2026-12-15: not exercised, probe matched nothing
  - hygiene-dedupe-tooling 2026-12-15: not exercised, probe matched nothing
  - story-model 2026-12-15: not exercised, probe matched nothing
  - decision-records 2026-12-15: not exercised, probe matched nothing
  - rulings-roles-intention 2026-12-15: no effect, P1 owner ran `lint:cheat-sheet-print` 4 times with no edit between (calls 67–71, ~66k), piped through `tail`/`grep`, never saved a `--json` report
  - hygiene-eslint-code 2026-12-15: not exercised, probe matched nothing
  - agent-decision-ledger 2026-12-15: not exercised, probe matched nothing
  - hygiene-untangle-parse 2026-12-15: not exercised, probe matched nothing
  - lean-tests-trim-engine 2026-12-15: not exercised, probe matched nothing
  - lean-tests-trim-language 2026-12-15: not exercised, probe matched nothing
  - hygiene-dedupe-engine 2026-12-15: not exercised, probe matched nothing
  - rulings-speech-dependents 2026-12-16: not exercised, probe matched nothing
  - rulings-numbers 2026-12-16: not exercised, probe matched nothing
  - rulings-comparatives-relations 2026-12-16: not exercised, probe matched nothing
  - rulings-stand-ins 2026-12-16: not exercised, probe matched nothing
  - rulings-predication-questions 2026-12-16: not exercised, probe matched nothing
  - rulings-numbers-special-values 2026-12-16: not exercised, probe matched nothing
  - rulings-close-tables-refactor 2026-12-16: not exercised, probe matched nothing
  - rulings-pages-and-data 2026-12-17: not exercised, probe matched nothing
  - gap-classes-member-claims 2026-12-17: not exercised, probe matched nothing
  - prose-in-step-judge-intermediate-1 2026-12-17: not exercised, probe matched nothing
  - runner-ui-done-panel 2026-12-18: not exercised, probe matched nothing
  - verify-changed-owner-gaps 2026-12-18: not exercised, probe matched nothing
  - grammar-follow-ups-2026-12-17 2026-12-18: not exercised, probe matched nothing
  - forms-word-drill 2026-12-19: not exercised, probe matched nothing
  - forms-role-letters 2026-12-19: not exercised, probe matched nothing
  - focus-epic 2026-12-19: not exercised, probe matched nothing
  - runner-idle-and-pause 2026-12-19: not exercised, probe matched nothing

### OPT-046 Print verify's unbaselined note where tail keeps it

- **Tier:** unattended
- **Applied:** 2026-12-09, `52f39b8f2`, `tips-from_simplify-numbers-magnitude-and-spelling.md` #1
- **Cause:** refines OPT-042: its note printed right after the summary line, ahead of up to 22 key lines, and never reached `verify-last.log`; every worker piped `verify -- --changed` through `tail -15` or `tail -25`, which cut it, so five agents still searched the log to learn the `lint ageben` keys predated them (about 136k weighted tokens)
- **Change:** `scripts/verify.ts`: a scoped verify prints the `N of the new keys come from <job>, which the baseline did not run …` lines after the key lines and the rerun line, just before `full log:`, and adds them to the new-keys list that closes `verify-last.log` (so `--last` prints them too)
- **Expected:** about 125k weighted tokens per run whose start baseline's build stopped early
- **Watch:** runs whose start baseline did not reach some jobs: whether workers that `tail` a scoped verify still search `verify-last.log`, set edits aside or rerun to learn whether the keys are theirs
- **Harm:** a note on keys the change did cause, after which an agent leaves a real new error unfixed, or a key line pushed out of a worker's `tail` that it then had to look up
- **Probe:** `worker: bash /verify-last\.log/` or `report /lint ageben.*(baseline|new)/i`
- **Status:** dormant (was trial)
- **Runs:**
  - backlog-store-cloud 2026-12-10: not exercised, the 4 matched lookups (R1, S1, C1) followed the worker's own `grep` or `tail` of a scoped verify; none was about unbaselined keys
  - backlog-store-parks 2026-12-10: not exercised, every phase's baseline reached its jobs; the 2 matched worker calls were E1's script body and X3's grep of its own saved scoped output, not a search for whose keys they were
  - calculated-points 2026-12-10: helped, the baseline stopped at `tsc` and 2 workers (F2, R1) got the unbaselined note; neither searched `verify-last.log` or set edits aside; F2 spent 1 `verify --last` call (12k)
  - code-doc-comments 2026-12-10: not exercised, probe matched nothing
  - done-sections 2026-12-10: not exercised, probe matched nothing
  - follow-ups-refill-2026-12-11 2026-12-10: not exercised, probe matched nothing
  - backlog-store-folders 2026-12-10: not exercised, no search of `verify-last.log` and no unbaselined note
  - backlog-store-types 2026-12-10: not exercised, probe matched nothing
  - registry-leaf-entries 2026-12-11: not exercised, no unbaselined note; the matched lookups were C1 reading its own failing `main-commit-scan` test and job list, and C5 its own tsc errors
  - simplify-clause-words-reach-and-seams 2026-12-11: not exercised, probe matched nothing
  - runner-and-cloud-fixes 2026-12-11: not exercised, L1's one scoped verify passed with 0 new keys and nobody searched `verify-last.log`
  - interactive-claims 2026-12-11: not exercised, probe matched nothing
  - simplify-hooks-relations-merges 2026-12-11: not exercised, probe matched nothing
  - simplify-joins-endings-arity 2026-12-11: not exercised, probe matched nothing
  - test-cost-tool-tests 2026-12-11: not exercised, probe matched nothing
  - simplify-hooks-relations-landmarks 2026-12-11: not exercised, probe matched nothing
  - simplify-speech-spans-turn-words 2026-12-11: not exercised, probe matched nothing
  - lean-tests-mock-clock 2026-12-12: not exercised, probe matched nothing
  - simplify-speech-spans-replies 2026-12-12: not exercised, probe matched nothing
  - lean-tests-trim-workflow 2026-12-13: not exercised, probe matched nothing
  - lean-tests-recorded-git 2026-12-13: not exercised, probe matched nothing
  - lean-tests-shard-load 2026-12-14: not exercised, probe matched nothing
  - token-report-story-sessions 2026-12-14: not exercised, probe matched nothing
  - story-effort-required 2026-12-14: not exercised, probe matched nothing
  - urgent-follow-ups 2026-12-15: not exercised, probe matched nothing
  - hygiene-untangle-interpret 2026-12-15: not exercised, probe matched nothing
  - rulings-clause 2026-12-15: not exercised, the leaf's `verify-last.log` searches looked for the tests left to the full verify, not for baseline keys
  - hygiene-dedupe-tooling 2026-12-15: not exercised, probe matched nothing
  - story-model 2026-12-15: not exercised, probe matched nothing
  - decision-records 2026-12-15: not exercised, probe matched nothing
  - rulings-roles-intention 2026-12-15: not exercised, probe matched nothing
  - hygiene-eslint-code 2026-12-15: not exercised, probe matched nothing
  - agent-decision-ledger 2026-12-15: not exercised, probe matched nothing
  - hygiene-untangle-parse 2026-12-15: not exercised, probe matched nothing
  - lean-tests-trim-engine 2026-12-15: not exercised, probe matched nothing
  - lean-tests-trim-language 2026-12-15: not exercised, probe matched nothing
  - hygiene-dedupe-engine 2026-12-15: not exercised, probe matched nothing
  - rulings-speech-dependents 2026-12-16: not exercised, probe matched nothing
  - rulings-numbers 2026-12-16: not exercised, probe matched nothing
  - rulings-comparatives-relations 2026-12-16: not exercised, probe matched nothing
  - rulings-stand-ins 2026-12-16: not exercised, probe matched nothing
  - rulings-predication-questions 2026-12-16: not exercised, the full verify's failure (`reserved.identityPlural`, round-trip ratchet) was a real new error, with no unbaselined jobs
  - rulings-numbers-special-values 2026-12-16: not exercised, probe matched nothing
  - rulings-close-tables-refactor 2026-12-16: not exercised, probe matched nothing
  - rulings-pages-and-data 2026-12-17: not exercised, probe matched nothing
  - gap-classes-member-claims 2026-12-17: not exercised, probe matched nothing
  - prose-in-step-judge-intermediate-1 2026-12-17: not exercised, no verify output in the 22 leaves named an unbaselined job
  - runner-ui-done-panel 2026-12-18: not exercised, probe matched nothing
  - verify-changed-owner-gaps 2026-12-18: not exercised, probe matched nothing
  - grammar-follow-ups-2026-12-17 2026-12-18: not exercised, the keys C3 and C7 searched `verify-last.log` for came from their own edits; no unbaselined note was involved
  - forms-word-drill 2026-12-19: not exercised, probe matched nothing
  - forms-role-letters 2026-12-19: not exercised, probe matched nothing
  - focus-epic 2026-12-19: not exercised, probe matched nothing
  - runner-idle-and-pause 2026-12-19: not exercised, probe matched nothing

### OPT-047 brief's procedure warning says what to cut and by how much

- **Tier:** unattended
- **Applied:** 2026-12-09, `d00c97de5`, `tips-from_simplify-numbers-magnitude-and-spelling.md` #2
- **Cause:** `brief --phase` tagged two units `[procedure ~4136t]`, 3% over `PROCEDURE_WARN_TOKENS`, with no word on which pages made the part or whether they were cited or matched; the planner spent 7 calls (about 162k weighted tokens) working out the large cites by awk and grep, trimming one, and trimming again when a matched block did not shrink
- **Change:** `scripts/lib/brief-procedure.ts`: `procedurePart()` returns each page block's tokens and whether it was cited or matched, and `procedureWarning()` writes `procedure ~Nt, P% over (<page> ~Nt cited|matched|cited and matched, …)`, ending `: leave it unless a cite is unneeded` under 10% over; `scripts/brief.ts` prints it
- **Expected:** about 110k weighted tokens per run whose planner sees a `procedure` warning
- **Watch:** planners whose `brief --phase` prints a `procedure` warning: how many calls they spend on it, whether they trim in one edit or leave a small overrun, and whether they try to drop a cite of a matched block
- **Harm:** a planner that leaves an overrun whose cite the units did not need and a worker then pays for it, or a summary line so long that a planner rereads the briefs to parse it
- **Probe:** `planner: bash /Procedure: /` or `report /procedure ~\d+t/`
- **Status:** superseded by OPT-048
- **Runs:**

### OPT-048 Size limits are the retro's, never the planner's

- **Tier:** user-applied
- **Applied:** 2026-12-09, `2b0ad9d20`, `tips-from_simplify-numbers-magnitude-and-spelling.md` #2
- **Cause:** a brief's size limits were action items for the planner: the `procedure` warning (a part over the token limit) cost one planner 7 calls, about 162k weighted tokens, for a 3% overrun, and the `split` warning (planning.md's item and file shape) fired on most units and drew item merges that changed no work (OPT-032); the user decided a size is never the planner's to act on, only the retro's to notice
- **Change:** `scripts/brief.ts` warns neither `procedure` nor `split` (`unitSize` and `splitShape` stay, for the retro pack); `scripts/lib/brief-procedure.ts`: `PROCEDURE_LIMIT_TOKENS` and `procedureOverrun()`, with no advice; `scripts/lib/token-report-unit-shape.ts`: the retro pack's *Unit shape*, each phase's units from the plan at the phase's start commit, tagged `[split]` or `[procedure …]`; `.claude/agents/planner.md`, `.claude/agents/retro.md`, `scripts/agent-rules.json` (conductor), `docs/meta/procedures/planning.md` and `conducting.md` follow
- **Expected:** about 50k to 160k weighted tokens per run whose planner would have answered a size warning
- **Watch:** planner calls spent trimming cites or merging items with no warning to prompt them; and retros that judge a *Unit shape* tag against the unit's transcripts (a continuation, procedure sections never used)
- **Harm:** units that need a continuation, or read large procedure parts they never use, more often than before, with no retro naming the shape as the cause
- **Probe:** `planner: bash /brief .*--phase/`
- **Status:** superseded by OPT-057
- **Runs:**
  - backlog-store-cloud 2026-12-10: not exercised, probe matched nothing
  - backlog-store-parks 2026-12-10: helped, the planner ran `brief --phase` on its 4 phases, got clean briefs, and spent 0 calls trimming cites or merging items with no warning (the triage missed the planner's calls)
  - calculated-points 2026-12-10: helped, the planner ran `brief --phase` twice (calls 29-30) and spent 0 calls trimming cites or merging items

### OPT-049 Deny heredocs; diagnose a call moved to the background

- **Tier:** user-applied
- **Applied:** 2026-12-09, `d2005b592`, `tips-from_backlog-store-core.md` #2 (in place of 2a and 2b)
- **Cause:** B2 ran `cat > /dev/null; … cat > fix.py <<'EOF' …`; a command that holds a heredoc or here-string gets the shell's stdin left open (a socket) instead of `/dev/null`, so the stray `cat` waited out the 400 s timeout and then in the background, and B2 polled the output file twice for a check that never started (about 15 critical-path minutes, about 115k weighted tokens); the user ruled out rewriting commands
- **Change:** `scripts/hooks/deny-heredoc.mjs` (PreToolUse on Bash) denies `<<` and `<<<` the shell would run; `scripts/hooks/diagnose-background.mjs` (PostToolUse on Bash), on a response with `backgroundTaskId`, reads /proc for the command's processes and returns what each waits on (a stdin nothing writes, with TaskStop; another process's output; a lock and its holder; a sleep; CPU); `scripts/agent-rules.json` `no-inline-scripts` extends to every agent with Bash but the applier and the merger; `.claude/agents/worker.md` and `docs/meta/procedures/conducting.md` drop the heredoc as a way to write a script
- **Expected:** about 15 critical-path minutes and 100k weighted tokens per run with a stdin hang; one fewer `ps` or output-file poll per call moved to the background
- **Watch:** `deny-heredoc` and `diagnose-background` lines in `tmp/state/hook-fires.jsonl`; a Bash call that runs to its timeout and what the agent does after the diagnosis
- **Harm:** a denied heredoc that the agent retries in another inline form (`node -e`, `python -c`) or a run of denials before it writes the file; a commit message that loses its body
- **Probe:** `worker: bash /<</` or `conductor: bash /<</`
- **Status:** superseded by OPT-051
- **Runs:**

### OPT-050 End npm test's failure footer with a count

- **Tier:** user-applied
- **Applied:** 2026-12-10, `5482e1da8`, `tips-from_backlog-store-switch.md` #2
- **Cause:** a conductor ran a scoped `npm test … | tail -30`, the tail cut the first failure block, and nothing at the end said how many there were: it fixed one failure, committed, then found and fixed the second in a second round (about 65k weighted tokens, 2 minutes)
- **Change:** `scripts/test.mjs` prints `testFailureClose` (`scripts/lib/build-output.ts`) last: `N failing tests in <files>; each is listed above (full output: <log>)`, or the failed shards when no test parsed
- **Expected:** about 65k weighted tokens per run where a tail cuts a failure block
- **Watch:** an agent that pipes `npm test` through `tail` and then fixes failures in two rounds with a commit between, or reruns the tests to see a failure the tail cut
- **Harm:** a tool or agent that reads the footer's last line as a failure name or a rerun line
- **Probe:** `phase-owner: bash /npm test\b[^|\n]*\|\s*tail\b/` or `worker: bash /npm test\b[^|\n]*\|\s*tail\b/`
- **Status:** kept
- **Runs:**
  - backlog-store-cloud 2026-12-10: helped, 37 `npm test | tail` calls; sampled G1 and B1 reran tests only after edits, and the P1 conductor took the footer's "15 failing tests in 6 files" and read the names from the log in 1 call (13k), no rerun
  - backlog-store-parks 2026-12-10: helped, about 73 `npm test | tail` runs. After a failing run, the phase 3 and 4 conductors grepped `tmp/logs/test-last.log` (calls 39 to 40 and 62) instead of running the tests again, and no worker reran a failure the tail cut
  - calculated-points 2026-12-10: not exercised, every `npm test` piped through `tail` (2 conductors, G1) passed
  - code-doc-comments 2026-12-10: not exercised, probe matched nothing
  - done-sections 2026-12-10: not exercised, probe matched nothing
  - follow-ups-refill-2026-12-11 2026-12-10: not exercised, 5 scoped `npm test | tail` runs (owner, writers 2 to 5), each passed on its first run, so no failure footer was read
  - backlog-store-folders 2026-12-10: helped, 3 `npm test | tail` runs (phase 2 call 31, leaf adcc7c7e calls 25 and 43), each failure fixed in one round, with no rerun to see a cut-off failure

### OPT-051 Deny a stdin read beside a heredoc; diagnose a call moved to the background

- **Tier:** user-applied
- **Applied:** 2026-12-10, `c359d961f`, `tips-from_backlog-store-core.md` #2 (in place of OPT-049's heredoc ban)
- **Cause:** OPT-049's cause (B2's stray `cat > /dev/null` before a heredoc, left waiting on the open stdin a heredoc command gets); the heredoc ban cost more than it saved, since agents still spent the tokens writing each heredoc, only to have it denied and write it again
- **Change:** `scripts/hooks/deny-heredoc.mjs` becomes `scripts/hooks/deny-stdin-read.mjs`: in a command that holds a heredoc or here-string, it denies a statement outside a loop body whose first pipeline stage reads stdin with nothing feeding it (a filter with no file or only an unquoted `$var`, `tee`, `tr`, `xargs`, `read`, a bare `node` or `python3`); heredocs pass; `scripts/agent-rules.json` `no-inline-scripts` goes back to the researcher alone, and `.claude/agents/worker.md` and `docs/meta/procedures/conducting.md` again name a quoted heredoc as a way to write a script; `scripts/hooks/diagnose-background.mjs` stays as in OPT-049
- **Expected:** about 15 critical-path minutes and 100k weighted tokens per run with a stdin hang; one fewer `ps` or output-file poll per call moved to the background
- **Watch:** `deny-stdin-read` and `diagnose-background` lines in `tmp/state/hook-fires.jsonl`; a Bash call holding a heredoc that runs to its timeout, and what the agent does after the diagnosis
- **Harm:** a `deny-stdin-read` fire on a command that would not have blocked (a reader the guard misjudged as unfed)
- **Probe:** `hook deny-stdin-read` or `hook diagnose-background` or `worker: bash /<</` or `phase-owner: bash /<</`
- **Status:** regressed
- **Runs:**
  - backlog-store-cloud 2026-12-10: harm, 1 `deny-stdin-read` fire (X1 call 13) blocked `{ sed -n 1,7p $f; …` although the same command set `f=` to a literal path just before, so it could not read stdin; 1 retry (about 15k); `diagnose-background` fired 4 times, once per conductor at its start, with normal calls after
  - backlog-store-parks 2026-12-10: no effect, 5 `diagnose-background` fires, one per conductor, each on the phase-start baseline it had started in the background on purpose; 0 `deny-stdin-read` fires, and no heredoc call ran to its timeout
  - calculated-points 2026-12-10: no effect, 3 `diagnose-background` fires, one on each conductor's background baseline verify; each conductor went on writing briefs and read the saved output once; 0 `deny-stdin-read` fires, 0 timeouts
  - code-doc-comments 2026-12-10: not exercised, 71 heredoc Bash calls across the phase owner and its ten leaves; no `deny-stdin-read` or `diagnose-background` fire, and no call ran to its timeout
  - done-sections 2026-12-10: not exercised, probe matched nothing
  - follow-ups-refill-2026-12-11 2026-12-10: not exercised, about 10 heredoc Bash calls by writers 2, 4 and 5, none timed out or moved to the background, 0 hook fires
  - backlog-store-folders 2026-12-10: helped, 4 `diagnose-background` fires (2 per phase owner, on verify calls moved to the background), each followed by a single `verify -- --wait` with no rerun or timeout; 0 `deny-stdin-read` fires; every heredoc call (the python edits and scratch scripts of both owners and the leaf) ran without a hang
  - backlog-store-types 2026-12-10: no effect, 7 `diagnose-background` fires, one on each owner's background start baseline (P3 also once on its phase-end full verify, then one `verify -- --wait` and one task-output `tail`, about 24k); 0 `deny-stdin-read` fires; no heredoc call hung across 132 heredoc calls
  - registry-leaf-entries 2026-12-11: not exercised, no `deny-stdin-read` or `diagnose-background` fire; about 19 matched heredoc calls (C1 worker, owners) ran with no timeout
  - simplify-clause-words-reach-and-seams 2026-12-11: not exercised, probe matched nothing
  - runner-and-cloud-fixes 2026-12-11: no effect, 12 `diagnose-background` fires (6 in the session, 6 in L1 on calls 22 to 33), 0 `ps`, but output-file reads still followed (L1 calls 25 and 34; session calls 219, 239, 249 and 250); 0 `deny-stdin-read` fires
  - interactive-claims 2026-12-11: helped, 8 `diagnose-background` fires (owners 5, C6 1, C7 2) in the run worktree's hook log, each followed by a wait (`verify --wait` or a poll) or other work, with no rerun of the moved call; 0 `deny-stdin-read` fires over 28 heredoc calls
  - simplify-hooks-relations-merges 2026-12-11: helped, 1 `deny-stdin-read` fire (session call 61) caught `sed -n 1,20p $f` where `f=` was only an env prefix of the heredoc's `python3`, so `$f` was empty and the `sed` would have read stdin; the retry (call 62, 17k) ran; 1 `diagnose-background` fire on the background baseline (call 8), then one `verify -- --wait` (call 39) and no poll
  - simplify-joins-endings-arity 2026-12-11: not exercised, probe matched nothing
  - cli-spec-lint 2026-12-11: helped, 9 `diagnose-background` fires (session 5, C2 worker 4) and 0 `deny-stdin-read`; after each, the session waited (`verify --wait`) or did other work (C3 edits during call 50's wait), and the worker started another poll; no moved verify was started again
  - test-cost-tool-tests 2026-12-11: no effect, 1 `diagnose-background` fire on the session's background baseline verify (call 7), started there on purpose, and the session went on briefing; 0 `deny-stdin-read` fires; about 30 heredoc Bash calls by the leaves, none timed out
  - simplify-hooks-relations-landmarks 2026-12-11: helped, 5 `diagnose-background` fires (each owner's start baseline, and P2's `find.mjs` loop at 21:27:55); after P2's fire the owner killed the loop in its next call (45); 0 `deny-stdin-read` fires and no heredoc call hit its timeout
  - simplify-speech-spans-turn-words 2026-12-11: helped, `diagnose-background` fired once at P1's start (03:30:04) with no `ps` or poll after it; 0 `deny-stdin-read` fires and no hang over P1's 14 heredoc calls and P2's 2
  - fail-loudly-find-realize 2026-12-12: no effect, 10 `diagnose-background` fires: the session 5, on the recall checks, full verify and landing it started in the background on purpose, each followed by one read of the saved output; C5 5, on its background recall runs, followed by 5 poll calls of 170 to 270 s (about 75k); 0 `deny-stdin-read` fires, no heredoc call timed out
  - lean-tests-mock-clock 2026-12-12: harm, at 18:49:48, `deny-stdin-read` denied session call 42 for `grep -c Pss $W`, though `W=` was set at the head of the same command, so the read was never unfed. That cost one retry (call 43, about 20k). The 7 `diagnose-background` fires were each followed by other work and one read of the output, with no poll
  - simplify-speech-spans-replies 2026-12-12: not exercised, probe matched nothing
  - lean-tests-trim-workflow 2026-12-13: harm, 2 `deny-stdin-read` fires (P1 leaves C6 and C7) blocked `grep -c … $F` / `$f` although the same command set the variable to a literal path first; 2 resent calls. Also 8 `diagnose-background` fires.
  - lean-tests-recorded-git 2026-12-13: harm, 7 `deny-stdin-read` fires on leaves; at least 3 denied an unquoted `$f`/`$T` set earlier in the same command (C6-runstory-d, C6-queue-b, C6-ui), which zsh does not drop, so the command would not have blocked; 9 `diagnose-background` fires (8 in the session, 1 in a leaf)
  - lean-tests-shard-load 2026-12-14: helped, 0 `deny-stdin-read` fires; 4 `diagnose-background` fires in the session (baseline, both full verifies, the landing), each followed by other work and one read of the output when it finished, with no rerun, kill or poll
  - token-report-story-sessions 2026-12-14: helped, 1 `diagnose-background` fire (main call 7, the baseline verify moved to the background); the session made no `ps` call and no poll, went on to worktrees and leaves, and read the result once at call 12; 0 `deny-stdin-read` fires and no heredoc call ran to its timeout (6 worker heredoc calls)
  - story-effort-required 2026-12-14: helped, `diagnose-background` fired 4 times (P1 ×2, P2, P3) on verify runs moved to the background; each owner kept working and collected the result later (P1 call 88 `tail --pid`); no heredoc timeout, 0 `deny-stdin-read` fires
  - urgent-follow-ups 2026-12-15: helped, 1 `diagnose-background` fire in P1 on the baseline verify moved to the background (call 3); P1 went on mapping and used its result once at call 19, with no poll, rerun or timeout; 0 `deny-stdin-read` fires; none of the 20-odd heredoc calls in P1 and the 4 leaves timed out
  - hygiene-untangle-interpret 2026-12-15: no effect, 1 diagnose-background fire on the baseline verify (call 3), which finished, and the owner went on without rerunning it; 0 deny-stdin-read fires; none of 6 heredocs ran to a timeout
  - rulings-clause 2026-12-15: no effect, 6 `diagnose-background` fires (P1 2, P2 2, P3 1, P4 1), each on an intended background baseline or full verify; no heredoc ran to its timeout and no `deny-stdin-read` fired
  - hygiene-dedupe-tooling 2026-12-15: helped, `deny-stdin-read` fired once on call 10 (`cat >> /dev/null; python3 - <<'EOF'`, which would have blocked on stdin) and the owner reran it without the `cat` at call 11 (7k); `diagnose-background` fired once, with no timeout or gap over 1.3 min after it
  - story-model 2026-12-15: helped, diagnose-background fired 2 times in P1 (around calls 30 and 37, a `verify --changed` and a scoped `npm test` moved to the background); the owner kept editing C3 and read the saved output at calls 38, 41 and 45 (about 33k) without rerunning anything; no deny-stdin-read fire, so no misfire
  - decision-records 2026-12-15: helped, 3 diagnose-background fires on owners' verify runs moved to the background (P1 baseline, P2 verify); no timeout, rerun or kill followed
  - rulings-roles-intention 2026-12-15: helped, 4 `diagnose-background` fires (session build 2, P1 1, P2 1), 0 `deny-stdin-read`; after the P2 fire on its moved baseline the owner carried on and waited with `verify --wait`, with no `ps` and no polling
  - hygiene-eslint-code 2026-12-15: no effect, `diagnose-background` fired 2 times (b9723e0c call 2, 6f7fd2e0 call 3, both `verify --baseline`); each owner went on without a rerun; none of the 13 heredocs hung; no `deny-stdin-read` fire
  - agent-decision-ledger 2026-12-15: no effect, 3 `diagnose-background` fires, each on a baseline or full verify the owner started in the background on purpose and then read once (6dc7149a calls 10, 54); 0 `deny-stdin-read` fires, and none of the ~20 heredoc calls ran to its timeout
  - hygiene-untangle-parse 2026-12-15: helped, `diagnose-background` fired once (P1, 23:04:48) on the baseline verify of call 2; the owner read the saved output with one `tail` at call 5 (7k), with no poll or rerun; its 5 heredoc edits (calls 9, 13, 15, 18, 20) ran without a timeout; no `deny-stdin-read` fire
  - lean-tests-trim-engine 2026-12-15: helped, diagnose-background fired 6 times (4 owner, 2 C9) and each was followed by work in parallel and one read of the output when done, with no rerun; deny-stdin-read 0 fires
  - lean-tests-trim-language 2026-12-15: harm, `deny-stdin-read` denied C4's (`ad5da1b9`) `f=src/parse/gloss-inverse.test.ts && { sed -n 1,58p $f; cat <<'EOF'…`, whose `$f` was set earlier in the same command, so it could not block (one retry); the 4 `diagnose-background` fires in P1 (two sleeps, the baseline verify) were right
  - hygiene-dedupe-engine 2026-12-15: helped, diagnose-background fired twice (once per launch, on the backgrounded baseline); both owners kept working beside it, the second waited with `verify --wait`, and no heredoc call ran to its timeout (9 heredoc calls, 0 deny-stdin-read fires)
  - rulings-speech-dependents 2026-12-16: helped, 6 `diagnose-background` fires (P1 1, P2 2, P3 3) on a baseline, `engine-diff --diff` and `verify`; each owner kept working, then waited with `engine-diff --wait`, `verify --wait` or `tail --pid` (P2 calls 63-70, P3 calls 47-55); no heredoc ran to its timeout, no `deny-stdin-read` fire
  - rulings-numbers 2026-12-16: helped, 4 `diagnose-background` fires (one per owner, on the start baseline moved to the background) each reported the verify still running, and each owner went on mapping with no rerun or kill; 0 `deny-stdin-read` fires
  - rulings-comparatives-relations 2026-12-16: helped, 5 `diagnose-background` fires and 0 `deny-stdin-read`. P2, P3 and P4 each read the baseline's saved output once after their fire, with no poll or rerun. P1 (2 fires) kept `engine-diff` in the background at call 59 against the advice, but polled nothing. No heredoc call timed out.
  - rulings-stand-ins 2026-12-16: helped, 4 `diagnose-background` fires, one per owner, each on the baseline `verify --baseline --reuse --snapshot --harness` moved to the background; each owner was told it was still running and went on working with no poll or rerun; no `deny-stdin-read` fire
  - rulings-predication-questions 2026-12-16: helped, `diagnose-background` fired 4 times (each owner's baseline verify moved to the background), and no owner ran `ps` or polled after it; there was no `deny-stdin-read` fire and no heredoc timeout
  - rulings-numbers-special-values 2026-12-16: helped, diagnose-background fired 3 times (one per phase owner) on the start baseline `verify` moved to the background; each owner went on with other work, with no kill, rerun or poll; no deny-stdin-read fire
  - rulings-close-tables-refactor 2026-12-16: helped, diagnose-background fired 6 times, once per owner (P1-P6) on its backgrounded start baseline; no owner polled, killed or reran it, there were 0 deny-stdin-read fires, and no heredoc call ran to its timeout
  - rulings-pages-and-data 2026-12-17: helped, diagnose-background fired 8 times across the 6 owners, each on a run they moved to the background on purpose (`verify --baseline`, one `engine-diff --diff`), shown running and using CPU; each owner went on without killing, polling or rerunning it; 0 deny-stdin-read fires; no heredoc call ran to a timeout
  - gap-classes-member-claims 2026-12-17: helped, diagnose-background fired once (P1 call 3, the start baseline `verify` moved to the background, 5.2 min); the owner went on mapping and read the saved output's tail (call 21), with no kill, rerun or poll; 0 deny-stdin-read fires; none of the nine heredoc calls (8, 13, 29, 37, 38, 39, 50, 55, 56) ran to a timeout
  - prose-in-step-judge-intermediate-1 2026-12-17: helped, 26 `diagnose-background` fires (24 in leaves, 2 in owners); the calls after them were `until grep` waits or `engine-diff -- --wait`, and no backgrounded check was started again; no heredoc ran to its timeout
  - runner-ui-done-panel 2026-12-18: helped, diagnose-background fired once (owner call 4, the start baseline moved to the background) and the owner went on mapping without killing, rerunning or polling it; 0 deny-stdin-read fires; none of the 40+ worker heredoc calls ran to a timeout
  - verify-changed-owner-gaps 2026-12-18: helped, diagnose-background fired once (P1, call 5, the start baseline `verify --baseline --reuse --snapshot` moved to the background); the owner went on with calls 6-12 and checked the output once (call 13), with no kill, rerun or poll; 0 deny-stdin-read fires; no heredoc call ran to a timeout
  - grammar-follow-ups-2026-12-17 2026-12-18: helped, 10 `diagnose-background` fires across 8 leaves, each followed by a wait on the same task (C3 `engine-diff -- --wait`, the rest a wait loop) and no rerun; 0 `deny-stdin-read` fires
  - forms-word-drill 2026-12-19: no effect, diagnose-background fired once (P1 first launch, the baseline verify at call 5 moved to the background); no heredoc call ran to its timeout in any phase
  - forms-role-letters 2026-12-19: not exercised, the owner's 17 heredoc calls all returned, none ran to a timeout, and neither `deny-stdin-read` nor `diagnose-background` fired for it
  - focus-epic 2026-12-19: not exercised, probe matched nothing
  - runner-idle-and-pause 2026-12-19: no effect, `diagnose-background` fired twice (P4 16:36, P5 17:09), each only when the hung test call reached its Bash timeout (11.0 min in P4). P4 then killed the run and reran it scoped, P5 went on to hang again (7.4 min); no heredoc call timed out

### OPT-052 Plan lists the tests that compare a changed value whole

- **Tier:** unattended
- **Applied:** 2026-12-10, `4d197ff19`, `tips-from_backlog-store-cloud.md` #1
- **Cause:** R1 gave every spent entry an `id`, which broke 15 `deepStrictEqual` assertions in six test files none of which its edit list held; it stopped at its cap and needed a continuation (about 170k weighted tokens, about 5 critical-path minutes); *The edit list* had a grep for the files a new value must reach, none for the tests that assert it whole
- **Change:** `docs/meta/procedures/planning.md`: *The edit list*: a unit that adds or renames a field of a value that tests compare whole also lists the test files that build that value, found with one grep for the value's type or writer in the test files
- **Expected:** about 110k weighted tokens and about 5 critical-path minutes per run whose unit adds a field to a value tests compare whole
- **Watch:** units that add or rename a field of a record, entry or event: whether their edit list holds the tests that compare it whole, and whether a unit stopped or needed a continuation over assertions in test files outside its list
- **Harm:** edit lists padded with test files that only build the value and never compare it, so units read files they never edit
- **Probe:** `report /continuation/i`
- **Status:** superseded by OPT-054
- **Runs:**
  - backlog-store-parks 2026-12-10: no effect, E1 (5 test files) and D2 (2 test files) changed lists that tests compare whole, and none of those files was on a list. Conductors fitted them by hand for about 650k weighted tokens, and both phases ran the full verify twice (the triage saw no phase reports, so its *probe matched nothing* was wrong)

### OPT-053 Research checks an epic's claims about today's code

- **Tier:** unattended
- **Applied:** 2026-12-10, `a998f262c`, `tips-from_backlog-store-cloud.md` #2
- **Cause:** W2's brief quoted an epic sentence (`backlog-store.md#part-2-cloud-runs`, *The landing*) saying the run-state folder "is deleted before the merge, as run state is now", which the code contradicts; W2 spent calls 15 to 19 (about 115k weighted tokens) tracing `runStateDir`, `landLeftoverPlan`, `fold-run-state.ts` and the `cloud-runs` procedure to prove it false, and the planner's research had not checked the sentence
- **Change:** `docs/meta/procedures/planning.md`: at the research round (*The plan section*), an epic sentence about what the code does today that a unit builds on is a research question; when the code says otherwise, the unit's item says what the code does and that the unit changes it
- **Expected:** about 115k weighted tokens per run whose unit builds on an epic's false claim about today's code
- **Watch:** units that spend 5 or more calls tracing a claim about today's code that their brief's epic or linked sections stated and the code contradicts
- **Harm:** research rounds that spend calls confirming epic sentences no unit builds on
- **Probe:** `report /premise/i`
- **Status:** superseded by OPT-057
- **Runs:**
  - backlog-store-parks 2026-12-10: not exercised, probe matched nothing
  - calculated-points 2026-12-10: not exercised, no unit spent 5 calls tracing a claim its brief stated and the code contradicted

### OPT-054 Plan lists the tests that compare a changed list whole

- **Tier:** unattended
- **Applied:** 2026-12-10, `91870192a`, `tips-from_backlog-store-parks.md` #1
- **Cause:** refines OPT-052, which covered only a field added to a value: E1 sent new `step-begun` events and D2 added a line to the doctor's output, and the tests that compare those lists whole (five `run-queue`/`run-story` test files, `scripts/runner-ui.test.ts`, `scripts/backlog.test.ts`) were on no unit's list, so the phase 3 and 4 conductors fitted them by hand after the merge (about 650k weighted tokens) and each phase ran the full verify twice
- **Change:** `docs/meta/procedures/planning.md`: *The edit list*: a unit that adds, drops or renames a field of a value tests compare whole, or adds or drops an entry of a list they compare whole (an event the runner sends, a line a command prints), lists the test files that compare it, found with one grep for the value's type or writer, or for a kind or line already in that list
- **Expected:** about 500k weighted tokens and about 9 critical-path minutes per run whose unit adds an event or an output line that tests compare whole
- **Watch:** units that add, drop or rename a field of a value, or add or drop an event or output line, that tests compare whole: whether their edit list holds those test files, and whether a conductor fitted them by hand after the merge or ran the full verify twice
- **Harm:** edit lists padded with test files that only build the value or mention the kind and never compare it, so units read files they never edit
- **Probe:** `report /full verify ran twice|first full verify failed/i`
- **Status:** superseded by OPT-057
- **Runs:**
  - calculated-points 2026-12-10: helped, E1 added fields to `StepCost` and `PhaseCost`, and its edit list named the 8 test files that compare them whole; no conductor fitted tests by hand after a merge, and P1's first full `npm test` passed

### OPT-055 brief warns store on a schema change with no version raise

- **Tier:** unattended
- **Applied:** 2026-12-10, `278d1d3bf`, `tips-from_calculated-points.md` #1
- **Cause:** E1 of `calculated-points.md` changed `scripts/lib/backlog-schemas.ts` with neither `backlog-store-version.json` nor the upgrade step on its **May edit** line, and *The store*'s tag did not reach its brief, so the P1 conductor worked out the version raise and wrote it by hand in E1's worktree (about 130k weighted tokens avoidable, about 2 critical-path minutes)
- **Change:** `scripts/brief.ts`: a `store` warning, with an advice line on stderr, on a unit whose **May edit** line names `scripts/lib/backlog-schemas.ts` but not `scripts/lib/backlog-store-version.json`; `docs/meta/procedures/backlog.md`: *The store*'s tag also matches `scripts/lib/backlog-schemas.ts`; `docs/meta/procedures/conducting.md`: the warning in step 2's list
- **Expected:** about 130k weighted tokens and about 2 critical-path minutes per run whose plan changes the backlog schemas
- **Watch:** sessions that edit `scripts/lib/backlog-schemas.ts`: whether the edit-time hook's `store` warning reached them (`scripts/hooks/procedure-at-edit.mjs`, which took the warning over from `brief`), whether the change then raised the store version or said why no raise was needed, and whether a version raise was worked out by hand
- **Harm:** a `store` warning on a schema change that needs no raise, where the session spends calls justifying it, or a version raised for a change that did not need one
- **Probe:** `edit scripts/lib/backlog-schemas.ts`
- **Status:** kept
- **Runs:**
  - code-doc-comments 2026-12-10: not exercised, probe matched nothing
  - done-sections 2026-12-10: not exercised, probe matched nothing
  - follow-ups-refill-2026-12-11 2026-12-10: not exercised, probe matched nothing
  - backlog-store-folders 2026-12-10: not exercised, `backlog-schemas.ts` not edited (the version raise came from a new checkout step)
  - backlog-store-types 2026-12-10: no effect, P3 (`4beb86cd`) changed `scripts/lib/backlog-schemas.ts` only through python and `sed -i` scripts (calls 31, 59, 66 and 113 to 115), which the edit-time hook does not see, so the `store` warning never reached it; it worked out the 5-to-6 raise by hand from commit `da777fd33` and `backlog.md` (calls 20 to 22, about 30k) and did raise it
  - registry-leaf-entries 2026-12-11: not exercised, probe matched nothing
  - simplify-clause-words-reach-and-seams 2026-12-11: not exercised, probe matched nothing
  - runner-and-cloud-fixes 2026-12-11: not exercised, no edit of `scripts/lib/backlog-schemas.ts`
  - interactive-claims 2026-12-11: not exercised, probe matched nothing
  - simplify-hooks-relations-merges 2026-12-11: not exercised, probe matched nothing
  - simplify-joins-endings-arity 2026-12-11: not exercised, probe matched nothing
  - cli-spec-lint 2026-12-11: not exercised, no edit of `scripts/lib/backlog-schemas.ts`
  - test-cost-tool-tests 2026-12-11: not exercised, probe matched nothing
  - simplify-hooks-relations-landmarks 2026-12-11: not exercised, probe matched nothing
  - simplify-speech-spans-turn-words 2026-12-11: not exercised, probe matched nothing
  - lean-tests-mock-clock 2026-12-12: not exercised, probe matched nothing
  - simplify-speech-spans-replies 2026-12-12: not exercised, probe matched nothing
  - lean-tests-trim-workflow 2026-12-13: not exercised, probe matched nothing
  - lean-tests-recorded-git 2026-12-13: not exercised, probe matched nothing
  - lean-tests-shard-load 2026-12-14: not exercised, probe matched nothing
  - token-report-story-sessions 2026-12-14: not exercised, probe matched nothing
  - story-effort-required 2026-12-14: not exercised, probe matched nothing
  - urgent-follow-ups 2026-12-15: not exercised, probe matched nothing
  - hygiene-untangle-interpret 2026-12-15: not exercised, probe matched nothing
  - rulings-clause 2026-12-15: not exercised, probe matched nothing
  - hygiene-dedupe-tooling 2026-12-15: not exercised, probe matched nothing
  - story-model 2026-12-15: not exercised, probe matched nothing
  - decision-records 2026-12-15: not exercised, probe matched nothing
  - rulings-roles-intention 2026-12-15: not exercised, probe matched nothing
  - hygiene-eslint-code 2026-12-15: not exercised, probe matched nothing
  - agent-decision-ledger 2026-12-15: not exercised, probe matched nothing
  - hygiene-untangle-parse 2026-12-15: not exercised, probe matched nothing
  - lean-tests-trim-engine 2026-12-15: not exercised, probe matched nothing
  - lean-tests-trim-language 2026-12-15: not exercised, probe matched nothing
  - hygiene-dedupe-engine 2026-12-15: not exercised, probe matched nothing
  - rulings-speech-dependents 2026-12-16: not exercised, probe matched nothing
  - rulings-numbers 2026-12-16: not exercised, probe matched nothing
  - rulings-comparatives-relations 2026-12-16: not exercised, probe matched nothing
  - rulings-stand-ins 2026-12-16: not exercised, probe matched nothing
  - rulings-predication-questions 2026-12-16: not exercised, probe matched nothing
  - rulings-numbers-special-values 2026-12-16: not exercised, probe matched nothing
  - rulings-close-tables-refactor 2026-12-16: not exercised, probe matched nothing
  - rulings-pages-and-data 2026-12-17: not exercised, probe matched nothing
  - gap-classes-member-claims 2026-12-17: not exercised, probe matched nothing
  - prose-in-step-judge-intermediate-1 2026-12-17: not exercised, probe matched nothing
  - runner-ui-done-panel 2026-12-18: helped, C1's three edits of `backlog-schemas.ts` got the `store` warning and the raise to 12 went in with its step; the owner had already settled the raise by hand in preflight (calls 34-35, about 32k)
  - verify-changed-owner-gaps 2026-12-18: not exercised, probe matched nothing
  - grammar-follow-ups-2026-12-17 2026-12-18: not exercised, probe matched nothing
  - forms-word-drill 2026-12-19: not exercised, probe matched nothing
  - forms-role-letters 2026-12-19: not exercised, probe matched nothing
  - focus-epic 2026-12-19: not exercised, probe matched nothing
  - runner-idle-and-pause 2026-12-19: helped, P2 edited `backlog-schemas.ts` twice, raised the store version with its upgrade step (C7), and ran `record-git -- --all --check`; nothing worked out by hand

### OPT-056 The planner gathers its own reads into one call

- **Tier:** unattended
- **Applied:** 2026-12-10, `ba649f549`, `tips-from_calculated-points.md` #2
- **Cause:** the `calculated-points.md` planner made 11 lookups after its research answers came back (`jq` over `full-runs.jsonl`, greps, procedure slices, an outline), one per turn at 103-145k of context, so each turn re-read the context (about 125k weighted tokens avoidable, about 2 planning minutes)
- **Change:** `docs/meta/procedures/queues.md`: *The planner*, *Research*: the reads the planner makes itself after the answers go in one call, the commands chained, rather than one lookup per turn
- **Expected:** about 125k weighted tokens and about 2 critical-path minutes per planning step
- **Watch:** planner transcripts: the run of lookups (Read, grep, `jq`, procedure slices, outlines) after the research answers come back, against one or two chained calls
- **Harm:** chained calls whose output runs long enough to cost more than the turns saved, or reads chained before the planner knows what it needs, so it reads again
- **Probe:** `agent planner`
- **Status:** superseded by OPT-057
- **Runs:**

### OPT-057 Phase owners replace the planner, conductors and units

- **Tier:** user-applied
- **Applied:** 2026-12-10, `5a91efb53`, `phase-owners.md`
- **Cause:** `calculated-points.md` was built twice from one base: the queue (a planner, three phases, 14 units) cost $21.98 and 52 minutes, one session given only the story $14.77 and 26 minutes; the premium was the planner ($5.74) and the conductors ($4.89), and 23 contexts reading the same runner files wrote 2.3× the output and 3.4× the cache writes
- **Change:** `scripts/run-queue.ts`, `scripts/conduct.ts`, `scripts/lib/run-queue-phases.ts`, `scripts/lib/handoff-check.ts`, `scripts/hooks/context-threshold.mjs`, `scripts/hooks/procedure-at-edit.mjs`, `scripts/lib/token-report-closure.ts`, `docs/meta/procedures/queues.md`: one phase owner a phase does its work itself, closes each file it opens, and hands off at a cluster boundary in a handoff the next owner starts from; the planner, the conductors, the plan check and per-unit briefs go, and the entries whose watch named them were re-pointed at the phase owner or superseded by this one
- **Expected:** about a third of a story's dollars and half its minutes, against a planned run of the same story (low confidence: one comparison)
- **Watch:** the retro pack's *File closure*: each read by a later phase of a file an earlier phase closed, with its calls and tokens, against the phase's own cost; and a story's dollars and minutes per phase against the planned run of `calculated-points.md`
- **Harm:** a later phase that rereads closed files for facts the handoff left out (a *File closure* total over about 50k weighted tokens in one run), a handoff that fails the handoff check and costs a fix session, or a phase owner whose context passes the threshold far from a cluster boundary
- **Status:** kept
- **Runs:**
  - code-doc-comments 2026-12-10: helped, one phase owner landed the 1-point story in one phase for $16.71 and 22 min (planned run of `calculated-points.md`: $21.98, 52 min). It ran its ten leaves at once, so no handoff and no file-closure reads were needed. The owner's own spend was 22.5%, and its peak context was 148k with no context-hook fire
  - done-sections 2026-12-10: helped, one phase owner landed the 0-point story in one phase (two sessions around a user decision) for $4.31 and 23 min, against the planned run of `calculated-points.md` ($21.98, 52 min); no file-closure reads, no handoff fix session, peak context 167k with no threshold fire
  - follow-ups-refill-2026-12-11 2026-12-10: helped, one phase owner landed the 1-point refill in one phase for $10.05 and 19 min (owner 9 min, then the slowest writer 10 min), against the planned run of `calculated-points.md` at $21.98 and 52 min; no handoff, 0 file-closure reads, peak context 107k with no threshold fire; the handoff check misreading the refill's DoD cost 5 owner calls (about 48k), not a fix session

### OPT-058 verify --wait blocks until the start baseline ends

- **Tier:** unattended
- **Applied:** 2026-12-10, `1422b8143`, `tips-from_done-sections.md` #1
- **Cause:** the `done-sections.md` phase owner had no way to wait for its background start baseline, so it polled the log and task output in turns of their own (`tail`, `cat`, `ps`), and a resumed owner built a wait by hand with `flock -s …/heavy.lock` (about 98k weighted tokens avoidable over two sessions)
- **Change:** `scripts/verify.ts`, `scripts/lib/verify.ts`: `npm run verify -- --wait` takes the heavy lock shared, so it blocks until no baseline or build of the checkout runs, then prints the saved baseline's line; `docs/meta/procedures/conducting.md`: *Quiet verification*: the owner does not check the baseline's log or task output between reads, and with nothing left to read runs `verify -- --wait` in the foreground
- **Expected:** about 70k weighted tokens per phase whose start baseline runs past the owner's reads
- **Watch:** phase owners whose start baseline is still running: the calls that only `tail` or `cat` the baseline log or task output, or run `ps` or `flock` by hand, against one `verify -- --wait` call
- **Harm:** a `verify -- --wait` that returns before the baseline ends (the owner edits against a running baseline), or one that blocks on a lock no baseline holds, such as a full build in the same checkout, for minutes the owner could have read through
- **Probe:** `phase-owner: bash /verify -- --wait|flock -s \S*heavy\.lock|tail \S+ \S*baseline\S*\.log|cat \S*\/tasks\/\S+\.output/`
- **Status:** kept
- **Runs:**
  - follow-ups-refill-2026-12-11 2026-12-10: not exercised, probe matched nothing
  - backlog-store-folders 2026-12-10: helped, each wait was one `verify -- --wait` call (phase 1 call 82, phase 2 calls 28 and 43), with one extra `tail` of the task output (phase 2 call 27, ~12k) and no `ps` or `flock`
  - backlog-store-types 2026-12-10: helped, each of the six owners waited once with `verify -- --wait` (P1 call 26, P2 12, P3 109, P4 16, P5 22, P6 10), with no `ps` or `flock`; two task-output `tail`s rode along with other reads (P3 call 7, P4 call 12) and one followed a wait (P3 call 110, about 24k)
  - registry-leaf-entries 2026-12-11: not exercised, probe matched nothing
  - simplify-clause-words-reach-and-seams 2026-12-11: not exercised, probe matched nothing
  - runner-and-cloud-fixes 2026-12-11: helped, each of the session's two baseline waits was one `verify -- --wait` (calls 44 and 54; 44 ran into the 600 s Bash cap behind a 10.4-minute lock wait, and the session read on until 54), with no `ps` or `flock`

### OPT-059 verify prints a rerun line for meta-docs keys

- **Tier:** unattended
- **Applied:** 2026-12-10, `2c4956011`, `tips-from_done-sections.md` #2
- **Cause:** in `done-sections.md` a scoped verify failed one `lint meta docs` key (`section-size` on `docs/meta/procedures/backlog.md`), and verify printed a rerun line only for test keys, so the phase owner re-checked each of three trims with a whole scoped verify (5.4 critical-path minutes, where the lint alone takes seconds)
- **Change:** `scripts/lib/build-output.ts`: `metaDocsRerunLine`; `scripts/verify.ts`: for new `lint meta docs` keys, a `rerun: npm run lint:meta-docs -- <files>` line from where the keys were printed, on stdout and in the log's closing list
- **Expected:** about 5 critical-path minutes per run whose scoped verify fails a meta-docs key the owner trims more than once
- **Watch:** phase owners whose scoped verify fails a `lint meta docs` key: whether they re-check the fix with the printed `lint:meta-docs` rerun line, or run the whole scoped verify again
- **Harm:** a meta-docs rerun that passes on the named files while the scoped verify still fails the key (a finding the file scope misses), costing a verify round anyway
- **Probe:** `phase-owner: bash /lint:meta-docs/` or `phase-owner: report /section-size|size cap/i`
- **Status:** kept
- **Runs:**
  - follow-ups-refill-2026-12-11 2026-12-10: not exercised, probe matched nothing
  - backlog-store-folders 2026-12-10: not exercised, no meta-docs key failed
  - backlog-store-types 2026-12-10: not exercised, probe matched nothing
  - registry-leaf-entries 2026-12-11: not exercised, probe matched nothing
  - simplify-clause-words-reach-and-seams 2026-12-11: not exercised, probe matched nothing
  - runner-and-cloud-fixes 2026-12-11: not exercised, no scoped verify failed a meta-docs key (one direct `lint:meta-docs` call, 174)
  - interactive-claims 2026-12-11: not exercised, probe matched nothing
  - simplify-hooks-relations-merges 2026-12-11: not exercised, probe matched nothing
  - simplify-joins-endings-arity 2026-12-11: not exercised, probe matched nothing
  - cli-spec-lint 2026-12-11: not exercised, no phase owner; the session's one new `lint meta docs` key (drill-generation.md `--band`) was expected until C2 landed, and the session checked it again with `lint:meta-docs -- --rule flags` (call 69), not with the scoped verify
  - test-cost-tool-tests 2026-12-11: not exercised, probe matched nothing
  - simplify-hooks-relations-landmarks 2026-12-11: not exercised, probe matched nothing
  - simplify-speech-spans-turn-words 2026-12-11: not exercised, probe matched nothing
  - lean-tests-mock-clock 2026-12-12: not exercised, probe matched nothing
  - simplify-speech-spans-replies 2026-12-12: not exercised, probe matched nothing
  - lean-tests-trim-workflow 2026-12-13: not exercised, probe matched nothing
  - lean-tests-recorded-git 2026-12-13: not exercised, probe matched nothing
  - lean-tests-shard-load 2026-12-14: not exercised, probe matched nothing
  - token-report-story-sessions 2026-12-14: not exercised, probe matched nothing
  - story-effort-required 2026-12-14: no effect, P3's `verify --since main` failed a meta-docs `restated` key (call 36); after the fix the owner reran the whole `verify --changed` (call 39, about 0.9 min, 13k) and did not use the `lint:meta-docs` rerun line
  - urgent-follow-ups 2026-12-15: not exercised, probe matched nothing
  - hygiene-untangle-interpret 2026-12-15: not exercised, probe matched nothing
  - rulings-clause 2026-12-15: not exercised, probe matched nothing
  - hygiene-dedupe-tooling 2026-12-15: not exercised, probe matched nothing
  - story-model 2026-12-15: not exercised, probe matched nothing
  - decision-records 2026-12-15: no effect, P1's scoped verify failed meta-docs key `cite-backlog` beside an epic-folders test; the owner reran the whole scoped verify (call 57, 18k), not the printed `lint:meta-docs` line (the test failure needed that rerun anyway)
  - rulings-roles-intention 2026-12-15: not exercised, probe matched nothing
  - hygiene-eslint-code 2026-12-15: not exercised, probe matched nothing
  - agent-decision-ledger 2026-12-15: not exercised, no owner's scoped verify failed a meta-docs key; the owner ran `lint:meta-docs` once before its one full verify (6dc7149a call 52)
  - hygiene-untangle-parse 2026-12-15: not exercised, probe matched nothing
  - lean-tests-trim-engine 2026-12-15: not exercised, probe matched nothing
  - lean-tests-trim-language 2026-12-15: not exercised, probe matched nothing
  - hygiene-dedupe-engine 2026-12-15: not exercised, probe matched nothing
  - rulings-speech-dependents 2026-12-16: not exercised, probe matched nothing
  - rulings-numbers 2026-12-16: not exercised, probe matched nothing
  - rulings-comparatives-relations 2026-12-16: not exercised, probe matched nothing
  - rulings-stand-ins 2026-12-16: not exercised, probe matched nothing
  - rulings-predication-questions 2026-12-16: not exercised, probe matched nothing
  - rulings-numbers-special-values 2026-12-16: not exercised, probe matched nothing
  - rulings-close-tables-refactor 2026-12-16: not exercised, probe matched nothing
  - rulings-pages-and-data 2026-12-17: not exercised, probe matched nothing
  - gap-classes-member-claims 2026-12-17: not exercised, probe matched nothing
  - prose-in-step-judge-intermediate-1 2026-12-17: not exercised, probe matched nothing
  - runner-ui-done-panel 2026-12-18: not exercised, probe matched nothing
  - verify-changed-owner-gaps 2026-12-18: not exercised, probe matched nothing
  - grammar-follow-ups-2026-12-17 2026-12-18: not exercised, probe matched nothing
  - forms-word-drill 2026-12-19: helped, P2's scoped verify after call 106 failed a `lint meta docs` key on `grammar-tables.md`; the owner checked the fix with `lint:meta-docs` (calls 107, 109), not another verify
  - forms-role-letters 2026-12-19: not exercised, probe matched nothing
  - focus-epic 2026-12-19: not exercised, probe matched nothing
  - runner-idle-and-pause 2026-12-19: helped, P2's `verify --since` (call 40) failed a meta-docs key; the owner reran `lint:meta-docs` on the one file (call 42), not the scoped verify

### OPT-060 follow-ups-prune --stale lists deleted-path and repeated items

- **Tier:** unattended
- **Applied:** 2026-12-10, `dda661200`, `tips-from_follow-ups-refill-2026-12-11.md` #1
- **Cause:** in `follow-ups-refill-2026-12-11.md` the area writers dropped 35 of 184 follow-up items as stale, and proved each again with `git log --diff-filter=D`, `ls`, `wc -l` or a full `tsc` (about 190k weighted tokens where about 60k would do): 11 items named only deleted files and 4 repeated an earlier item
- **Change:** `scripts/lib/backlog-standing.ts`: `staleItems`; `scripts/backlog.ts`: `follow-ups-prune --stale` lists each item whose repo paths are all deleted, with the deleting commit, and each item naming the same `file:line` or the same file and line-count claim as an earlier one, writing nothing; `docs/meta/procedures/backlog.md#follow-ups-refill`: the owner runs it before splitting items into areas and marks the listed items in their area files
- **Expected:** about 130k weighted tokens per follow-ups refill
- **Watch:** follow-ups refill phase owners: whether they run `follow-ups-prune --stale` and mark the listed items, and how many calls the writers spend proving a marked item stale against an unmarked one
- **Harm:** a writer that drops a live item because it was marked (an item that names a deleted file and a page that still cites it), or an owner that spends more calls on the listing than the writers save
- **Probe:** `phase-owner: read docs/backlog/follow-ups.md` or `phase-owner: bash /follow-ups-prune/`
- **Status:** dormant (was trial)
- **Runs:**
  - backlog-store-folders 2026-12-10: not exercised, no follow-ups refill
  - backlog-store-types 2026-12-10: not exercised, probe matched nothing
  - registry-leaf-entries 2026-12-11: not exercised, probe matched nothing
  - simplify-clause-words-reach-and-seams 2026-12-11: not exercised, probe matched nothing
  - runner-and-cloud-fixes 2026-12-11: not exercised, the build ran `follow-ups-prune --write` at take-up (call 13); it wrote no refill items and did not run `--stale`
  - interactive-claims 2026-12-11: not exercised, probe matched nothing
  - simplify-hooks-relations-merges 2026-12-11: not exercised, probe matched nothing
  - simplify-joins-endings-arity 2026-12-11: not exercised, probe matched nothing
  - cli-spec-lint 2026-12-11: not exercised, probe matched nothing
  - test-cost-tool-tests 2026-12-11: not exercised, probe matched nothing
  - simplify-hooks-relations-landmarks 2026-12-11: not exercised, probe matched nothing
  - simplify-speech-spans-turn-words 2026-12-11: not exercised, probe matched nothing
  - lean-tests-mock-clock 2026-12-12: not exercised, probe matched nothing
  - simplify-speech-spans-replies 2026-12-12: not exercised, probe matched nothing
  - lean-tests-trim-workflow 2026-12-13: not exercised, probe matched nothing
  - lean-tests-recorded-git 2026-12-13: not exercised, probe matched nothing
  - lean-tests-shard-load 2026-12-14: not exercised, probe matched nothing
  - token-report-story-sessions 2026-12-14: not exercised, probe matched nothing
  - story-effort-required 2026-12-14: not exercised, no follow-ups refill phase; P3 only read the head of `follow-ups.md` to append an item
  - urgent-follow-ups 2026-12-15: not exercised, P1 read `docs/backlog/follow-ups.md` (call 7) to tag an item, not as a refill owner; no `follow-ups-prune` run
  - hygiene-untangle-interpret 2026-12-15: not exercised, probe matched nothing
  - rulings-clause 2026-12-15: not exercised, probe matched nothing
  - hygiene-dedupe-tooling 2026-12-15: not exercised, probe matched nothing
  - story-model 2026-12-15: not exercised, probe matched nothing
  - decision-records 2026-12-15: not exercised, no follow-ups refill; P2 read `follow-ups.md` twice for a C4 item
  - rulings-roles-intention 2026-12-15: not exercised, probe matched nothing
  - hygiene-eslint-code 2026-12-15: not exercised, probe matched nothing
  - agent-decision-ledger 2026-12-15: not exercised, no follow-ups refill; the owner read the top of `follow-ups.md` only for its item format (6dc7149a call 14)
  - hygiene-untangle-parse 2026-12-15: not exercised, probe matched nothing
  - lean-tests-trim-engine 2026-12-15: not exercised, probe matched nothing
  - lean-tests-trim-language 2026-12-15: not exercised, probe matched nothing
  - hygiene-dedupe-engine 2026-12-15: not exercised, probe matched nothing
  - rulings-speech-dependents 2026-12-16: not exercised, probe matched nothing
  - rulings-numbers 2026-12-16: not exercised, probe matched nothing
  - rulings-comparatives-relations 2026-12-16: not exercised, probe matched nothing
  - rulings-stand-ins 2026-12-16: not exercised, probe matched nothing
  - rulings-predication-questions 2026-12-16: not exercised, probe matched nothing
  - rulings-numbers-special-values 2026-12-16: not exercised, probe matched nothing
  - rulings-close-tables-refactor 2026-12-16: not exercised, probe matched nothing
  - rulings-pages-and-data 2026-12-17: not exercised, no follow-ups refill ran; owners read `follow-ups.md` only to append an item (P4 call 63)
  - gap-classes-member-claims 2026-12-17: not exercised, probe matched nothing
  - prose-in-step-judge-intermediate-1 2026-12-17: not exercised, probe matched nothing
  - runner-ui-done-panel 2026-12-18: not exercised, probe matched nothing
  - verify-changed-owner-gaps 2026-12-18: not exercised, probe matched nothing
  - grammar-follow-ups-2026-12-17 2026-12-18: not exercised, probe matched nothing
  - forms-word-drill 2026-12-19: not exercised, no follow-ups refill; P1 and P2 read `follow-ups.md` only to append items
  - forms-role-letters 2026-12-19: not exercised, probe matched nothing
  - focus-epic 2026-12-19: not exercised, probe matched nothing
  - runner-idle-and-pause 2026-12-19: not exercised, probe matched nothing

### OPT-061 Size a cluster you may not finish without reading its bodies

- **Tier:** unattended
- **Applied:** 2026-12-10, `90593edf4`, `tips-from_backlog-store-folders.md` #1
- **Cause:** in `backlog-store-folders.md` the phase 1 owner read slices of C2's files (about 9k tokens) only to size it, carried them for 66 calls (about 76k carry), then handed C2 off; the phase 2 owner read the same files again to edit them, about 80k weighted avoidable
- **Change:** `.claude/agents/phase-owner.md`, *Choosing your work*: size a cluster you may not finish this phase from `grep` and `outline --cluster` alone, and read its bodies only when you start it
- **Expected:** about 80k weighted tokens per run whose phase owner hands off a cluster it mapped
- **Watch:** phase owners that hand off a cluster: whether they read slices of its files during preflight, and how much context they carried before the first edit
- **Harm:** an owner that misjudges a cluster's size for lack of a read and overruns or needs a continuation, or reads the same bodies twice when it does take the cluster
- **Probe:** `phase-owner: report /(preflight|work map|map).{0,60}(read|slices|context)/i`
- **Status:** kept
- **Runs:**
  - backlog-store-types 2026-12-10: helped, P1 sized the 10 clusters it handed off with `grep`, `wc` and one exploratory `tsc`, and read only about 2k of their bodies (`backlog-schemas.ts` 1-60, two tsconfigs); P2 to P4 read only their own clusters' slices before editing; P5's reread was by a leaf, outside this entry's rule (finding 2)
  - registry-leaf-entries 2026-12-11: not exercised, probe matched nothing
  - simplify-clause-words-reach-and-seams 2026-12-11: not exercised, probe matched nothing
  - runner-and-cloud-fixes 2026-12-11: not exercised, a session build sizes no cluster for a hand-off; L1 was chosen from greps (call 18) with no body read
  - interactive-claims 2026-12-11: not exercised, probe matched nothing
  - simplify-hooks-relations-merges 2026-12-11: not exercised, probe matched nothing
  - simplify-joins-endings-arity 2026-12-11: not exercised, probe matched nothing
  - cli-spec-lint 2026-12-11: not exercised, no handoff in a session build
  - test-cost-tool-tests 2026-12-11: not exercised, probe matched nothing
  - simplify-hooks-relations-landmarks 2026-12-11: no effect, P1 read slices of C3's `src/parse/hook-jobs.ts` while mapping (call 8, 3k, carry 21k) and was at 107k before C1's first edit, then handed off C2 and C3; P3 read `hook-jobs.ts` again whole (call 7, carry 66k)
  - simplify-speech-spans-turn-words 2026-12-11: not exercised, probe matched nothing
  - fail-loudly-find-realize 2026-12-12: not exercised, no phase owner
  - lean-tests-mock-clock 2026-12-12: not exercised, probe matched nothing
  - simplify-speech-spans-replies 2026-12-12: not exercised, probe matched nothing
  - lean-tests-trim-workflow 2026-12-13: not exercised, probe matched nothing
  - lean-tests-recorded-git 2026-12-13: not exercised, probe matched nothing
  - lean-tests-shard-load 2026-12-14: not exercised, probe matched nothing
  - token-report-story-sessions 2026-12-14: not exercised, probe matched nothing
  - story-effort-required 2026-12-14: no effect, P1 read slices of the files of clusters it handed to P2 during its preflight (calls 8 and 16 to 21: `run-queue-settings.ts`, `run-story.ts`, `run-story-deps.ts`, about 70k carry) and had 102k of context before its first edit; P2 read them again (calls 7 to 31)

### OPT-062 Thread a type change in one pass

- **Tier:** unattended
- **Applied:** 2026-12-10, `08459b17c`, `tips-from_backlog-store-types.md` #1
- **Cause:** in `backlog-store-types.md` the owners of phases 2 to 4 threaded a brand type one level per root `tsc` round, about 14 to 16 type-check calls a phase at 100k to 200k of context each, each with its own scratch error filter; about 300k weighted avoidable
- **Change:** `docs/meta/procedures/conducting.md`, *Script bulk mechanical work*: a rippling type change is bulk work; list every declaration with `grep` and every error with one saved `npm run -s typecheck`, convert them with one script, never one level per round
- **Expected:** about 300k weighted tokens per run that threads a new type through many files
- **Watch:** phase owners that thread a type change: how many type-check rounds they ran, and whether they listed declarations and errors first and converted them with one script
- **Harm:** an owner whose one-pass script over-converts and spends more rounds undoing it than it saved
- **Probe:** `phase-owner: report /tsc.? rounds?/i`
- **Status:** dormant (was trial)
- **Runs:**
  - registry-leaf-entries 2026-12-11: not exercised, probe matched nothing
  - simplify-clause-words-reach-and-seams 2026-12-11: not exercised, probe matched nothing
  - runner-and-cloud-fixes 2026-12-11: not exercised, no type change was threaded across files
  - interactive-claims 2026-12-11: not exercised, probe matched nothing
  - simplify-hooks-relations-merges 2026-12-11: not exercised, probe matched nothing
  - simplify-joins-endings-arity 2026-12-11: not exercised, probe matched nothing
  - cli-spec-lint 2026-12-11: not exercised, probe matched nothing
  - test-cost-tool-tests 2026-12-11: not exercised, probe matched nothing
  - simplify-hooks-relations-landmarks 2026-12-11: not exercised, probe matched nothing
  - simplify-speech-spans-turn-words 2026-12-11: not exercised, probe matched nothing
  - lean-tests-mock-clock 2026-12-12: not exercised, probe matched nothing
  - simplify-speech-spans-replies 2026-12-12: not exercised, probe matched nothing
  - lean-tests-trim-workflow 2026-12-13: not exercised, probe matched nothing
  - lean-tests-recorded-git 2026-12-13: not exercised, probe matched nothing
  - lean-tests-shard-load 2026-12-14: not exercised, probe matched nothing
  - token-report-story-sessions 2026-12-14: not exercised, probe matched nothing
  - story-effort-required 2026-12-14: not exercised, probe matched nothing
  - urgent-follow-ups 2026-12-15: not exercised, probe matched nothing
  - hygiene-untangle-interpret 2026-12-15: not exercised, probe matched nothing
  - rulings-clause 2026-12-15: not exercised, probe matched nothing
  - hygiene-dedupe-tooling 2026-12-15: not exercised, probe matched nothing
  - story-model 2026-12-15: not exercised, probe matched nothing
  - decision-records 2026-12-15: not exercised, probe matched nothing
  - rulings-roles-intention 2026-12-15: not exercised, probe matched nothing
  - hygiene-eslint-code 2026-12-15: not exercised, probe matched nothing
  - agent-decision-ledger 2026-12-15: not exercised, probe matched nothing
  - hygiene-untangle-parse 2026-12-15: not exercised, probe matched nothing
  - lean-tests-trim-engine 2026-12-15: not exercised, probe matched nothing
  - lean-tests-trim-language 2026-12-15: not exercised, probe matched nothing
  - hygiene-dedupe-engine 2026-12-15: not exercised, probe matched nothing
  - rulings-speech-dependents 2026-12-16: not exercised, probe matched nothing
  - rulings-numbers 2026-12-16: not exercised, probe matched nothing
  - rulings-comparatives-relations 2026-12-16: not exercised, probe matched nothing
  - rulings-stand-ins 2026-12-16: not exercised, probe matched nothing
  - rulings-predication-questions 2026-12-16: not exercised, probe matched nothing
  - rulings-numbers-special-values 2026-12-16: not exercised, probe matched nothing
  - rulings-close-tables-refactor 2026-12-16: not exercised, probe matched nothing
  - rulings-pages-and-data 2026-12-17: not exercised, probe matched nothing
  - gap-classes-member-claims 2026-12-17: not exercised, probe matched nothing
  - prose-in-step-judge-intermediate-1 2026-12-17: not exercised, probe matched nothing
  - runner-ui-done-panel 2026-12-18: not exercised, probe matched nothing
  - verify-changed-owner-gaps 2026-12-18: not exercised, probe matched nothing
  - grammar-follow-ups-2026-12-17 2026-12-18: not exercised, probe matched nothing
  - forms-word-drill 2026-12-19: not exercised, probe matched nothing
  - forms-role-letters 2026-12-19: not exercised, probe matched nothing
  - focus-epic 2026-12-19: not exercised, probe matched nothing
  - runner-idle-and-pause 2026-12-19: not exercised, probe matched nothing

### OPT-063 Choose leaves before reading their bodies

- **Tier:** unattended
- **Applied:** 2026-12-10, `0d283c8b7`, `tips-from_backlog-store-types.md` #2
- **Cause:** in `backlog-store-types.md` the phase 5 owner read about 170 lines of C4b's files (about 138k carried in its context), then handed C4b to a leaf that read the same files again; about 140k to 190k weighted avoidable
- **Change:** `.claude/agents/phase-owner.md`, *Hand off leaves.*: decide which clusters go to leaves from the map before reading their bodies; a slice already read goes into the leaf's brief, or the owner keeps the cluster
- **Expected:** about 150k weighted tokens per run whose phase owner hands a cluster to a leaf
- **Watch:** phase owners that hand a cluster to a leaf: whether they read slices of its files before the hand-off, and how much of the leaf's reads repeat the owner's (*Shared reads*)
- **Harm:** an owner that keeps a cluster it should have handed off, or briefs a leaf so thinly that it reads more than before
- **Probe:** `agent worker`
- **Status:** kept
- **Runs:**
  - registry-leaf-entries 2026-12-11: helped, 3 leaves (C1, C4, C5) re-read 66k carry, against about 138k for one leaf in the earlier run; the owners read none of the leaves' own files before the hand-off, and the re-reads were the story (28k), `page-front-matter.ts` that P2 kept for C2 (18k), and `.gitattributes`/`.npmrc`/`package.json` P1 read for its own `yaml` install (10k)
  - simplify-clause-words-reach-and-seams 2026-12-11: not exercised, probe matched nothing
  - runner-and-cloud-fixes 2026-12-11: helped, the session briefed L1 from greps only (call 18, under 1k) and read none of its files' bodies; *Shared reads* is empty
  - interactive-claims 2026-12-11: no effect, the P3 owner read slices of C6's and C7's files (calls 11 and 12: `run-queue-status.ts`, `runner-status.ts`) before starting them at call 13, and the P2 owner read `deny-run-queue.mjs` before C8; *Shared reads* first by the owner: 10 files, carry 173k of 198k

### OPT-064 Set CLUSTER_FACTOR from measured cluster growth

- **Tier:** user-applied
- **Applied:** 2026-12-11, `ed8b37ca2`, `cluster-growth.md`
- **Cause:** `CLUSTER_FACTOR` (2.5, `scripts/lib/cluster-size.ts`) came from one phase of `phase-owners`; set too low, it lets an owner start a cluster that runs past the context threshold, and set too high, it hands off early
- **Change:** `scripts/lib/token-report-clusters.ts`, `scripts/token-report.mjs`, `scripts/lib/token-report-retro.ts`, `.claude/agents/retro.md`, `.claude/agents/phase-owner.md`: the *Cluster growth* section measures each cluster's context growth against the file tokens `outline --cluster` gives what it read, and owners name the cluster in each commit message
- **Expected:** no saving of its own; a factor within 20% of the measured mean keeps owners from starting a cluster that runs past the context threshold, and from handing off early
- **Watch:** the *Cluster growth* section's mean ratio and phase count: record them under **Runs:**; once the runs recorded here hold at least 5 phases, when their mean ratio, weighted by span count, differs from `CLUSTER_FACTOR` by more than 20%, propose that mean as the new factor, an `unattended` fix to `scripts/lib/cluster-size.ts` (its test reads the constant)
- **Harm:** ratios spread too widely for one factor to fit (a span under half or over twice the mean in most runs), or an owner whose context passes the threshold in a cluster its size said would fit
- **Probe:** `phase-owner: bash /git (?:-C \S+ )?commit[\s\S]* C\d+[a-z]?\b/`
- **Status:** kept
- **Runs:**
  - phase-owners 2026-12-10: no verdict, mean ratio 4.69 over 8 spans in 5 phases (`token-report --session` on its six owner sessions; the store holds no run for it), against 2.5
  - simplify-clause-words-reach-and-seams 2026-12-11: not exercised, probe matched nothing
  - runner-and-cloud-fixes 2026-12-11: no verdict, mean ratio 3.45 over 6 spans in 1 phase (C1 1.9, C2 3.2, C3 4.6, C4 7.3, C5 2.2, C6 1.5) against 2.5; one session build with no context threshold
  - interactive-claims 2026-12-11: not exercised, probe matched nothing
  - simplify-hooks-relations-merges 2026-12-11: not exercised, probe matched nothing
  - simplify-joins-endings-arity 2026-12-11: not exercised, probe matched nothing
  - cli-spec-lint 2026-12-11: not exercised, no phase owner; the session build's *Cluster growth* (mean ratio 7.51 over 3 spans in 1 session, against CLUSTER_FACTOR 2.5) includes the user conversation and is left out of the factor
  - test-cost-tool-tests 2026-12-11: not exercised, probe matched nothing
  - simplify-hooks-relations-landmarks 2026-12-11: no verdict, mean ratio 8.40 over 4 spans in 3 phases (C1 2.0, C3 6.4, C5 1.2, C4 24.0 on a 0k read) against 2.5; 3 of the 4 spans are under half or over twice the mean, so the spread is the **Harm:** shape; runs recorded now hold 9 phases, span-weighted mean about 5.1 (about 4.0 without C4); see *Open questions*
  - simplify-speech-spans-turn-words 2026-12-11: no verdict, mean ratio 6.14 over 5 spans in 2 phases (P1 C1 4.8, C2 5.3, C5 4.0; P2 C4 7.3, C6 9.3) against 2.5, no span under half or over twice the mean; with this run the ledger's runs hold 11 phases, span-weighted mean about 5.3, which supports the raise to 3.75 already proposed in `tips-from_simplify-joins-grammar-changes.md` #2
  - fail-loudly-find-realize 2026-12-12: not exercised, no phase owner; the session build's *Cluster growth* (`token-report --session`: mean ratio 14.73 over 2 spans, C1 7.9 and C6 21.5, in 1 session) includes the user conversation and is left out of the factor
  - lean-tests-mock-clock 2026-12-12: not exercised, probe matched nothing
  - simplify-speech-spans-replies 2026-12-12: not exercised, probe matched nothing
  - lean-tests-trim-workflow 2026-12-13: not exercised, probe matched nothing
  - lean-tests-recorded-git 2026-12-13: not exercised, probe matched nothing
  - lean-tests-shard-load 2026-12-14: not exercised, probe matched nothing
  - token-report-story-sessions 2026-12-14: not exercised, probe matched nothing
  - story-effort-required 2026-12-14: no effect, mean ratio 8.55 over 4 spans in 3 phases against `CLUSTER_FACTOR` 2.5; spans ranged from 2.3 (C4) to 20.7 (C2+C3). C2+C3 is inflated because P1 read its files in the mapping span (1k counted as read)
  - urgent-follow-ups 2026-12-15: no effect, mean ratio 8.24 over 3 spans in 1 phase (C1 2.4, C3 4.3, C4 18.1 on a 0k read, a leaf's brief and report) against `CLUSTER_FACTOR` 2.5; 2 of 3 spans under half or over twice the mean; P1 split C3 into a writer and three leaves at 66k left, so no cluster ran past the threshold; the raise is already proposed in `tips-from_simplify-joins-grammar-changes.md`
  - hygiene-untangle-interpret 2026-12-15: no effect, mean ratio 2.92 over 3 spans in 1 phase (C1 4.1, C2 4.0, C3 0.7) against `CLUSTER_FACTOR` 2.5; 1 of 3 spans under half the mean; context-threshold fired 4 times from 165k during C1's finish and C2 to C3, and the owner finished at 194k with no handoff
  - rulings-clause 2026-12-15: no effect, mean ratio 2.81 over 6 spans in 4 phases (CLUSTER_FACTOR 2.5; spans 1.3 to 4.1); no owner passed the threshold inside a cluster its size said would fit
  - hygiene-dedupe-tooling 2026-12-15: no effect, mean ratio 5.33 over 3 spans (C5 9.9, C1 4.4, C4 1.6) in 1 phase against CLUSTER_FACTOR 2.5; record under Runs
  - story-model 2026-12-15: no effect, mean ratio 30.48 over 3 spans in 1 phase (C1 1.6, C2 81.7 on a 0k read, C5 8.1) against `CLUSTER_FACTOR` 2.5; C2's files were read in the mapping span, and C3, C4 and C6 got no span of their own because they were committed together with C2 and C5; 2 of 3 spans are under half or over twice the mean; the owner reached 155k context, and the context-threshold hook fired 5 times
  - decision-records 2026-12-15: no verdict, mean ratio 5.42 over 3 spans in 2 phases (C1 3.1, C2+C3 2.4, C5 10.7; C4 read no file) against 2.5
  - rulings-roles-intention 2026-12-15: not exercised, probe matched nothing
  - hygiene-eslint-code 2026-12-15: no verdict, mean ratio 2.42 over 2 spans in 1 phase (C2 1.2, C4 3.6; C1 read no file) against 2.5
  - agent-decision-ledger 2026-12-15: no verdict, mean ratio 55.03 over 2 spans in 1 phase (C1 3.1 on 23k read; C3 107.0 is the owner moving five entries with 0k read) against 2.5. C2 and C4 had no file read; only C1 is an owner-built span
  - hygiene-untangle-parse 2026-12-15: no verdict, mean ratio 5.13 over 1 span (C1+C2+C3+C4+C5, 8k read, 43k growth) in 1 phase, against CLUSTER_FACTOR 2.5; the 3 `context-threshold` fires were post-commit reports, so the owner never passed the threshold
  - lean-tests-trim-engine 2026-12-15: no effect, Cluster growth mean ratio 4.92 over 1 span in 1 phase against CLUSTER_FACTOR 2.5 (C10 only; C1-C9 and C11 read no files themselves)
  - lean-tests-trim-language 2026-12-15: no effect, Cluster growth mean ratio 3.87 over 1 span in 1 phase against CLUSTER_FACTOR 2.5 (C8 only; C1–C7 were leaves and read no files in the owner)
  - hygiene-dedupe-engine 2026-12-15: no effect, Cluster growth mean ratio 13.19 over 3 spans in 1 phase (3.5, 19.9, 16.2 against CLUSTER_FACTOR 2.5); the C3 spans read only ~1k of file tokens through sed slices and scripted edits, so their ratios overstate growth
  - rulings-speech-dependents 2026-12-16: no effect, mean ratio 3.30 over 3 spans in 3 phases (C1a 0.9, C1 4.3, C2 4.7) against `CLUSTER_FACTOR` 2.5; C1a falls under half the mean
  - rulings-numbers 2026-12-16: no effect, mean ratio 3.34 over 4 spans in 3 phases (P1 C1 2.0, P2 C2 4.1, P3 C3 3.2, C4 4.0) against `CLUSTER_FACTOR` 2.5; P1's context passed the threshold during C1 (fires from 16:13), and it handed off with C2 untouched
  - rulings-comparatives-relations 2026-12-16: no effect, mean ratio 3.09 over 4 spans in 3 phases (P1 C1 3.3, P2 C2 5.0, P2 C3 1.5, P3 C4 2.5) against `CLUSTER_FACTOR` 2.5. C3 is under half the mean, and every phase owner passed the context threshold near its end (10 `context-threshold` fires).
  - rulings-stand-ins 2026-12-16: no effect, mean ratio 3.84 over 3 spans in 3 phases (P1 C1+C2 4.1, P2 C3 1.3, P3 C3b 6.1; C4 read 0k, no ratio) against `CLUSTER_FACTOR` 2.5; C3 is under half the mean
  - rulings-predication-questions 2026-12-16: no effect, mean ratio 3.49 over 4 spans in 4 phases (C1 2.9, C2 3.7, C3 2.6, C4 4.8) against `CLUSTER_FACTOR` 2.5, no span under half or over twice the mean; P2's cluster was planned at about 45k and grew 176k, and P1, P2 and P3 each reached the threshold after their one cluster
  - rulings-numbers-special-values 2026-12-16: helped, mean ratio 2.48 over 3 spans in 2 phases against `CLUSTER_FACTOR` 2.5; P1 handed off at 196k between clusters, under the 200k threshold; the spans spread widely (C1 0.2, C3 2.2, C4 5.1)

### OPT-065 Nudge a phase owner's lookup chains into one turn

- **Tier:** unattended
- **Applied:** 2026-12-11, `b6335c93f`, `tips-from_simplify-clause-words-reach-and-seams.md` #1
- **Cause:** in `simplify-clause-words-reach-and-seams` the phase owner made four chains of four turns in a row, each one small lookup that used no earlier result, about 190k weighted tokens (13% of the run) at a context of 36k to 121k; batched, about 50k
- **Change:** `scripts/hooks/context-threshold.mjs`: at the third turn in a row in which a phase owner made one small Bash, Read or Grep lookup, it adds a once-per-session `additionalContext` to issue independent lookups in one turn, and logs the fire as `lookup-chain`
- **Expected:** about 100k to 160k weighted tokens per phase whose owner maps its work in chains
- **Watch:** phase owners the `lookup-chain` hook fired for: whether their later lookups come in parallel calls or chained commands, and how many weighted tokens their later one-lookup chains still cost
- **Harm:** an owner that batches lookups that depend on each other and redoes them, or that the nudge makes halt or hand off early
- **Probe:** `hook lookup-chain`
- **Status:** regressed
- **Runs:**
  - runner-and-cloud-fixes 2026-12-11: not exercised, `lookup-chain` cannot fire without the runner's threshold variable; the session's 4-turn chain (calls 108 to 111, 76k) went un-nudged (finding 4)
  - interactive-claims 2026-12-11: not exercised, probe matched nothing
  - simplify-hooks-relations-merges 2026-12-11: not exercised, probe matched nothing
  - simplify-joins-endings-arity 2026-12-11: no effect. The pack's *Hook fires* said none, but the run worktree's `tmp/state/hook-fires.jsonl` logged `lookup-chain` for both owners (P1 18:36:09 near call 7, P2 19:07:10 near call 8). This is the triage gap already listed in `follow-ups.md`. P1 still made chains of 3 turns at calls 24 to 26 and 33 to 35 (60k); P2 made none after its fire.
  - cli-spec-lint 2026-12-11: not exercised, no phase owner; the one `lookup-chain` fire was in the session build (judged under OPT-067)
  - test-cost-tool-tests 2026-12-11: not exercised, no phase owner; the session build's fire is judged under OPT-067
  - simplify-hooks-relations-landmarks 2026-12-11: no effect, `lookup-chain` fired once in each owner (P1 20:54, P2 21:18, P3 21:57, P4 22:45; the pack missed them, as `follow-ups.md` notes); later one-lookup chains still cost P3 159k (calls 65 to 69, 107 to 109, 144 to 146), P1 35k (calls 20 to 22) and P4 19k (calls 22 to 24); P2 made none
  - simplify-speech-spans-turn-words 2026-12-11: no effect, `lookup-chain` fired in P1 at 03:30:54 (after the calls 9 to 11 chain) and P1 then made two more flagged chains (calls 29 to 31, 42k; 57 to 59, 44k); P2's fire (03:55:02) was followed by no flagged chain; three exercised runs in a row with no effect, but its revert of `b6335c93f` conflicted in `scripts/hooks/context-threshold.mjs` and its test with OPT-067's `e723b3be1` and the fail-closed change, so it stays, for the user
  - fail-loudly-find-realize 2026-12-12: not exercised, `lookup-chain` fired only in the session build (11:56:44) and the run-merger (13:00:41), no phase owner
  - lean-tests-mock-clock 2026-12-12: not exercised, `lookup-chain` fired only in the session build (18:24:34), no phase owner
  - simplify-speech-spans-replies 2026-12-12: not exercised, probe matched nothing
  - lean-tests-trim-workflow 2026-12-13: helped, P1's 20:37 `lookup-chain` fire was followed by no one-lookup chain in its 17 later calls (23 to 39); the session build's 150k of chains after its 12:44 fire (calls 43 to 45, 49 to 51, 115 to 118) is not a phase owner's
  - lean-tests-recorded-git 2026-12-13: no effect, one `lookup-chain` fire in the session near call 15; one-lookup chains still cost 111k later (calls 293 to 298)
  - lean-tests-shard-load 2026-12-14: not exercised, no phase owner; the one `lookup-chain` fire was in the session build, whose calls 18 and 19 after it chained several lookups per command, with no flagged chain in the session after it
  - token-report-story-sessions 2026-12-14: helped, 1 `lookup-chain` fire in the session build at 20:15 (after call 17); the next four turns (calls 18 to 21) each batched 3 or 4 lookups
  - story-effort-required 2026-12-14: no effect, `lookup-chain` fired once in each of the 4 owners; P1 (calls 26 to 28, 41k) and P2 (calls 14 to 20, about 76k) still made one-lookup chains after it
  - urgent-follow-ups 2026-12-15: helped, 1 `lookup-chain` fire in P1 after call 9; calls 10 to 15 each chained 2 to 4 lookups, and the pack flags no chain in P1 after it
  - hygiene-untangle-interpret 2026-12-15: helped, 1 fire near call 18; afterwards lookups came in parallel calls (21+22, 23+24) or chained commands (25, 27), leaving only single one-lookup turns (26, 47, 49) at under 5k carry
  - rulings-clause 2026-12-15: no effect, `lookup-chain` fired within about 1 min of each owner's start (P1–P4), and one-lookup chains after it still cost P1 273k, P2 88k, P3 170k and P4 83k weighted
  - hygiene-dedupe-tooling 2026-12-15: helped, after the `lookup-chain` fire at call 18 no further chain of one-lookup turns was flagged; calls 20 and 22-24 chained two or three lookups in a single command
  - story-model 2026-12-15: no effect, lookup-chain fired once in P1 after calls 20–22 (29k); later chains of three one-command turns cost about the same: calls 26–28 (46k) and 40, 42, 43 (49k)
  - decision-records 2026-12-15: no effect, P1 fired, then ran a one-lookup chain of 66k (calls 23-28); P2 fired at its 26k chain (calls 16-18) and ran none after
  - rulings-roles-intention 2026-12-15: no effect, `lookup-chain` fired early in each owner, yet one-lookup chains still cost 621k in the session build, 49k in P1 (calls 25–27) and 68k in P2 (calls 8–13, 18–20) after it
  - hygiene-eslint-code 2026-12-15: helped, `lookup-chain` fired 2 times; b9723e0c's chain stopped one lookup after the fire (call 15, 6k) and had no later chain of 3 or more; 6f7fd2e0's fire came at its last lookup (call 21)
  - agent-decision-ledger 2026-12-15: no effect, 27d21c94 still made one-lookup chains of 113k weighted after its 17:33:57 `lookup-chain` fire (calls 19 to 21, 32k; 26 to 28, 81k); 6dc7149a had no flagged chain after its 22:30:15 fire
  - hygiene-untangle-parse 2026-12-15: no effect, `lookup-chain` fired once (P1, 23:05:16, after calls 3–5); after it the owner chained call 6 and ran calls 16–17 in parallel, but still made a 3-turn one-lookup chain at calls 10–12 (`sed -n` slices of `morph-gloss-labels.ts`, about 36k)
  - lean-tests-trim-engine 2026-12-15: no effect, lookup-chain fired once early in P1 (about call 10), yet the owner later made one-lookup chains at calls 76-79 (about 87k) and 81-84 (about 73k)
  - lean-tests-trim-language 2026-12-15: helped, `lookup-chain` fired once in P1 after calls 17–19; the owner's next 60 calls had no one-lookup chain of three or more
  - hygiene-dedupe-engine 2026-12-15: no effect, lookup-chain fired in c4f41292 after call 22, then calls 25-31 still came one lookup a turn (7 turns, ~67k weighted); in 28ad15d3 it fired at call 13 with no lookup after it
  - rulings-speech-dependents 2026-12-16: helped, 3 `lookup-chain` fires (one per owner, early); afterward each owner's lookups came 3-6 commands to a turn (P2 calls 20-35, P3 calls 29-35); P3's two flagged chains (79k, 43k) were batched, dependent turns, not one-lookup turns
  - rulings-numbers 2026-12-16: no effect, one fire per owner (P1 call 19, P2 about call 33, P3 call 19, the preflight near its end); P1 batched its next reads (calls 20 to 23, 28 to 31) but chained again at 40 to 43 (121k), and P2 went on one per turn at 33 to 36 (105k)
  - rulings-comparatives-relations 2026-12-16: no effect, 4 `lookup-chain` fires, one per owner. After its fire, P2 still ran a one-lookup chain at calls 58 to 60 (46k), and P3 ran two, at calls 39 to 41 and 52 to 54 (93k). P1 and P4 had no chain after theirs.
  - rulings-stand-ins 2026-12-16: no effect, `lookup-chain` fired in every owner within about 1.5 to 3 minutes of its start; later one-lookup chains still cost the P1 preflight 141k (calls 31 to 34, 79k; 45 to 48, 62k) and P2 87k (calls 44 to 48); the resumed P1 and P3 made no flagged chain
  - rulings-predication-questions 2026-12-16: no effect, `lookup-chain` fired once per owner (4 fires, each early in the phase), and flagged chains after it still cost 168k (P1, 3 chains), 40k (P2), 62k (P3) and 30k (P4)
  - rulings-numbers-special-values 2026-12-16: no effect, lookup-chain fired 3 times; after its fire near call 15, the P1 resumed owner (a1e714c4) still made two one-lookup chains, calls 31–33 (58k) and 40–43 (52k); the other two owners made none after their fires
  - rulings-close-tables-refactor 2026-12-16: no effect, lookup-chain fired once on each of the 7 owners within its first 2 minutes; 3 of them still chained one lookup a turn after it: P2 #55-57 (46k), P3 #23-25 (53k), P3 fix #17-19 (28k), about 127k
  - rulings-pages-and-data 2026-12-17: helped, lookup-chain fired once in each of the 7 owner sessions (P1 after about 33 calls, P2 about 45, P3 19, P3 fix 11, P4 33, P5 27, P6 27); no one-lookup chain was flagged after any fire; P2's two chains (calls 37-39 and 43-45, 107k) came before its fire
  - gap-classes-member-claims 2026-12-17: helped, lookup-chain fired once (P1 15:17, near call 7); the lookups after it came as parallel reads (calls 10 and 11, 12 and 13) or several commands in one call (15 to 19, 22, 28 to 32); one later one-lookup chain (calls 47 to 49, 44k)
  - prose-in-step-judge-intermediate-1 2026-12-17: no effect, 2 `lookup-chain` fires: `aad391b9` made no later chain, but `afa3a88d` chained again at calls 27-32 (105k) and 88-91 (97k)
  - runner-ui-done-panel 2026-12-18: no effect, lookup-chain fired once on the owner at about call 11; its one-lookup chains after the fire still cost 107k (calls 39-43, 69k; calls 45-47, 38k)
  - verify-changed-owner-gaps 2026-12-18: no effect, lookup-chain fired once on the owner after call 11; the next four turns (calls 12-15) each still made one lookup, about 63k weighted, before batching resumed at calls 19-20 and 30-32
  - grammar-follow-ups-2026-12-17 2026-12-18: no effect, P1's fire after calls 11-13 (39k) was followed by a 55k one-lookup chain at calls 62-64; P2's fire after calls 12-14 (28k) by none
  - forms-word-drill 2026-12-19: no effect, lookup-chain fired once per owner early (4 fires), and one-lookup chains still came after each: P1 first launch 78k (calls 19-21, 40-42), P1 second launch 36k, P2 114k (calls 17-19, 45-47, 81-83), P3 41k (calls 26-29)
  - forms-role-letters 2026-12-19: no effect, `lookup-chain` fired once for the owner after calls 15-17 (38k); after it came the chain at calls 23-25 (31k, call 24 rerunning part of call 23's `outline --cluster`) and calls 61-63 (40k, dependent lookups chasing one test failure)
  - focus-epic 2026-12-19: not exercised, no phase owner; the one `lookup-chain` fire was in the session build near call 14 (101k), and its later one-lookup chains cost 223k (calls 46 to 49, 112 to 114, 122 to 125); judged under sketch 2
  - runner-idle-and-pause 2026-12-19: no effect, `lookup-chain` fired once per owner (6), and one-lookup chains of 50k-117k still followed in P4, P5 and P6

### OPT-066 token-report tests skip cluster growth's git log

- **Tier:** unattended
- **Applied:** 2026-12-11, `62e1ee30a`, `tips-from_runner-and-cloud-fixes.md` #2b
- **Cause:** `token-report.test.ts` took about 163 s in `runner-and-cloud-fixes`, which the session put mostly down to cluster growth's `gitTextAt` (`scripts/lib/token-report-clusters.ts`) running `git log --all --numstat` on the real repository, about 3.2 s, for every report a test spawns (low confidence: the shard was not profiled)
- **Change:** `scripts/token-report.test.ts`: the tests turn cluster growth off or give it a fixture repository
- **Expected:** most of the `token-report` shard's 163 s, in critical-path minutes per run whose full verify waits on that shard
- **Watch:** runs whose full verify or a `npm test -- scripts/token-report.test.ts` call waits on the `token-report` shard, and how long it takes
- **Harm:** a test that no longer covers cluster growth, or a fixture repository left behind
- **Probe:** `bash /token-report\.test\.ts/`
- **Status:** dormant (was deferred: a later retro finds the `token-report` shard on a critical path again)
- **Runs:**
  - interactive-claims 2026-12-11: not exercised, probe matched nothing
  - simplify-hooks-relations-merges 2026-12-11: not exercised, probe matched nothing
  - simplify-joins-endings-arity 2026-12-11: not exercised, probe matched nothing
  - cli-spec-lint 2026-12-11: not exercised, the full verify (call 76, about 3 min) showed no token-report shard on the critical path
  - test-cost-tool-tests 2026-12-11: not exercised, probe matched nothing
  - simplify-hooks-relations-landmarks 2026-12-11: not exercised, probe matched nothing
  - simplify-speech-spans-turn-words 2026-12-11: not exercised, probe matched nothing
  - fail-loudly-find-realize 2026-12-12: not exercised, the landing's full verify shards ran 8 to 18 s, no wait on the `token-report` shard
  - lean-tests-mock-clock 2026-12-12: not exercised, probe matched nothing
  - simplify-speech-spans-replies 2026-12-12: not exercised, probe matched nothing
  - lean-tests-trim-workflow 2026-12-13: not exercised, the matches are C9's scoped runs of its own test files and a brief that names them; no full verify waited on the `token-report` shard on the critical path
  - lean-tests-recorded-git 2026-12-13: not exercised, the token-report tests ran only in per-file checks (C6-report-a, C6-report-b, the owner), and both full verifies took under 2 min
  - lean-tests-shard-load 2026-12-14: not exercised, trigger not met: leaf C3 ran the token-report tests in one scoped `timeout 90` call, and no full verify waited on that shard
  - story-effort-required 2026-12-14: not exercised, probe matched nothing
  - urgent-follow-ups 2026-12-15: not exercised, probe matched nothing
  - hygiene-untangle-interpret 2026-12-15: not exercised, probe matched nothing
  - rulings-clause 2026-12-15: not exercised, probe matched nothing
  - hygiene-dedupe-tooling 2026-12-15: not exercised, probe matched nothing
  - story-model 2026-12-15: not exercised, probe matched nothing
  - decision-records 2026-12-15: not exercised, probe matched nothing
  - rulings-roles-intention 2026-12-15: not exercised, probe matched nothing
  - hygiene-eslint-code 2026-12-15: not exercised, probe matched nothing
  - agent-decision-ledger 2026-12-15: not exercised, probe matched nothing
  - hygiene-untangle-parse 2026-12-15: not exercised, probe matched nothing
  - lean-tests-trim-engine 2026-12-15: not exercised, probe matched nothing
  - lean-tests-trim-language 2026-12-15: not exercised, probe matched nothing
  - hygiene-dedupe-engine 2026-12-15: not exercised, probe matched nothing
  - rulings-speech-dependents 2026-12-16: not exercised, probe matched nothing
  - rulings-numbers 2026-12-16: not exercised, probe matched nothing
  - rulings-comparatives-relations 2026-12-16: not exercised, probe matched nothing
  - rulings-stand-ins 2026-12-16: not exercised, probe matched nothing
  - rulings-predication-questions 2026-12-16: not exercised, probe matched nothing
  - rulings-numbers-special-values 2026-12-16: not exercised, probe matched nothing
  - rulings-close-tables-refactor 2026-12-16: not exercised, probe matched nothing
  - rulings-pages-and-data 2026-12-17: not exercised, probe matched nothing
  - gap-classes-member-claims 2026-12-17: not exercised, probe matched nothing
  - prose-in-step-judge-intermediate-1 2026-12-17: not exercised, probe matched nothing
  - runner-ui-done-panel 2026-12-18: not exercised, probe matched nothing
  - verify-changed-owner-gaps 2026-12-18: not exercised, probe matched nothing
  - grammar-follow-ups-2026-12-17 2026-12-18: not exercised, probe matched nothing
  - forms-word-drill 2026-12-19: not exercised, probe matched nothing
  - forms-role-letters 2026-12-19: not exercised, probe matched nothing
  - focus-epic 2026-12-19: not exercised, probe matched nothing
  - runner-idle-and-pause 2026-12-19: not exercised, probe matched nothing

### OPT-067 Let lookup-chain reach a session build

- **Tier:** unattended
- **Applied:** 2026-12-11, `ff26a7380`, `tips-from_runner-and-cloud-fixes.md` #4 (promoted by `tips-from_simplify-hooks-relations-merges.md`)
- **Cause:** OPT-065's `lookup-chain` nudge cannot fire in a session build: `chainDue` in `scripts/hooks/context-threshold.mjs` returns null unless the runner's threshold variable is set; in `runner-and-cloud-fixes` the session's four one-grep turns (calls 108 to 111, at a context of 235k) cost about 76k where two turns would have cost about 26k
- **Change:** `scripts/hooks/context-threshold.mjs` `chainDue`: drop the `threshold(env) === null` gate (and its `env` parameter) for a main session (no `agent_id`); the nudge stays once per session and advisory; `scripts/hooks/context-threshold.test.ts` checks that a session with no threshold is nudged
- **Expected:** about 50k weighted tokens per session build whose session maps its work in chains
- **Watch:** session builds: whether the session makes a chain of three or more one-lookup turns, and, once applied, whether its later lookups come in parallel calls
- **Harm:** a session that batches lookups that depend on each other and redoes them, or a nudge that fires in a runner session it should not
- **Probe:** `hook lookup-chain`
- **Status:** kept
- **Runs:**
  - interactive-claims 2026-12-11: not exercised, no session build in this queue run
  - simplify-hooks-relations-merges 2026-12-11: promote, the session build made a 5-turn lookup chain (calls 33 to 37, 53k at a context of 101k to 104k) and a 4-turn one (calls 17 to 20, 47k), with no nudge
  - simplify-joins-endings-arity 2026-12-11: not exercised, no session build; the chains were in a queue phase owner and a subagent
  - cli-spec-lint 2026-12-11: no effect, `lookup-chain` fired at 20:14:40 after the session's 3 one-lookup turns (calls 1 to 3); calls 10 to 25 then grouped several lookups per call, but a 4-turn chain (calls 56 to 59, 74k at 185k to 190k context, partly dependent) came later
  - test-cost-tool-tests 2026-12-11: helped, 1 `lookup-chain` fire in the session build after its 3-turn chain (calls 10 to 12, 20k); the report flags no later chain in it over its 72 later calls
  - simplify-hooks-relations-landmarks 2026-12-11: not exercised, no session build; all its `lookup-chain` fires were in phase owners and the run-merger
  - simplify-speech-spans-turn-words 2026-12-11: not exercised, no session build in this queue run
  - fail-loudly-find-realize 2026-12-12: no effect, `lookup-chain` fired at 11:56:44 after the session's first one-lookup turns (calls 3 to 5); calls 6 to 19 then grouped several lookups per call, but a 3-turn chain came later (calls 48 to 50, 43k at 157k to 160k context)

### OPT-068 Worker's wait loop matches every verify mode's line

- **Tier:** unattended
- **Applied:** 2026-12-11, `7bcca1f15`, `tips-from_interactive-claims.md` #4
- **Cause:** `worker.md` (*Working*) told a worker to wait with `until grep -qE "verify: (PASS|FAIL)"`, but a scoped run prints `verify --changed: PASS`, so each wait ran its full 270 s; in `interactive-claims` the C7 leaf, P3's critical path, lost about 8 critical-path minutes that way (calls 56 and 67), and `tips-from_verify-and-token-report-fixes.md` sketch 2a had found the same 2.4 minutes before
- **Change:** `.claude/agents/worker.md`: the pattern is `verify[^:]*: (PASS|FAIL)`; `scripts/lib/meta-docs-content.ts`: the `tool-output` exemption for the old span is gone, since the new span is not a log prefix; `scripts/lib/meta-docs-content.test.ts` checks the new pattern against each verify mode's line
- **Expected:** about 3 to 8 critical-path minutes per run whose leaf waits on a backgrounded scoped verify
- **Watch:** workers that wait on a backgrounded scoped verify with the `until grep` loop: whether the loop ends within a poll of the verify's line, against running its full 270 s
- **Harm:** a wait loop that ends before the verify line is written, or a worker that reads a partial result as the check's verdict
- **Probe:** `worker: bash /until grep -qE? "verify/`
- **Status:** trial
- **Runs:**
  - simplify-hooks-relations-merges 2026-12-11: not exercised, probe matched nothing
  - simplify-joins-endings-arity 2026-12-11: not exercised, probe matched nothing
  - cli-spec-lint 2026-12-11: not exercised, the C2 worker ran the `until grep -qE "verify[^:]*: (PASS|FAIL)"` loop (calls 39, 40, 42, 43), but its verify was queued on the checkout lock for the whole time, so no verify line was written while a loop ran; each loop ended at the 180 s Bash cap
  - test-cost-tool-tests 2026-12-11: not exercised, probe matched nothing
  - simplify-hooks-relations-landmarks 2026-12-11: not exercised, probe matched nothing
  - simplify-speech-spans-turn-words 2026-12-11: not exercised, probe matched nothing
  - fail-loudly-find-realize 2026-12-12: not exercised, no worker waited on a backgrounded verify; C5's `until grep` loops waited on recall output
  - lean-tests-mock-clock 2026-12-12: not exercised, probe matched nothing
  - simplify-speech-spans-replies 2026-12-12: not exercised, probe matched nothing
  - lean-tests-trim-workflow 2026-12-13: not exercised, three wait loops (P1's C1, C2 and C6) started on backgrounded `verify --changed` runs, and the container crash cut each off before it ended
  - lean-tests-recorded-git 2026-12-13: not exercised, probe matched nothing
  - lean-tests-shard-load 2026-12-14: not exercised, probe matched nothing
  - token-report-story-sessions 2026-12-14: not exercised, probe matched nothing
  - story-effort-required 2026-12-14: not exercised, probe matched nothing
  - urgent-follow-ups 2026-12-15: not exercised, probe matched nothing
  - hygiene-untangle-interpret 2026-12-15: not exercised, probe matched nothing
  - rulings-clause 2026-12-15: not exercised, probe matched nothing
  - hygiene-dedupe-tooling 2026-12-15: not exercised, probe matched nothing
  - story-model 2026-12-15: not exercised, probe matched nothing
  - decision-records 2026-12-15: not exercised, probe matched nothing
  - rulings-roles-intention 2026-12-15: not exercised, probe matched nothing
  - hygiene-eslint-code 2026-12-15: not exercised, probe matched nothing
  - agent-decision-ledger 2026-12-15: not exercised, probe matched nothing
  - hygiene-untangle-parse 2026-12-15: not exercised, probe matched nothing
  - lean-tests-trim-engine 2026-12-15: not exercised, probe matched nothing
  - lean-tests-trim-language 2026-12-15: not exercised, probe matched nothing
  - hygiene-dedupe-engine 2026-12-15: not exercised, probe matched nothing
  - rulings-speech-dependents 2026-12-16: not exercised, probe matched nothing
  - rulings-numbers 2026-12-16: not exercised, probe matched nothing
  - rulings-comparatives-relations 2026-12-16: not exercised, probe matched nothing
  - rulings-stand-ins 2026-12-16: not exercised, probe matched nothing
  - rulings-predication-questions 2026-12-16: not exercised, probe matched nothing
  - rulings-numbers-special-values 2026-12-16: not exercised, probe matched nothing
  - rulings-close-tables-refactor 2026-12-16: not exercised, probe matched nothing
  - rulings-pages-and-data 2026-12-17: not exercised, probe matched nothing
  - gap-classes-member-claims 2026-12-17: not exercised, probe matched nothing
  - prose-in-step-judge-intermediate-1 2026-12-17: helped, 26 wait loops in 16 leaves; those whose line came ended within a poll (C7 87 s, C11j 29 s, C11d 15 s), and the full 170 s loops were waiting on a check still queued on the heavy lock
  - runner-ui-done-panel 2026-12-18: not exercised, probe matched nothing
  - verify-changed-owner-gaps 2026-12-18: not exercised, probe matched nothing
  - grammar-follow-ups-2026-12-17 2026-12-18: helped, the `until grep` loops of C1, C3, C4, C7, C8, C9 and C10 ended at the verify line; C4's first loop (call 27) exited 124 while its verify still ran, and the next (call 28) ended at the line
  - forms-word-drill 2026-12-19: not exercised, probe matched nothing
  - forms-role-letters 2026-12-19: not exercised, probe matched nothing
  - focus-epic 2026-12-19: not exercised, probe matched nothing
  - runner-idle-and-pause 2026-12-19: not exercised, probe matched nothing

### OPT-069 move-heading lists the steps to retire an emptied page

- **Tier:** unattended
- **Applied:** 2026-12-11, `e65e8744e`, `tips-from_simplify-hooks-relations-merges.md` #1
- **Cause:** `restructure-sittings.md#move-heading` says only that the sidebar and reviews stay hand work; in `simplify-hooks-relations-merges` the session worked out each step of removing the two pages its `--emptying` moves left by search (the sidebar, the whole-page redirect, the generators, `test-doc-reads`, and review items it moved and then had to take out again), about 390k weighted tokens, about 290k avoidable
- **Change:** `scripts/lib/move-heading.ts`: `MoveResult.emptied` and `emptiedPageSteps`; `scripts/move-heading.ts`: after a `--write` that leaves the source page with no taught H3, a `next:` block of the steps still owed, each naming its file; `scripts/lib/move-heading.test.ts` checks the flag and the steps
- **Expected:** about 290k weighted tokens per run that retires a page emptied by `move-heading --emptying`
- **Watch:** sessions that run `move-heading --emptying --write`: whether they follow the printed `next:` steps without searching for the sidebar, the redirect form or the generators, and whether they leave the level review's items alone
- **Harm:** a step in the list that is wrong for the page, such as a session that drops a review item the review still needs, or a `next:` block printed when the page still teaches an H3
- **Probe:** `bash /move-heading .*--emptying/`
- **Status:** dormant (was trial)
- **Runs:**
  - cli-spec-lint 2026-12-11: not exercised, probe matched nothing
  - test-cost-tool-tests 2026-12-11: not exercised, probe matched nothing
  - simplify-hooks-relations-landmarks 2026-12-11: not exercised, probe matched nothing
  - simplify-speech-spans-turn-words 2026-12-11: not exercised, probe matched nothing
  - fail-loudly-find-realize 2026-12-12: not exercised, no `move-heading` run
  - lean-tests-mock-clock 2026-12-12: not exercised, probe matched nothing
  - simplify-speech-spans-replies 2026-12-12: not exercised, probe matched nothing
  - lean-tests-trim-workflow 2026-12-13: not exercised, probe matched nothing
  - lean-tests-recorded-git 2026-12-13: not exercised, probe matched nothing
  - lean-tests-shard-load 2026-12-14: not exercised, probe matched nothing
  - token-report-story-sessions 2026-12-14: not exercised, probe matched nothing
  - story-effort-required 2026-12-14: not exercised, probe matched nothing
  - urgent-follow-ups 2026-12-15: not exercised, probe matched nothing
  - hygiene-untangle-interpret 2026-12-15: not exercised, probe matched nothing
  - rulings-clause 2026-12-15: not exercised, probe matched nothing
  - hygiene-dedupe-tooling 2026-12-15: not exercised, probe matched nothing
  - story-model 2026-12-15: not exercised, probe matched nothing
  - decision-records 2026-12-15: not exercised, probe matched nothing
  - rulings-roles-intention 2026-12-15: not exercised, probe matched nothing
  - hygiene-eslint-code 2026-12-15: not exercised, probe matched nothing
  - agent-decision-ledger 2026-12-15: not exercised, probe matched nothing
  - hygiene-untangle-parse 2026-12-15: not exercised, probe matched nothing
  - lean-tests-trim-engine 2026-12-15: not exercised, probe matched nothing
  - lean-tests-trim-language 2026-12-15: not exercised, probe matched nothing
  - hygiene-dedupe-engine 2026-12-15: not exercised, probe matched nothing
  - rulings-speech-dependents 2026-12-16: not exercised, probe matched nothing
  - rulings-numbers 2026-12-16: not exercised, probe matched nothing
  - rulings-comparatives-relations 2026-12-16: not exercised, probe matched nothing
  - rulings-stand-ins 2026-12-16: not exercised, probe matched nothing
  - rulings-predication-questions 2026-12-16: not exercised, probe matched nothing
  - rulings-numbers-special-values 2026-12-16: not exercised, probe matched nothing
  - rulings-close-tables-refactor 2026-12-16: not exercised, probe matched nothing
  - rulings-pages-and-data 2026-12-17: not exercised, probe matched nothing
  - gap-classes-member-claims 2026-12-17: not exercised, probe matched nothing
  - prose-in-step-judge-intermediate-1 2026-12-17: not exercised, probe matched nothing
  - runner-ui-done-panel 2026-12-18: not exercised, probe matched nothing
  - verify-changed-owner-gaps 2026-12-18: not exercised, probe matched nothing
  - grammar-follow-ups-2026-12-17 2026-12-18: not exercised, probe matched nothing
  - forms-word-drill 2026-12-19: not exercised, probe matched nothing
  - forms-role-letters 2026-12-19: not exercised, probe matched nothing
  - focus-epic 2026-12-19: not exercised, probe matched nothing
  - runner-idle-and-pause 2026-12-19: not exercised, probe matched nothing

### OPT-070 verify --changed says a clean tree checked nothing

- **Tier:** unattended
- **Applied:** 2026-12-11, `dd95848fd`, `tips-from_simplify-hooks-relations-merges.md` #2
- **Cause:** `verify --changed` scopes only `git status`, so on a clean tree it printed PASS with 0 pages and 0 test files; in `simplify-hooks-relations-merges` the session ran it after every commit (call 91), read the PASS as *the branch is green*, and missed the level-review cap its committed review items broke, about 100k weighted tokens, about 70k avoidable
- **Change:** `scripts/lib/verify.ts`: `cleanTreeLine`; `scripts/verify.ts`: when `--changed` found no path and `--since` was not given, one line after the PASS/FAIL line saying nothing was checked, with how many commits HEAD is past main and `npm run verify -- --since main`; `scripts/lib/verify.test.ts` checks the line
- **Expected:** about 30k to 70k weighted tokens per run whose session runs a scoped verify after committing
- **Watch:** sessions whose `verify --changed` ran on a clean tree: whether they follow with `verify -- --since main` or a scoped check before committing, against reading the PASS as the branch's verdict
- **Harm:** a script or wait loop that reads verify's last line and misreads the new one, or a session that runs `--since main` where its uncommitted check sufficed
- **Probe:** `bash /verify -- --since/`
- **Status:** superseded by OPT-092
- **Runs:**
  - cli-spec-lint 2026-12-11: not exercised, no `verify --changed` on a clean tree
  - test-cost-tool-tests 2026-12-11: not exercised, probe matched nothing
  - simplify-hooks-relations-landmarks 2026-12-11: helped, P4's `verify --changed` at 22:59 ran on a clean tree (113 s) and printed the nothing-checked line; the owner did not take the PASS as its verdict (its report says it checked nothing) and ran the full verify; the probe misses this case because no `--since` ran
  - simplify-speech-spans-turn-words 2026-12-11: not exercised, probe matched nothing
  - fail-loudly-find-realize 2026-12-12: not exercised, no `verify --changed` on a clean tree and no `verify -- --since`
  - lean-tests-mock-clock 2026-12-12: not exercised, no `verify --changed` ran on a clean tree. Calls 65 and 101 ran it on uncommitted edits. After committing, call 83 ran `verify -- --since 2c602b35f` directly
  - simplify-speech-spans-replies 2026-12-12: not exercised, probe matched nothing
  - lean-tests-trim-workflow 2026-12-13: not exercised, every `verify --changed` ran on uncommitted edits; the session ran `--since main` once, for D6, after its full verify
  - lean-tests-recorded-git 2026-12-13: not exercised, no `verify --changed` ran in the session or its leaves; the two matches were full `verify -- --since main` runs
  - lean-tests-shard-load 2026-12-14: not exercised, probe matched nothing

### OPT-071 Re-arm the lookup-chain nudge for a later chain

- **Tier:** unattended
- **Applied:** 2026-12-11, `a24f3242f`, `tips-from_simplify-joins-endings-arity.md` #1
- **Cause:** OPT-065's `lookup-chain` nudge fires once per session; in `simplify-joins-endings-arity` the P1 owner's nudge fired near call 7, and its two later chains of one-lookup turns (calls 24 to 26 and 33 to 35) cost about 60k weighted tokens with no nudge, where batched they would have cost about 20k
- **Change:** `scripts/hooks/context-threshold.mjs` `chainDue`: allow up to 2 fires per session, the second only after at least 15 more calls, keeping the fire count and call index in the marker; once promoted it goes to the user, since a second fire is outside the *Unattended* envelope (*at most once per agent*)
- **Expected:** about 40k to 60k weighted tokens per phase whose owner makes more one-lookup chains after its first nudge
- **Watch:** phase owners the `lookup-chain` hook fired for: how many weighted tokens their one-lookup chains of three or more turns cost after the fire
- **Harm:** an owner that batches lookups that depend on each other and redoes them, or that a second nudge makes halt or hand off early
- **Probe:** `hook lookup-chain`
- **Status:** deferred: a later retro finds a phase owner's one-lookup chains of 50k weighted tokens or more after its lookup-chain fire
- **Runs:**
  - cli-spec-lint 2026-12-11: not exercised, no phase owner; the session build's 74k chain after its fire (calls 56 to 59) is the shape its trigger names
  - test-cost-tool-tests 2026-12-11: not exercised, no phase owner; the session build had no flagged chain after its fire
  - simplify-hooks-relations-landmarks 2026-12-11: promote, P3's one-lookup chains after its 21:57 `lookup-chain` fire cost 159k weighted (calls 65 to 69, 107 to 109, 144 to 146), over the 50k trigger; not applied: a second fire per session is outside the *Unattended* envelope (a nudge fires at most once per agent), so it stays deferred for the user
  - simplify-speech-spans-turn-words 2026-12-11: promote, P1's one-lookup chains after its 03:30:54 `lookup-chain` fire cost 86k weighted (calls 29 to 31, 57 to 59), over the 50k trigger; not applied: a second fire per session is outside the *Unattended* envelope (a nudge fires at most once per agent), so it stays deferred for the user
  - fail-loudly-find-realize 2026-12-12: not exercised, no phase owner
  - lean-tests-mock-clock 2026-12-12: not exercised, no phase owner; the session build had no flagged chain after its 18:24:34 fire
  - simplify-speech-spans-replies 2026-12-12: not exercised, probe matched nothing
  - lean-tests-trim-workflow 2026-12-13: not exercised, P1 had no one-lookup chain after its fire; the session build's 150k after its fire is the shape the trigger names, but not a phase owner's
  - lean-tests-recorded-git 2026-12-13: promote, after the session's `lookup-chain` fire its one-lookup chains of three turns cost 111k (calls 293 to 295 at 56k, 296 to 298 at 55k), over the 50k trigger; not applied: the trigger names a phase owner and this was a session build, and a second fire per session is outside the *Unattended* envelope (a nudge fires at most once per agent), so it stays deferred for the user
  - lean-tests-shard-load 2026-12-14: not exercised, trigger not met: no phase owner, and the session made no one-lookup chain of 3 or more turns after its fire
  - token-report-story-sessions 2026-12-14: promote, the session build's one-lookup chains after its 20:15 `lookup-chain` fire cost about 163k weighted (calls 26 to 29, 76k; calls 48 to 51, 87k), over the 50k trigger; not applied: the trigger names a phase owner and this was a session build, and a second fire per session is outside the *Unattended* envelope (a nudge fires at most once per agent), so it stays deferred for the user
  - story-effort-required 2026-12-14: promote, P2's one-lookup chain after its 03:43 fire cost about 76k weighted (calls 14 to 20), over the 50k trigger; P1 added 41k (calls 26 to 28); not applied: a second fire per session is outside the *Unattended* envelope (a nudge fires at most once per agent), so it stays deferred for the user
  - urgent-follow-ups 2026-12-15: not exercised, trigger not met: P1 had no one-lookup chain after its fire (0 tokens)
  - hygiene-untangle-interpret 2026-12-15: not exercised, no one-lookup chain of three or more turns after the lookup-chain fire (trigger not met)
  - rulings-clause 2026-12-15: promote, after their `lookup-chain` fires every phase owner's later one-lookup chains passed 50k (P1 273k over 5 chains, P3 170k over 4, P2 88k, P4 83k); not applied: a second fire per session is outside the *Unattended* envelope (a nudge fires at most once per agent), so it stays deferred for the user
  - hygiene-dedupe-tooling 2026-12-15: not exercised, no one-lookup chain of three or more turns after the `lookup-chain` fire (0 tokens); trigger not met
  - story-model 2026-12-15: no effect, after the fire the one-lookup chains in P1 cost 46k (calls 26–28) and 49k (calls 40–43), each under the 50k trigger, so it is not promoted
  - decision-records 2026-12-15: promote, P1's one-lookup chain of 66k (calls 23-28) came after its lookup-chain fire; not applied: a second fire per session is outside the *Unattended* envelope (a nudge fires at most once per agent), so it stays deferred for the user
  - rulings-roles-intention 2026-12-15: promote, trigger met: P2 owner's one-lookup chains after its fire cost 68k (P1 49k, session build 621k); not applied: a second fire per agent is outside the *Unattended* envelope (*at most once per agent*), so it stays deferred for the user
  - hygiene-eslint-code 2026-12-15: not exercised, after either fire no one-lookup chain ran 3 turns (0k); trigger not met
  - agent-decision-ledger 2026-12-15: promote, 27d21c94's one-lookup chains after its 17:33:57 `lookup-chain` fire cost 113k weighted (calls 19 to 21, 26 to 28), over the 50k trigger; not applied: a second fire per agent is outside the *Unattended* envelope (*at most once per agent*), so it stays deferred for the user
  - hygiene-untangle-parse 2026-12-15: no effect, after the one `lookup-chain` fire (P1) the one-lookup chains of 3 or more turns cost about 36k (calls 10–12), under the 50k trigger
  - lean-tests-trim-engine 2026-12-15: promote, after the P1 lookup-chain fire the owner's one-lookup chains of 3 or more turns cost about 160k (calls 76-79, 81-84), over the 50k trigger; not applied: a second fire per agent is outside the *Unattended* envelope (*at most once per agent*), so it stays deferred for the user
  - lean-tests-trim-language 2026-12-15: not exercised, trigger not met: 0 tokens of owner one-lookup chains after P1's fire
  - hygiene-dedupe-engine 2026-12-15: promote, after its lookup-chain fire c4f41292 ran a one-lookup chain of 7 turns, calls 25-31, ~67k weighted (most of it dependent greps of verify's log); not applied: a second fire per agent is outside the *Unattended* envelope (*at most once per agent*), so it stays deferred for the user
  - rulings-speech-dependents 2026-12-16: no effect, trigger not met: after the fire, no phase owner had a chain of one-lookup turns; P3's flagged chains (calls 32-35, 40-42; 122k) held 3-4 lookups a turn
  - rulings-numbers 2026-12-16: promote, one-lookup chains after the fire of 121k (P1 calls 40 to 43) and 105k (P2 calls 33 to 36), over the 50k trigger; not applied: a second fire per agent is outside the *Unattended* envelope (*at most once per agent*), so it stays deferred for the user
  - rulings-comparatives-relations 2026-12-16: promote, one-lookup chains after the fire cost 46k in P2 (calls 58 to 60) and 93k in P3 (calls 39 to 41, 52 to 54), 139k against the 50k trigger. Not applied: a second fire per agent is outside the *Unattended* envelope (*at most once per agent*), so it stays deferred for the user.
  - rulings-stand-ins 2026-12-16: promote, trigger met: after their `lookup-chain` fires, the P1 preflight owner's one-lookup chains cost 141k (calls 31 to 34 and 45 to 48) and P2's 87k (calls 44 to 48), each over 50k; not applied: a second fire per session is outside the *Unattended* envelope (a nudge fires at most once per agent), so it stays deferred for the user
  - rulings-predication-questions 2026-12-16: promote, P1's chains after its 19:46 fire cost 168k (calls 21-23 66k, 28-30 57k, 55-57 45k), and P3's chain at calls 33-35 after its fire cost 62k, each over the 50k trigger; not applied: a second fire per agent is outside the *Unattended* envelope (*at most once per agent*), so it stays deferred for the user
  - rulings-numbers-special-values 2026-12-16: promote, P1 resumed owner a1e714c4 made one-lookup chains of 58k (calls 31–33) and 52k (calls 40–43) after its single lookup-chain fire near call 15; not applied: a second fire per agent is outside the *Unattended* envelope (*at most once per agent*), so it stays deferred for the user
  - rulings-close-tables-refactor 2026-12-16: promote, P3's one-lookup chain at #23-25 (3 turns, 53k weighted) came after its lookup-chain fire at 03:09, which meets the 50k trigger; not applied: a second fire per agent is outside the *Unattended* envelope (*at most once per agent*), so it stays deferred for the user
  - rulings-pages-and-data 2026-12-17: not exercised, one-lookup chains after the 7 lookup-chain fires cost 0k, below the 50k trigger
  - gap-classes-member-claims 2026-12-17: no effect, the one one-lookup chain of three turns after the fire (P1 calls 47 to 49) cost 44k weighted, under the 50k trigger
  - prose-in-step-judge-intermediate-1 2026-12-17: promote, `afa3a88d`'s one-lookup chains after its `lookup-chain` fire cost 202k (calls 27-32 and 88-91), past the 50k trigger; not applied: a second fire per session is outside the *Unattended* envelope (a nudge fires at most once per agent), so it stays deferred for the user
  - runner-ui-done-panel 2026-12-18: promote, after the owner's lookup-chain fire (about call 11) its one-lookup chains of three or more turns cost 107k (calls 39-43 and 45-47), over the 50k trigger; not applied: a second fire per owner is outside the unattended envelope (an advisory nudge fires at most once per agent), so it stays deferred for the user
  - verify-changed-owner-gaps 2026-12-18: promote, the one-lookup chain right after the fire (P1 owner, calls 12-15) cost about 63k weighted, over the trigger's 50k; a re-armed nudge after three more such turns would have fired at call 14; not applied: a second fire per session is outside the *Unattended* envelope (a nudge fires at most once per agent), so it stays deferred for the user
  - grammar-follow-ups-2026-12-17 2026-12-18: promote, P1's one-lookup chain at calls 62-64 cost 55k weighted after its `lookup-chain` fire, over the 50k trigger; not applied: a second fire per owner is outside the unattended envelope (an advisory nudge fires at most once per agent), so it stays deferred for the user
  - forms-word-drill 2026-12-19: promote, P2's one-lookup chains after its lookup-chain fire (03:57) cost 114k weighted, and P1's first launch 78k, both over the 50k trigger; not applied: a second fire per owner is outside the unattended envelope (an advisory nudge fires at most once per agent), so it stays deferred for the user
  - forms-role-letters 2026-12-19: no effect, after the owner's one fire its flagged chains came to 71k, but calls 61-63 depended on each other, so the independent part (calls 23-25, 31k) is under the 50k trigger
  - focus-epic 2026-12-19: not exercised, trigger names a phase owner and this was a session build; its one-lookup chains after the call-14 fire cost 223k, the shape the trigger names
  - runner-idle-and-pause 2026-12-19: promote, after each owner's fire its one-lookup chains cost 50k weighted or more: P4 calls 29-31 (99k) and 61-63 (79k), P5 67-69 (84k) and 118-120 (62k), P6 27-31 (117k) and 96-98 (50k); not applied: a second `lookup-chain` fire per session is outside the unattended envelope (a nudge fires at most once per agent), so it stays deferred, for the user

### OPT-072 npm test --times lists each test's milliseconds

- **Tier:** unattended
- **Applied:** 2026-12-11, `95f46713c`, `tips-from_test-cost-tool-tests.md` #1
- **Cause:** `npm test -- FILE` printed no per-test times, so each leaf of `test-cost-tool-tests` read `scripts/test.mjs` and built its own `BUILD_VERBOSE=1 … --test-reporter=spec` pipeline through `grep`/`sed`/`awk` to time a file's tests
- **Change:** `scripts/test.mjs` (`--times`, with FILE: the times reporter to `tmp/logs/named-times-N.json`, then each test's milliseconds, slowest first), `scripts/lib/test-shards.ts` (`slowestTestLines`, a pattern on `readRunTimes`)
- **Expected:** part of about 0.6M weighted tokens per run that speeds up test files, shared with the same tips file's paired compare (#2): a few calls per leaf in place of a read of `scripts/test.mjs` and a hand-built pipeline
- **Watch:** sessions and workers that time single tests of a file: whether they use `npm test -- --times FILE` or still read `scripts/test.mjs` and pipe a spec reporter through `grep`/`sort`
- **Harm:** a `npm test -- FILE` run that fails or prints wrong counts because of the added reporter, or a full run's `npm run test-times` reading a named run's times
- **Probe:** `bash /BUILD_VERBOSE=1[^|]*npm test[^|]*--test-reporter=spec/` or `bash /npm test -- --times/`
- **Status:** dormant (was trial)
- **Runs:**
  - simplify-hooks-relations-landmarks 2026-12-11: not exercised, probe matched nothing
  - simplify-speech-spans-turn-words 2026-12-11: not exercised, probe matched nothing
  - fail-loudly-find-realize 2026-12-12: not exercised, no test timing
  - lean-tests-mock-clock 2026-12-12: not exercised, probe matched nothing
  - simplify-speech-spans-replies 2026-12-12: not exercised, probe matched nothing
  - lean-tests-trim-workflow 2026-12-13: not exercised, probe matched nothing
  - lean-tests-recorded-git 2026-12-13: not exercised, probe matched nothing
  - lean-tests-shard-load 2026-12-14: not exercised, probe matched nothing
  - token-report-story-sessions 2026-12-14: not exercised, probe matched nothing
  - story-effort-required 2026-12-14: not exercised, probe matched nothing
  - urgent-follow-ups 2026-12-15: not exercised, probe matched nothing
  - hygiene-untangle-interpret 2026-12-15: not exercised, probe matched nothing
  - rulings-clause 2026-12-15: not exercised, probe matched nothing
  - hygiene-dedupe-tooling 2026-12-15: not exercised, probe matched nothing
  - story-model 2026-12-15: not exercised, probe matched nothing
  - decision-records 2026-12-15: not exercised, probe matched nothing
  - rulings-roles-intention 2026-12-15: not exercised, probe matched nothing
  - hygiene-eslint-code 2026-12-15: not exercised, probe matched nothing
  - agent-decision-ledger 2026-12-15: not exercised, probe matched nothing
  - hygiene-untangle-parse 2026-12-15: not exercised, probe matched nothing
  - lean-tests-trim-engine 2026-12-15: not exercised, probe matched nothing
  - lean-tests-trim-language 2026-12-15: not exercised, probe matched nothing
  - hygiene-dedupe-engine 2026-12-15: not exercised, probe matched nothing
  - rulings-speech-dependents 2026-12-16: not exercised, probe matched nothing
  - rulings-numbers 2026-12-16: not exercised, probe matched nothing
  - rulings-comparatives-relations 2026-12-16: not exercised, probe matched nothing
  - rulings-stand-ins 2026-12-16: not exercised, probe matched nothing
  - rulings-predication-questions 2026-12-16: not exercised, probe matched nothing
  - rulings-numbers-special-values 2026-12-16: not exercised, probe matched nothing
  - rulings-close-tables-refactor 2026-12-16: not exercised, probe matched nothing
  - rulings-pages-and-data 2026-12-17: not exercised, probe matched nothing
  - gap-classes-member-claims 2026-12-17: not exercised, probe matched nothing
  - prose-in-step-judge-intermediate-1 2026-12-17: not exercised, probe matched nothing
  - runner-ui-done-panel 2026-12-18: not exercised, probe matched nothing
  - verify-changed-owner-gaps 2026-12-18: not exercised, probe matched nothing
  - grammar-follow-ups-2026-12-17 2026-12-18: not exercised, probe matched nothing
  - forms-word-drill 2026-12-19: not exercised, probe matched nothing
  - forms-role-letters 2026-12-19: not exercised, probe matched nothing
  - focus-epic 2026-12-19: not exercised, probe matched nothing
  - runner-idle-and-pause 2026-12-19: not exercised, probe matched nothing

### OPT-073 test-times --compare times a test file old against new

- **Tier:** unattended
- **Applied:** 2026-12-11, `eb288dee3`, `tips-from_test-cost-tool-tests.md` #2
- **Cause:** machine load swamps a single timing, so each leaf of `test-cost-tool-tests` built paired back-to-back runs by hand: a `git show HEAD:<file> > <file>orig.test.ts` copy beside the edited file and a scratch compare script or loop, about 10 to 22 timing calls a leaf at 10k to 25k context each
- **Change:** `scripts/test-times.ts` (`--compare FILE [--rev REV] [--runs N]`: the old copy beside FILE as `FILE.compare-old.ts`, alternating alone runs, each test's median old and new ms, and the file's seconds in the last full run beside its alone time), `scripts/lib/test-shards.ts` (`addCompareRun`, `compareLines`)
- **Expected:** most of about 0.6M weighted tokens per run that speeds up test files, with OPT-072: about four calls per leaf in place of a hand-built harness
- **Watch:** sessions and workers that time a test file before and after a speed-up: whether they run `npm run test-times -- --compare` or still copy the old file by hand with `git show` and loop over it
- **Harm:** a `.compare-old` copy left in the tree after a run, a compare whose medians misreport a test, or a target set from the alone time against the printed full-run line
- **Probe:** `bash /git show HEAD:scripts\/\S+\.test\.ts >/` or `bash /test-times -- --compare/`
- **Status:** dormant (was trial)
- **Runs:**
  - simplify-hooks-relations-landmarks 2026-12-11: not exercised, probe matched nothing
  - simplify-speech-spans-turn-words 2026-12-11: not exercised, probe matched nothing
  - fail-loudly-find-realize 2026-12-12: not exercised, no `test-times --compare`
  - lean-tests-mock-clock 2026-12-12: not exercised, probe matched nothing
  - simplify-speech-spans-replies 2026-12-12: not exercised, probe matched nothing
  - lean-tests-trim-workflow 2026-12-13: not exercised, no leaf timed a file old against new; the `git show HEAD:` copies (C1, C4, C11) were coverage probes and restores
  - lean-tests-recorded-git 2026-12-13: not exercised, the leaves' `git show HEAD:… > *.oldcount.test.ts` copies counted git starts, not times, which `--compare` does not cover (sketch 1)
  - lean-tests-shard-load 2026-12-14: not exercised, probe matched nothing
  - token-report-story-sessions 2026-12-14: not exercised, probe matched nothing
  - story-effort-required 2026-12-14: not exercised, probe matched nothing
  - urgent-follow-ups 2026-12-15: not exercised, probe matched nothing
  - hygiene-untangle-interpret 2026-12-15: not exercised, probe matched nothing
  - rulings-clause 2026-12-15: not exercised, probe matched nothing
  - hygiene-dedupe-tooling 2026-12-15: not exercised, probe matched nothing
  - story-model 2026-12-15: not exercised, probe matched nothing
  - decision-records 2026-12-15: not exercised, probe matched nothing
  - rulings-roles-intention 2026-12-15: not exercised, probe matched nothing
  - hygiene-eslint-code 2026-12-15: not exercised, probe matched nothing
  - agent-decision-ledger 2026-12-15: not exercised, probe matched nothing
  - hygiene-untangle-parse 2026-12-15: not exercised, probe matched nothing
  - lean-tests-trim-engine 2026-12-15: not exercised, probe matched nothing
  - lean-tests-trim-language 2026-12-15: not exercised, probe matched nothing
  - hygiene-dedupe-engine 2026-12-15: not exercised, probe matched nothing
  - rulings-speech-dependents 2026-12-16: not exercised, probe matched nothing
  - rulings-numbers 2026-12-16: not exercised, probe matched nothing
  - rulings-comparatives-relations 2026-12-16: not exercised, probe matched nothing
  - rulings-stand-ins 2026-12-16: not exercised, probe matched nothing
  - rulings-predication-questions 2026-12-16: not exercised, probe matched nothing
  - rulings-numbers-special-values 2026-12-16: not exercised, probe matched nothing
  - rulings-close-tables-refactor 2026-12-16: not exercised, probe matched nothing
  - rulings-pages-and-data 2026-12-17: not exercised, probe matched nothing
  - gap-classes-member-claims 2026-12-17: not exercised, probe matched nothing
  - prose-in-step-judge-intermediate-1 2026-12-17: not exercised, probe matched nothing
  - runner-ui-done-panel 2026-12-18: not exercised, probe matched nothing
  - verify-changed-owner-gaps 2026-12-18: not exercised, probe matched nothing
  - grammar-follow-ups-2026-12-17 2026-12-18: not exercised, probe matched nothing
  - forms-word-drill 2026-12-19: not exercised, probe matched nothing
  - forms-role-letters 2026-12-19: not exercised, probe matched nothing
  - focus-epic 2026-12-19: not exercised, probe matched nothing
  - runner-idle-and-pause 2026-12-19: not exercised, probe matched nothing

### OPT-074 Size a respelling cluster by where the old form occurs

- **Tier:** unattended
- **Applied:** 2026-12-11, `bfa1a340a`, `tips-from_simplify-hooks-relations-landmarks.md` #1
- **Cause:** in `simplify-hooks-relations-landmarks` a cluster that respelled a landmark was sized from the files it changes, while the old spelling also sat in tests and fixtures across six `src` areas; C3 grew 6.4 times its size, P3 ran calls 96 to 169 at 205k to 272k of context, and P2's C2 overran the same way
- **Change:** `.claude/agents/phase-owner.md` (*Choosing your work*: list every file that holds the old form with one `grep -rlE` before sizing, and make their respell its own cluster when they are not the cluster's own files)
- **Expected:** about 1.0M weighted tokens per run that respells a form across many files
- **Watch:** phase owners whose cluster changes a spelling or form: whether they grep for the old form before sizing, and whether the cluster still grows past its plan or tests holding the old form are found late
- **Harm:** an owner that splits a small respell into its own cluster and phase for no saving, or spends many calls grepping before it edits
- **Probe:** `phase-owner: report /grew (well )?past its (plan|size)|had not mapped|found late/i`
- **Status:** dormant (was trial)
- **Runs:**
  - simplify-speech-spans-turn-words 2026-12-11: not exercised, probe matched nothing
  - fail-loudly-find-realize 2026-12-12: not exercised, no phase owner and no respelling
  - lean-tests-mock-clock 2026-12-12: not exercised, probe matched nothing
  - simplify-speech-spans-replies 2026-12-12: not exercised, probe matched nothing
  - lean-tests-trim-workflow 2026-12-13: not exercised, probe matched nothing
  - lean-tests-recorded-git 2026-12-13: not exercised, probe matched nothing
  - lean-tests-shard-load 2026-12-14: not exercised, probe matched nothing
  - token-report-story-sessions 2026-12-14: not exercised, probe matched nothing
  - story-effort-required 2026-12-14: not exercised, probe matched nothing
  - urgent-follow-ups 2026-12-15: not exercised, probe matched nothing
  - hygiene-untangle-interpret 2026-12-15: not exercised, probe matched nothing
  - rulings-clause 2026-12-15: not exercised, probe matched nothing
  - hygiene-dedupe-tooling 2026-12-15: not exercised, probe matched nothing
  - story-model 2026-12-15: not exercised, probe matched nothing
  - decision-records 2026-12-15: not exercised, probe matched nothing
  - rulings-roles-intention 2026-12-15: not exercised, probe matched nothing
  - hygiene-eslint-code 2026-12-15: not exercised, probe matched nothing
  - agent-decision-ledger 2026-12-15: not exercised, probe matched nothing
  - hygiene-untangle-parse 2026-12-15: not exercised, probe matched nothing
  - lean-tests-trim-engine 2026-12-15: not exercised, probe matched nothing
  - lean-tests-trim-language 2026-12-15: not exercised, probe matched nothing
  - hygiene-dedupe-engine 2026-12-15: not exercised, probe matched nothing
  - rulings-speech-dependents 2026-12-16: not exercised, probe matched nothing
  - rulings-numbers 2026-12-16: not exercised, probe matched nothing
  - rulings-comparatives-relations 2026-12-16: not exercised, probe matched nothing
  - rulings-stand-ins 2026-12-16: not exercised, probe matched nothing
  - rulings-predication-questions 2026-12-16: not exercised, probe matched nothing
  - rulings-numbers-special-values 2026-12-16: not exercised, probe matched nothing
  - rulings-close-tables-refactor 2026-12-16: not exercised, probe matched nothing
  - rulings-pages-and-data 2026-12-17: not exercised, probe matched nothing
  - gap-classes-member-claims 2026-12-17: not exercised, probe matched nothing
  - prose-in-step-judge-intermediate-1 2026-12-17: not exercised, probe matched nothing
  - runner-ui-done-panel 2026-12-18: not exercised, probe matched nothing
  - verify-changed-owner-gaps 2026-12-18: not exercised, probe matched nothing
  - grammar-follow-ups-2026-12-17 2026-12-18: not exercised, probe matched nothing
  - forms-word-drill 2026-12-19: not exercised, probe matched nothing
  - forms-role-letters 2026-12-19: not exercised, probe matched nothing
  - focus-epic 2026-12-19: not exercised, probe matched nothing
  - runner-idle-and-pause 2026-12-19: not exercised, probe matched nothing

### OPT-075 Dry-run a pattern rewrite before it writes

- **Tier:** unattended
- **Applied:** 2026-12-11, `773123337`, `tips-from_simplify-hooks-relations-landmarks.md` #2
- **Cause:** in `simplify-hooks-relations-landmarks` P3's hand-written respell regex (`tmp/scratch/c3-respell.mjs`) also changed English text in string literals; the owner reverted it, fixed the regex twice and ran it again, calls 89 to 95 costing about 209k weighted where a dry run and one sample read would have cost about 60k
- **Change:** `docs/meta/procedures/conducting.md` (bulk-edit paragraph: a rewrite by pattern rather than anchor gets a `--dry` mode that prints each changed line, and the owner reads a sample before writing)
- **Expected:** about 190k weighted tokens per run that respells by pattern across string literals
- **Watch:** phase owners that run a scripted rewrite by pattern: whether it was reverted or rerun because it changed text it should not have, and whether a dry run came first
- **Harm:** an owner that dry-runs and reads a long changed-line list for a rewrite that anchors already make safe
- **Probe:** `phase-owner: report /revert\w* .{0,40}(script|respell)|respell script|ran it again stricter/i`
- **Status:** dormant (was deferred: a later retro finds another scripted rewrite that was reverted or rerun because it changed text it should not have)
- **Runs:**
  - simplify-speech-spans-turn-words 2026-12-11: not exercised, probe matched nothing
  - fail-loudly-find-realize 2026-12-12: not exercised, no phase owner; no scripted rewrite was reverted or rerun
  - lean-tests-mock-clock 2026-12-12: not exercised, probe matched nothing
  - simplify-speech-spans-replies 2026-12-12: not exercised, probe matched nothing
  - lean-tests-trim-workflow 2026-12-13: not exercised, probe matched nothing
  - lean-tests-recorded-git 2026-12-13: not exercised, probe matched nothing
  - lean-tests-shard-load 2026-12-14: not exercised, probe matched nothing
  - token-report-story-sessions 2026-12-14: not exercised, probe matched nothing
  - story-effort-required 2026-12-14: not exercised, probe matched nothing
  - urgent-follow-ups 2026-12-15: not exercised, probe matched nothing
  - hygiene-untangle-interpret 2026-12-15: not exercised, probe matched nothing
  - rulings-clause 2026-12-15: not exercised, probe matched nothing
  - hygiene-dedupe-tooling 2026-12-15: not exercised, probe matched nothing
  - story-model 2026-12-15: not exercised, probe matched nothing
  - decision-records 2026-12-15: not exercised, probe matched nothing
  - rulings-roles-intention 2026-12-15: not exercised, probe matched nothing
  - hygiene-eslint-code 2026-12-15: not exercised, probe matched nothing
  - agent-decision-ledger 2026-12-15: not exercised, probe matched nothing
  - hygiene-untangle-parse 2026-12-15: not exercised, probe matched nothing
  - lean-tests-trim-engine 2026-12-15: not exercised, probe matched nothing
  - lean-tests-trim-language 2026-12-15: not exercised, probe matched nothing
  - hygiene-dedupe-engine 2026-12-15: not exercised, probe matched nothing
  - rulings-speech-dependents 2026-12-16: not exercised, probe matched nothing
  - rulings-numbers 2026-12-16: not exercised, probe matched nothing
  - rulings-comparatives-relations 2026-12-16: not exercised, probe matched nothing
  - rulings-stand-ins 2026-12-16: not exercised, probe matched nothing
  - rulings-predication-questions 2026-12-16: not exercised, probe matched nothing
  - rulings-numbers-special-values 2026-12-16: not exercised, probe matched nothing
  - rulings-close-tables-refactor 2026-12-16: not exercised, probe matched nothing
  - rulings-pages-and-data 2026-12-17: not exercised, probe matched nothing
  - gap-classes-member-claims 2026-12-17: not exercised, probe matched nothing
  - prose-in-step-judge-intermediate-1 2026-12-17: not exercised, probe matched nothing
  - runner-ui-done-panel 2026-12-18: not exercised, probe matched nothing
  - verify-changed-owner-gaps 2026-12-18: not exercised, probe matched nothing
  - grammar-follow-ups-2026-12-17 2026-12-18: not exercised, probe matched nothing
  - forms-word-drill 2026-12-19: not exercised, probe matched nothing
  - forms-role-letters 2026-12-19: not exercised, probe matched nothing
  - focus-epic 2026-12-19: not exercised, probe matched nothing
  - runner-idle-and-pause 2026-12-19: not exercised, probe matched nothing

### OPT-076 Reuse the owner's full verify at the gate

- **Tier:** user-applied
- **Applied:** 2026-12-11, `dba457ad9`, `tips-from_backlog-store-types.md`, `tips-from_registry-leaf-entries.md`, `tips-from_interactive-claims.md`, `tips-from_simplify-hooks-relations-landmarks.md` (opportunity `gate-reruns-owner-verify`)
- **Cause:** the runner's gate after a handoff ran the full `npm test` and `npm run verify -- --since main` on the code whose full `verify` the phase owner had just passed, about 2 to 8 minutes a gate
- **Change:** `scripts/verify.ts` (`--since REV --reuse`: the last full run's keys, after the reader reruns, pass the check with no build when none is new, and `tmp/state/verify-since-reuse.json` says so), `scripts/lib/verify-reuse.ts` (`sinceReuse`), `scripts/lib/run-queue-phases.ts` (`phaseGate`: verify first with `--reuse`, the full `npm test` skipped when the reused run had no `test` key), `docs/meta/procedures/queues.md` (the gate)
- **Expected:** up to about 7 to 24 critical-path minutes per run of several phases
- **Watch:** the runner's log after each `HANDOFF`: whether `the full npm test is skipped` appears, how long the gate took against the 2 to 8 minutes before, and whether a gate that passed on a reuse was followed by a test or verify failure in the next phase that the skipped run would have caught
- **Harm:** a failing test or a new error the owner's run did not see (a flaky test, a change made after its full verify outside the backlog and plan folders that the reuse decision missed) reaching the next phase or the merge's verify
- **Status:** kept
- **Runs:**
  - simplify-speech-spans-turn-words 2026-12-11: helped, the gate after P1's HANDOFF reused the owner's full verify (`the full npm test is skipped`, 32 s against 2 to 8 min before); P2's one test failure (`backlog-store-backup.test.ts`, ENOENT in /tmp, 6/6 alone) is a flake the skipped run would not have caught
  - fail-loudly-find-realize 2026-12-12: not exercised, no runner `HANDOFF` gate
  - lean-tests-mock-clock 2026-12-12: helped, the P1 gate reused the owner's full run: *the full npm test is skipped*, in 28 s at 12:43 ET, against 2 to 8 min before. P2's failure was its own new test, not something the skipped run would have caught
  - simplify-speech-spans-replies 2026-12-12: not exercised, the only phase ended `DONE`, so there was no `HANDOFF` gate to reuse a verify at
  - lean-tests-trim-workflow 2026-12-13: not exercised, no runner gate ran (P1 crashed before a HANDOFF, and the session build landed with `--land`)
  - lean-tests-recorded-git 2026-12-13: not exercised, a session build has no handoff gate
  - lean-tests-shard-load 2026-12-14: not exercised, a session build has no gate
  - token-report-story-sessions 2026-12-14: not exercised, a session build with no runner `HANDOFF` gate
  - story-effort-required 2026-12-14: helped, P2's gate skipped the full `npm test` by reusing the owner's full verify and finished within its minute (22:57); P3 hit no failure that the skipped run would have caught

### OPT-077 Bash calls that write a path get its edit-time warnings

- **Tier:** unattended
- **Applied:** 2026-12-11, `c16afffb3`, `tips-from_simplify-speech-spans-turn-words.md` #1
- **Cause:** a phase owner that edits grammar pages only through Bash (`sed -i`, heredoc'd node scripts) never got the `grammar-markdown` warning or the tagged sections, since `callOf` read only a Bash call's `npm run` names, so it learned the page checks from repeated scoped verifies
- **Change:** `scripts/hooks/procedure-at-edit.mjs` (`bashEdits`: a Bash call with `sed -i`, `perl -i`, `writeFileSync`, `open(…, 'w')` or a `>` / `tee` into the repo edits each path it names under `docs/`, `src/`, `data/` or `scripts/`), `scripts/hooks/procedure-at-edit.test.ts`
- **Expected:** part of about 90k weighted tokens and 4 critical-path minutes per run whose owner edits grammar pages by script
- **Watch:** phase owners and workers that edit `docs/grammar/` through Bash: whether the `grammar-markdown` warning reached them (`tmp/state/hook-fires.jsonl`) before their first scoped verify, and how many scoped verifies a cluster needed to pass its page checks
- **Harm:** warnings handed out on read-only commands (a warning spent before the edit it was for), or a crash of the hook on a Bash command that blocks the call
- **Probe:** `phase-owner: bash /sed -i[^|]*docs\/grammar\/|writeFileSync[\s\S]*docs\/grammar\//` or `worker: bash /sed -i[^|]*docs\/grammar\/|writeFileSync[\s\S]*docs\/grammar\//`
- **Status:** kept
- **Runs:**
  - fail-loudly-find-realize 2026-12-12: not exercised, no edit under `docs/grammar/`
  - lean-tests-mock-clock 2026-12-12: not exercised, probe matched nothing
  - simplify-speech-spans-replies 2026-12-12: not exercised, probe matched nothing
  - lean-tests-trim-workflow 2026-12-13: not exercised, no edit under `docs/grammar/`; the match is a C6 heredoc
  - lean-tests-recorded-git 2026-12-13: not exercised, probe matched nothing
  - lean-tests-shard-load 2026-12-14: not exercised, probe matched nothing
  - token-report-story-sessions 2026-12-14: not exercised, probe matched nothing
  - story-effort-required 2026-12-14: not exercised, probe matched nothing
  - urgent-follow-ups 2026-12-15: not exercised, probe matched nothing
  - hygiene-untangle-interpret 2026-12-15: not exercised, probe matched nothing
  - rulings-clause 2026-12-15: not exercised, probe matched nothing
  - hygiene-dedupe-tooling 2026-12-15: not exercised, probe matched nothing
  - story-model 2026-12-15: not exercised, probe matched nothing
  - decision-records 2026-12-15: not exercised, probe matched nothing
  - rulings-roles-intention 2026-12-15: helped, 12 `procedure-at-edit` fires in P1 before its Bash edits of `docs/grammar/`; K1 and K2 each passed their page checks at the first scoped verify (calls 56, 81)
  - hygiene-eslint-code 2026-12-15: not exercised, no edit under `docs/grammar/`; the matches were `eslint.config.js` edits that name the components glob
  - agent-decision-ledger 2026-12-15: not exercised, probe matched nothing
  - hygiene-untangle-parse 2026-12-15: not exercised, probe matched nothing
  - lean-tests-trim-engine 2026-12-15: not exercised, probe matched nothing
  - lean-tests-trim-language 2026-12-15: no effect, the `grammar-markdown` warning fired once, on C1's (`ab5b688d`) script that edited only `src/grammar` tests whose string literals name `docs/grammar/fixture.md`; no leaf edited `docs/grammar/` Markdown
  - hygiene-dedupe-engine 2026-12-15: not exercised, the matched `sed -i` edited `src/parse/morph-gloss-tables.ts` and only named a docs/grammar path; no docs/grammar file was edited
  - rulings-speech-dependents 2026-12-16: helped, the `grammar-markdown` warning reached P1, P2 and P3 before each one's first scoped verify; each cluster passed its page checks on one `verify --changed` (P2 call 54, P3 call 44)

### OPT-078 grammar-markdown warning names the per-page checks

- **Tier:** unattended
- **Applied:** 2026-12-11, `674dbd126`, `tips-from_simplify-speech-spans-turn-words.md` #2
- **Cause:** a phase owner learned a grammar cluster's learning-order and agent-summary failures one scoped verify at a time (four verifies, 5.5 critical-path minutes), and one verify ran after the commit and checked no page, since no warning named the quick per-page checks
- **Change:** `scripts/hooks/procedure-at-edit.mjs` (the `grammar-markdown` warning: run `lint:ageben -- <pages>` and, for an agent summary, `lint:agent-summaries` before the scoped verify and before the commit), `scripts/hooks/procedure-at-edit.test.ts`
- **Expected:** about 90k weighted tokens and 4 critical-path minutes per run whose cluster edits grammar pages, with OPT-077
- **Watch:** sessions the `grammar-markdown` warning reached: whether they run `lint:ageben` on their pages (and `lint:agent-summaries` after a summary edit) before the scoped verify and the commit, and how many scoped verifies a grammar cluster needed
- **Harm:** extra lint runs that found nothing on clusters that touched no taught form or summary, costing more than the verifies they save
- **Probe:** `report /learning.order|agent summar/i` or `bash /lint:ageben|lint:agent-summaries/`
- **Status:** kept
- **Runs:**
  - fail-loudly-find-realize 2026-12-12: not exercised, no `grammar-markdown` warning
  - lean-tests-mock-clock 2026-12-12: not exercised, probe matched nothing
  - simplify-speech-spans-replies 2026-12-12: helped, both owners ran `lint:agent-summaries` after their summary edits (8ddd6217 call 40; 21f506b8 calls 19, 41, 43) and needed one scoped verify each for all their grammar clusters (calls 52 and 54); neither ran `lint:ageben` before committing, so C1's unused rows `polar.doubled` and `polar.pair` were found only by 21f506b8's baseline
  - lean-tests-trim-workflow 2026-12-13: not exercised, no grammar page; the match is a C11 heredoc of hook tests
  - lean-tests-recorded-git 2026-12-13: not exercised, probe matched nothing
  - lean-tests-shard-load 2026-12-14: not exercised, no page under `docs/grammar/` was edited; the probe matched only a doc comment naming `lint:ageben`
  - token-report-story-sessions 2026-12-14: not exercised, probe matched nothing
  - story-effort-required 2026-12-14: not exercised, probe matched nothing
  - urgent-follow-ups 2026-12-15: not exercised, probe matched nothing
  - hygiene-untangle-interpret 2026-12-15: not exercised, probe matched nothing
  - rulings-clause 2026-12-15: helped, the P1 owner and leaf C1 ran `lint:ageben` on their pages before their scoped verify, and P3 ran its page lints before its first scoped verify (call 76); each grammar cluster needed at most 2 scoped verifies
  - hygiene-dedupe-tooling 2026-12-15: not exercised, probe matched nothing
  - story-model 2026-12-15: not exercised, probe matched nothing
  - decision-records 2026-12-15: not exercised, probe matched nothing
  - rulings-roles-intention 2026-12-15: helped, P1 and the worker ran `lint:ageben` with `grammar-rows --prose` before their scoped verify; one scoped verify per grammar cluster passed the page checks

### OPT-079 lint-fallbacks warning says which keys are drops

- **Tier:** unattended
- **Applied:** 2026-12-12, `4119f39c1`, `tips-from_fail-loudly-find-realize.md` #2
- **Cause:** leaves that removed fallbacks saw their scoped verify fail `lint fallbacks` with one key per file and rule, and spent several verify-log reads and greps per leaf telling the drops (which the owner lowers after the merge) apart from a rise, though the brief called such drops expected
- **Change:** `scripts/hooks/procedure-at-edit.mjs` (a `lint-fallbacks` path warning on an edit of a path `scripts/lint-fallbacks-baseline.json` lists: drops end `lower the baseline with …`, a rise ends `fix the new one …`, and one grep of `verify --last` tells them apart), `scripts/hooks/procedure-at-edit.test.ts`
- **Expected:** about 65k weighted tokens per run whose leaves remove fallbacks
- **Watch:** workers whose scoped verify failed `lint fallbacks` on drops only: whether they check it with one `grep 'fix the new one'` and move on, or still read and grep the verify log several times
- **Harm:** a leaf that runs `--write-baseline` in its worktree, or takes a rise for a drop and reports a pass on it
- **Probe:** `worker: bash /hits, baseline|fix the new one|verify -- --last/`
- **Status:** reverted 37625a738 2026-12-12: the fallbacks baseline it read is retired, so no edit sees a drop to tell from a rise
- **Runs:**

### OPT-080 english-helper-recall warning says how long a run takes

- **Tier:** unattended
- **Applied:** 2026-12-12, `ef7f3415c`, `tips-from_fail-loudly-find-realize.md` #3
- **Cause:** a worker ran the recall check under `timeout 265`, since its rules cap a wait at 270 s, and a run takes 6 to 12 minutes, so it was killed, its empty result read, and the run started over in the background, on the run's slowest leaf
- **Change:** `scripts/hooks/procedure-at-edit.mjs` (an `english-helper-recall` warning on edits under `src/english-helper/` and `scripts/english-helper-` and on `npm run english-helper-recall`: start a run in the background, wait for a `--check` with `--wait`, and leave `--check` to the phase owner in a unit worktree), `scripts/hooks/procedure-at-edit.test.ts`
- **Expected:** about 57k weighted tokens and 4.5 critical-path minutes per run whose leaf runs the recall script
- **Watch:** sessions and workers that run `english-helper-recall`: whether they start it in the background at once and wait with `--wait` or polls of at most 270 s, rather than under a short `timeout`; and whether a unit worktree runs `--check` its prompt did not ask for
- **Harm:** a worker that ends its turn while its background recall run still runs, or a needed check skipped because the warning said to leave it to the owner
- **Probe:** `bash /english-helper-recall/`
- **Status:** dormant (was trial)
- **Runs:**
  - lean-tests-mock-clock 2026-12-12: not exercised, probe matched nothing
  - simplify-speech-spans-replies 2026-12-12: not exercised, probe matched nothing
  - lean-tests-trim-workflow 2026-12-13: not exercised, probe matched nothing
  - lean-tests-recorded-git 2026-12-13: not exercised, probe matched nothing
  - lean-tests-shard-load 2026-12-14: not exercised, probe matched nothing
  - token-report-story-sessions 2026-12-14: not exercised, probe matched nothing
  - story-effort-required 2026-12-14: not exercised, probe matched nothing
  - urgent-follow-ups 2026-12-15: not exercised, probe matched nothing
  - hygiene-untangle-interpret 2026-12-15: not exercised, probe matched nothing
  - rulings-clause 2026-12-15: not exercised, probe matched nothing
  - hygiene-dedupe-tooling 2026-12-15: not exercised, probe matched nothing
  - story-model 2026-12-15: not exercised, probe matched nothing
  - decision-records 2026-12-15: not exercised, probe matched nothing
  - rulings-roles-intention 2026-12-15: not exercised, probe matched nothing
  - hygiene-eslint-code 2026-12-15: not exercised, probe matched nothing
  - agent-decision-ledger 2026-12-15: not exercised, probe matched nothing
  - hygiene-untangle-parse 2026-12-15: not exercised, probe matched nothing
  - lean-tests-trim-engine 2026-12-15: not exercised, probe matched nothing
  - lean-tests-trim-language 2026-12-15: not exercised, probe matched nothing
  - hygiene-dedupe-engine 2026-12-15: not exercised, probe matched nothing
  - rulings-speech-dependents 2026-12-16: not exercised, probe matched nothing
  - rulings-numbers 2026-12-16: not exercised, probe matched nothing
  - rulings-comparatives-relations 2026-12-16: not exercised, probe matched nothing
  - rulings-stand-ins 2026-12-16: not exercised, probe matched nothing
  - rulings-predication-questions 2026-12-16: not exercised, probe matched nothing
  - rulings-numbers-special-values 2026-12-16: not exercised, probe matched nothing
  - rulings-close-tables-refactor 2026-12-16: not exercised, probe matched nothing
  - rulings-pages-and-data 2026-12-17: not exercised, probe matched nothing
  - gap-classes-member-claims 2026-12-17: not exercised, probe matched nothing
  - prose-in-step-judge-intermediate-1 2026-12-17: not exercised, probe matched nothing
  - runner-ui-done-panel 2026-12-18: not exercised, probe matched nothing
  - verify-changed-owner-gaps 2026-12-18: not exercised, probe matched nothing
  - grammar-follow-ups-2026-12-17 2026-12-18: not exercised, probe matched nothing
  - forms-word-drill 2026-12-19: not exercised, probe matched nothing
  - forms-role-letters 2026-12-19: not exercised, probe matched nothing
  - focus-epic 2026-12-19: not exercised, probe matched nothing
  - runner-idle-and-pause 2026-12-19: not exercised, probe matched nothing

### OPT-081 Read a crashed phase's uncommitted edits before running them

- **Tier:** unattended
- **Applied:** 2026-12-12, `c2642d383`, `tips-from_lean-tests-mock-clock.md` #2
- **Cause:** the session build that took over from a crashed phase owner ran the owner's uncommitted test, whose child process imported the test file and multiplied until the machine ran out of memory, twice more (calls 10 and 19), without first reading what its children import
- **Change:** `docs/meta/procedures/conducting.md` (`#resuming`: uncommitted edits a phase left with no report were never checked; read a test among them, and the source of any process it starts, before running it)
- **Expected:** about 30 critical-path minutes and 400k weighted tokens per run that resumes after a crash with an uncommitted test
- **Watch:** phase owners and sessions that resume after a phase ended with no report and left uncommitted edits: whether they read a test among them and what its child processes import before running it
- **Harm:** a resume that rereads every uncommitted file of a phase that ended cleanly, or stalls on the reading before its first check
- **Probe:** `report /crash/i`
- **Status:** dormant (was trial)
- **Runs:**
  - simplify-speech-spans-replies 2026-12-12: not exercised, probe matched nothing
  - lean-tests-trim-workflow 2026-12-13: not exercised, probe matched nothing
  - lean-tests-recorded-git 2026-12-13: not exercised, probe matched nothing
  - lean-tests-shard-load 2026-12-14: not exercised, probe matched nothing
  - token-report-story-sessions 2026-12-14: not exercised, probe matched nothing
  - story-effort-required 2026-12-14: not exercised, probe matched nothing
  - urgent-follow-ups 2026-12-15: not exercised, probe matched nothing
  - hygiene-untangle-interpret 2026-12-15: not exercised, probe matched nothing
  - rulings-clause 2026-12-15: not exercised, probe matched nothing
  - hygiene-dedupe-tooling 2026-12-15: not exercised, probe matched nothing
  - story-model 2026-12-15: not exercised, probe matched nothing
  - decision-records 2026-12-15: not exercised, probe matched nothing
  - rulings-roles-intention 2026-12-15: not exercised, probe matched nothing
  - hygiene-eslint-code 2026-12-15: not exercised, probe matched nothing
  - agent-decision-ledger 2026-12-15: not exercised, probe matched nothing
  - hygiene-untangle-parse 2026-12-15: not exercised, probe matched nothing
  - lean-tests-trim-engine 2026-12-15: not exercised, probe matched nothing
  - lean-tests-trim-language 2026-12-15: not exercised, probe matched nothing
  - hygiene-dedupe-engine 2026-12-15: not exercised, probe matched nothing
  - rulings-speech-dependents 2026-12-16: not exercised, probe matched nothing
  - rulings-numbers 2026-12-16: not exercised, probe matched nothing
  - rulings-comparatives-relations 2026-12-16: not exercised, probe matched nothing
  - rulings-stand-ins 2026-12-16: not exercised, probe matched nothing
  - rulings-predication-questions 2026-12-16: not exercised, probe matched nothing
  - rulings-numbers-special-values 2026-12-16: not exercised, probe matched nothing
  - rulings-close-tables-refactor 2026-12-16: not exercised, probe matched nothing
  - rulings-pages-and-data 2026-12-17: not exercised, probe matched nothing
  - gap-classes-member-claims 2026-12-17: not exercised, probe matched nothing
  - prose-in-step-judge-intermediate-1 2026-12-17: not exercised, probe matched nothing
  - runner-ui-done-panel 2026-12-18: not exercised, probe matched nothing
  - verify-changed-owner-gaps 2026-12-18: not exercised, probe matched nothing
  - grammar-follow-ups-2026-12-17 2026-12-18: not exercised, probe matched nothing
  - forms-word-drill 2026-12-19: not exercised, probe matched nothing
  - forms-role-letters 2026-12-19: not exercised, probe matched nothing
  - focus-epic 2026-12-19: not exercised, probe matched nothing
  - runner-idle-and-pause 2026-12-19: not exercised, probe matched nothing

### OPT-082 test-times names the main checkout's times and reads them with --dir

- **Tier:** unattended
- **Applied:** 2026-12-12, `3cc30646e`, `tips-from_lean-tests-mock-clock.md` #4
- **Cause:** `verify --baseline --reuse` reused main's full run, so the run worktree had no `tmp/logs/test-times-*.json`; `test-times --areas` exited with *no full npm test has run*, and the phase owner searched `tmp/` and copied main's files across (P1 calls 29 to 32, about 65k)
- **Change:** `scripts/test-times.ts` (in a worktree with no times, the exit-1 message names the main checkout's newest `test-times-*.json` and the command to read them; a `--dir PATH` flag reads the times from PATH)
- **Expected:** about 50k weighted tokens per run whose worktree reused a baseline and then reads test times
- **Watch:** sessions and owners in a worktree whose `test-times` found no times: whether they rerun it with `--dir` at once, rather than `find` over `tmp/` or copying main's files
- **Harm:** a `--dir` read of stale times from the main checkout taken as the branch's own, such as a `--write` from them that moves rows the branch's tests never ran
- **Probe:** `bash /find .*test-times|cp .*test-times-\*\.json|test-times .*--dir/`
- **Status:** dormant (was trial)
- **Runs:**
  - simplify-speech-spans-replies 2026-12-12: not exercised, probe matched nothing
  - lean-tests-trim-workflow 2026-12-13: helped, P1 read main's times with `test-times -- --dir` (call 16) when its worktree had none, with no `find` or copy; calls 19 to 22 (54k) then looked for the base's own times, which the snapshot baseline does not keep
  - lean-tests-recorded-git 2026-12-13: not exercised, probe matched nothing
  - lean-tests-shard-load 2026-12-14: helped, the session's first `test-times` run that found no times (call 54) was followed at once by a `--dir` rerun (call 56), with no `find` or copy after it; the `find /` at call 44 came before any `test-times` run
  - token-report-story-sessions 2026-12-14: not exercised, probe matched nothing
  - story-effort-required 2026-12-14: not exercised, probe matched nothing
  - urgent-follow-ups 2026-12-15: not exercised, probe matched nothing
  - hygiene-untangle-interpret 2026-12-15: not exercised, probe matched nothing
  - rulings-clause 2026-12-15: not exercised, probe matched nothing
  - hygiene-dedupe-tooling 2026-12-15: not exercised, probe matched nothing
  - story-model 2026-12-15: not exercised, probe matched nothing
  - decision-records 2026-12-15: not exercised, probe matched nothing
  - rulings-roles-intention 2026-12-15: not exercised, probe matched nothing
  - hygiene-eslint-code 2026-12-15: not exercised, probe matched nothing
  - agent-decision-ledger 2026-12-15: not exercised, probe matched nothing
  - hygiene-untangle-parse 2026-12-15: not exercised, probe matched nothing
  - lean-tests-trim-engine 2026-12-15: not exercised, probe matched nothing
  - lean-tests-trim-language 2026-12-15: not exercised, probe matched nothing
  - hygiene-dedupe-engine 2026-12-15: not exercised, probe matched nothing
  - rulings-speech-dependents 2026-12-16: not exercised, probe matched nothing
  - rulings-numbers 2026-12-16: not exercised, probe matched nothing
  - rulings-comparatives-relations 2026-12-16: not exercised, probe matched nothing
  - rulings-stand-ins 2026-12-16: not exercised, probe matched nothing
  - rulings-predication-questions 2026-12-16: not exercised, probe matched nothing
  - rulings-numbers-special-values 2026-12-16: not exercised, probe matched nothing
  - rulings-close-tables-refactor 2026-12-16: not exercised, probe matched nothing
  - rulings-pages-and-data 2026-12-17: not exercised, probe matched nothing
  - gap-classes-member-claims 2026-12-17: not exercised, probe matched nothing
  - prose-in-step-judge-intermediate-1 2026-12-17: not exercised, probe matched nothing
  - runner-ui-done-panel 2026-12-18: not exercised, probe matched nothing
  - verify-changed-owner-gaps 2026-12-18: not exercised, probe matched nothing
  - grammar-follow-ups-2026-12-17 2026-12-18: not exercised, probe matched nothing
  - forms-word-drill 2026-12-19: not exercised, probe matched nothing
  - forms-role-letters 2026-12-19: not exercised, probe matched nothing
  - focus-epic 2026-12-19: not exercised, probe matched nothing
  - runner-idle-and-pause 2026-12-19: not exercised, probe matched nothing

### OPT-083 A memory guard stops a test run or build that runs away

- **Tier:** user-applied
- **Applied:** 2026-12-12, `64310cb73`, `tips-from_lean-tests-mock-clock.md` sketch 1
- **Cause:** a test's child process imported its test file and multiplied until the machine ran out of memory, three times; the children were detached, and nothing watched the job as a whole
- **Change:** `scripts/lib/mem-guard.mjs` (a detached guard for each job, started by `scripts/test.mjs`, `scripts/build.mjs`, `scripts/verify.ts` and `scripts/engine-diff.ts`; it stops every process of a job with over 250 processes, over 60% of the machine's memory, or 1 GB or more on a machine under 8% available, and reports on stderr and in `tmp/logs/mem-guard.log`), `scripts/lint-test-children.ts` (a lint against the cause: nothing imports a test file, and no test file takes its own path), `.devcontainer/post-start.sh` (earlyoom, for a runaway outside a guarded job)
- **Expected:** about 45 critical-path minutes and 0.7M weighted tokens per runaway, which ends as a failed run in seconds, not a machine crash
- **Watch:** runs with a `mem-guard: stopped` report: whether the job it stopped was a runaway, and whether the session read the report's common commands and fixed the cause before running the job again
- **Harm:** a guard that stops a healthy full build or verify (about 90 processes, 12.5 GB), or a session that answers a stop by raising a limit or setting `MEM_GUARD=0`
- **Probe:** `report /mem-guard|crash|out of memory/i` or `bash /MEM_GUARD/`
- **Status:** dormant (was trial)
- **Runs:**
  - simplify-speech-spans-replies 2026-12-12: not exercised, probe matched nothing
  - lean-tests-trim-workflow 2026-12-13: not exercised, probe matched nothing
  - lean-tests-recorded-git 2026-12-13: not exercised, probe matched nothing
  - lean-tests-shard-load 2026-12-14: not exercised, probe matched nothing
  - token-report-story-sessions 2026-12-14: not exercised, probe matched nothing
  - story-effort-required 2026-12-14: not exercised, probe matched nothing
  - urgent-follow-ups 2026-12-15: not exercised, probe matched nothing
  - hygiene-untangle-interpret 2026-12-15: not exercised, probe matched nothing
  - rulings-clause 2026-12-15: not exercised, probe matched nothing
  - hygiene-dedupe-tooling 2026-12-15: not exercised, probe matched nothing
  - story-model 2026-12-15: not exercised, probe matched nothing
  - decision-records 2026-12-15: not exercised, probe matched nothing
  - rulings-roles-intention 2026-12-15: not exercised, probe matched nothing
  - hygiene-eslint-code 2026-12-15: not exercised, probe matched nothing
  - agent-decision-ledger 2026-12-15: not exercised, probe matched nothing
  - hygiene-untangle-parse 2026-12-15: not exercised, probe matched nothing
  - lean-tests-trim-engine 2026-12-15: not exercised, probe matched nothing
  - lean-tests-trim-language 2026-12-15: not exercised, probe matched nothing
  - hygiene-dedupe-engine 2026-12-15: not exercised, probe matched nothing
  - rulings-speech-dependents 2026-12-16: not exercised, probe matched nothing
  - rulings-numbers 2026-12-16: not exercised, probe matched nothing
  - rulings-comparatives-relations 2026-12-16: not exercised, probe matched nothing
  - rulings-stand-ins 2026-12-16: not exercised, probe matched nothing
  - rulings-predication-questions 2026-12-16: not exercised, probe matched nothing
  - rulings-numbers-special-values 2026-12-16: not exercised, probe matched nothing
  - rulings-close-tables-refactor 2026-12-16: not exercised, probe matched nothing
  - rulings-pages-and-data 2026-12-17: not exercised, probe matched nothing
  - gap-classes-member-claims 2026-12-17: not exercised, probe matched nothing
  - prose-in-step-judge-intermediate-1 2026-12-17: not exercised, probe matched nothing
  - runner-ui-done-panel 2026-12-18: not exercised, probe matched nothing
  - verify-changed-owner-gaps 2026-12-18: not exercised, probe matched nothing
  - grammar-follow-ups-2026-12-17 2026-12-18: not exercised, probe matched nothing
  - forms-word-drill 2026-12-19: not exercised, probe matched nothing
  - forms-role-letters 2026-12-19: not exercised, probe matched nothing
  - focus-epic 2026-12-19: not exercised, probe matched nothing
  - runner-idle-and-pause 2026-12-19: not exercised, probe matched nothing

### OPT-084 unit-worktree list --overlap names the units a rebase would conflict

- **Tier:** unattended
- **Applied:** 2026-12-13, `38211b6b9`, `tips-from_lean-tests-trim-workflow.md` #3 (sketch 3a)
- **Cause:** after rebasing a story's branch onto `main`, the session checked each unit's files against main's changes with a hand-written loop whose unquoted `$f` zsh passes as one argument, so every unit read as clear; five resumed leaves later came back only to settle cherry-pick conflicts (about 1.85M weighted tokens)
- **Change:** `scripts/unit-worktree.ts` (`list --overlap` adds each unit's commits behind the current branch since its fork point and the files both change, committed or not, one indented line each), `scripts/unit-worktree.test.ts`
- **Expected:** about 1.6M weighted tokens and 4 critical-path minutes per run whose branch moves on under its units, once owners rebase the overlapping units before resuming their leaves
- **Watch:** owners and sessions that rebase a story's branch while units are open: whether they run `unit-worktree -- list --overlap` rather than a hand-written diff loop, and whether a unit it reported clear still stopped `merge` at a conflict
- **Harm:** a unit `list --overlap` reported with no overlapping files whose merge stopped at a conflict, or an owner that took a clear report as leave to skip rebasing a unit that is behind
- **Probe:** `bash /git -C \S*worktrees\S* rebase/` or `bash /unit-worktree -- list --overlap/`
- **Status:** dormant (was trial)
- **Runs:**
  - lean-tests-recorded-git 2026-12-13: not exercised, probe matched nothing
  - lean-tests-shard-load 2026-12-14: not exercised, probe matched nothing
  - token-report-story-sessions 2026-12-14: not exercised, probe matched nothing
  - story-effort-required 2026-12-14: not exercised, probe matched nothing
  - urgent-follow-ups 2026-12-15: not exercised, probe matched nothing
  - hygiene-untangle-interpret 2026-12-15: not exercised, probe matched nothing
  - rulings-clause 2026-12-15: not exercised, probe matched nothing
  - hygiene-dedupe-tooling 2026-12-15: not exercised, probe matched nothing
  - story-model 2026-12-15: not exercised, probe matched nothing
  - decision-records 2026-12-15: not exercised, probe matched nothing
  - rulings-roles-intention 2026-12-15: not exercised, probe matched nothing
  - hygiene-eslint-code 2026-12-15: not exercised, probe matched nothing
  - agent-decision-ledger 2026-12-15: not exercised, probe matched nothing
  - hygiene-untangle-parse 2026-12-15: not exercised, probe matched nothing
  - lean-tests-trim-engine 2026-12-15: not exercised, probe matched nothing
  - lean-tests-trim-language 2026-12-15: not exercised, probe matched nothing
  - hygiene-dedupe-engine 2026-12-15: not exercised, probe matched nothing
  - rulings-speech-dependents 2026-12-16: not exercised, probe matched nothing
  - rulings-numbers 2026-12-16: not exercised, probe matched nothing
  - rulings-comparatives-relations 2026-12-16: not exercised, probe matched nothing
  - rulings-stand-ins 2026-12-16: not exercised, probe matched nothing
  - rulings-predication-questions 2026-12-16: not exercised, probe matched nothing
  - rulings-numbers-special-values 2026-12-16: not exercised, probe matched nothing
  - rulings-close-tables-refactor 2026-12-16: not exercised, probe matched nothing
  - rulings-pages-and-data 2026-12-17: not exercised, probe matched nothing
  - gap-classes-member-claims 2026-12-17: not exercised, probe matched nothing
  - prose-in-step-judge-intermediate-1 2026-12-17: not exercised, probe matched nothing
  - runner-ui-done-panel 2026-12-18: not exercised, probe matched nothing
  - verify-changed-owner-gaps 2026-12-18: not exercised, probe matched nothing
  - grammar-follow-ups-2026-12-17 2026-12-18: not exercised, probe matched nothing
  - forms-word-drill 2026-12-19: not exercised, probe matched nothing
  - forms-role-letters 2026-12-19: not exercised, probe matched nothing
  - focus-epic 2026-12-19: not exercised, probe matched nothing
  - runner-idle-and-pause 2026-12-19: not exercised, probe matched nothing

### OPT-085 Nudge an owner that starts a third test-running leaf

- **Tier:** unattended
- **Applied:** 2026-12-15, `d6babb1b7`, `tips-from_lean-tests-trim-workflow.md` #2 (sketch 2), promoted by `tips-from_urgent-follow-ups.md`
- **Cause:** a phase owner started eight test-running worker leaves in one message; their scoped verifies ran over 5 minutes each and the container crashed, costing about 1.5M weighted tokens to resume and a 15.8-hour outage; the *two at a time* rule (`planning.md#the-unit-cap`, 12cadc8e8) landed after the crash
- **Change:** `scripts/hooks/nudge-leaf-cap.mjs` (an advisory `PreToolUse` hook on `Agent`: when a background `worker` launch finds two earlier background `worker` launches in the transcript with no completion notice, it adds context naming the *two at a time* rule; it never denies, fires once per agent, and logs the fire as `nudge-leaf-cap`), `.claude/settings.json`; retargeted by `test-run-slots.md`: named test runs now share `TEST_SLOTS` test slots (`scripts/lib/heavy-lock.mjs`), the *two at a time* rule is gone, and the hook fires at a background `worker` launch while the leaf cap (`npm run -s unit-cap`) of others still run
- **Expected:** about 1.5M weighted tokens and the outage per run whose owner would otherwise start more test-running leaves than the cap
- **Watch:** phase owners and sessions that start a background `worker` while the leaf cap of others still run: whether the nudge fired, and whether the machine ran short of memory
- **Harm:** a nudge under the leaf cap, or an owner it makes serialize leaves that could run together
- **Probe:** `agent worker`
- **Status:** dormant (was trial)
- **Runs:**
  - lean-tests-recorded-git 2026-12-13: not exercised, trigger not met: across 23 leaves, never more than two ran at once
  - lean-tests-shard-load 2026-12-14: not exercised, trigger not met: one worker leaf (C3), never more than one at once
  - token-report-story-sessions 2026-12-14: not exercised, trigger not met: two workers (C2, C3), never three at once
  - story-effort-required 2026-12-14: not exercised, each phase ran at most one worker at a time
  - urgent-follow-ups 2026-12-15: promote, P1 started C3a, C3b and C3c in one turn (calls 54 to 56) while C4 still ran; all three ran scoped `npm test` and `verify --changed` at once (13:20 to 13:22, 2.2 to 2.6 min each), and no brief named them short checks run together on purpose; `12cadc8e8` is in the branch
  - hygiene-untangle-interpret 2026-12-15: not exercised, probe matched nothing
  - rulings-clause 2026-12-15: not exercised, only one `worker` ran (P1 leaf C1)
  - hygiene-dedupe-tooling 2026-12-15: not exercised, probe matched nothing
  - story-model 2026-12-15: not exercised, probe matched nothing
  - decision-records 2026-12-15: not exercised, at most two workers ran at once (C2 with C3, C5 with C4); no nudge fired
  - rulings-roles-intention 2026-12-15: not exercised, one worker in the whole run
  - hygiene-eslint-code 2026-12-15: not exercised, probe matched nothing
  - agent-decision-ledger 2026-12-15: no effect, the owner started 3 test-running workers in one message (6dc7149a calls 33 to 35) and no nudge fired; the heavy lock wait was 0.0 min over 2 runs
  - hygiene-untangle-parse 2026-12-15: not exercised, probe matched nothing
  - lean-tests-trim-engine 2026-12-15: not exercised, the owner never started a third worker while two ran (two at a time over 11 leaves)
  - lean-tests-trim-language 2026-12-15: not exercised, the owner never started a third worker while two ran (two at a time over 9 workers)
  - hygiene-dedupe-engine 2026-12-15: not exercised, probe matched nothing
  - rulings-speech-dependents 2026-12-16: not exercised, probe matched nothing
  - rulings-numbers 2026-12-16: not exercised, probe matched nothing
  - rulings-comparatives-relations 2026-12-16: not exercised, probe matched nothing
  - rulings-stand-ins 2026-12-16: not exercised, probe matched nothing
  - rulings-predication-questions 2026-12-16: not exercised, probe matched nothing
  - rulings-numbers-special-values 2026-12-16: not exercised, probe matched nothing
  - rulings-close-tables-refactor 2026-12-16: not exercised, probe matched nothing
  - rulings-pages-and-data 2026-12-17: not exercised, probe matched nothing
  - gap-classes-member-claims 2026-12-17: not exercised, probe matched nothing
  - prose-in-step-judge-intermediate-1 2026-12-17: not exercised, the owners started 8 leaves at a leaf cap of 8, and then 3 and 1 after the earlier wave ended; no start went past the cap
  - runner-ui-done-panel 2026-12-18: not exercised, the owner never ran more than two leaves at once (C1 and C2, then C3) under a leaf cap of 8
  - verify-changed-owner-gaps 2026-12-18: not exercised, probe matched nothing
  - grammar-follow-ups-2026-12-17 2026-12-18: not exercised, P1 started 8 leaves at a leaf cap of 8; no nudge, and no memory shortfall
  - forms-word-drill 2026-12-19: not exercised, probe matched nothing
  - forms-role-letters 2026-12-19: not exercised, probe matched nothing
  - focus-epic 2026-12-19: not exercised, probe matched nothing
  - runner-idle-and-pause 2026-12-19: not exercised, P1 started its three leaves in one wave within the cap; no nudge, no memory shortage

### OPT-086 A trim has no count target, and merging tests never lowers the count

- **Tier:** user-applied
- **Applied:** 2026-12-13, `63d250363`, `tips-from_lean-tests-trim-workflow.md` #1 (sketch 1, widened by the user: the target itself is gone)
- **Cause:** the epic's one-third trim target drew the workflow trim's leaves into merging cheap, independent tests into long ones to meet it; every resumed leaf then spent about a third of its run splitting them back, and all eight still landed at 16 to 19% with a file-by-file explanation (about 2.0M weighted tokens, 10 critical-path minutes)
- **Change:** `docs/backlog/epics/lean-tests.md` (`#trimming`: no count is a target, the handoff reports the count), `docs/backlog/stories/lean-tests-trim-engine.md`, `lean-tests-trim-language.md`, `lean-tests-trim-tooling.md` (the one-third bullet removed), `docs/meta/testing.md` (`#lean-tests`: tests share one test only for a costly setup or as a table over one function)
- **Expected:** about 2.0M weighted tokens and 10 critical-path minutes per trim story, with no file-by-file explanation of a short cut
- **Watch:** the remaining trim stories' leaves: whether any merges independent tests into one, and whether any splits a merge back
- **Harm:** a trim that reads each file and cuts little, its handoff's count barely moved while the area still has tests that restate others
- **Probe:** `report /split (\w+ ){0,3}back|merg\w* (\w+ ){0,4}(independent|separate) tests/i`
- **Status:** dormant (was trial)
- **Runs:**
  - lean-tests-recorded-git 2026-12-13: not exercised, probe matched nothing
  - lean-tests-shard-load 2026-12-14: not exercised, probe matched nothing
  - token-report-story-sessions 2026-12-14: not exercised, probe matched nothing
  - story-effort-required 2026-12-14: not exercised, probe matched nothing
  - urgent-follow-ups 2026-12-15: not exercised, probe matched nothing
  - hygiene-untangle-interpret 2026-12-15: not exercised, probe matched nothing
  - rulings-clause 2026-12-15: not exercised, probe matched nothing
  - hygiene-dedupe-tooling 2026-12-15: not exercised, probe matched nothing
  - story-model 2026-12-15: not exercised, probe matched nothing
  - decision-records 2026-12-15: not exercised, probe matched nothing
  - rulings-roles-intention 2026-12-15: not exercised, probe matched nothing
  - hygiene-eslint-code 2026-12-15: not exercised, probe matched nothing
  - agent-decision-ledger 2026-12-15: not exercised, probe matched nothing
  - hygiene-untangle-parse 2026-12-15: not exercised, probe matched nothing
  - lean-tests-trim-engine 2026-12-15: not exercised, probe matched nothing
  - lean-tests-trim-language 2026-12-15: not exercised, probe matched nothing
  - hygiene-dedupe-engine 2026-12-15: not exercised, probe matched nothing
  - rulings-speech-dependents 2026-12-16: not exercised, probe matched nothing
  - rulings-numbers 2026-12-16: not exercised, probe matched nothing
  - rulings-comparatives-relations 2026-12-16: not exercised, probe matched nothing
  - rulings-stand-ins 2026-12-16: not exercised, probe matched nothing
  - rulings-predication-questions 2026-12-16: not exercised, probe matched nothing
  - rulings-numbers-special-values 2026-12-16: not exercised, probe matched nothing
  - rulings-close-tables-refactor 2026-12-16: not exercised, probe matched nothing
  - rulings-pages-and-data 2026-12-17: not exercised, probe matched nothing
  - gap-classes-member-claims 2026-12-17: not exercised, probe matched nothing
  - prose-in-step-judge-intermediate-1 2026-12-17: not exercised, probe matched nothing
  - runner-ui-done-panel 2026-12-18: not exercised, probe matched nothing
  - verify-changed-owner-gaps 2026-12-18: not exercised, probe matched nothing
  - grammar-follow-ups-2026-12-17 2026-12-18: not exercised, probe matched nothing
  - forms-word-drill 2026-12-19: not exercised, probe matched nothing
  - forms-role-letters 2026-12-19: not exercised, probe matched nothing
  - focus-epic 2026-12-19: not exercised, probe matched nothing
  - runner-idle-and-pause 2026-12-19: not exercised, probe matched nothing

### OPT-087 test-times --compare --git counts each side's git starts

- **Tier:** unattended
- **Applied:** 2026-12-13, `4e4a4b1d2`, `tips-from_lean-tests-recorded-git.md` #1
- **Cause:** no tool counted a test file's git starts before and after a conversion to recorded git, so the owner hand-wrote logging `git` wrappers, ran a full `npm test` with process isolation to attribute them (which crashed the container), and 22 of 23 leaves each copied the old file and counted by hand (about 1.1M weighted tokens and 24 critical-path minutes)
- **Change:** `scripts/test-times.ts` (`--git` with `--compare`: a logging `git` first on PATH, its log in `TEST_TIMES_GIT_LOG`), `scripts/lib/test-shards.ts` (`compareLines` adds a `git starts:` line), `scripts/lib/test-shards.test.ts`
- **Expected:** about 35k weighted tokens per test-conversion leaf (one call instead of 2 to 4), and no full suite run to attribute git starts
- **Watch:** sessions and workers that count a test file's git starts before and after a change: whether they run `npm run test-times -- --compare FILE --git`, or still write their own wrapper or `*.oldcount.test.ts` copy
- **Harm:** a `--git` count that differs from the file's real starts (a test that drops PATH), or a leaf that trusts it and misses a start the full run's log finds
- **Probe:** `bash /GIT_LOG_FILE|QLOG_FILE|oldcount\.test/` or `bash /test-times -- --compare .*--git/`
- **Status:** dormant (was trial)
- **Runs:**
  - lean-tests-shard-load 2026-12-14: not exercised, probe matched nothing
  - token-report-story-sessions 2026-12-14: not exercised, probe matched nothing
  - story-effort-required 2026-12-14: not exercised, probe matched nothing
  - urgent-follow-ups 2026-12-15: not exercised, probe matched nothing
  - hygiene-untangle-interpret 2026-12-15: not exercised, probe matched nothing
  - rulings-clause 2026-12-15: not exercised, probe matched nothing
  - hygiene-dedupe-tooling 2026-12-15: not exercised, probe matched nothing
  - story-model 2026-12-15: not exercised, probe matched nothing
  - decision-records 2026-12-15: not exercised, probe matched nothing
  - rulings-roles-intention 2026-12-15: not exercised, probe matched nothing
  - hygiene-eslint-code 2026-12-15: not exercised, probe matched nothing
  - agent-decision-ledger 2026-12-15: not exercised, probe matched nothing
  - hygiene-untangle-parse 2026-12-15: not exercised, probe matched nothing
  - lean-tests-trim-engine 2026-12-15: not exercised, probe matched nothing
  - lean-tests-trim-language 2026-12-15: not exercised, probe matched nothing
  - hygiene-dedupe-engine 2026-12-15: not exercised, probe matched nothing
  - rulings-speech-dependents 2026-12-16: not exercised, probe matched nothing
  - rulings-numbers 2026-12-16: not exercised, probe matched nothing
  - rulings-comparatives-relations 2026-12-16: not exercised, probe matched nothing
  - rulings-stand-ins 2026-12-16: not exercised, probe matched nothing
  - rulings-predication-questions 2026-12-16: not exercised, probe matched nothing
  - rulings-numbers-special-values 2026-12-16: not exercised, probe matched nothing
  - rulings-close-tables-refactor 2026-12-16: not exercised, probe matched nothing
  - rulings-pages-and-data 2026-12-17: not exercised, probe matched nothing
  - gap-classes-member-claims 2026-12-17: not exercised, probe matched nothing
  - prose-in-step-judge-intermediate-1 2026-12-17: not exercised, probe matched nothing
  - runner-ui-done-panel 2026-12-18: not exercised, probe matched nothing
  - verify-changed-owner-gaps 2026-12-18: not exercised, probe matched nothing
  - grammar-follow-ups-2026-12-17 2026-12-18: not exercised, probe matched nothing
  - forms-word-drill 2026-12-19: not exercised, probe matched nothing
  - forms-role-letters 2026-12-19: not exercised, probe matched nothing
  - focus-epic 2026-12-19: not exercised, probe matched nothing
  - runner-idle-and-pause 2026-12-19: not exercised, probe matched nothing

### OPT-088 A worker always ends with the scoped check

- **Tier:** unattended
- **Applied:** 2026-12-13, `8106cd773`, `tips-from_lean-tests-recorded-git.md` #2
- **Cause:** a leaf brief that listed its own lint commands and said *No `verify` or `build`* led every leaf to skip `verify --changed`, so lint and scan errors in new files surfaced only at the owner's final full run and verify (about 670k weighted tokens and 10 critical-path minutes)
- **Change:** `.claude/agents/worker.md` (*Working*: end with `verify --changed` even when the prompt lists other checks; "no verify" means no full verify)
- **Expected:** about 500k weighted tokens and 10 critical-path minutes per run whose leaf briefs list their own checks
- **Watch:** workers whose prompt lists its own checks or says no verify: whether they still end with `npm run verify -- --changed`, and whether the owner's full verify still finds lint or scan errors in leaf files
- **Harm:** workers that run the scoped check against a prompt that names `--changed` itself as skipped, or leaves whose added scoped checks wait long on the heavy lock
- **Probe:** `worker: bash /lint-test-hooks\.ts|lint-fallbacks\.ts|lint-test-git\.ts/`
- **Status:** trial
- **Runs:**
  - lean-tests-shard-load 2026-12-14: not exercised, probe matched nothing
  - token-report-story-sessions 2026-12-14: not exercised, probe matched nothing
  - story-effort-required 2026-12-14: not exercised, probe matched nothing
  - urgent-follow-ups 2026-12-15: not exercised, probe matched nothing
  - hygiene-untangle-interpret 2026-12-15: not exercised, probe matched nothing
  - rulings-clause 2026-12-15: not exercised, probe matched nothing
  - hygiene-dedupe-tooling 2026-12-15: not exercised, probe matched nothing
  - story-model 2026-12-15: not exercised, probe matched nothing
  - decision-records 2026-12-15: not exercised, probe matched nothing
  - rulings-roles-intention 2026-12-15: not exercised, probe matched nothing
  - hygiene-eslint-code 2026-12-15: not exercised, probe matched nothing
  - agent-decision-ledger 2026-12-15: not exercised, probe matched nothing
  - hygiene-untangle-parse 2026-12-15: not exercised, probe matched nothing
  - lean-tests-trim-engine 2026-12-15: not exercised, probe matched nothing
  - lean-tests-trim-language 2026-12-15: not exercised, probe matched nothing
  - hygiene-dedupe-engine 2026-12-15: not exercised, probe matched nothing
  - rulings-speech-dependents 2026-12-16: not exercised, probe matched nothing
  - rulings-numbers 2026-12-16: not exercised, probe matched nothing
  - rulings-comparatives-relations 2026-12-16: not exercised, probe matched nothing
  - rulings-stand-ins 2026-12-16: not exercised, probe matched nothing
  - rulings-predication-questions 2026-12-16: not exercised, probe matched nothing
  - rulings-numbers-special-values 2026-12-16: not exercised, probe matched nothing
  - rulings-close-tables-refactor 2026-12-16: not exercised, probe matched nothing
  - rulings-pages-and-data 2026-12-17: not exercised, probe matched nothing
  - gap-classes-member-claims 2026-12-17: not exercised, probe matched nothing
  - prose-in-step-judge-intermediate-1 2026-12-17: not exercised, probe matched nothing
  - runner-ui-done-panel 2026-12-18: not exercised, probe matched nothing
  - verify-changed-owner-gaps 2026-12-18: not exercised, probe matched nothing
  - grammar-follow-ups-2026-12-17 2026-12-18: not exercised, probe matched nothing
  - forms-word-drill 2026-12-19: not exercised, probe matched nothing
  - forms-role-letters 2026-12-19: not exercised, probe matched nothing
  - focus-epic 2026-12-19: not exercised, probe matched nothing
  - runner-idle-and-pause 2026-12-19: helped, all three P1 workers (C1, C3, C4) ended with `verify --changed`, and P1's full verify (call 74) found nothing in their files

### OPT-089 unit-worktree counts a unit's commits from its fork

- **Tier:** user-applied
- **Applied:** 2026-12-13, `053860446`, `tips-from_lean-tests-recorded-git.md` #4
- **Cause:** after the story's branch was rebased onto `main`, `unit-worktree merge` picked a leaf's copies of story commits whose rebase changed their patch, and conflicted; `remove` refused without `--force` for the same reason (about 160k weighted tokens and 3 critical-path minutes)
- **Change:** `scripts/unit-worktree.ts` (`merge`, `remove` and `list` take a unit's commits since the fork its `unit-fork.json` names, less those whose change the branch holds), `scripts/unit-worktree.test.ts`, `scripts/lib/git-scenes/unit-worktree.ts`
- **Expected:** about 160k weighted tokens and 3 critical-path minutes per run that rebases its branch while leaves are open
- **Watch:** owners that merge a leaf after rebasing the story's branch: whether `unit-worktree merge` picks only the leaf's commits, with no `cherry-pick --abort` and no hand-made cherry-pick
- **Harm:** a leaf commit left unpicked (one made before the fork that the branch lacks), or `remove` dropping a unit whose branch held work nobody merged
- **Probe:** `bash /cherry-pick --abort/` or `bash /unit-worktree -- remove .*--force/`
- **Status:** trial
- **Runs:**
  - lean-tests-shard-load 2026-12-14: not exercised, probe matched nothing
  - token-report-story-sessions 2026-12-14: not exercised, probe matched nothing
  - story-effort-required 2026-12-14: not exercised, probe matched nothing
  - urgent-follow-ups 2026-12-15: not exercised, probe matched nothing
  - hygiene-untangle-interpret 2026-12-15: not exercised, probe matched nothing
  - rulings-clause 2026-12-15: not exercised, probe matched nothing
  - hygiene-dedupe-tooling 2026-12-15: not exercised, probe matched nothing
  - story-model 2026-12-15: not exercised, probe matched nothing
  - decision-records 2026-12-15: not exercised, probe matched nothing
  - rulings-roles-intention 2026-12-15: not exercised, probe matched nothing
  - hygiene-eslint-code 2026-12-15: not exercised, probe matched nothing
  - agent-decision-ledger 2026-12-15: not exercised, probe matched nothing
  - hygiene-untangle-parse 2026-12-15: not exercised, probe matched nothing
  - lean-tests-trim-engine 2026-12-15: not exercised, probe matched nothing
  - lean-tests-trim-language 2026-12-15: not exercised, probe matched nothing
  - hygiene-dedupe-engine 2026-12-15: not exercised, probe matched nothing
  - rulings-speech-dependents 2026-12-16: not exercised, probe matched nothing
  - rulings-numbers 2026-12-16: not exercised, probe matched nothing
  - rulings-comparatives-relations 2026-12-16: not exercised, probe matched nothing
  - rulings-stand-ins 2026-12-16: not exercised, probe matched nothing
  - rulings-predication-questions 2026-12-16: not exercised, probe matched nothing
  - rulings-numbers-special-values 2026-12-16: not exercised, probe matched nothing
  - rulings-close-tables-refactor 2026-12-16: not exercised, probe matched nothing
  - rulings-pages-and-data 2026-12-17: not exercised, probe matched nothing
  - gap-classes-member-claims 2026-12-17: not exercised, probe matched nothing
  - prose-in-step-judge-intermediate-1 2026-12-17: helped, `unit-worktree merge` picked one commit for each leaf in both owners' merges with no `cherry-pick --abort` (C11g's import conflict in `read.ts` was resolved and continued); `remove` then wrongly refused C11e (see the follow-up), and the owner checked HEAD by grep before `--force`
  - runner-ui-done-panel 2026-12-18: not exercised, probe matched nothing
  - verify-changed-owner-gaps 2026-12-18: not exercised, probe matched nothing
  - grammar-follow-ups-2026-12-17 2026-12-18: not exercised, probe matched nothing
  - forms-word-drill 2026-12-19: not exercised, probe matched nothing
  - forms-role-letters 2026-12-19: not exercised, probe matched nothing
  - focus-epic 2026-12-19: not exercised, probe matched nothing
  - runner-idle-and-pause 2026-12-19: not exercised, probe matched nothing

### OPT-090 Predict shard seconds before a full run after a packer change

- **Tier:** unattended
- **Applied:** 2026-12-14, `bd710f8f6`, `tips-from_lean-tests-shard-load.md` #1
- **Cause:** a packer change in `scripts/lib/test-shards.ts` was judged by a full `TEST_BUDGETS=1` verify, which made the slowest shard worse, because the `test-times` preview summed test-seconds only and could not show the load imbalance; the rework ran at high context with a second full verify (about 300k weighted tokens and 4 critical-path minutes)
- **Change:** `scripts/test-times.ts` (the bare preview adds `predicted seconds per shard`, test-seconds plus each shared shard's load per file of its kind), `scripts/hooks/procedure-at-edit.mjs` (path warning `test-shards` on `scripts/lib/test-shards.ts` and `scripts/test.mjs`), `scripts/hooks/procedure-at-edit.test.ts`
- **Expected:** about 300k weighted tokens and 4 critical-path minutes per run that changes how the packer weighs or splits files
- **Watch:** sessions and workers that edit `scripts/lib/test-shards.ts` or `scripts/test.mjs`: whether they run `npm run -s test-times` and compare its `predicted seconds per shard` with `--shards` wall seconds before a full run, and whether a full run after a packer change still makes the slowest shard worse
- **Harm:** a prediction far from the next full run's shard wall seconds that sent a session the wrong way, or extra preview runs with no full run saved
- **Probe:** `edit scripts/lib/test-shards.ts` or `edit scripts/test.mjs`
- **Status:** dormant (was trial)
- **Runs:**
  - token-report-story-sessions 2026-12-14: not exercised, probe matched nothing
  - story-effort-required 2026-12-14: not exercised, probe matched nothing
  - urgent-follow-ups 2026-12-15: not exercised, probe matched nothing
  - hygiene-untangle-interpret 2026-12-15: not exercised, probe matched nothing
  - rulings-clause 2026-12-15: not exercised, the only `scripts/test.mjs` edit (P2 gate fix) changed the shards' env, not the packer
  - hygiene-dedupe-tooling 2026-12-15: not exercised, probe matched nothing
  - story-model 2026-12-15: not exercised, probe matched nothing
  - decision-records 2026-12-15: not exercised, probe matched nothing
  - rulings-roles-intention 2026-12-15: not exercised, probe matched nothing
  - hygiene-eslint-code 2026-12-15: not exercised, probe matched nothing
  - agent-decision-ledger 2026-12-15: not exercised, probe matched nothing
  - hygiene-untangle-parse 2026-12-15: not exercised, probe matched nothing
  - lean-tests-trim-engine 2026-12-15: not exercised, probe matched nothing
  - lean-tests-trim-language 2026-12-15: not exercised, probe matched nothing
  - hygiene-dedupe-engine 2026-12-15: not exercised, probe matched nothing
  - rulings-speech-dependents 2026-12-16: not exercised, probe matched nothing
  - rulings-numbers 2026-12-16: not exercised, probe matched nothing
  - rulings-comparatives-relations 2026-12-16: not exercised, probe matched nothing
  - rulings-stand-ins 2026-12-16: not exercised, probe matched nothing
  - rulings-predication-questions 2026-12-16: not exercised, probe matched nothing
  - rulings-numbers-special-values 2026-12-16: not exercised, probe matched nothing
  - rulings-close-tables-refactor 2026-12-16: not exercised, probe matched nothing
  - rulings-pages-and-data 2026-12-17: not exercised, probe matched nothing
  - gap-classes-member-claims 2026-12-17: not exercised, probe matched nothing
  - prose-in-step-judge-intermediate-1 2026-12-17: not exercised, probe matched nothing
  - runner-ui-done-panel 2026-12-18: not exercised, probe matched nothing
  - verify-changed-owner-gaps 2026-12-18: not exercised, probe matched nothing
  - grammar-follow-ups-2026-12-17 2026-12-18: not exercised, probe matched nothing
  - forms-word-drill 2026-12-19: not exercised, probe matched nothing
  - forms-role-letters 2026-12-19: not exercised, probe matched nothing
  - focus-epic 2026-12-19: not exercised, probe matched nothing
  - runner-idle-and-pause 2026-12-19: not exercised, probe matched nothing

### OPT-091 A leaf may edit every file on the paths it is to change

- **Tier:** unattended
- **Applied:** 2026-12-14, `8c9124197`, `tips-from_lean-tests-shard-load.md` #2
- **Cause:** a leaf's brief listed import chains to cut but fenced off `src/parse/`, which most of them ran through; the leaf reported 6 cuts blocked and the session made them itself at about twice the leaf's context (about 250k weighted tokens)
- **Change:** `.claude/agents/phase-owner.md` (*Hand off leaves*: a leaf's brief lets it edit every file on its paths, or the owner changes a fenced file before starting the leaf)
- **Expected:** about 250k weighted tokens per run whose leaf cuts or changes a chain of files
- **Watch:** owners and sessions that hand a leaf a chain of files to change: whether the brief lists every file on those paths, or the owner changes a fenced one first, and whether the leaf still reports work blocked behind a file its brief kept out
- **Harm:** a leaf that edits files another cluster or leaf owns and conflicts at the merge, or an owner that grows its own context doing cuts before each leaf
- **Probe:** `agent worker`
- **Status:** kept
- **Runs:**
  - token-report-story-sessions 2026-12-14: no effect, C2's brief kept out `token-report-retro.test.ts`, which its step 2 broke and which its own checks ran, and told it to "touch no other file"; the leaf reported it and the owner fixed it (call 61, about 30k)
  - story-effort-required 2026-12-14: helped, the C6 brief named both `backlog-refine.ts` and its git scene, the leaf edited both, and neither leaf (C1, C6) reported work blocked behind a file its brief kept out
  - urgent-follow-ups 2026-12-15: helped, each brief named the leaf's code, test and git-scene files (C3b's 8); no leaf reported work blocked behind a file its brief kept out, and the merge of the 4 leaves had no conflict

### OPT-092 verify --changed fails on a clean tree

- **Tier:** user-applied
- **Applied:** 2026-12-14, `dfb0b2aaf`, the user, in the session build of `hygiene-no-unused-locals`
- **Cause:** OPT-070's note under a PASS still let a clean-tree `verify --changed` exit 0 after about a minute of jobs; in `hygiene-no-unused-locals` the session ran it as the Definition of Done's last check after committing everything, and it passed having checked nothing
- **Change:** `scripts/verify.ts` (`runChanged`: with no uncommitted path and no `--since`, it prints `cleanTreeLine` and exits 1 before any job; the help for `--changed`), `scripts/lib/verify.ts` (`cleanTreeLine` is now the FAIL line), `scripts/lib/verify.test.ts`
- **Expected:** about 1 critical-path minute per clean-tree run, and the tokens of a branch taken as green when it was not checked
- **Watch:** sessions whose `verify --changed` ran on a clean tree: whether they follow the FAIL with `verify -- --since main` rather than rerunning `--changed` or reading the FAIL as a broken change
- **Harm:** a script, hook or prompt that runs `verify --changed` after committing and now stops on its exit 1, or a session that commits early to avoid it
- **Probe:** `bash /verify -- --changed/`
- **Status:** kept
- **Runs:**
  - token-report-story-sessions 2026-12-14: not exercised, all 7 `verify --changed` runs (2 in the session, 5 in leaves) had uncommitted work
  - story-effort-required 2026-12-14: not exercised, every `verify --changed` (P1 calls 73 and 93, P2 call 62, P3 call 39, the C6 leaf) ran on a dirty tree
  - urgent-follow-ups 2026-12-15: not exercised, every `verify --changed` (P1 calls 41 and 47; C3a 45, C3b 48, C3c 15 and 19, C4 27) ran on uncommitted work
  - hygiene-untangle-interpret 2026-12-15: not exercised, the owner ran a full `npm run verify` (call 54), not `verify --changed`; the probe matched only a follow-up's text
  - rulings-clause 2026-12-15: not exercised, every `verify --changed` ran on a tree with uncommitted changes
  - hygiene-dedupe-tooling 2026-12-15: not exercised, no `verify -- --changed` command ran; the probe matched only handoff text, and the owner went straight to `--since main` on the committed tree
  - story-model 2026-12-15: not exercised, all three `verify --changed` runs in P1 (calls 30, 53, 62) ran on a tree with uncommitted edits
  - decision-records 2026-12-15: not exercised, every `verify --changed` ran on edited files, with no clean-tree FAIL
  - rulings-roles-intention 2026-12-15: not exercised, every `verify --changed` (session build 105, 176; P1 56, 81; the worker) ran on uncommitted edits
  - hygiene-eslint-code 2026-12-15: not exercised, all 4 `verify --changed` runs (b9723e0c calls 22, 32, 40; 6f7fd2e0 call 17) had uncommitted work
  - agent-decision-ledger 2026-12-15: not exercised, each `verify -- --changed` (owner and leaves C2, C3, C4) ran on an uncommitted tree
  - hygiene-untangle-parse 2026-12-15: not exercised, probe matched nothing
  - lean-tests-trim-engine 2026-12-15: not exercised, each worker's `verify --changed` ran on an edited tree before the owner committed
  - lean-tests-trim-language 2026-12-15: not exercised, every `verify --changed` ran in a leaf worktree with uncommitted edits
  - hygiene-dedupe-engine 2026-12-15: helped, 28ad15d3 call 13 ran `verify --changed` on a clean tree after a passing full verify; it read the FAIL as nothing to check and landed, with no rerun (1 call, ~7k)
  - rulings-speech-dependents 2026-12-16: helped, P1 call 57 ran `verify --changed` after committing and got the clean-tree FAIL; the owner did not rerun it or read it as a broken change, and went on to `engine-diff` and the full verify (calls 58-59)
  - rulings-numbers 2026-12-16: not exercised, each `verify --changed` ran on a dirty tree (P1 call 65, P2 call 49, P3 call 28)
  - rulings-comparatives-relations 2026-12-16: not exercised, each `verify --changed` ran on a dirty tree before its cluster's commit (P1 calls 60 and 62, P2 calls 27 and 76, P3 call 66)
  - rulings-stand-ins 2026-12-16: not exercised, every `verify --changed` (P1 calls 61 and 62, P2 two runs, P3 call 57) ran on uncommitted edits, so none hit the clean-tree FAIL
  - rulings-predication-questions 2026-12-16: not exercised, each of the 9 matched `verify -- --changed` calls ran on uncommitted edits, before its commit
  - rulings-numbers-special-values 2026-12-16: not exercised, no `verify --changed` ran on a clean tree (the style-editor ran it before its commit; the phase-owner matches were text in a handoff)
  - rulings-close-tables-refactor 2026-12-16: not exercised, every `verify --changed` (P1, P2 #41, P3 #65, P4, P6, P3 fix #29) ran with uncommitted changes, none on a clean tree
  - rulings-pages-and-data 2026-12-17: not exercised, no `verify -- --changed` run in the 7 owner sessions met a clean tree (no "nothing uncommitted" line)
  - gap-classes-member-claims 2026-12-17: not exercised, both `verify --changed` runs (P1 calls 42, 44) ran on a dirty tree before the commit (call 51)
  - prose-in-step-judge-intermediate-1 2026-12-17: not exercised, every leaf's `verify --changed` ran on a tree with edits
  - runner-ui-done-panel 2026-12-18: helped, the owner's `verify --changed` right after a commit (call 92) was followed by `verify -- --since main` (call 93), not by another `--changed`; the leaves ran `--changed` before committing

### OPT-093 Main's full-runs line wins over a worktree's stale copy

- **Tier:** unattended
- **Applied:** 2026-12-14, `bcca39081`, `tips-from_token-report-story-sessions.md` #2
- **Cause:** in `token-report-story-sessions` the owner corrected `cli-spec-lint`'s line in the main checkout's `tmp/state/full-runs.jsonl`, but `token-report --story`, run from the run worktree, still named the wrong session: `resolveStory` also reads the checkout's own `tmp/state` lines, and the worktree held a copy of main's file from before the fix; finding and correcting the copy cost about 80k weighted tokens (low to medium confidence)
- **Change:** `scripts/lib/token-report-story.ts` `resolveStory`: read a checkout's own `tmp/state/full-runs.jsonl` lines only when main has no line with the same `run_id` (or read only the lines for the story that checkout runs)
- **Expected:** about 80k weighted tokens per run that corrects another story's run line from inside a run worktree
- **Watch:** sessions that run `token-report --story` or the triage from a run worktree after correcting a `full-runs.jsonl` line in the main checkout: whether the report still names the uncorrected session from the worktree's copy
- **Harm:** a queue run's not-yet-folded lines no longer read, so `token-report --story` or the triage misses its own story's sessions
- **Probe:** `bash /full-runs\.jsonl/`
- **Status:** dormant (was deferred: a later retro finds token-report --story or the triage reading a run worktree's copy of a line the main checkout corrected)
- **Runs:**
  - story-effort-required 2026-12-14: not exercised, no `full-runs.jsonl` line was corrected in the main checkout during the run
  - urgent-follow-ups 2026-12-15: not exercised, probe matched nothing
  - hygiene-untangle-interpret 2026-12-15: not exercised, probe matched nothing
  - rulings-clause 2026-12-15: not exercised, probe matched nothing
  - hygiene-dedupe-tooling 2026-12-15: not exercised, probe matched nothing
  - story-model 2026-12-15: not exercised, no `full-runs.jsonl` line was corrected; the probe matched a string inside an edit script
  - decision-records 2026-12-15: not exercised, probe matched nothing
  - rulings-roles-intention 2026-12-15: not exercised, probe matched nothing
  - hygiene-eslint-code 2026-12-15: not exercised, probe matched nothing
  - agent-decision-ledger 2026-12-15: not exercised, probe matched nothing
  - hygiene-untangle-parse 2026-12-15: not exercised, probe matched nothing
  - lean-tests-trim-engine 2026-12-15: not exercised, probe matched nothing
  - lean-tests-trim-language 2026-12-15: not exercised, probe matched nothing
  - hygiene-dedupe-engine 2026-12-15: not exercised, probe matched nothing
  - rulings-speech-dependents 2026-12-16: not exercised, probe matched nothing
  - rulings-numbers 2026-12-16: not exercised, probe matched nothing
  - rulings-comparatives-relations 2026-12-16: not exercised, probe matched nothing
  - rulings-stand-ins 2026-12-16: not exercised, probe matched nothing
  - rulings-predication-questions 2026-12-16: not exercised, probe matched nothing
  - rulings-numbers-special-values 2026-12-16: not exercised, no `full-runs.jsonl` line was corrected; the match was a `cat` of a phase report path
  - rulings-close-tables-refactor 2026-12-16: not exercised, probe matched nothing
  - rulings-pages-and-data 2026-12-17: not exercised, probe matched nothing
  - gap-classes-member-claims 2026-12-17: not exercised, probe matched nothing
  - prose-in-step-judge-intermediate-1 2026-12-17: not exercised, the owner read its run's phase report but ran no `token-report --story` or triage
  - runner-ui-done-panel 2026-12-18: not exercised, the probe matched greps and a follow-up line naming `full-runs.jsonl`; no `token-report --story` or triage ran from the run worktree
  - verify-changed-owner-gaps 2026-12-18: not exercised, probe matched nothing
  - grammar-follow-ups-2026-12-17 2026-12-18: not exercised, probe matched nothing
  - forms-word-drill 2026-12-19: not exercised, probe matched nothing
  - forms-role-letters 2026-12-19: not exercised, probe matched nothing
  - focus-epic 2026-12-19: not exercised, probe matched nothing
  - runner-idle-and-pause 2026-12-19: not exercised, probe matched nothing

### OPT-094 guard-long-read refuses a whole read of a long saved tool output

- **Tier:** unattended
- **Applied:** 2026-12-15, `52fd79652`, `tips-from_decision-records.md` #1
- **Cause:** in `decision-records` Phase 2's C4 leaf read a researcher's saved 196-line final answer (`~/.claude/projects/…/tool-results/baula8ky4.txt`) with no limit and carried it for 86 more calls, about 123k weighted, when its brief already named the trimmed inputs; the guard covered only Markdown under `docs/` (medium confidence)
- **Change:** `scripts/hooks/guard-long-read.mjs` (`savedOutput`; for every subagent, a Read with no `limit` of a saved output over `LIMIT` lines is refused, naming the brief's inputs, `grep -n` and a sliced Read), `scripts/hooks/guard-long-read.test.ts`
- **Expected:** about 110k weighted tokens per run where a leaf reads a long saved tool output
- **Watch:** subagents the `guard-long-read` hook refused for a saved tool output: whether they go to their brief's inputs or a sliced Read, and whether any rereads the whole file with `limit`
- **Harm:** a subagent that needed the whole saved answer spends extra turns, or reads it in many small slices costing more than the whole read
- **Probe:** `hook guard-long-read`
- **Status:** regressed
- **Runs:**
  - rulings-roles-intention 2026-12-15: not exercised, probe matched nothing
  - hygiene-eslint-code 2026-12-15: not exercised, probe matched nothing
  - agent-decision-ledger 2026-12-15: not exercised, probe matched nothing
  - hygiene-untangle-parse 2026-12-15: not exercised, probe matched nothing
  - lean-tests-trim-engine 2026-12-15: not exercised, probe matched nothing
  - lean-tests-trim-language 2026-12-15: not exercised, probe matched nothing
  - hygiene-dedupe-engine 2026-12-15: not exercised, probe matched nothing
  - rulings-speech-dependents 2026-12-16: not exercised, probe matched nothing
  - rulings-numbers 2026-12-16: not exercised, probe matched nothing
  - rulings-comparatives-relations 2026-12-16: not exercised, probe matched nothing
  - rulings-stand-ins 2026-12-16: not exercised, the 2 `guard-long-read` fires were the phase-owner page nudge of OPT-100 on ranged reads, not a refused saved tool output
  - rulings-predication-questions 2026-12-16: not exercised, both `guard-long-read` fires were on phase owners, and no subagent was refused a saved output
  - rulings-numbers-special-values 2026-12-16: not exercised, no subagent read a saved tool output; both guard-long-read fires were phase owners reading a grammar page
  - rulings-close-tables-refactor 2026-12-16: not exercised, probe matched nothing
  - rulings-pages-and-data 2026-12-17: not exercised, the one guard-long-read fire was the owner's long-doc nudge (P6 call 20, `notional.md`), not a refused read of a saved output
  - gap-classes-member-claims 2026-12-17: not exercised, probe matched nothing
  - prose-in-step-judge-intermediate-1 2026-12-17: not exercised, its one fire was an advisory on the epic file for owner `aad391b9`, not a saved output; the owner then read all 158 lines with `limit`
  - runner-ui-done-panel 2026-12-18: not exercised, probe matched nothing
  - verify-changed-owner-gaps 2026-12-18: harm, guard-long-read refused the owner's whole Read of its saved story-plus-`own-phase` output (call 3, about 6k). The owner, a subagent of the driver session, needed all of it and read it whole with `limit: 200` on the next turn (call 4, 9k result), so the refusal cost one extra turn and saved nothing; the same result as the retro of verify-records-and-move-decl-fixes; one harm reverts it, but its revert of `52fd79652` conflicted in `scripts/hooks/guard-long-read.mjs` and its test, so it stays, for the user
  - grammar-follow-ups-2026-12-17 2026-12-18: not exercised, the hook's 2 fires were the long-file nudge on the story (P1 call 5) and on the handoff (P2), not a refusal of a saved tool output
  - forms-word-drill 2026-12-19: harm, guard-long-read refused 2 Reads of saved `conducting own-phase` prints that the owners needed whole: P1 reread with `limit: 198` (1 extra turn), P3 reran the procedure with `head -150` (2 extra turns, about 20k); already regressed after its revert conflicted, so it stays, for the user
  - forms-role-letters 2026-12-19: not exercised, probe matched nothing
  - focus-epic 2026-12-19: not exercised, probe matched nothing
  - runner-idle-and-pause 2026-12-19: not exercised, probe matched nothing

### OPT-095 Session builds batch lookups past 150k context

- **Tier:** unattended
- **Applied:** 2026-12-15, `559bb7b58`, `tips-from_rulings-roles-intention.md` #1
- **Cause:** the `rulings-roles-intention` session build looked things up one call per turn at 150–360k context: 91 exploration calls at 150k or more cost 2.9M weighted, with 11 one-lookup chains worth 621k after its one `lookup-chain` fire; a session build has no context hook and does not hand off (medium confidence)
- **Change:** `docs/meta/procedures/session-builds.md` (*Building*, the *No hand-off* bullet: past about 150k, put independent lookups in one call and send a question of more than two dependent lookups to an `Explore` subagent)
- **Expected:** about 1.7M weighted tokens per session build that runs past 150k context
- **Watch:** session builds past 150k context: whether their lookups come in parallel calls or chained commands, and whether multi-step code questions go to an `Explore` subagent
- **Harm:** a session build starts `Explore` subagents for questions one or two lookups would answer, or their answers miss what it needed and it looks again by hand
- **Probe:** `bash /procedure -- session-builds/`
- **Status:** trial
- **Runs:**
  - hygiene-eslint-code 2026-12-15: not exercised, probe matched nothing
  - agent-decision-ledger 2026-12-15: not exercised, probe matched nothing
  - hygiene-untangle-parse 2026-12-15: not exercised, probe matched nothing
  - lean-tests-trim-engine 2026-12-15: not exercised, probe matched nothing
  - lean-tests-trim-language 2026-12-15: not exercised, probe matched nothing
  - hygiene-dedupe-engine 2026-12-15: not exercised, probe matched nothing
  - rulings-speech-dependents 2026-12-16: not exercised, probe matched nothing
  - rulings-numbers 2026-12-16: not exercised, probe matched nothing
  - rulings-comparatives-relations 2026-12-16: not exercised, probe matched nothing
  - rulings-stand-ins 2026-12-16: not exercised, probe matched nothing
  - rulings-predication-questions 2026-12-16: not exercised, probe matched nothing
  - rulings-numbers-special-values 2026-12-16: not exercised, probe matched nothing
  - rulings-close-tables-refactor 2026-12-16: not exercised, probe matched nothing
  - rulings-pages-and-data 2026-12-17: not exercised, probe matched nothing
  - gap-classes-member-claims 2026-12-17: not exercised, probe matched nothing
  - prose-in-step-judge-intermediate-1 2026-12-17: not exercised, probe matched nothing
  - runner-ui-done-panel 2026-12-18: not exercised, the owner printed the `session-builds` procedure while mapping the merge paths (call 15); no session build ran
  - verify-changed-owner-gaps 2026-12-18: not exercised, probe matched nothing
  - grammar-follow-ups-2026-12-17 2026-12-18: not exercised, probe matched nothing
  - forms-word-drill 2026-12-19: not exercised, probe matched nothing
  - forms-role-letters 2026-12-19: not exercised, probe matched nothing
  - focus-epic 2026-12-19: no effect, the session printed `session-builds build` at call 22 and then made about 50 exploration calls at 150k or more (about 1.35M weighted), three flagged one-lookup chains (223k) and no `Explore` subagent
  - runner-idle-and-pause 2026-12-19: not exercised, probe matched nothing

### OPT-096 land-story stage loads settling a decision

- **Tier:** unattended
- **Applied:** 2026-12-15, `d44ccc253`, `tips-from_rulings-roles-intention.md` #2
- **Cause:** in `rulings-roles-intention` the P2 landing owner grepped the epics and `backlog.md` for the *Decided by agent* entry format (calls 18–20, ~36k), which `conducting.md#settling-a-decision` gives but the `land-story` stage left out (medium confidence)
- **Change:** `docs/meta/procedures/conducting.md` (`#settling-a-decision`'s `when:` tag adds `land-story`)
- **Expected:** about 30k weighted tokens per landing phase that moves *Decided by agent* entries
- **Watch:** landing phase owners that move *Decided by agent* entries: whether they write them from the delivered section without grepping the epics or `backlog.md` for the format
- **Harm:** landing phases that move no decisions carry the extra section's tokens for nothing
- **Probe:** `phase-owner: bash /Decided by agent/`
- **Status:** dormant (was trial)
- **Runs:**
  - hygiene-eslint-code 2026-12-15: helped, the landing owner moved both *Decided by agent* entries to the epic in one call (6f7fd2e0 call 22), with no grep of the epics or `backlog.md` for their format
  - agent-decision-ledger 2026-12-15: not exercised, the owner's `Decided by agent` greps looked for entries for this story to migrate, not for the old entry format; no landing moved an entry into an epic
  - hygiene-untangle-parse 2026-12-15: not exercised, probe matched nothing
  - lean-tests-trim-engine 2026-12-15: not exercised, probe matched nothing
  - lean-tests-trim-language 2026-12-15: not exercised, probe matched nothing
  - hygiene-dedupe-engine 2026-12-15: not exercised, probe matched nothing
  - rulings-speech-dependents 2026-12-16: not exercised, probe matched nothing
  - rulings-numbers 2026-12-16: not exercised, probe matched nothing
  - rulings-comparatives-relations 2026-12-16: not exercised, probe matched nothing
  - rulings-stand-ins 2026-12-16: not exercised, probe matched nothing
  - rulings-predication-questions 2026-12-16: not exercised, probe matched nothing
  - rulings-numbers-special-values 2026-12-16: not exercised, probe matched nothing
  - rulings-close-tables-refactor 2026-12-16: not exercised, probe matched nothing
  - rulings-pages-and-data 2026-12-17: not exercised, probe matched nothing
  - gap-classes-member-claims 2026-12-17: not exercised, probe matched nothing
  - prose-in-step-judge-intermediate-1 2026-12-17: not exercised, probe matched nothing
  - runner-ui-done-panel 2026-12-18: not exercised, probe matched nothing
  - verify-changed-owner-gaps 2026-12-18: not exercised, probe matched nothing
  - grammar-follow-ups-2026-12-17 2026-12-18: not exercised, probe matched nothing
  - forms-word-drill 2026-12-19: not exercised, probe matched nothing
  - forms-role-letters 2026-12-19: not exercised, probe matched nothing
  - focus-epic 2026-12-19: not exercised, probe matched nothing
  - runner-idle-and-pause 2026-12-19: not exercised, probe matched nothing

### OPT-097 Start the largest test-running leaf first

- **Tier:** unattended
- **Applied:** 2026-12-15, `bc7659a5b`, `tips-from_lean-tests-trim-engine.md` #4
- **Cause:** in `lean-tests-trim-engine` the owner started its leaves in cluster order, so the largest (C9, 98 calls, 17 min) ran alone in the last wave while the owner waited 14.7 minutes (medium confidence)
- **Change:** `.claude/agents/phase-owner.md` (one sentence after the cluster-order rule)
- **Expected:** about 10 critical-path minutes per phase with more test-running leaves than may run at once
- **Watch:** phase owners that start more test-running leaves than may run at once: whether the leaf with the most files starts in the first wave, and how long the last wave runs with one leaf alone
- **Harm:** a large leaf started early that depends on a cluster a smaller leaf settles, so it stops on a blocker or redoes work
- **Probe:** `phase-owner: bash /unit-worktree -- add C\d+ C\d+ C\d+/`
- **Status:** dormant (was trial)
- **Runs:**
  - lean-tests-trim-language 2026-12-15: not exercised, probe matched nothing
  - hygiene-dedupe-engine 2026-12-15: not exercised, probe matched nothing
  - rulings-speech-dependents 2026-12-16: not exercised, probe matched nothing
  - rulings-numbers 2026-12-16: not exercised, probe matched nothing
  - rulings-comparatives-relations 2026-12-16: not exercised, probe matched nothing
  - rulings-stand-ins 2026-12-16: not exercised, probe matched nothing
  - rulings-predication-questions 2026-12-16: not exercised, probe matched nothing
  - rulings-numbers-special-values 2026-12-16: not exercised, probe matched nothing
  - rulings-close-tables-refactor 2026-12-16: not exercised, probe matched nothing
  - rulings-pages-and-data 2026-12-17: not exercised, probe matched nothing
  - gap-classes-member-claims 2026-12-17: not exercised, probe matched nothing
  - prose-in-step-judge-intermediate-1 2026-12-17: not exercised, no owner started more leaves than the cap of 8
  - runner-ui-done-panel 2026-12-18: not exercised, probe matched nothing
  - verify-changed-owner-gaps 2026-12-18: not exercised, probe matched nothing
  - grammar-follow-ups-2026-12-17 2026-12-18: not exercised, all 8 leaves started in one wave at a cap of 8
  - forms-word-drill 2026-12-19: not exercised, probe matched nothing
  - forms-role-letters 2026-12-19: not exercised, probe matched nothing
  - focus-epic 2026-12-19: not exercised, probe matched nothing
  - runner-idle-and-pause 2026-12-19: not exercised, P1's three test-running leaves started in one wave (`unit-worktree -- add C1 C3 C4`), so no leaf waited for a later one

### OPT-098 Size a test-rewriting leaf at a quarter of the split size

- **Tier:** unattended
- **Applied:** 2026-12-15, `6367c0620`, `tips-from_lean-tests-trim-language.md` #1
- **Cause:** in `lean-tests-trim-language` test-trimming leaves sized at about 40k to 46k by `outline --cluster` peaked at 175k to 213k context, since a trimming leaf also reads the sources, probes values and runs coverage; three passed their context threshold and two needed a second worker, about 1M weighted tokens (medium confidence)
- **Change:** `.claude/agents/phase-owner.md` (one sentence in *Hand off leaves*)
- **Expected:** about 400k to 1M weighted tokens per run with test-trimming or test-rewriting leaves
- **Watch:** phase owners that hand test-trimming or test-rewriting clusters to leaves: the `outline --cluster` size of each such leaf, its peak context, and whether any passed its context threshold or needed a continuation worker
- **Harm:** more serial waves under the cap on test-running leaves, adding more critical-path minutes than the continuations saved; or leaves split so small that each re-reads shared sources
- **Probe:** `report /context threshold/i`
- **Status:** dormant (was trial)
- **Runs:**
  - hygiene-dedupe-engine 2026-12-15: not exercised, probe matched nothing
  - rulings-speech-dependents 2026-12-16: not exercised, probe matched nothing
  - rulings-numbers 2026-12-16: not exercised, probe matched nothing
  - rulings-comparatives-relations 2026-12-16: not exercised, probe matched nothing
  - rulings-stand-ins 2026-12-16: not exercised, probe matched nothing
  - rulings-predication-questions 2026-12-16: not exercised, no leaf rewrote tests; the probe matched P2's report line on its own threshold
  - rulings-numbers-special-values 2026-12-16: not exercised, probe matched nothing
  - rulings-close-tables-refactor 2026-12-16: not exercised, no owner started a leaf; the probe matched a report line about the context threshold
  - rulings-pages-and-data 2026-12-17: not exercised, probe matched nothing
  - gap-classes-member-claims 2026-12-17: not exercised, probe matched nothing
  - prose-in-step-judge-intermediate-1 2026-12-17: not exercised, probe matched nothing
  - runner-ui-done-panel 2026-12-18: not exercised, probe matched nothing
  - verify-changed-owner-gaps 2026-12-18: not exercised, probe matched nothing
  - grammar-follow-ups-2026-12-17 2026-12-18: not exercised, probe matched nothing
  - forms-word-drill 2026-12-19: not exercised, probe matched nothing
  - forms-role-letters 2026-12-19: not exercised, probe matched nothing
  - focus-epic 2026-12-19: not exercised, probe matched nothing
  - runner-idle-and-pause 2026-12-19: not exercised, probe matched nothing

### OPT-099 A shared coverage-diff script that controls build caches

- **Tier:** unattended
- **Applied:** 2026-12-15, `2f7ccd516`, `tips-from_lean-tests-trim-language.md` #2
- **Cause:** in `lean-tests-trim-language` the owner rewrote its coverage guard (about 160k weighted), and a leaf saw lines as lost that `dist/` caches built by the before run had served (about 140k weighted and 4 critical-path minutes)
- **Change:** promote `tmp/scratch/ltl/cov.ts` to `scripts/coverage-diff.ts` with an `npm run coverage-diff` entry, as `tips-from_lean-tests-trim-engine.md` sketch 1 says; its `run NAME FILE…` moves `dist/parse/llm-examples.json`, `dist/find/docs-grammar-entries.json` and any other `dist/` cache a covered module builds on first use aside for the run and back after; one sentence in `docs/meta/testing.md#lean-tests` names it
- **Expected:** about 280k weighted tokens and 4 critical-path minutes per run that compares coverage before and after
- **Watch:** stories that compare coverage before and after: whether the owner or a leaf writes its own coverage guard, and whether a compare reports lines lost only to a `dist/` cache
- **Harm:** a compare that hides a real coverage loss, or a `dist/` cache left moved aside after a run
- **Probe:** `bash /experimental-test-coverage/`
- **Status:** dormant (was deferred: a later story whose Definition of Done compares coverage before and after)
- **Runs:**
  - hygiene-dedupe-engine 2026-12-15: not exercised, probe matched nothing
  - rulings-speech-dependents 2026-12-16: not exercised, probe matched nothing
  - rulings-numbers 2026-12-16: not exercised, probe matched nothing
  - rulings-comparatives-relations 2026-12-16: not exercised, probe matched nothing
  - rulings-stand-ins 2026-12-16: not exercised, probe matched nothing
  - rulings-predication-questions 2026-12-16: not exercised, probe matched nothing
  - rulings-numbers-special-values 2026-12-16: not exercised, probe matched nothing
  - rulings-close-tables-refactor 2026-12-16: not exercised, probe matched nothing
  - rulings-pages-and-data 2026-12-17: not exercised, probe matched nothing
  - gap-classes-member-claims 2026-12-17: not exercised, probe matched nothing
  - prose-in-step-judge-intermediate-1 2026-12-17: not exercised, probe matched nothing
  - runner-ui-done-panel 2026-12-18: not exercised, probe matched nothing
  - verify-changed-owner-gaps 2026-12-18: not exercised, probe matched nothing
  - grammar-follow-ups-2026-12-17 2026-12-18: not exercised, probe matched nothing
  - forms-word-drill 2026-12-19: not exercised, probe matched nothing
  - forms-role-letters 2026-12-19: not exercised, probe matched nothing
  - focus-epic 2026-12-19: not exercised, probe matched nothing
  - runner-idle-and-pause 2026-12-19: not exercised, probe matched nothing

### OPT-100 Nudge a phase owner's long read of a non-procedure page once

- **Tier:** unattended
- **Applied:** 2026-12-16, `120f25915`, `tips-from_rulings-comparatives-relations.md` #1
- **Cause:** in `rulings-comparatives-relations` phase owners, exempt from `guard-long-read`, read long grammar and meta pages whole or in 500-line ranges only to map work (P1 `as-of.md` lines 1 to 505, P2 `social-ties.md` and `grammar-tables.md` whole), about 130k weighted of carry against about 45k sliced (medium confidence)
- **Change:** `scripts/hooks/guard-long-read.mjs` (an `additionalContext` once per agent for a `phase-owner` Read of a long page under `docs/` but not `docs/meta/procedures/`, with no `limit` or one over `LIMIT`; logged as kind `nudge`), with its test
- **Expected:** about 60k weighted tokens per run whose phase owners map work in long grammar or meta pages
- **Watch:** phase owners the `guard-long-read` nudge fired for: whether their later reads of long pages under `docs/` take the outline and a ranged section, and the carry of their long reads before and after the fire
- **Harm:** an owner that splits a page it does need whole into many small reads, costing more turns than the whole read
- **Probe:** `phase-owner: hook guard-long-read`
- **Status:** kept
- **Runs:**
  - rulings-stand-ins 2026-12-16: helped, it fired twice, both on ranged reads of `stand-in-vowels.md` (preflight call 26, lines 23 to 262, 24k carry; resumed P1 call 28, lines 104 to 263, 19k, beside call 29 in the same turn); after each fire the owner read pages by grep or in ranges of 72 lines or fewer, and read no long page whole
  - rulings-predication-questions 2026-12-16: helped, after P2's fire the owner took an outline and then 19- and 24-line ranges of `topic.md` (calls 29-31); after P3's fire its reads of `docs/` were ranged but still 106 to 250 lines (calls 14, 24, 25)
  - rulings-numbers-special-values 2026-12-16: helped, guard-long-read fired twice (P1 a957b730 and a1e714c4) on the `special-values.md` reads at calls 16–17, in the same message as those reads; every later read of a docs page in both owners was a grep or a `sed` slice

### OPT-101 Say what a parked handoff holds and that ids are named one by one

- **Tier:** unattended
- **Applied:** 2026-12-16, `3ed8e1b23`, `tips-from_rulings-stand-ins.md` #1
- **Cause:** in `rulings-stand-ins` the P1 preflight owner, parking, searched `git log` for an earlier handoff to copy and grepped `handoff-check`'s source for its sections, then failed the check on a `D10 to D16` range, about 100k weighted where about 20k was needed (medium confidence)
- **Change:** `docs/meta/procedures/conducting.md` (`#consolidate`: the `Work map` row asks for each id by name, and a sentence says a parking preflight writes the same handoff with `Decisions for the user`, from the table, checked as a draft)
- **Expected:** about 80k weighted tokens per run whose preflight parks
- **Watch:** phase owners that write a parked preflight handoff: whether they search `git log` or `docs/plans/active/` for an earlier handoff, or grep `handoff-check`'s source, and whether `handoff-check` fails on an id range
- **Harm:** an owner that writes the parked handoff without running `handoff-check` on its draft, so the runner's check fails it later
- **Probe:** `phase-owner: bash /git (?:log|show)\b[^;&|]*docs\/plans\/active/` or `phase-owner: bash /grep[^;&|]*handoff-check[^;&|]*scripts/`
- **Status:** dormant (was trial)
- **Runs:**
  - rulings-predication-questions 2026-12-16: not exercised, probe matched nothing
  - rulings-numbers-special-values 2026-12-16: not exercised, probe matched nothing
  - rulings-close-tables-refactor 2026-12-16: not exercised, probe matched nothing
  - rulings-pages-and-data 2026-12-17: not exercised, probe matched nothing
  - gap-classes-member-claims 2026-12-17: not exercised, probe matched nothing
  - prose-in-step-judge-intermediate-1 2026-12-17: not exercised, no parked handoff; the owner's `git show` of the beginner story's handoff was for reusing its brief
  - runner-ui-done-panel 2026-12-18: not exercised, probe matched nothing
  - verify-changed-owner-gaps 2026-12-18: not exercised, probe matched nothing
  - grammar-follow-ups-2026-12-17 2026-12-18: not exercised, probe matched nothing
  - forms-word-drill 2026-12-19: not exercised, probe matched nothing
  - forms-role-letters 2026-12-19: not exercised, probe matched nothing
  - focus-epic 2026-12-19: not exercised, probe matched nothing
  - runner-idle-and-pause 2026-12-19: not exercised, probe matched nothing

### OPT-102 Give the probe-file format and reading log in probe-in-batches

- **Tier:** unattended
- **Applied:** 2026-12-16, `c2277d527`, `tips-from_rulings-predication-questions.md` #2
- **Cause:** in `rulings-predication-questions` each phase owner looked up the probe tools' usage with `--help` again (`find.mjs`, `reading.mjs`, `reading.mjs probe`, `reading.mjs log`, `round-trip`), one call per turn, about 110k weighted tokens across the run (medium confidence)
- **Change:** `docs/meta/procedures/conducting.md` (`#probe-in-batches`: the *One probe file* bullet gives the case format, names `reading.mjs log` for one conversation, and says to run `--help` only for a flag it does not name)
- **Expected:** about 90k weighted tokens per run whose owners probe sentences
- **Watch:** phase owners that probe sentences with `reading.mjs`: whether they still run `reading.mjs --help`, `probe --help`, `log --help` or `find.mjs --help` before their first probe file
- **Harm:** an owner whose probe file is malformed from the one-line format, so its probe run fails or reads the cases wrong and is rerun
- **Probe:** `phase-owner: bash /(reading|find)\.mjs( probe| log)? --help/`
- **Status:** kept
- **Runs:**
  - rulings-numbers-special-values 2026-12-16: no effect, the P1 preflight (a957b730) still ran `reading.mjs --help` (call 18, 32k) before its first probe file (call 19), and ran `find.mjs --help` (call 31)
  - rulings-close-tables-refactor 2026-12-16: no effect, P5 #41 still ran `reading.mjs --help` (for `--program`) before its first probe file; P4 #26 probed with no help call
  - rulings-pages-and-data 2026-12-17: helped, 5 of 6 owners probed with `reading.mjs log` and ran no `--help` for it; P1 ran `find.mjs --help` once, grepped for a `find` flag, before its 2 probes

### OPT-103 Leave line ranges in a parked handoff's Clusters left

- **Tier:** unattended
- **Applied:** 2026-12-16, `275ea74d9`, `tips-from_rulings-numbers-special-values.md` #1
- **Cause:** in `rulings-numbers-special-values` the P1 preflight parked with a handoff whose `Clusters left` named files but no line ranges, so the resumed owner read the same files again whole or in wide spans, about 140k of carry before its first edit where about 50k was needed, about 90k weighted tokens avoidable (medium confidence)
- **Change:** `docs/meta/procedures/conducting.md` (`#consolidate`: the `Clusters left` row asks a parking preflight for each file's line ranges as `<path>:LINE-LINE`; `#resuming`: a phase that resumes a park reads those ranges, not the whole file or a wide span)
- **Expected:** about 90k weighted tokens per run whose preflight parks
- **Watch:** parked preflight handoffs: whether `Clusters left` gives line ranges, and whether the resumed owner reads only those ranges rather than whole files or wide spans the preflight already read
- **Harm:** a resumed owner that misses an edit outside the ranges named, so a later cluster or the gate finds it, or a parking preflight that spends more context gathering ranges than the resumed owner saves
- **Probe:** `phase-owner: report /^PARKED/`
- **Status:** dormant (was trial)
- **Runs:**
  - rulings-close-tables-refactor 2026-12-16: not exercised, probe matched nothing
  - rulings-pages-and-data 2026-12-17: not exercised, probe matched nothing
  - gap-classes-member-claims 2026-12-17: not exercised, probe matched nothing
  - prose-in-step-judge-intermediate-1 2026-12-17: not exercised, probe matched nothing
  - runner-ui-done-panel 2026-12-18: not exercised, probe matched nothing
  - verify-changed-owner-gaps 2026-12-18: not exercised, probe matched nothing
  - grammar-follow-ups-2026-12-17 2026-12-18: not exercised, probe matched nothing
  - forms-word-drill 2026-12-19: not exercised, probe matched nothing
  - forms-role-letters 2026-12-19: not exercised, probe matched nothing
  - focus-epic 2026-12-19: not exercised, probe matched nothing
  - runner-idle-and-pause 2026-12-19: not exercised, probe matched nothing

### OPT-104 Gate only on test failures that are new against main

- **Tier:** unattended
- **Applied:** 2026-12-16, `88b6295bc`, `tips-from_rulings-close-tables-refactor.md` #1
- **Cause:** in `rulings-close-tables-refactor` the phase-3 gate's full `npm test` failed in 22 files that replay git recordings, because `main` had raised the store to version 10 without re-recording them; the story touched none of them, and the fix session spent 436k weighted tokens and about 8 critical-path minutes, plus a second gate run (medium confidence: it recurs only when `main` lands broken)
- **Change:** `scripts/lib/run-queue-phases.ts` (`phaseGate`: when the full `npm test` fails, rerun the files `testFailureLines` names on a detached checkout of `main`, drop those that fail there too and log each as a baseline failure) and `scripts/lib/phase-gate.ts` (`testIssue` names the baseline files); once promoted it goes to the user, since it is the runner's machinery
- **Expected:** about 436k weighted tokens and 8 critical-path minutes per run whose gate meets failures `main` has too
- **Watch:** gates and fix sessions: whether a gate failed, or a fix session was spent, on test failures that `main` has too
- **Harm:** a gate that passes a failure the story caused, because the same file also fails on `main` for another reason
- **Probe:** `report /gate.{0,60}(from|on) .main/i`
- **Status:** dormant (was deferred: a later retro finds a gate or fix session spent on test failures that `main` has too)
- **Runs:**
  - rulings-pages-and-data 2026-12-17: not exercised, probe matched nothing
  - gap-classes-member-claims 2026-12-17: not exercised, probe matched nothing
  - prose-in-step-judge-intermediate-1 2026-12-17: not exercised, probe matched nothing
  - runner-ui-done-panel 2026-12-18: not exercised, probe matched nothing
  - verify-changed-owner-gaps 2026-12-18: not exercised, probe matched nothing
  - grammar-follow-ups-2026-12-17 2026-12-18: not exercised, probe matched nothing
  - forms-word-drill 2026-12-19: not exercised, probe matched nothing
  - forms-role-letters 2026-12-19: not exercised, probe matched nothing
  - focus-epic 2026-12-19: not exercised, probe matched nothing
  - runner-idle-and-pause 2026-12-19: not exercised, probe matched nothing

### OPT-105 Raise CLUSTER_FACTOR to 3.25 from measured cluster growth

- **Tier:** unattended
- **Applied:** 2026-12-17, `9cfde030c`, `tips-from_rulings-pages-and-data.md` #2
- **Cause:** `CLUSTER_FACTOR` (2.5) sat 30% under the span-weighted mean ratio of about 3.26 over 36 spans in the rulings runs from 2026-12-15 (OPT-064's watch proposes the mean past a 20% gap); in `rulings-pages-and-data` C6 grew P4's context by 210k (4.4×) where its size said about 120k, carrying about 60k weighted tokens past the threshold (medium confidence)
- **Change:** `scripts/lib/cluster-size.ts` (`CLUSTER_FACTOR` 2.5 to 3.25, and its doc comment's evidence)
- **Expected:** about 60k weighted tokens per run with a cluster near the split size, from owners sizing such a cluster as too big to start late in a phase
- **Watch:** the *Cluster growth* section's mean ratio beside 3.25, and phase owners whose context passes the threshold inside a cluster `outline --cluster` sized as fitting
- **Harm:** owners who hand off or split clusters that would have fit, so a run takes more phases or leaves than before, or a mean ratio well under 3.25 in most runs
- **Probe:** `phase-owner: bash /outline -- --cluster/`
- **Status:** kept
- **Runs:**
  - gap-classes-member-claims 2026-12-17: no effect, mean ratio 1.70 over 1 span in 1 phase, well under 3.25; context-threshold fired 3 times inside C1 and the owner finished the cluster with no split or handoff
  - prose-in-step-judge-intermediate-1 2026-12-17: not exercised, probe matched nothing
  - runner-ui-done-panel 2026-12-18: helped, mean cluster ratio 2.94 over 3 spans in 1 phase beside 3.25, and the forecast of one phase held
  - verify-changed-owner-gaps 2026-12-18: no effect, cluster growth mean ratio 1.01 over 2 spans in 1 phase (C1 1.8, C2 0.2) against 3.25; the owner did not hand off or split, and its context peaked at 126k

### OPT-106 A worker's check timeout goes in the Bash parameter, one engine-diff after the last edit

- **Tier:** unattended
- **Applied:** 2026-12-17, `b8b7a0106`, `tips-from_prose-in-step-judge-intermediate-1.md` #3
- **Cause:** in `prose-in-step-judge-intermediate-1` six C11 leaves read the worker file's "(Bash timeout 175000 ms)" and "calls of at most 170 s" as a shell `timeout 170` around `engine-diff`, `verify` or `sweep`, which killed the check while it queued on the heavy lock, so the rerun queued again; blocked calls past 5 minutes let the cache expire (about 610k weighted tokens and 10 critical-path minutes)
- **Change:** `.claude/agents/worker.md` (the check bullet: the 175000 ms goes in the Bash tool's `timeout` parameter, never a shell `timeout` around `verify`, `engine-diff` or `sweep`; run `engine-diff -- --diff` once, after the last engine or row edit; the wait bullet: the 170 s limit is for the wait loop alone)
- **Expected:** about 610k weighted tokens and 10 critical-path minutes per run with a wave of settling leaves
- **Watch:** worker leaves that run `verify`, `engine-diff` or `sweep`: whether any wraps it in a shell `timeout`, and how many `engine-diff -- --diff` runs each leaf makes
- **Harm:** a leaf that settles several differences without a diff between them and reports a wrong settle, or a check left to run past its Bash call with no wait
- **Probe:** `worker: bash /\btimeout 1\d\d (npm run|node scripts\/find)/` or `worker: bash /engine-diff -- --diff/`
- **Status:** trial
- **Runs:**
  - runner-ui-done-panel 2026-12-18: not exercised, probe matched nothing
  - verify-changed-owner-gaps 2026-12-18: not exercised, probe matched nothing
  - grammar-follow-ups-2026-12-17 2026-12-18: helped, none of the 8 leaves wrapped `verify` or `engine-diff` in a shell `timeout`; C3 and C5 ran one `engine-diff -- --diff` each, after their last edit
  - forms-word-drill 2026-12-19: not exercised, probe matched nothing
  - forms-role-letters 2026-12-19: not exercised, probe matched nothing
  - focus-epic 2026-12-19: not exercised, probe matched nothing
  - runner-idle-and-pause 2026-12-19: not exercised, probe matched nothing

### OPT-107 Provisional table numbers in a wave, numbered once at the merge

- **Tier:** unattended
- **Applied:** 2026-12-17, `ed7ef97e0`, `tips-from_prose-in-step-judge-intermediate-1.md` #2
- **Cause:** in `prose-in-step-judge-intermediate-1` parallel C11 leaves each took "the next free number" in the translation table, leaving gaps that `solve-fns.test.ts` (`TABLE_ROWS`, rows 1 to N with none missing) refuses; the owner renumbered rows 78 to 81 and confirmed three stamps again at 190k to 200k context, about 120k weighted where one numbering step at the merge costs about 20k (medium confidence)
- **Change:** `docs/meta/solver.md` *Table*: one sentence that the numbers run 1 to N with no gap (`solve-fns.test.ts`), leaves that add rows at the same time each take a provisional number, and the owner numbers them once at the merge
- **Expected:** about 100k weighted tokens per run whose wave of leaves adds translation-table rows
- **Watch:** phase owners after a wave of leaves that add translation-table rows: whether they renumber rows and raise `TABLE_ROWS` more than once
- **Harm:** leaves that report rows by provisional numbers the owner then misnumbers, so a stamp or a test cites the wrong row
- **Probe:** `phase-owner: bash /TABLE_ROWS/` or `phase-owner: edit src/interpret/solve-fns.test.ts`
- **Status:** deferred: a later retro finds a phase owner renumbering translation-table rows after a wave of leaves
- **Runs:**
  - runner-ui-done-panel 2026-12-18: not exercised, probe matched nothing
  - verify-changed-owner-gaps 2026-12-18: not exercised, probe matched nothing
  - grammar-follow-ups-2026-12-17 2026-12-18: not exercised, probe matched nothing
  - forms-word-drill 2026-12-19: not exercised, probe matched nothing
  - forms-role-letters 2026-12-19: not exercised, probe matched nothing
  - focus-epic 2026-12-19: not exercised, probe matched nothing
  - runner-idle-and-pause 2026-12-19: not exercised, probe matched nothing

### OPT-108 Check fixtures with find.mjs before an engine-side change

- **Tier:** unattended
- **Applied:** 2026-12-17, `ed7ef97e0`, `tips-from_prose-in-step-judge-intermediate-1.md` #4
- **Cause:** in `prose-in-step-judge-intermediate-1` the first C11k leaf (778k) wrote parser code on the researcher's recommendation and stopped only when it found the change would alter what solver fixtures derive, which `find.mjs` over `src` would have shown first; a second leaf then settled it on the page side alone on the critical path, about 500k weighted and 11 critical-path minutes (low to medium confidence: one leaf)
- **Change:** `.claude/agents/worker.md` (the `find.mjs` bullet: before writing engine code that changes a reading, run `node scripts/find.mjs` over `src` for the forms it touches, so the solver fixtures and tests that derive them show first)
- **Expected:** about 500k weighted tokens and 11 critical-path minutes per run where a leaf takes the engine side of a settle
- **Watch:** leaves that write engine code changing a reading: whether they ran `find.mjs` over `src` first, and whether any stopped on fixtures or tests it would have listed
- **Harm:** leaves that run `find.mjs` over `src` before every engine edit when no reading changes, adding calls with no finding
- **Probe:** `report /fixture/i`
- **Status:** deferred: a later retro finds another leaf that wrote engine code and then stopped on fixtures or tests that `find.mjs` would have listed
- **Runs:**
  - runner-ui-done-panel 2026-12-18: not exercised, probe matched nothing
  - verify-changed-owner-gaps 2026-12-18: not exercised, probe matched nothing
  - grammar-follow-ups-2026-12-17 2026-12-18: not exercised, probe matched nothing
  - forms-word-drill 2026-12-19: not exercised, probe matched nothing
  - forms-role-letters 2026-12-19: not exercised, the phase ran no leaves; the match is the owner's report of the `drill.test.ts` fixture it fixed itself
  - focus-epic 2026-12-19: not exercised, probe matched nothing
  - runner-idle-and-pause 2026-12-19: not exercised, probe matched nothing

### OPT-109 Nudge a phase owner to size clusters before reading their bodies

- **Tier:** unattended
- **Applied:** 2026-12-18, `a2e8a7f0a`, `tips-from_runner-ui-done-panel.md` #1
- **Cause:** in `runner-ui-done-panel` the owner read slices of every cluster's code, a leaf's included, before sizing with `outline --cluster` at calls 39-46; mapping reached 172k against a forecast of about 80k, and the leaves read 19 of the same files again (about 450k weighted avoidable)
- **Change:** `scripts/hooks/context-threshold.mjs` (`sizeDue`: at a phase owner's eighth Read or `sed -n` slice of a code file before its first `outline --cluster` call, an advisory nudge once per owner, logged as `size-before-reading`), `scripts/hooks/context-threshold.test.ts`
- **Expected:** about 350k weighted tokens per run whose owner maps by reading bodies before sizing
- **Watch:** phase owners the `size-before-reading` hook fired for: whether they ran `outline --cluster` and chose leaves soon after, and how many code reads of a leaf's files they made after the fire
- **Harm:** an owner that keeps every cluster and is pushed into an early `outline --cluster` or an extra handoff it did not need, or a fire that lands after the map is done and only adds context
- **Probe:** `hook size-before-reading` or `phase-owner: bash /outline -- --cluster/`
- **Status:** trial
- **Runs:**
  - verify-changed-owner-gaps 2026-12-18: not exercised, size-before-reading did not fire; the probe matched a `tail` of the baseline output in the same command as an `outline -- --cluster` (call 13)
  - grammar-follow-ups-2026-12-17 2026-12-18: no effect, P1 ran `outline --cluster` before handing 8 clusters to leaves, with no fire; P2's one fire came at its start, and it kept C12 itself (growth 172k, ratio 1.9)
  - forms-word-drill 2026-12-19: not exercised, size-before-reading never fired; the owners ran `outline --cluster` without it (P1 second launch call 23, P2, P3)
  - forms-role-letters 2026-12-19: not exercised, `size-before-reading` did not fire for the owner; it ran `outline --cluster` at calls 23-24 after reading `code-table.ts` and `word-codes.ts` whole (calls 9, 12) and `gloss-inverse.ts` lines 1-136 (call 21)
  - focus-epic 2026-12-19: not exercised, probe matched nothing
  - runner-idle-and-pause 2026-12-19: no effect, `size-before-reading` fired once, in P6 at 17:44, near the end of an 11-minute phase whose map was done; P1-P5 ran `outline --cluster` with no fire

### OPT-110 The store warning names record-git --all --check after a raise

- **Tier:** unattended
- **Applied:** 2026-12-18, `66736c187`, `tips-from_runner-ui-done-panel.md` #2
- **Cause:** in `runner-ui-done-panel` C1 raised the store to version 12 and re-recorded the 8 scene modules it found by grep but missed `push-main`; the owner's full verify failed on it and the owner traced and re-recorded it at 223k-227k context, about 250k weighted where one `record-git -- --all --check` costs about 30k
- **Change:** `scripts/hooks/procedure-at-edit.mjs` (the `store` warning: a raise also changes the recordings of every git scene that seeds a store; run `npm run record-git -- --all --check` and record each module it names)
- **Expected:** about 220k weighted tokens per run that raises the store version
- **Watch:** sessions that raise the store version: whether they run `record-git -- --all --check` before committing, and whether a later verify fails on a git recording
- **Harm:** a session that re-records every module on a schema edit that needs no raise, or a `--check` run that costs more than the grep it replaces
- **Probe:** `edit scripts/lib/backlog-store-version.json` or `bash /record-git -- --all/`
- **Status:** trial
- **Runs:**
  - verify-changed-owner-gaps 2026-12-18: not exercised, probe matched nothing
  - grammar-follow-ups-2026-12-17 2026-12-18: not exercised, probe matched nothing
  - forms-word-drill 2026-12-19: not exercised, probe matched nothing
  - forms-role-letters 2026-12-19: not exercised, probe matched nothing
  - focus-epic 2026-12-19: not exercised, probe matched nothing
  - runner-idle-and-pause 2026-12-19: helped, P2 and the run merger ran `record-git -- --all --check` after the raise and recorded what it named; no later verify failed on a recording (P3's one `record-git` was a new scene case). P2 ran it twice (about 76 s) because the first run was piped through `tail`

### OPT-111 Runner UI DOM tests install the shared window

- **Tier:** unattended
- **Applied:** 2026-12-18, `08f35201e`, `tips-from_runner-ui-done-panel.md` #4
- **Cause:** in `runner-ui-done-panel` `scripts/runner-ui-done.test.ts` installed its own happy-dom window and did not put back the global `fetch`, so `runner-ui-polls.test.ts` failed in the same shard; the leaf's scoped verify passed and the owner diagnosed it at 231k-254k context, about 600k weighted (low confidence: the shared `scripts/lib/runner-ui-test-dom.ts` may already be enough)
- **Change:** `scripts/hooks/procedure-at-edit.mjs` (a path warning for `scripts/runner-ui*.test.ts`: install the page's window with `scripts/lib/runner-ui-test-dom.ts`, so the runner UI's DOM tests share one window and put back the globals they replace)
- **Expected:** about 400k weighted tokens per run whose leaf adds a runner UI DOM test
- **Watch:** sessions that add or edit a runner UI test: whether a test replaced a global and broke another test in its shard
- **Harm:** a test that needs its own window forced onto the shared one, or a warning on every runner UI test edit that adds context and no finding
- **Probe:** `edit scripts/runner-ui*.test.ts`
- **Status:** deferred: a later retro finds a test that replaced a global and broke another test in its shard
- **Runs:**
  - verify-changed-owner-gaps 2026-12-18: not exercised, probe matched nothing
  - grammar-follow-ups-2026-12-17 2026-12-18: not exercised, probe matched nothing
  - forms-word-drill 2026-12-19: not exercised, probe matched nothing
  - forms-role-letters 2026-12-19: not exercised, probe matched nothing
  - focus-epic 2026-12-19: not exercised, probe matched nothing
  - runner-idle-and-pause 2026-12-19: not exercised, a phase owner edited `runner-ui.test.ts`; no test replaced a global or broke another in its shard

### OPT-112 Start a cluster that needs only another's record shape beside it

- **Tier:** unattended
- **Applied:** 2026-12-18, `08f35201e`, `tips-from_runner-ui-done-panel.md` #5
- **Cause:** in `runner-ui-done-panel` the handoff made C3 landable once C1 and C2 were on the branch, though C3 needed only their record shapes; the owner sat idle 19.9 min while C1 and C2 ran, then 17.7 min while C3 ran alone, about 18 critical-path minutes avoidable (low confidence: C3 may have leaned on more of C1's code)
- **Change:** `.claude/agents/phase-owner.md` (*Choosing your work*: a cluster that builds only on another's record shape waits for that shape, not for its code: commit the schema edit first and start the cluster beside the rest)
- **Expected:** about 18 critical-path minutes per run with a cluster that needs only another's schema
- **Watch:** phase owners idle on leaves while a cluster that needed only their schemas waited: how long, and whether the schema edits could have gone first
- **Harm:** a cluster started on a schema alone that then needs the other cluster's code and is redone, or a schema committed early that its own cluster later changes
- **Probe:** `report /landable once/i`
- **Status:** deferred: a later retro finds an owner idle for 10 min or more on leaves while a cluster that needed only their schemas waited
- **Runs:**
  - verify-changed-owner-gaps 2026-12-18: not exercised, probe matched nothing
  - grammar-follow-ups-2026-12-17 2026-12-18: not exercised, probe matched nothing
  - forms-word-drill 2026-12-19: not exercised, probe matched nothing
  - forms-role-letters 2026-12-19: not exercised, probe matched nothing
  - focus-epic 2026-12-19: not exercised, probe matched nothing
  - runner-idle-and-pause 2026-12-19: not exercised, probe matched nothing

### OPT-113 Run the --writes before a scoped check; skip it right before the full verify

- **Tier:** user-applied
- **Applied:** 2026-12-18, `545ca9fd3`, opportunity `scoped-verify-before-full-verify` (`tips-from_rulings-realizer-gaps.md` #4, `tips-from_rulings-compounds-pronouns.md` #3)
- **Cause:** a phase's last cluster took a `verify --changed` and then the full `verify` on the same tree, and scoped runs failed first, or passed and let the full run fail, on stale read-by blocks and section stamps a `--write` or a `--confirm` refreshes; about 47 critical-path minutes over 7 retros
- **Change:** `docs/meta/procedures/conducting.md#quiet-verification` (before the first scoped check of its own cluster the owner runs each `--write` its change touches and settles stale stamps, each committed alone; a cluster whose next check is the full `verify` takes no `verify --changed`, only its `npm test -- FILE`)
- **Expected:** about 2.6 to 14 critical-path minutes per run: one scoped run fewer per phase, and no scoped or full run that fails only on a stale generated block
- **Watch:** phase owners' `verify --changed` runs followed by the full `verify` with no edit between, and full `verify` runs whose first failure is a stale read-by block, grammar-rows block or stamp; and whether owners run the `--write`s before the scoped check
- **Harm:** a full `verify` that fails on an error a scoped check would have shown sooner, costing more than the scoped run saved, or a cluster committed with a failure that a later cluster then builds on
- **Probe:** `phase-owner: bash /verify -- --changed/`
- **Status:** kept
- **Runs:**
  - verify-changed-owner-gaps 2026-12-18: helped, the owner ran `test-doc-reads --write` (call 43) before `verify -- --changed` (call 44), which passed; the one full `verify` came after C2's doc edit (call 51) and passed first time (157 s)
  - grammar-follow-ups-2026-12-17 2026-12-18: not exercised, probe matched nothing
  - forms-word-drill 2026-12-19: no effect, P1's second launch ran `verify -- --changed` for C5 (03:50:35, about 2 min), then the full verify 4 s after its one small edit, which is the scoped run the change says to skip
  - forms-role-letters 2026-12-19: helped, the owner ran the `--write`s before its scoped checks (`page-readers --write` at call 45 before `verify --changed` at 46, `test-doc-reads --write` at 86 before 87), and its full `verify` (call 99) came after edits and failed on no stale block, only on a test no scoped check selects

### OPT-114 Nudge on an in-place rewrite of a watched file

- **Tier:** unattended
- **Applied:** 2026-12-18, `a8060afcd`, `tips-from_grammar-follow-ups-2026-12-17.md` #3
- **Cause:** a phase owner rewrote its handoff with `sed -i`, and its whole-file Write about 60 calls later was refused as changed since it was read, then read and written again; about 120k weighted tokens
- **Change:** `scripts/hooks/nudge-read-before-edit.mjs`, `scripts/hooks/nudge-read-before-edit.test.ts` (on a subagent's first `sed -i` or `perl -i` of a file under `docs/`, `src/` or `scripts/`, one line of context: Read a line of it before the next Edit or Write, or change it with Edit; its own once-per-agent key, logged as `nudge-read-before-edit`)
- **Expected:** about 120k weighted tokens per run in which an owner rewrites a file in place and later Writes it whole
- **Watch:** subagents that ran `sed -i` or `perl -i` on a watched file: whether a later Edit or Write of that file was refused as changed since it was read, and whether they read a line of it first
- **Harm:** owners or workers that answer the nudge with whole-file Reads they would not have made, costing more than the refusals it prevents
- **Probe:** `phase-owner: bash /\b(sed|perl) -i\b/` or `worker: bash /\b(sed|perl) -i\b/`
- **Status:** trial
- **Runs:**
  - forms-word-drill 2026-12-19: helped, the rewrite nudge fired twice (P1 second launch on `src/parse/gloss-inverse.ts`, P3 on `src/forms/drill.ts`); no Edit or Write was refused after it (0 edit-fail) and no whole-file Read followed
  - forms-role-letters 2026-12-19: not exercised, the owner's one `sed -i` (call 54) rewrote its own scratch script in `tmp/scratch/`, not a watched file, and no Edit was refused
  - focus-epic 2026-12-19: not exercised, probe matched nothing
  - runner-idle-and-pause 2026-12-19: helped, owners ran `sed -i` on watched files 10 times, and no later Edit or Write was refused (no `edit-fail` flag in any transcript)

### OPT-115 Compute a leaf fork's engine record when the leaves are forked

- **Tier:** unattended
- **Applied:** 2026-12-18, `8c03ca777`, `tips-from_grammar-follow-ups-2026-12-17.md` #4
- **Cause:** in `grammar-follow-ups-2026-12-17` the owner committed engine edits after its `--harness` start record and then forked leaves; C3's and C5's `engine-diff -- --diff` computed the fork's base record on the heavy slot behind another story's build, about 7 critical-path minutes and some 10 minutes of each leaf
- **Change:** `scripts/unit-worktree.ts` (a flag on `add`, such as `--engine-base`, that starts computing the fork commit's engine-diff record into the clone's store in the background unless the store has it), `docs/meta/procedures/conducting.md#harness-diff` (one sentence: an owner that committed engine or row edits since the start record adds leaves whose checks name `engine-diff -- --diff` with that flag)
- **Expected:** about 5 to 8 critical-path minutes per run in which leaves fork after engine edits and run `engine-diff -- --diff`
- **Watch:** leaves whose `engine-diff -- --diff` computed their fork's base record: how long they waited, and whether it held up the phase's end
- **Harm:** a background record computation that holds the heavy slot when a leaf's own check needs it, or records computed for leaves that never diff
- **Probe:** `worker: bash /engine-diff -- --(diff|wait)/`
- **Status:** deferred: a later retro finds a leaf whose `engine-diff -- --diff` computed its fork's base record and held up its phase by 5 critical-path minutes or more
- **Runs:**
  - forms-word-drill 2026-12-19: not exercised, probe matched nothing
  - forms-role-letters 2026-12-19: not exercised, probe matched nothing
  - focus-epic 2026-12-19: not exercised, probe matched nothing
  - runner-idle-and-pause 2026-12-19: not exercised, probe matched nothing

### OPT-116 Phase owner reads the own-phase print once, whole

- **Tier:** unattended
- **Applied:** 2026-12-19, `d4254828b`, `tips-from_forms-word-drill.md` #1
- **Cause:** in `forms-word-drill` every phase owner chained `conducting own-phase` with `cat` or `git log`, then took two to five turns to read the saved print (refused Reads by `guard-long-read`, `sed`/`awk` slices, a rerun with `head -150`), about 90k weighted where about 10k would do
- **Change:** `.claude/agents/phase-owner.md` (the *At the start* line: run the procedure in a call of its own, then Read the saved print once with `limit` at its line count, slicing nothing)
- **Expected:** about 20k weighted tokens per phase owner, about 80k per run
- **Watch:** phase owners' first turns: whether `conducting own-phase` runs alone, and whether its saved print is read in one Read with a `limit`, with no refused Read, slice or rerun of the procedure
- **Harm:** owners that read the whole print where they would have sliced less, or that skip the print and miss a step it names
- **Probe:** `hook guard-long-read` or `phase-owner: bash /tool-results\//`
- **Status:** trial
- **Runs:**
  - forms-role-letters 2026-12-19: helped, the owner ran `conducting own-phase` alone (call 2) and read its saved print in one Read with `limit: 180` (call 4, 9k), with one `wc -l` before it and no refused Read, slice or rerun
  - focus-epic 2026-12-19: not exercised, probe matched nothing
  - runner-idle-and-pause 2026-12-19: helped, each of the six owners read its saved own-phase print in one Read at call 4 (9k), with no refused Read and no rerun; each spent one extra `wc -l` call on it

### OPT-117 A resume after the user's decisions loads apply-user-decision

- **Tier:** unattended
- **Applied:** 2026-12-19, `3e04a7949`, `tips-from_forms-word-drill.md` #3
- **Cause:** in `forms-word-drill` P1's second launch, after the user's decisions, needed `conducting.md#open-decisions`, which `own-phase resume` leaves out, and fetched it in a later call (under 10k weighted)
- **Change:** `.claude/agents/phase-owner.md` (the *At the start* line: when the prompt says the user decided, also add `apply-user-decision`)
- **Expected:** under 10k weighted tokens per resume after a park
- **Watch:** phase owners resumed after the user's decisions: whether their first procedure call names `apply-user-decision`, and whether they still pull `conducting#open-decisions` on its own later
- **Harm:** owners that load `apply-user-decision` on a resume with no decisions, carrying sections they never use
- **Probe:** `phase-owner: bash /conducting#open-decisions/` or `phase-owner: bash /apply-user-decision/`
- **Status:** trial
- **Runs:**
  - forms-role-letters 2026-12-19: not exercised, probe matched nothing
  - focus-epic 2026-12-19: not exercised, probe matched nothing
  - runner-idle-and-pause 2026-12-19: not exercised, probe matched nothing

### OPT-118 Fixture names and cross-file renames in the npm-test-file warning

- **Tier:** unattended
- **Applied:** 2026-12-19, `bc2a48416`, `tips-from_focus-epic.md` #1
- **Cause:** in `focus-epic` the session used a real epic name (`forms-from-rows.md`) as a test fixture, so the scoped verify failed the cite-backlog lint and `epic-folders.test.ts`, and its `grep -rl scripts/ | xargs sed -i` repair also rewrote the tool-written `scripts/lib/build-job-reads.json` (about 173k weighted)
- **Change:** `scripts/hooks/procedure-at-edit.mjs` (the `npm-test-file` warning: name a fixture's epic or story with a made-up name; rename across files with `git grep -l`, leaving out `scripts/lib/*.json`)
- **Expected:** about 170k weighted tokens per run that writes backlog names into fixtures
- **Watch:** sessions that edit a `*.test.ts` file: whether a fixture names a real epic or story, whether a scoped verify fails the cite-backlog lint or `epic-folders.test.ts` on it, and whether a rename's `sed -i` touches `scripts/lib/*.json`
- **Harm:** a session that skips a needed rename, or that leaves a tool-written JSON file stale when it did need the change
- **Probe:** `bash /xargs sed -i/` or `edit scripts/**/*.test.ts`
- **Status:** trial
- **Runs:**
  - runner-idle-and-pause 2026-12-19: helped, 16 test-file edits by workers and owners; no scoped verify failed the cite-backlog lint or `epic-folders.test.ts`

### OPT-119 Re-record warning on a settings-key edit

- **Tier:** unattended
- **Applied:** 2026-12-19, `1064ddf66`, `tips-from_focus-epic.md` #3
- **Cause:** in `focus-epic` a new settings key (`focusEpic`) changed the store's settings snapshot, so the replay of `backlog-store-backup` scenes failed in the landing's full verify, and the re-record took calls 136 to 138 (about 75k weighted over recording at C1); the `store` warning names the re-record only for `scripts/lib/backlog-schemas.ts`
- **Change:** `scripts/hooks/procedure-at-edit.mjs` (a `settings-key` path warning for `scripts/lib/run-queue-settings.ts`: run `record-git -- --all --check` and record each module it names before the full verify)
- **Expected:** about 75k weighted tokens per run that adds or renames a settings key
- **Watch:** sessions that edit `scripts/lib/run-queue-settings.ts`: whether they run `record-git -- --all --check` before the full verify, and whether a full verify still fails on a git scene's replay after it
- **Harm:** sessions that re-record git scenes after a settings edit that adds no key, at a cost over the warning's saving
- **Probe:** `edit scripts/lib/run-queue-settings.ts`
- **Status:** trial
- **Runs:**
  - runner-idle-and-pause 2026-12-19: not exercised, probe matched nothing

### OPT-120 Name --test-timeout in the npm-test-file warning, and fire it on the runner's fake world

- **Tier:** unattended
- **Applied:** 2026-12-19, `4c4ac9690`, `tips-from_runner-idle-and-pause.md` #2
- **Cause:** in `runner-idle-and-pause` runner test runs hung with no per-test timeout (P4 call 44 sat 11.0 min until the Bash timeout, P5 calls 75-90 hung 2.4 and 7.4 min and bisected by hand), about 20 critical-path minutes and 350k weighted; the `npm-test-file` warning named `--test-name-pattern`, not `--test-timeout`, and fired only on a test-file edit, while P4's hang followed an edit of `scripts/lib/run-queue-world.ts`
- **Change:** `scripts/hooks/procedure-at-edit.mjs` (the `npm-test-file` warning: run several files with `--test-timeout=20000` and rerun a hung run with it; it also fires on `scripts/lib/run-queue-world.ts`), `scripts/hooks/procedure-at-edit.test.ts`
- **Expected:** about 20 critical-path minutes and 350k weighted tokens per run that changes the runner's waits
- **Watch:** phase owners that run several runner test files: whether the first run carries `--test-timeout`, and whether a test run still sits until its Bash timeout or is bisected file by file
- **Harm:** a per-test timeout that fails a slow but healthy test, so the owner reruns or chases a false failure
- **Probe:** `phase-owner: bash /npm test -- .*run-queue/` or `hook diagnose-background`
- **Status:** trial
- **Runs:**

### OPT-121 Session build starts the closing full verify with an hour's timeout

- **Tier:** unattended
- **Applied:** 2026-12-19, `9c0545ccf`, `tips-from_gloss-index-lazy-roots.md` #1
- **Cause:** in `gloss-index-lazy-roots` the session build started its closing `npm run verify` in the background with the default 10-minute Bash timeout, then stopped it (ToolSearch, TaskStop) and started it again with an hour: three turns at about 268k context, about 57k weighted avoidable; *Landing* step 1 of `session-builds.md` did not say how to start it, and only the baseline's line in `conducting.md#quiet-verification` gave the timeout
- **Change:** `docs/meta/procedures/session-builds.md` (*Landing* step 1: run the full verify with `run_in_background` and a Bash timeout of 3600000 ms, as for the baseline)
- **Expected:** about 57k weighted tokens per session build
- **Watch:** session builds at landing: whether the full `npm run verify` is started once with `run_in_background` and a 3600000 ms timeout, or stopped and started again
- **Harm:** a full verify that hangs for the hour where a shorter timeout would have stopped it sooner
- **Probe:** `session-build: bash /^(sleep [0-9]+; )?pgrep -af "scripts\/verify/` or `session-build: bash /^npm run verify 2>&1/`
- **Status:** trial
- **Runs:**
