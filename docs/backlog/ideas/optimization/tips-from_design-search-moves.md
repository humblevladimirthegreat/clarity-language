# Tips from the run of design-search-moves

**Status:** IDEA, 2026-12-19.

The run took two phases, $13.86, 4.7M weighted tokens and 93 min of phase time (P1 25 min, P2 68 min, each owner alone with no subagents). Size 3, it ran 2: it did not run far from its size.

## Problem

### Token findings

1. **Phase 1 searched for the `phaseCap` value it never needed.** Owner `aff988fe`, calls 21-26: six one-lookup turns at 96k-105k context (`run-queue --status`, greps of `tmp/state/queues/*.json`, the launch request, `scripts/lib/*.ts`, `planning#phases`), about **113k weighted**. The phase owner needs the cap only when its prompt says it owns the final phase (`phase-owner.md`, *The final phase*), and this prompt said nothing about it. It should have cost 0. The `lookup-chain` nudge fired at the end of the chain (22:46) and the owner batched its reads after it, but by then the hunt was over.

### Time findings

2. **Phase 2's timing probes let slow solves run to their end, and tuned Clingo's strategy before the program's shape.** Owner `a1df067e`, transcript calls 55-97 (token-report calls about 39-49), 23:27 to 00:05: seven timing runs of `moves-probe4/5/6.ts hooks` took 4.3, 3.3, 6.2, 5.7, 2.3, 1.3 and 10.9 min. Three of them (6.2, 5.7 and 10.9 min) timed other `--opt-strategy` settings, and the last ran into the 600 s Bash timeout (the gaps of 6.5, 5.8 and 11.1 min in the pack). Each ran with only the Bash `timeout` of 600000 and no shell `timeout`. The fix that worked, splitting the move's choice into kind, set, jobs and cell, timed in 7 s (call 111). About **38 critical-path minutes**, and about **150k weighted** for the API calls between the probes, each re-reading a 160k-180k context, several past the cache's five minutes. Capped at `timeout 60` a probe, with a kill read as *too slow*, the same runs would have taken about 10 minutes; going to the program's shape (a choice over whole moves, a `#sum` over their totals) before the strategies would have cut the three strategy runs. About **25 min** and 100k weighted avoidable.

## Sketch

1. **phase-owner.md: never look up the cap.** In `.claude/agents/phase-owner.md`, *The final phase* bullet, add: "Otherwise the cap does not concern you: never look up `phaseCap` or the runner's settings." One sentence that tightens a line already there. Confidence: medium.
   **Tier:** `unattended`
   **Probe:** `phase-owner: bash /phaseCap/`

2. **A probe-timeout warning in the edit-time hook.** In `scripts/hooks/procedure-at-edit.mjs`, beside `npm-test-file`, an advisory Bash warning shown once a session on a command that runs `tsx` on a file under `tmp/scratch/` or the scratchpad with no shell `timeout N` before it: "probe-timeout: prefix a probe with `timeout 60` (or the most you will wait), and take a kill as the answer *too slow*; never let a probe run to the Bash limit. A slow solve is most often the program's shape (a choice too wide, an aggregate over it), so look there before the solver's options." Its test uses the command from transcript call 95 (`npx --no-install tsx tmp/scratch/moves-probe6.ts hooks …`). Confidence: medium.
   **Tier:** `unattended`
   **Probe:** `hook procedure-at-edit` or `phase-owner: bash /tsx tmp\/scratch\//`

3. **The reason for the split in the design-search page.** In `docs/meta/design-search.md`, *Moves*, after *The move* bullet, one sentence: a single choice over whole moves, with a `#sum` over their totals, made a hooks solve take 10 to 200 s, and the split choices take 3 s, so a later change keeps the split and changes the program's shape before Clingo's strategy. This is an engine page, not on the unattended list. Confidence: medium.
   **Tier:** `needs-user: engine-page wording, outside the unattended kinds`
   **Probe:** `phase-owner: bash /opt-strategy/`

## Open questions

- **Where the probe warning lives.** Options: (a) the advisory warning in `procedure-at-edit.mjs` (sketch 2); (b) a sentence in `phase-owner.md` on timing probes; (c) extend `diagnose-background`, which fires only after the 600 s are spent. **Recommendation:** (a), since it fires before the first slow probe and costs no context in runs without one. Confidence: medium.

