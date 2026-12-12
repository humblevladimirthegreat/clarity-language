# Tips from the simplify-reference-binding run

**Status:** IDEA, 2026-12-12. Written by the retro of `simplify-reference-binding.md`, which `npm run run-queue` ran in two phases (00:05 to 00:46 UTC, $8.60, 3.0M weighted tokens). P1's owner cost 2.50M, with one worker (C2) at $1.87 of it. P1's fix session after the gate cost 120k and P2 cost 393k. The pack's *Hook fires* said none, and the triage ruled out every `hook` and `phase-owner:` probe. The run worktree's `tmp/state/hook-fires.jsonl` holds 30 fires for the run's sessions, and its `full-runs.jsonl` holds the owners' roles. Both gaps are already in `follow-ups.md`, so the watch lines judge OPT-064, OPT-065 and OPT-071 from that log.
**Related:** [phase-owner.md](../../../../.claude/agents/phase-owner.md), [context-threshold.mjs](../../../../scripts/hooks/context-threshold.mjs), [verify.ts](../../../../scripts/verify.ts), [cluster-size.ts](../../../../scripts/lib/cluster-size.ts)

## Problem

Token findings:

1. **The P1 owner read C2's files while mapping, then handed C2 to a leaf that read them again.** In preflight the owner read `word-reach.md` 283 to 367 (call 7), all 236 lines of `discourse-slots.ts` (call 15) and `discourse-slots.test.ts` 1 to 60 (call 17). It carried them from 22k to 197k of context, about 79k weighted. The C2 leaf then read the same 4 files again (*Shared reads*: 5 calls, 11k, carry 68k, all of them first read by the owner). Total about 147k. Sizing C2 from `grep` and `outline --cluster` and briefing from that would have cost about 15k. OPT-063 (`kept`) put this rule in `phase-owner.md`, *Hand off leaves.*: "decide which clusters go to leaves … before you read any of their bodies". The owner did not follow it, and the same miss happened in `interactive-claims` (173k).
2. **P1 handed off with two failing tests that its scoped verify could not reach.** C1 removed the `resumeUnbound` rejection. `src/parse/parse.test.ts` and `src/retie/retie-tokens.test.ts` still expected it. Both reach `resolve.ts` only through `src/parse/index.ts`, and `verify --changed` runs only a changed source's direct importers. The owner grepped for the id (call 8) but not for the message. It changed the `/whole stem/` test in `resolve.test.ts` (call 65), but a grep for that message would also have found the retie test. The owner then handed off at 193k of context without a broader test run. The gate's full `npm test` failed. A fix session followed (`ec853cc7`, 120k weighted, 2.2 min) and then a second gate (4.2 min between sessions), about 6.4 critical-path minutes in all. A grep for the message and `npm test -- src/parse src/retie` in P1 would have cost about 50k and 1 to 2 minutes. Avoidable: about 70k and about 5 minutes.
3. **The C2 leaf made one-lookup chains, which the lookup-chain nudge does not reach.** Worker `a8a75adc` made chains at calls 9 to 12 (19k), 19 to 21 (16k), 36 to 38 (32k) and 47 to 50 (26k), 93k in all. Batched, they would have cost about 35k, so about 60k was avoidable. `chainDue` in `context-threshold.mjs` returns early for any subagent.

Measured, with no cost of its own:

4. **`CLUSTER_FACTOR` (2.5) is under the measured growth again.** This run's spans are C1 3.8, C3 4.9 and C4 5.0, a mean of 4.54 over 3 spans in 2 phases, and tightly spread. The P1 owner started C1 with 91k left (the commit report at call 36). C1 grew 80k, which left no room to merge C2 or run broader tests (finding 2). With this run, OPT-064's runs hold 11 phases. Their span-weighted mean is about 5.0, or about 4.1 without `simplify-hooks-relations-landmarks`'s 24.0 outlier on a 0k read. OPT-064's **Watch:** asks for a proposal once the mean is more than 20% off.

## Sketch

1. **Nudge a phase owner's long read before its first cluster commit.** `scripts/hooks/context-threshold.mjs` already runs only in a phase owner's session (`PHASE_OWNER_CONTEXT`). Add a PostToolUse check, logged as `map-read`. Before the session's first `git commit` naming a cluster (`<id> C<n>:`), a Read of more than about 80 lines, or a `sed -n A,Bp` or `cat` of more than about 80 lines of a file under `src/`, `scripts/` or `docs/` (outside `docs/backlog/` and `docs/plans/`), adds a once-per-session `additionalContext`: "While mapping, size clusters from `grep` and `outline --cluster`; read a cluster's bodies only when you start it, since a leaf reads its files again." Test it in `context-threshold.test.ts` with call 15's command, `sed -n 1,236p src/parse/discourse-slots.ts`. This refines OPT-063. Confidence **medium**.
   **Tier:** unattended
   **Probe:** `hook map-read`
