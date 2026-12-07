# Tips from the who-knows-what run

**Status:** IDEA, 2026-12-07. Written by the retro after `npm run run-queue` ran `who-knows-what.md` (planning 19:33 to 19:41 UTC, phases P1 20:33 to 20:56, P2 21:10 to 21:40 and P3 22:03 to 22:10 UTC, 2026-12-07), in one of four slots beside `ageben-spec`, `bounded-evaluator` and `word-shape-leftovers`.
**Related:** [worker.md](../../../../.claude/agents/worker.md), [lexicon-search.ts](../../../../scripts/lexicon-search.ts), [read-ageben.md](../../../meta/procedures/read-ageben.md), [unit-worktree.ts](../../../../scripts/unit-worktree.ts), [heavy-lock.mjs](../../../../scripts/lib/heavy-lock.mjs), [queues.md, slots](../../../meta/procedures/queues.md#slots)

## Problem

The run cost about 5.9M weighted tokens: the planner and its five research units 1.2M, the three conductors 1.7M, and the seven workers 2.7M. Planning took 7.4 minutes, P1 22.7, P2 29.6 and P3 7.3.

**Tokens**

1. **Two workers looked up Ageben words by grepping the lexicon and the grammar pages (about 77k weighted tokens, about 50k avoidable, and 1 minute).** The plan gave U4's repro in English only (*Alazun has a cat*, *It is black*).
   - P2, U4's continuation (`a6e31f40`), calls 11 to 18: eight calls and 62k weighted tokens. It grepped `data/*.json`, `data/lexicon-published.csv` and `docs/grammar/` for *cat*, *black*, *have* and *possess*, then ran two `parse.mjs --check-lexicon` batches to try forms.
   - P1, U2 (`ae1715a0`): two greps of `data/lexicon-published.csv` for a list of English glosses, about 15k (estimated from its context, not measured per call).

   `npm run -s lexicon-search -- cat` prints the root `ogoze` in one call, and `node scripts/find-english.mjs '<phrase>'` finds a construction such as *has a* in the examples. `worker.md` names `--check-lexicon` for checking a form, and names neither tool for finding one. One search per word and one check batch would have cost about 25k.

**Time**

1. **Waits on the machine's one heavy-build slot took 9.9 minutes of the critical path.** This is the cause `tips-from_word-shape-leftovers.md` measured in the same window. Its waits in this run, from the main checkout's `tmp/state/heavy-runs.jsonl`:
   - P1's start baseline (in the background): waited 331 s, ran 116 s. Conductor call 18, `unit-worktree add U1 U2`, waited 399 s for it, so the workers started 7.9 minutes into the phase.
   - P1's full verify (call 37): waited 111 s, ran 133 s.
   - P2's start baseline: waited 108 s, ran 129 s. Call 28, `unit-worktree add U3 U4 U5`, waited 112 s for it.
   - P3's second full verify (call 31): waited 42 s.

   With a free slot each time, P1 would have taken about 15 minutes. The workers' part is larger than the slot's: `unit-worktree add` waits for its checkout's baseline whether or not the slot is free, 511 s (8.5 minutes) over the two phases, and the conductor had its notes and briefs ready before the baseline ended both times.

**Not proposed**

- The run spanned 157 minutes and its steps took 67. The rest was the runner's holds and the user's restarts, each by design or fixed on `main` since:
  - 32 minutes held after planning for `ageben-spec`'s footprint (`src/interpret/`).
  - 19 minutes when the runner was started again at 20:33. This ended a first P1 conductor (session `6db9880a`, 19 calls, 0.2M weighted tokens, not in the totals above).
  - 15 minutes when a reload in the settings file waited for `word-shape-leftovers`' P1 to end.
  - 10 minutes stopped twice after P2, because P3 was left with no unit. `f2fa5e378` fixed it.
  - 13 minutes held by drift for `ageben-spec`'s merge. `7ce0f40b2` made `AGENTS.md` and `scripts/lib/test-doc-reads.json` merge-safe.
- P1's report blames an agent file for the full start baseline. The refusal was right: 550 paths outside the reusable folders had changed since the last full run, and the message names only the first. That is now a follow-up.
- P3's extra full verify (3.3 minutes with its slot wait) is under the bar, and its cause is already in `follow-ups.md`.
- U4 reached the 100k context cap after its first item, and a fresh worker did the second (312k weighted tokens, 3.8 minutes). Both items edit `view.ts`, so they could not have been two units of one wave, and neither worker read a file whole.

## Sketch

1. **Name the two search tools in the worker's agent file.** In `.claude/agents/worker.md`, beside the `--check-lexicon` line: to find the Ageben word for an English gloss, run `npm run -s lexicon-search -- <word>`, one call per word; to find how a phrase is said, run `node scripts/find-english.mjs '<phrase>'`; never grep `data/` or `docs/grammar/` for a gloss. Confidence: medium. Two workers of seven did this, and the search printed the root on the first try here.
   **Tier:** unattended

2. **Take the workers off the baseline's wait.** The slot's own fix is the user's choice among the shapes in `tips-from_word-shape-leftovers.md`. This run adds one shape that needs no second slot, (e) under *Open questions*. Confidence: medium that (e) removes the 8.5 minutes measured here.
   **Tier:** opportunity: heavy-slot-wait, 9.9 critical-path minutes

## Open questions

- **How should the workers get their baseline while the slot is busy?** This adds to (a) to (d) of `tips-from_word-shape-leftovers.md`.
  - (e) `unit-worktree add` makes the worktrees at once and no longer waits for the checkout's baseline. A unit's first `verify --changed` waits for the baseline then, and copies it. A worker's first check comes minutes after its start, so the baseline has usually ended by then. It touches `scripts/unit-worktree.ts` and the place where a unit worktree reads its baseline.
  - (f) Leave `add` as it is, and let (a) or (b) shorten the wait.

  **Recommendation:** (e), with **medium** confidence. It removes the wait from the critical path at any number of slots, and it weakens no check: the unit still compares against the same baseline. The risk is a worker whose first check comes before the baseline ends; it waits then as `add` waits now.

## Ledger watch

- OPT-003: not exercised, the run had no rows unit (seven workers: five on `src/interpret/` code, one research unit and one audit)
- OPT-011: not exercised, no Bash call of the 3 conductors ran to its timeout (the longest, `unit-worktree add`, took 399 s waiting for the baseline), and each process ended within 1 s of its transcript's last entry
- OPT-016: not exercised, the one continuation (U4) belongs to a unit that runs no `engine-diff`, and the plan runs none
- OPT-017: not exercised, no unit corrected a move target or an anchor; the U4 continuation's 8 search calls were for Ageben words, and A1's one rerun came from a speaker key in the conductor's notes
- OPT-018: not exercised, the planner's 50 calls applied nothing under `src/` or `scripts/`; its probes wrote only to `tmp/scratch/`
- OPT-019: helped, no tool result in the 7 workers' transcripts holds *modified since read* or *has not been read yet*, against 11 refused Edits in 5 of 13 workers in the run that raised it; U4 and its continuation edited with scratch scripts (calls 15 and 27; 26, 30 and 37), and the continuation read `log.ts` with Read (call 20) before its three Edits
