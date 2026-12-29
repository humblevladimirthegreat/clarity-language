# Tips from wizard-place-query

**Status:** IDEA, 2026-12-23 (retro of `wizard-place-query.md`).
**Related:** [phase-owner.md](../../../../.claude/agents/phase-owner.md), [follow-ups](../../../../.runner/node_modules/story-runner/docs/backlog.md#follow-ups)

One phase, one phase owner (`243f1971`), no subagents: 69 tool calls, 39 API calls, 1.63M weighted, $5.11, 32 min. The story's effort (`xhigh`) fitted: a query that fits a claim it should not would pass every other check.

## Problem

Tokens:

1. **Code read wider than its use while mapping** (P1, before the preflight commit in call 36), all by `cat` and `sed -n` in Bash: **about 55k weighted avoidable** (medium-low confidence, since the needed part is an estimate and the total is close to the bar).
   - `described.ts`, `narrow.ts`, `terms.ts` and `adapter.ts` in `src/generic-ui/` (call 11, 30k carry): all whole, none edited. An outline and the named functions would have cost about 8k.
   - `src/interpret/actions.ts` (call 8, 25k carry): whole, for a 9-line edit. About 12k would do.
   - `values.ts` (call 26), `test-apps.ts` with `manifest.test.ts` (call 16) and the first 150 lines of `src/game/world.ts` (call 15), in calls of 13k to 14k carry each: none edited. About 20k less would do.
   - Not counted: `src/generic-ui/host.ts` whole (calls 19 to 21, 59k), the source file the story changed most.

Time:

2. **The full verify was stopped for a small fix outside the story, which was then taken back** (P1, calls 58 to 67): **about 5.5 critical-path minutes and about 150k weighted avoidable** (medium confidence).
   - The owner started the landing's full `verify` (call 59, 09:34:02) in the same turn as a probe of three oddities it had noticed (call 58). The probe showed that a ban over a set misses a query. The owner stopped its own verify (call 62) and tried the fix in `queryCall` (`src/generic-ui/host.ts`). The fix met a second fault in `checkPermission`, so it was undone (call 65) and both became follow-up items. The second verify started at 09:37:21.
   - Heavy-slot waiters go first come, first served, so stopping the first verify gave up its place. A run in `realizer-short-reply-said-parts` that asked at 09:36:24 went ahead and held the slot for 5.5 min. The second verify asked at 09:37:25, waited 5.9 min and ended at about 09:46:39.
   - Estimate without the stop: the slot freed at 09:37:46 and the build took 3.3 min, so the first verify would have ended at about 09:41.
   - The tokens are calls 60 to 64, four turns at about 260k of context (38k, 41k, 38k and 36k). The probe in call 58 already held what the first follow-up item needed. The detour did find the second fault, which is worth having.
   - The rules point both ways. *Fix it instead* (`backlog.md#follow-ups`) asks for a small fix in a file the branch already changes, and does not say what holds once the full verify has started.

## Sketch

1. **Record the cause; add no text.** This is one more run of an open opportunity, whose proposed fix is a hook that answers a long code read before the preflight commit with the file's outline. Confidence: medium-low on the amount, low on the fix.
   **Tier:** `opportunity: owner-reads-code-whole-while-mapping, about 55k weighted tokens per run`
2. **Close *Fix it instead* once the full verify has started.** In `runner/docs/backlog.md`, *Follow-ups*, add to **Fix it instead**: "Decide it before the phase's full `verify` starts. Once that runs or waits, a fault the story did not cause is an item, since stopping the verify gives up its place in the heavy-slot queue." In `.claude/agents/phase-owner.md`, **Check a cluster scoped**, extend the sentence that puts every other edit before the full `verify` with "and settle there which noticed faults you fix". A fault in the story's own work still stops the verify. Confidence: medium.
   **Tier:** `needs-user: it narrows when a phase owner fixes a small fault, and the rule is on a procedure page that wins over the agent file`
   **Probe:** `phase-owner: bash /\bkill \$?\w/` or `phase-owner: report /Inefficient:.*verify stopped/`

## Open questions

1. What should an owner do with a small fault it notices once the full verify has started?
   - (a) log it as a follow-up item and leave the verify alone
   - (b) let the verify finish, then fix the fault and run a scoped check

   (b) keeps more small fixes, but it adds a commit the full verify never saw, or a second full verify. **Recommendation:** (a), medium.

## Ledger watch

OPT-051: not exercised, the owner's matched heredoc calls ran with no hang or timeout; 0 `deny-stdin-read` and 0 `diagnose-background` fires
OPT-101: not exercised, no parked handoff; the matched `git log` (call 32) came before an ordinary preflight handoff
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
