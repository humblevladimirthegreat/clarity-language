# Tips from token-report-story-sessions

**Status:** IDEA, 2026-12-14 (retro of `token-report-story-sessions.md`, a session build in one session, `42ccbb32`, with leaves C2 and C3)

**Related:** `docs/backlog/epics/follow-ups.md` (`## Refill`), `scripts/lib/token-report-story.ts` (`resolveStory`), `scripts/token-report.mjs`

The run: one session, 15 minutes, about 2.7M weighted tokens without the retro (main about 2.1M at contexts of 150k to 234k, so each extra turn cost about 20k to 30k; C2 598k; C3 302k). No time finding: the only gap over 2 minutes was the user's answer, and the two leaves ran at once.

## Problem

1. **The refill wrote steps whose premise its own State line contradicted, or that it never checked** (about 310k weighted tokens). The steps should have cost nothing extra: one `grep` at writing time.
   - Part 4's step 2 said to correct `cli-spec-lint`'s `spent` entry "through the store's own command for a spent entry". The State line just above it says "no backlog command corrects a `spent` session". The owner spent calls 49 to 56 searching for that command, a turn each at a context of about 190k: about 190k in all, of which about 120k was avoidable. Reading `addSpent` and the command schema (calls 52 to 54) served the new command anyway. The owner then asked the user (call 59), and the answer reopened scope mid-build.
   - Part 3's State line said `gitPlanPhases` "throws on a plan that does not parse (line 144)", and the step asked for a test of that throw. `parsePlan` has no throw path. C3 traced it for 10 calls (15 to 24, about 63k) and handed back. The owner rechecked it (calls 34 to 38, about 108k, including a rerun after a `guard-worktree-cd` deny), settled it and sent C3 back. The resume repeated C3's checks and handback, about 20k more. That is about 190k for Part 3.
2. **`token-report --story`, run from the run worktree, read the worktree's stale copy of `full-runs.jsonl`** (about 80k weighted tokens). At call 58 the owner corrected `cli-spec-lint`'s line in the main checkout's `tmp/state/full-runs.jsonl`. The check at call 78 still named the wrong session, because `resolveStory` (this story's Part 1) also reads the checkout's own `tmp/state` lines, and the run worktree held a copy of main's file from before the fix. Finding the copy and correcting it as well took calls 79 to 81 (about 79k). The copy should not have mattered: a line main holds for the same `run_id` should win, or the worktree's copy should hold only its own story's lines.

## Sketch

1. **Refill steps name what they rely on.** In `docs/backlog/epics/follow-ups.md`, `## Refill` step 5, after "**The change.** (numbered steps …": *a step that uses existing code (a command, a function, a throw or branch to test) names where it is today, found with `grep`. A step that needs something the State line says is missing makes it a step of its own, or leaves the choice as an open decision that makes the story `review`.* `optimization.md`'s `## Refill` takes the same clause if its synthesizer writes steps of this shape. Confidence **medium**: two of four parts in one story, and the same cause OPT-053 fixed for epics at planning.
   **Tier:** `needs-user: a rule in a standing epic's refill spec, which is no agent file or procedure on the unattended list`
   **Probe:** `report /premise|no such command|no throw path/i`
2. **Main's line wins over a worktree's stale copy.** In `scripts/lib/token-report-story.ts` `resolveStory`, read a checkout's own `tmp/state/full-runs.jsonl` lines only when main has no line with the same `run_id`. Another way to do it: read only the lines for the story that checkout runs. Confidence **low to medium**: it has come up once, and only when someone corrected another story's lines from inside a run worktree.
   **Tier:** `deferred: a later retro finds token-report --story or the triage reading a run worktree's copy of a line the main checkout corrected`
   **Probe:** `bash /full-runs\.jsonl/`

## Open questions

- **Finding 1: refill spec or auditor?** The clause could go in the refill's step 5, where the steps are written, or in `.claude/agents/auditor.md`, which would hold an `auto` story back when a step's premise contradicts its State line. **Recommendation:** the refill's step 5. The writer already has the files open, and the auditor reruns only measurements. **Medium** confidence.
- **Finding 2: which shape?** One option keeps the worktree's lines but lets main's win per `run_id`. The other stops the claim from seeding the worktree with main's file. **Recommendation:** let main win per `run_id`, since a queue run's not-yet-folded lines must still be read. **Low** confidence: I did not trace where the copy comes from.

## Ledger watch

OPT-051: helped, 1 `diagnose-background` fire (main call 7, the baseline verify moved to the background); the session made no `ps` call and no poll, went on to worktrees and leaves, and read the result once at call 12; 0 `deny-stdin-read` fires and no heredoc call ran to its timeout (6 worker heredoc calls)
OPT-065: helped, 1 `lookup-chain` fire in the session build at 20:15 (after call 17); the next four turns (calls 18 to 21) each batched 3 or 4 lookups
OPT-071: promote, the session build's one-lookup chains after its 20:15 `lookup-chain` fire cost about 163k weighted (calls 26 to 29, 76k; calls 48 to 51, 87k), over the 50k trigger
OPT-076: not exercised, a session build with no runner `HANDOFF` gate
OPT-085: not exercised, trigger not met: two workers (C2, C3), never three at once
OPT-091: no effect, C2's brief kept out `token-report-retro.test.ts`, which its step 2 broke and which its own checks ran, and told it to "touch no other file"; the leaf reported it and the owner fixed it (call 61, about 30k)
OPT-092: not exercised, all 7 `verify --changed` runs (2 in the session, 5 in leaves) had uncommitted work
OPT-011: not exercised, probe matched nothing
OPT-024: not exercised, probe matched nothing
OPT-025: not exercised, probe matched nothing
OPT-026: not exercised, probe matched nothing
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
OPT-064: not exercised, probe matched nothing
OPT-068: not exercised, probe matched nothing
OPT-069: not exercised, probe matched nothing
OPT-072: not exercised, probe matched nothing
OPT-073: not exercised, probe matched nothing
OPT-074: not exercised, probe matched nothing
OPT-075: not exercised, probe matched nothing
OPT-077: not exercised, probe matched nothing
OPT-078: not exercised, probe matched nothing
OPT-080: not exercised, probe matched nothing
OPT-081: not exercised, probe matched nothing
OPT-082: not exercised, probe matched nothing
OPT-083: not exercised, probe matched nothing
OPT-084: not exercised, probe matched nothing
OPT-086: not exercised, probe matched nothing
OPT-087: not exercised, probe matched nothing
OPT-088: not exercised, probe matched nothing
OPT-089: not exercised, probe matched nothing
OPT-090: not exercised, probe matched nothing
