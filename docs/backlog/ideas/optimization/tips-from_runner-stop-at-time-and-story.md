# Tips from the run of `runner-stop-at-time-and-story.md`

**Status:** IDEA, 2026-12-08.

**Related:** [planner.md](../../../../.claude/agents/planner.md) (*Research*, step 2)

The run (`npm run run-queue`, planning included) cost $13.12 and 4.2M weighted tokens over about 31 minutes: planning 7 min, phase 1 11 min, phase 2 13 min. No time cause reached 5 critical-path minutes. Every gap over 2 minutes was a conductor waiting on workers that were still running. The baseline rewrite of `src/generated/word-parser.js` (phase 1, calls 19 to 21) cost under a minute, and `follow-ups.md` already lists it.

## Problem

1. **Planning research units read whole files and ran unbounded greps** (planning, about 95k weighted avoidable). The planner started five `Explore` units at once (planner calls 7 to 11), as *Research* asks. Two of its prompts ended with *Be thorough*. Those two cost 210k and 150k weighted. The other three cost 62k, 74k and 118k.
   - `read-only: runner UI controls and story marks` (`ad1be354`): call 2 ran `cat -n` on three files whole. That output overflowed, so call 3 read the 40k-character saved output whole (11k tokens, carry 28k). Call 5 then read `scripts/runner-ui/page.ts` whole: 1087 lines, 13k tokens, carry 31k. The unit's context went from 12k to 49k in two calls. That cost about 85k weighted, of which outlines and ranges would have needed about a third. The worker U1 later answered the same questions about `page.ts` in five ranges of about 330 lines.
   - `read-only: runner start-a-story check` (`adaec4d9`): calls 2 and 3 grepped `run-queue.ts`, the test files and `run-queue-phases.ts` for about 20 alternatives, including bare `stop` and `exit`. They returned 51k characters (14k tokens, carry 42k), about 55k weighted. The unit then read the same file by ranges anyway (calls 4 to 8).
   - It should have cost: about 40k weighted for both units together, if each listed outlines and read ranges. The cause is the prompts. *Research* step 2 says what a unit returns ("no file contents") but not how it reads. The planner's added *Be thorough* pushed `Explore` to read whole files.

## Sketch

1. In `.claude/agents/planner.md`, *Research* step 2, add after "and no file contents": "Tell it to list a long file's outline (`npm run -s outline -- <file>`) and read the ranges the question needs, and to grep for the question's own symbols rather than for common words. Do not ask a unit to *be thorough*: that makes `Explore` read whole files." (about 2 lines). Confidence: medium. It names a habit seen in two units of one run, and the saving depends on `Explore` following the prompt.
   **Tier:** needs-user: `planner.md` is not among the agent files the unattended envelope allows (`worker`, `conductor`, `checkpoint-writer`), though the change is only wording about how an agent reads.
   **Probe:** `planner: bash /[Bb]e thorough/` or `Explore: bash /(^|&&|;)\s*cat( -n)? [^|;&]*\.ts\b/`

## Open questions

1. Where should the reading rule live? (a) In `planner.md` step 2, as above, so the planner puts it in each unit's prompt. (b) In a short fixed preamble that `planning.md` gives for every research prompt, so a future runner script could also send it. **Recommendation:** (a), since the planner writes these prompts by hand today and (b) would add a page section for two lines. Confidence: medium.

## Ledger watch

OPT-017: not exercised, L1 ran one `move-decl` dry run and then the move (calls 16 and 17), and spent no calls correcting a target
OPT-025: not exercised, A1's 2 greps of `verify-last.log` looked for a test diff, not a `no verdict` sentence
OPT-026: not exercised, a queue run with no runner session; the planner read `queues.md` by slices (calls 6, 12, 13)
OPT-030: not exercised, the trigger was not met: L1, A1 and U1 read `run-queue.ts`, `run-queue.test.ts` and `page.ts` by grep and ranges (L1 read about 590 of 1487 lines, U1 about 330 of 1087), and no worker read one whole
OPT-003: not exercised, probe matched nothing
OPT-011: not exercised, probe matched nothing
OPT-016: not exercised, probe matched nothing
OPT-018: not exercised, probe matched nothing
OPT-020: not exercised, probe matched nothing
OPT-023: not exercised, probe matched nothing
OPT-024: not exercised, probe matched nothing
OPT-027: not exercised, probe matched nothing
OPT-031: not exercised, probe matched nothing
OPT-032: not exercised, probe matched nothing
OPT-034: not exercised, probe matched nothing
OPT-035: not exercised, probe matched nothing
OPT-036: not exercised, probe matched nothing
OPT-037: not exercised, probe matched nothing
