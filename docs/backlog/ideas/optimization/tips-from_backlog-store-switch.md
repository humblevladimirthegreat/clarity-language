# Tips from the backlog-store-switch run

**Status:** IDEA, 2026-12-10. Written by the retro after `npm run run-queue` ran `backlog-store-switch.md`: one planner (fable, eight research units, no revision or trim), then phases 1 to 4, with one stop for the user's decisions in phase 1. The runner skipped the retro (`skipRetro`); the user ran it by hand after the merge. The conductors and their units ran on fable (`fableOverride`).
**Related:** [planning.md](../../../meta/procedures/planning.md), [brief.ts](../../../../scripts/brief.ts), [test.mjs](../../../../scripts/test.mjs), [build-output.ts](../../../../scripts/lib/build-output.ts), [optimization-ledger.md](../../../meta/optimization-ledger.md)

## Problem

The run cost $142.28 and 26.6M weighted tokens: planning 23 minutes ($15.48), P1 30 minutes, then a 74-minute hold for the user's decisions and 17 more minutes, P2 31, P3 42, P4 59. No phase waited on the heavy lock. Planning qualified for nothing new: the eight research units ran at once, and its one avoidable cost (calls 31 to 33, about 90k, clearing a `[procedure]` tag) is gone since OPT-048. W1's stop in P1 was a real design finding (a module cycle, 40 failing tests) for the user, so it is not counted.

### Tokens

