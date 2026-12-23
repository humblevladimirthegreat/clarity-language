# Tips from realizer-new-member-walk

**Status:** IDEA, 2026-12-23 (retro of `realizer-new-member-walk.md`).

One phase, one phase owner (`8eeb1967`), no subagents: 29 tool calls, 17 API calls, 628k weighted, $2.15, 24 min. The story's size and effort (`high`) fitted. No token cause reaches the threshold.

## Problem

1. **`engine-diff` and the full verify waited for the shared heavy slot**: **8.8 critical-path minutes** of the phase's 24, with nothing running beside them. `HEAVY_SLOTS` was 1.
   - Call 19, `engine-diff -- --diff`: waited 4.9 min and ran for 1.0, behind a build of `forms-composed-members` and then one of `wizard-tools`.
   - Call 28, the phase's one full `verify`: its build waited 3.9 min and ran for 3.3, behind the start baseline of `wizard-place-query`.

   With the slot free, both waits would have been near zero. Neither run was a repeat, and the procedure asks for both.

## Sketch

1. Record the cause again; change nothing now. The fix that closed this opportunity (a unit worktree no longer waits for the phase's start baseline) does not reach a phase with no unit worktree. The ledger already rules out a second slot, for memory. Confidence: high on the cause, low on any fix.
   **Tier:** `opportunity: heavy-slot-wait, 8.8 critical-path minutes per run`

## Open questions

1. Should `heavy-slot-wait` stay `done`? Its fix has merged, yet later retros still add to it, and a `done` opportunity is never notified again.
   - (a) leave it `done` and accept the wait as the price of parallel stories
   - (b) set it back to `open`, so a refill looks for a fix that covers an owner's own `engine-diff` and full verify

   **Recommendation:** (b), medium: this run's waits were the owner's own runs, which the merged fix does not touch.

## Ledger watch

OPT-051: not exercised, 0 `deny-stdin-read` and 0 `diagnose-background` fires; no heredoc call of the owner's ran to its timeout
OPT-146: helped, the `test-doc-reads` warning reached the owner, which recorded its one changed test file once (call 25) and committed the record with C1; no verify failed on a missing record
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
OPT-065: not exercised, probe matched nothing
OPT-066: not exercised, probe matched nothing
OPT-069: not exercised, probe matched nothing
OPT-071: not exercised, probe matched nothing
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
OPT-094: not exercised, probe matched nothing
OPT-095: not exercised, probe matched nothing
OPT-096: not exercised, probe matched nothing
OPT-097: not exercised, probe matched nothing
OPT-098: not exercised, probe matched nothing
OPT-099: not exercised, probe matched nothing
OPT-101: not exercised, probe matched nothing
OPT-103: not exercised, probe matched nothing
OPT-104: not exercised, probe matched nothing
OPT-107: not exercised, probe matched nothing
OPT-108: not exercised, probe matched nothing
OPT-110: not exercised, probe matched nothing
OPT-111: not exercised, probe matched nothing
OPT-112: not exercised, probe matched nothing
OPT-118: not exercised, probe matched nothing
OPT-119: not exercised, probe matched nothing
OPT-120: not exercised, probe matched nothing
OPT-121: not exercised, probe matched nothing
OPT-123: not exercised, probe matched nothing
OPT-124: not exercised, probe matched nothing
OPT-125: not exercised, probe matched nothing
OPT-126: not exercised, probe matched nothing
OPT-127: not exercised, probe matched nothing
OPT-128: not exercised, probe matched nothing
OPT-129: not exercised, probe matched nothing
OPT-130: not exercised, probe matched nothing
OPT-131: not exercised, probe matched nothing
OPT-132: not exercised, probe matched nothing
OPT-135: not exercised, probe matched nothing
OPT-136: not exercised, probe matched nothing
OPT-137: not exercised, probe matched nothing
OPT-141: not exercised, probe matched nothing
OPT-143: not exercised, probe matched nothing
OPT-144: not exercised, probe matched nothing
OPT-145: not exercised, probe matched nothing
OPT-147: not exercised, probe matched nothing
