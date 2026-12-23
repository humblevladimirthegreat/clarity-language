# Tips from summaries-rehome-intermediate-1

**Status:** IDEA, 2026-12-23 (retro of `summaries-rehome-intermediate-1.md`).

One phase, one phase owner (`97f4350d`), no subagents: 51 tool calls, 33 API calls, 1.32M weighted, $4.10, 24 min. The story's size and effort (`xhigh`) fitted.

## Problem

Tokens:

1. **Diagnosing a false test failure** (P1 owner, calls 40 to 49, seven turns at 253k to 265k context): **about 224k weighted**, where about 30k would do.
   - `verify -- --since origin/main` (call 38) failed with 1,891 new test keys. It had started seconds after the full `verify` passed on the same commit, and the same command passed with no edit at call 50.
   - The output named the failing tests but no error text, so the owner searched the log over several turns.
   - Call 44 ran three test files alone, which overwrote `tmp/logs/test-last.log`, and call 50 overwrote `tmp/logs/verify-last.log`. The cause was never found, and neither log of the failure is left.
2. **Scratch scripts to lay the pairs out for judging** (calls 17, 20 and 22): **about 85k weighted** (an estimate).
   - `grammar-rows -- --summary-only` lists pairs by row, with form marks and whole table rows, and without what each row says. The work goes section by section.
   - The owner wrote one script that groups the pairs by section with the section's prose, stripped and clipped its output with `sed`, then wrote a second that prints each row's summary and slots.
   - One command should have done it, for about 10k. `summaries-rehome-intermediate-2` (102 pairs) and `summaries-rehome-advanced` (56) do the same work next.

Time:

3. **Scoped verifies after the full one** (calls 38 and 50): **about 5.7 critical-path minutes**, and about 30k weighted beside finding 1's.
   - The two runs took 2.0 and 2.7 minutes, and the diagnosis between them 0.9. `--since origin/main --reuse` should have answered from the full run in seconds.
   - This is finding 3 of `tips-from_summaries-rehome-beginner.md` again. The owner had read that file (call 8), but ran the command "exactly as written" in the Definition of Done.
   - With `--reuse`, call 38 would not have run the scoped test job that failed, so finding 1 would probably not have come up either.

## Sketch

1. **Keep the logs and repeat once.** In `.claude/agents/phase-owner.md`, beside the bullet on what `npm run verify` prints (line 71), add: a scoped verify that fails on hundreds of tests right after a full `verify` passed on the same commit is not the change's doing; copy `tmp/logs/verify-last.log` and `tmp/logs/test-last.log` to `tmp/scratch/`, repeat the command once, and diagnose from the copies only if it fails again. Report the incident either way. Confidence: medium (one case seen).
   **Tier:** `unattended`
   **Probe:** `phase-owner: bash /cp [^;&|]*tmp\/logs\/(?:verify|test)-last\.log/`
2. **Keep a failed run's log, and print its first error.** Have `scripts/test.mjs` and `scripts/verify.ts` also save a failing run's log under a second name that a later passing run leaves alone. When a run has many new test keys, have `verify` print the first failure's error text, or say that the log holds none. Confidence: medium.
   **Tier:** `needs-user: it changes the default output and files of verify and npm test, which is none of the Unattended kinds`
3. **Lay the summary-only pairs out by section.** Add a flag to `scripts/grammar-rows.ts`, such as `--by-section` with `--summary-only`: under each section, its pairs, each with the row's summary, status and slots, its summary quotes and its candidates (form marks stripped, table rows clipped), then the section's prose once, as `outline -- --prose` prints it. `holders` in `src/grammar/summary-only.ts` already gives the row values, so nothing under `src/` needs to change. Confidence: medium; its use may end with the two stories left.
   **Tier:** `unattended`
   **Probe:** `phase-owner: bash /grammar-rows -- --summary-only/`
4. **Reuse the full verify for a `--since` Done item.** This is sketch 3 of `tips-from_summaries-rehome-beginner.md`, now seen in two runs: have `reuseSince` (`scripts/verify.ts`) make the `unrecordedChanged` check first, then have `.claude/agents/phase-owner.md` say that such a Done item is checked right after the full `verify` with `--reuse` added. Confidence: high.
   **Tier:** `needs-user: it replaces a check a Definition of Done names with a reused result, and changes what --reuse does`
   **Probe:** `phase-owner: bash /verify -- --since (?:origin\/)?main/`

## Open questions

- **Where should the `--reuse` rule live (sketch 4)?** Either in the agent file, or in the Done items themselves: other open stories also name `npm run verify -- --since origin/main`. **Recommendation:** the agent file, since one line covers every story, those already written included. Confidence: medium.

## Ledger watch

OPT-051: not exercised, 0 `deny-stdin-read` and 0 `diagnose-background` fires; 9 calls matched the probe, none ran to its timeout
OPT-065: helped, 1 fire at 06:25:53, after three one-lookup turns (calls 40-42, about 89k); the next lookups came in pairs (43 and 44, 45 and 46, 47 and 48)
OPT-071: helped, 0 tokens in one-lookup chains of three or more turns after the fire; weak evidence, since only 9 calls followed it
OPT-101: not exercised, no handoff was parked; calls 6 and 8 looked up the Beginner story's handoff as a model
OPT-123: not exercised, trigger not met: past 150k context the longest one-lookup chain was 3 turns (calls 40-42, about 89k)
OPT-138: helped, the row check ran (call 32) before the full `verify`, which passed; no verify failed on `grammar rows` or the golden
OPT-140: no effect, every edit but the handoff's deletion came before the full `verify` and no `--changed` ran before it, but two branch-wide verifies followed (2.0 and 2.7 min), for the Done item that names one
OPT-141: helped, the owner's script took each section's prose from `outline -- --prose`, with no prose printer of its own; the pairs file with that prose was about 60k tokens (about 231k carry)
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
OPT-139: not exercised, probe matched nothing
