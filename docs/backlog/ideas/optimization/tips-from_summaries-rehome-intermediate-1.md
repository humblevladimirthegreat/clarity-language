# Tips from summaries-rehome-intermediate-1

**Status:** IDEA, 2026-12-23 (retro of `summaries-rehome-intermediate-1.md`).

One phase, one phase owner (`97f4350d`), no subagents: 51 tool calls, 33 API calls, 1.32M weighted, $4.10, 24 min. The story's size and effort (`xhigh`) fitted.

## Problem

Tokens:

1. **Diagnosing a false test failure** (P1 owner, calls 40 to 49, seven turns at 253k to 265k context): **about 224k weighted**, where about 30k would do.
   - `verify -- --since origin/main` (call 38) failed with 1,891 new test keys. It had started seconds after the full `verify` passed on the same commit, and the same command passed with no edit at call 50.
   - The output named the failing tests but no error text, so the owner searched the log over several turns.
   - Call 44 ran three test files alone, which overwrote `tmp/logs/test-last.log`, and call 50 overwrote `tmp/logs/verify-last.log`. The cause was never found, and neither log of the failure is left.

Time:

3. **Scoped verifies after the full one** (calls 38 and 50): **about 5.7 critical-path minutes**, and about 30k weighted beside finding 1's.
   - The two runs took 2.0 and 2.7 minutes, and the diagnosis between them 0.9. `--since origin/main --reuse` should have answered from the full run in seconds.
   - This is finding 3 of `tips-from_summaries-rehome-beginner.md` again. The owner had read that file (call 8), but ran the command "exactly as written" in the Definition of Done.
   - With `--reuse`, call 38 would not have run the scoped test job that failed, so finding 1 would probably not have come up either.

## Sketch

2. **Keep a failed run's log, and print its first error.** Have `scripts/test.mjs` and `scripts/verify.ts` also save a failing run's log under a second name that a later passing run leaves alone. When a run has many new test keys, have `verify` print the first failure's error text, or say that the log holds none. Confidence: medium.
   **Tier:** `needs-user: it changes the default output and files of verify and npm test, which is none of the Unattended kinds`
4. **Reuse the full verify for a `--since` Done item.** This is sketch 3 of `tips-from_summaries-rehome-beginner.md`, now seen in two runs: have `reuseSince` (`scripts/verify.ts`) make the `unrecordedChanged` check first, then have `.claude/agents/phase-owner.md` say that such a Done item is checked right after the full `verify` with `--reuse` added. Confidence: high.
   **Tier:** `needs-user: it replaces a check a Definition of Done names with a reused result, and changes what --reuse does`
   **Probe:** `phase-owner: bash /verify -- --since (?:origin\/)?main/`

## Open questions

- **Where should the `--reuse` rule live (sketch 4)?** Either in the agent file, or in the Done items themselves: other open stories also name `npm run verify -- --since origin/main`. **Recommendation:** the agent file, since one line covers every story, those already written included. Confidence: medium.