1. **Two-item units with too many files hit the worker's cap, and 12 continuations redid the setup.** Every unit that stopped at its cap had two items, so none matched *When a unit splits*'s shape (more than two items) and *Unit shape* tagged none of them. Their sizes at the phase's start: C4 4 files, C5 6, C8 10 (P2), X1 9 (P3), X2 12, D1 16, Z1 13 (P4). X2's first worker wrote only the production code (141k peak) and landed a patch. The tests then took X2-B, X2-C and X2-D, and X2-E did the trim: five workers, 2.55M weighted. M1 (9 files, P3) finished alone but reached 176k context. The 12 continuation workers cost 5.3M. Each one reread an 11k to 13k brief, carried for 45k to 85k (X2-C 68k, X2-D 71k, X1-B 85k), and reread the code the first worker had read. Each first worker ran its last calls at 127k to 166k context. The conductors spent about 60k to 150k on each of seven relaunch rounds, diagnosing the cap and writing notes (`cce2634b` calls 29 to 34, `e16c9a62` 33 to 38, `ac4d2813` 26 to 36). About **1.5M to 2M weighted tokens** were avoidable, plus **about 30 critical-path minutes**: P2 about 8 (C4's chain ran 21 minutes against about 12 for the rest), P3 about 10 (X1's three workers ran 29 minutes against M1's 15; part of that was a gap the plan missed, the seed store's clock), P4 about 15 (X2-E's late round, and Z1-B and Z1-C starting 7 minutes after Z1). If the units had been split at planning, each worker would have stayed under about 100k context, and the work would have been the same. Every two-item unit with more than 8 files stopped or came near its cap (C8, X1, M1, X2, D1, Z1). No two-item unit with 8 files or fewer needed a continuation except C4 and C5.
2. **A `tail` on a scoped `npm test` cut a failing test from the footer, and the conductor committed before it saw it.** In P4, after the merge, the conductor ran `npm test -- <5 files> | tail -30` (`cce2634b` call 51). It fixed the one failure it saw and committed at call 62. Calls 63 to 66 then found the second failure in `scripts/run-queue.test.ts`, fixed it and made a second commit: about **65k weighted tokens** and 2 minutes. `testFailureLines` (`scripts/lib/build-output.ts`) prints one block per failure, a name, a location, the assertion lines and a rerun line, under a header line at the top. Nothing at the end gives a count, so a `tail` that cuts the first block gives no sign that anything is missing. If the last line had given the count, the conductor would have seen both failures and made no second round. *Recurring shapes* points the same way: 6 workers spent 15 calls grepping `^✖` out of saved test logs.

## Sketch

1. **End `npm test`'s failure footer with a count.** In `scripts/test.mjs`, after the failure blocks, print one closing line: `N failing tests in <files>; each is listed above (full output: <log>)`. A `tail` then always keeps the count. `token-report-parse.ts` matches `^Failing tests` and `✖ failing`, and the new line matches neither. Confidence medium.
   **Applied by the user, 2026-12-10, as OPT-050 (`5482e1da8`).**
   **Tier:** needs-user: it changes `npm test`'s default output; it adds no flag or mode **Probe:** `conductor: bash /npm test\b[^|\n]*\|\s*tail\b/` or `worker: bash /npm test\b[^|\n]*\|\s*tail\b/`

**Not proposed**

- **A unit-size rule for finding 1: turned down by the user, 2026-12-10.** The retro sketched a split for a two-item unit over more than 8 files, in *When a unit splits* and in `splitShape`; a rule of no unit over 8 files, or over a token size of its **May edit** files, was weighed too. `npm run token-report -- --unit-sizes` measured every unit with a phase start commit: 332 units of 45 stories, 17 with more than one worker. Neither measure separates them. By **May edit** tokens at the phase's start, the continued units were 5 of 114 under 10k, 5 of 93 at 10k to 25k, 1 of 76 at 25k to 50k, 2 of 35 at 50k to 100k, and 4 of 14 over 100k; by files, 4 of 153 at 0 to 3, 4 of 93 at 3 to 6, 3 of 43 at 6 to 8, 2 of 25 at 8 to 12, and 4 of 18 over 12. Nine of the 17 are this story's, at 13k to 255k tokens; outside it, 1 of 11 units over 100k continued, and `simplify-numbers-magnitude-and-spelling`'s S1 (14 files, 109k) and Z1 (9 files, 125k) each finished with one worker. A threshold would mostly flag units that ran fine. What set this story apart is not measured yet; one guess is one refactor across closely coupled runner modules and their large test files. The *Unit shape* section now gives each unit's **May edit** tokens, so a later retro can check the question again.

## Ledger watch

OPT-011: not exercised, no Bash call ran to its timeout in the run's 1,449 calls (no `timeout` flag); the 85 probe matches are conductor commands with `$wt` or `$f` set
OPT-017: not exercised, trigger not met: W1 lost 2 calls on a refused `move-decl` (P1) and X2-E moved `passedOverLines` in 3 calls after a dry run; no unit spent 5 calls correcting a target its plan gave it
OPT-023: helped, 1 line: the planner's `brief --phase 2` (call 29) printed *no units to brief*, quoting "no unit changes a signature another's file calls"; the planner reworded the line in its next call (30), and call 34 briefed all 8 units; before the entry this took 6 to 7 calls
OPT-025: not exercised, trigger not met: C4-B's 2 calls on `verify-last.log` (P2) looked for the build that the missing `vue-tsc` skipped, and no worker searched for a `no verdict` sentence
OPT-026: not exercised, `npm run run-queue` drove the story, so no runner session ran
OPT-030: not exercised, no worker read a code file over 1,000 lines whole: the 94 probe matches on `scripts/run-queue.ts` (1,499 lines) and `scripts/run-queue.test.ts` (1,805) were ranges, and the largest code read was C4's `scripts/backlog.ts`, 10k tokens
OPT-034: not exercised, no plan was committed on the branch when the planner started (it wrote the plan at call 28); the probe matched `git diff --stat` inside a scratch fix script
OPT-035: not exercised, `brief` printed no `large` advice line; its one tag was Z1's `[procedure ~4460t]`
OPT-037: not exercised, trigger not met: the P4 conductor's two `run-queue.test.ts` fixes moved assertions to the merged lifecycle, and its `sed` on `run-queue-state.ts` fixed a type import; no two units built one mapping
OPT-046: not exercised, phases 1 to 3 ran before `52f39b8f2` reached the branch, and phase 4's start baseline ran every job (`vue-tsc` present since P3); its workers' 3 `verify-last.log` greps looked for the pass line and the rerun list
OPT-048: not exercised, the planner ran before `2b0ad9d20` reached the branch: its `brief` still tagged Z1 `[procedure ~4460t]`, and calls 31 to 33 (about 90k weighted) dropped `scripts/backlog.ts`, `scripts/run-queue.ts` and most `run-queue-*.ts` from Z1's **May edit** to clear the tag (P2's conductor added `scripts/backlog.ts` back). That is the cost the entry removes. *Unit shape* tagged no unit
OPT-049: not exercised, `d2005b592` reached `main` at about 03:30 UTC, after the rebase before phase 4, so no session of the run had the hook: 0 `deny-heredoc` fires against 126 heredocs the probe matched
OPT-003: not exercised, probe matched nothing
OPT-016: not exercised, probe matched nothing
OPT-018: not exercised, probe matched nothing
OPT-024: not exercised, probe matched nothing
OPT-027: not exercised, probe matched nothing
OPT-038: not exercised, probe matched nothing
OPT-039: not exercised, probe matched nothing
OPT-040: not exercised, probe matched nothing
OPT-041: not exercised, probe matched nothing
OPT-043: not exercised, probe matched nothing
OPT-044: not exercised, probe matched nothing
OPT-045: not exercised, probe matched nothing