2. **Grep the tests for a rejection's message as well as its id.** In `.claude/agents/phase-owner.md`, *Choosing your work.*, extend the sentence on a cluster that changes a spelling or a form. A cluster that removes or narrows a rejection also greps `src` and `scripts` for its message text, since tests assert the message and reach the rule through `src/parse/index.ts`, which `verify --changed` does not follow. That is one clause on a line already there. Confidence **medium**.
   **Tier:** unattended
   **Probe:** `phase-owner: report /gate.{0,40}(npm test|test).{0,40}fail/i`
3. **Let the lookup-chain nudge reach a worker.** In `chainDue` (`scripts/hooks/context-threshold.mjs`), drop the subagent early return for `agent_type` `worker` only, still once per agent. Confidence **low**: OPT-065 has had only `no effect` verdicts in owners so far.
   **Tier:** deferred: OPT-065 gets a `helped` verdict, and a later retro finds a worker's one-lookup chains at 50k weighted or more
4. **Raise `CLUSTER_FACTOR` to 3.75** in `scripts/lib/cluster-size.ts`, the most an unattended threshold move allows (50% of 2.5). Its test reads the constant. This follows OPT-064's **Watch:**, with 11 phases recorded and a mean of 4.1 to 5.0. Confidence **medium**.
   **Tier:** unattended
   **Probe:** `phase-owner: bash /git (?:-C \S+ )?commit[\s\S]* C\d+[a-z]?/`

## Open questions

- **Sketch 2's carrier.** The other option is that `verify --changed` follows re-exports one hop through a folder's `index.ts`, so the importers of `src/parse/index.ts` run when `resolve.ts` changes. That is wider and also covers the `round-trip-ratchet` item already in `follow-ups.md`. But `src/parse/index.ts` is a hub, so the scoped run would grow by many test files, and the change is to a check (`needs-user`). **Recommendation:** the phase-owner sentence now, and the verify change only if the follow-up's story finds a cheap way to choose importers (**medium** confidence).
- **Sketch 1's threshold.** At 80 lines the nudge also fires on a story's own code slices that the owner needs to write decisions. 150 lines would catch only whole-file reads such as call 15. **Recommendation:** 80, since it fires once and never denies (**low** confidence).

## Ledger watch

OPT-026: not exercised, no runner transcript; the queue ran the phases, so no runner read a procedure page
OPT-051: helped, `diagnose-background` fired twice (P1 00:05:59, P2 00:32:47), each on the baseline `verify --baseline --reuse --snapshot` moved to the background; both owners went on working, and P2 read its output at call 24, with no rerun and no timeout; no `deny-stdin-read` fire, and the leaf's two heredoc edit scripts ran
OPT-070: not exercised, no `verify --changed` ran on a clean tree; the one `--since main` (P1 fix session, call 10) followed its uncommitted edit of two tests, to check the whole branch before the gate
OPT-076: not exercised, neither handoff had an owner's full verify to reuse (P1 ran only `verify --changed`, the fix session `--since main`), so the gate ran its full `npm test` both times; the first run failed on the two tests of finding 2
OPT-011: not exercised, probe matched nothing
OPT-024: not exercised, probe matched nothing
OPT-025: not exercised, probe matched nothing
OPT-027: not exercised, probe matched nothing
OPT-038: not exercised, probe matched nothing
OPT-039: not exercised, probe matched nothing
OPT-040: not exercised, probe matched nothing
OPT-045: not exercised, probe matched nothing
OPT-046: not exercised, probe matched nothing
OPT-055: not exercised, probe matched nothing
OPT-059: not exercised, probe matched nothing
OPT-060: not exercised, probe matched nothing
OPT-061: not exercised, probe matched nothing
OPT-062: not exercised, probe matched nothing
OPT-064: no verdict, mean ratio 4.54 over 3 spans in 2 phases (P1 C1 3.8, P2 C3 4.9, C4 5.0) against 2.5; the probe missed the owners' `C1`, `C3` and `C4` commits because the triage read no roles for the queue's sessions (`follow-ups.md`); runs recorded now hold 11 phases, span-weighted mean about 5.0 (about 4.1 without the 24.0 outlier); sketch 4 proposes 3.75
OPT-065: no effect, `lookup-chain` fired once in each owner session (P1 after call 12, the P1 fix session, P2; the pack missed them, as `follow-ups.md` notes); P1 then made one-lookup chains at calls 25 to 29 (70k) and 30 to 32 (40k), P2 at calls 14 to 16 (25k)
OPT-066: not exercised, probe matched nothing
OPT-067: not exercised, probe matched nothing
OPT-068: not exercised, probe matched nothing
OPT-069: not exercised, probe matched nothing
OPT-071: promote, P1's one-lookup chains after its `lookup-chain` fire cost 110k weighted (calls 25 to 29 and 30 to 32), over the 50k trigger
OPT-072: not exercised, probe matched nothing
OPT-073: not exercised, probe matched nothing
OPT-074: not exercised, probe matched nothing
OPT-075: not exercised, probe matched nothing