## Ledger watch

OPT-011: not exercised, no Bash call ran to its timeout on an empty file variable; the one timeout (P2, call 95) was a slow Clingo probe, and the probe matched heredoc scripts and that probe's `pkill`
OPT-051: helped, diagnose-background fired once (P2, 00:05, the probe that ran to the 600 s timeout); the owner stopped it in 3 calls (2 `pkill` denies, then `kill` by pid) and capped its next probes with `timeout 500`; 0 deny-stdin-read fires; no heredoc call ran to a timeout
OPT-065: helped, lookup-chain fired once on each owner (P1 22:46 after the phaseCap hunt, P2 23:19 after three greps); the reads after each came in parallel calls (P1 calls 27-29 and 31-32 in shared API calls), with no one-lookup chain of three turns after either fire
OPT-071: not exercised, its trigger was not met: no one-lookup chain of three or more turns after either lookup-chain fire
OPT-094: not exercised, guard-long-read nudged the P1 owner on a whole Read of `docs/meta/design-search.md`, not a subagent on a saved tool output; the run had no subagents
OPT-118: helped, both owners edited `*.test.ts` files (`cost.test.ts`, `moves.test.ts`); no fixture names an epic or story, no scoped verify failed the cite-backlog lint, and no `sed -i` touched `scripts/lib/*.json`
OPT-120: not exercised, no runner test file ran; the one test run (P2, `moves.test.ts`) carried `--test-timeout=60000` from its first call
OPT-122: helped, both fires came on a chain after the opening (P1 about call 24, P2 about call 35), not at call 3, and no one-lookup chain cost anything after them
OPT-123: not exercised, its trigger was not met: the P2 owner past 150k context made no run of 10 one-search lookup turns
OPT-024: not exercised, probe matched nothing
OPT-025: not exercised, probe matched nothing
OPT-026: not exercised, probe matched nothing
OPT-027: not exercised, probe matched nothing
OPT-038: not exercised, probe matched nothing
OPT-039: not exercised, probe matched nothing
OPT-040: not exercised, probe matched nothing
OPT-045: not exercised, probe matched nothing
OPT-046: not exercised, probe matched nothing
OPT-060: not exercised, probe matched nothing
OPT-062: not exercised, probe matched nothing
OPT-066: not exercised, probe matched nothing
OPT-068: not exercised, probe matched nothing
OPT-069: not exercised, probe matched nothing
OPT-072: not exercised, probe matched nothing
OPT-073: not exercised, probe matched nothing
OPT-074: not exercised, probe matched nothing
OPT-075: not exercised, probe matched nothing
OPT-080: not exercised, probe matched nothing
OPT-081: not exercised, probe matched nothing
OPT-082: not exercised, probe matched nothing
OPT-083: not exercised, probe matched nothing
OPT-084: not exercised, probe matched nothing
OPT-085: not exercised, probe matched nothing
OPT-086: not exercised, probe matched nothing
OPT-087: not exercised, probe matched nothing
OPT-088: not exercised, probe matched nothing
OPT-089: not exercised, probe matched nothing
OPT-090: not exercised, probe matched nothing
OPT-093: not exercised, probe matched nothing
OPT-095: not exercised, probe matched nothing
OPT-096: not exercised, probe matched nothing
OPT-097: not exercised, probe matched nothing
OPT-098: not exercised, probe matched nothing
OPT-099: not exercised, probe matched nothing
OPT-101: not exercised, probe matched nothing
OPT-103: not exercised, probe matched nothing
OPT-104: not exercised, probe matched nothing
OPT-106: not exercised, probe matched nothing
OPT-107: not exercised, probe matched nothing
OPT-108: not exercised, probe matched nothing
OPT-110: not exercised, probe matched nothing
OPT-111: not exercised, probe matched nothing
OPT-112: not exercised, probe matched nothing
OPT-115: not exercised, probe matched nothing
OPT-117: not exercised, probe matched nothing
OPT-119: not exercised, probe matched nothing
OPT-121: not exercised, probe matched nothing
