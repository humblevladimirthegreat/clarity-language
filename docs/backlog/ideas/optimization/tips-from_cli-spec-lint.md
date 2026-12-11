# Tips from the cli-spec-lint build

**Status:** IDEA, 2026-12-11. Written by the retro after the interactive build of `cli-spec-lint.md` in session `2c8139bf` (20:13 to 21:05 UTC, one `worker` leaf for C2, $9.4 priced, 3.7M weighted tokens; the user landed it from a terminal, merge 401beaf1b). The story's `spent` entry and its `full-runs.jsonl` line with role `interactive` name session `c104682a`, an unrelated session, because the claim ran inside a compound command (fixed by 1855de2a7). Those records are wrong for this story, so this retro measured `2c8139bf` with `token-report --session`.
**Related:** [heavy-lock.mjs](../../../../scripts/lib/heavy-lock.mjs), [worker.md](../../../../.claude/agents/worker.md), [optimization-ledger.md](../../../meta/optimization-ledger.md)

## Problem

One time cause clears the bar. It also caused the only token cost that clears it. Nothing else reached 50k weighted tokens or 5 critical-path minutes. The session spent 37 calls (79 to 116, about 1M weighted tokens) on the claim recording the wrong session. That cause is fixed and left out here.

Time:

1. **The start baseline waited 32 minutes for the machine's one heavy slot, and every scoped check in the run waited behind it (about 28 critical-path minutes; about 80k weighted tokens of leaf polls).** The baseline (`verify --baseline --reuse --snapshot`, call 9) asked for a slot at 20:14:30. It could not reuse anything: `e33daf0be` was committed on `main` at 20:11 with no full run. Per `tmp/state/heavy-runs.jsonl`, it waited 1921 s and then ran 162 s, saving at 20:49:11. The slot freed at about 20:18:22. A `build.mjs` in the `simplify-clause-words-glosses` worktree had asked 77 s *after* the baseline, at 20:15:47, and it took that slot. The slot wait is a race: each waiter retries `flock -n` and sleeps between rounds, so it is not a queue. That build then held the slot for 1688 s. The 15-minute slot cap that would have stopped it (252fd91fd) landed at 20:58, after this wait.
   - The baseline held the run checkout's lock for the whole wait. C1's scoped `verify --changed` (call 50, 20:24) and `verify --wait` (call 53) queued behind it, so C1's commit (call 55) came at 20:53 instead of about 20:28.
   - The C2 leaf's scoped verify (`a6fac15e` call 38, 20:21) queued on the same lock. The leaf then spent calls 39 to 48 (92k weighted, 30 min) polling it in loops that each ran into the subagent's 180 s Bash cap. Its report, with the `ageben.ts` question for the user, arrived at 20:53:31 instead of about 20:25.
   - With a first-come slot, the baseline would have run from 20:18 to 20:21, and both scoped checks would have been done by about 20:28. That is about 25 to 28 minutes earlier for everything after them, and about 80k of the leaf's polls avoided. The cap alone would have saved about 13 of those minutes.

## Sketch

1. **Hand out heavy slots in the order runs asked for them.** In `scripts/lib/heavy-lock.mjs`, a waiter would write a ticket (its pid and asked time) to `heavy-slots/` before its first try. It would take a free slot only when no live waiter has an earlier ticket, dropping dead tickets by pid, as `<n>.holder.json` already names a holder. The wait line would add its place in the queue. The test in `scripts/lib/heavy-lock.test.ts` would start two waiters out of order on one slot. This changes the shared lock every checkout uses, so it is outside the *Unattended* kinds. Confidence **medium**: it helps only when runs overlap, which they do whenever the queue and an interactive build run together, as on this day (four checkouts asked for the slot between 20:07 and 20:16).
   **Tier:** `opportunity: heavy-slot-wait-order, about 28 critical-path minutes and 80k weighted tokens per run`

## Open questions

1. Should the order be strict first-come, or should a phase's start baseline go ahead of a merge's or a gate's `build.mjs`? A baseline gates every scoped check of its run, as here, while a merge build gates only its own merge. **Recommendation:** strict first-come. It is simple, and with the 15-minute cap no waiter waits more than one cap per run ahead of it. Revisit if a retro finds a baseline that waited behind two or more builds. **Medium** confidence.

## Ledger watch

OPT-026: not exercised, an interactive build with no runner session
OPT-051: helped, 9 `diagnose-background` fires (session 5, C2 worker 4) and 0 `deny-stdin-read`; after each, the session waited (`verify --wait`) or did other work (C3 edits during call 50's wait), and the worker started another poll; no moved verify was started again
OPT-055: not exercised, no edit of `scripts/lib/backlog-schemas.ts`
OPT-059: not exercised, no phase owner; the session's one new `lint meta docs` key (drill-generation.md `--band`) was expected until C2 landed, and the session checked it again with `lint:meta-docs -- --rule flags` (call 69), not with the scoped verify
OPT-060: not exercised, probe matched nothing
OPT-061: not exercised, no handoff in an interactive build
OPT-062: not exercised, probe matched nothing
OPT-064: not exercised, no phase owner; the interactive session's *Cluster growth* (mean ratio 7.51 over 3 spans in 1 session, against CLUSTER_FACTOR 2.5) includes the user conversation and is left out of the factor
OPT-065: not exercised, no phase owner; the one `lookup-chain` fire was in the interactive session (judged under OPT-067)
OPT-066: not exercised, the full verify (call 76, about 3 min) showed no token-report shard on the critical path
OPT-067: no effect, `lookup-chain` fired at 20:14:40 after the session's 3 one-lookup turns (calls 1 to 3); calls 10 to 25 then grouped several lookups per call, but a 4-turn chain (calls 56 to 59, 74k at 185k to 190k context, partly dependent) came later
OPT-068: not exercised, the C2 worker ran the `until grep -qE "verify[^:]*: (PASS|FAIL)"` loop (calls 39, 40, 42, 43), but its verify was queued on the checkout lock for the whole time, so no verify line was written while a loop ran; each loop ended at the 180 s Bash cap
OPT-069: not exercised, probe matched nothing
OPT-070: not exercised, no `verify --changed` on a clean tree
OPT-071: not exercised, no phase owner; the interactive session's 74k chain after its fire (calls 56 to 59) is the shape its trigger names
