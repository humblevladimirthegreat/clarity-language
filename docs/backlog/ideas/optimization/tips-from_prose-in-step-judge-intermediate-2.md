# Tips from prose-in-step-judge-intermediate-2

**Status:** IDEA, 2026-12-18, retro of `prose-in-step-judge-intermediate-2.md` (two phases, 27.6M weighted tokens, $73.79, 110 minutes)

**Related:** `scripts/verify.ts`, `.claude/agents/worker.md`, `scripts/hooks/context-threshold.mjs`

## Problem

### Token findings

1. **Agents searched the verify log in many greps after a scoped verify failed in the expected way.** The judge brief told each leaf that its `verify --changed` would fail on `no verdict on a judged page` (sentences waiting on a `cross.tsv` line), stale stamps and a stale read-by block. It said to drop those keys with one `grep -v` over `tmp/logs/verify-last.log`. Each verify failed with about 71 new keys, and only about 22 of them show in its output. The nine P1 leaves then made 55 calls on `verify-last.log` or `verify -- --last`: C1 8, C2 7, C3 7, C7 7, C6 6, C8 6, C5 5, C9 5 and C4 4. For example, C7 made 7 calls (148-155) and C4 made 4 (88-91). Each call cost about 25k to 31k at contexts of 200k to 280k. The P2 owner did the same thing after its full verify failed: it made 7 calls (68-74, about 154k) over a 2,582-line log to find the `PREDICATE_FNS` and stamp keys. The total is about 1.6M weighted. One call per verify would have cost about 0.3M, so about **1.3M weighted** was avoidable. The brief's sentence alone did not stop it: leaves can only filter keys with ad hoc greps, because `--last` prints every key and has no summary.
2. **Leaves still look things up one small step per turn (`worker-lookup-chains`).** The pack flags 32 chains of 3 to 6 turns across 11 of the 13 leaves. Each turn made one small lookup that did not depend on the one before, for example `find.mjs --help` sliced over two turns, or `grammar-rows --render | grep` repeated four times. Not counting the verify-log chains already in finding 1, they cost about 2.0M weighted. C7's calls 132-137 alone cost 149k, and C11e had 318k over 5 chains. Batched, they would have cost about 0.8M, so about **1.2M** was avoidable. The `lookup-chain` nudge still fires only in main sessions.

No time finding reached 5 critical-path minutes. Each wave's longest leaf did work it needed: C7 took 34 min on two pages, and C11e took 36 min with two `engine-diff` runs separated by edits. P2's second scoped verify cost 3 min.

## Sketch

1. **A grouped summary of the last run's new keys.** In `scripts/verify.ts`, let `--last` take one flag, `--kinds`. It groups the new keys by job and message, with the file part of the key stripped. It prints one line per group, `<count>  <job> | <message>`, with the first key as a sample, and then the total. `--last` alone prints the same as now. In `.claude/agents/worker.md` line 27 (the *On a FAIL* bullet), add: when the verify fails with more new keys than it shows, or with keys your prompt expects, run `npm run -s verify -- --last --kinds` once, not a series of greps over `tmp/logs/verify-last.log`. That makes 2 files and about 40 lines, plus a test. Confidence medium.
   **Tier:** unattended
   **Probe:** `worker: bash /verify-last\.log/` or `phase-owner: bash /verify-last\.log/`
2. **The `lookup-chain` nudge for workers.** This is the opportunity's own fix: `chainDue` in `scripts/hooks/context-threshold.mjs` fires once per worker transcript, keyed by agent id. It waits on the user's call on the regressed OPT-065, whose watch this run again shows as *no effect*.
   **Tier:** opportunity: worker-lookup-chains, about 1.2M weighted tokens per run with eight or more judging or settling leaves

## Open questions

- **How `--last` should narrow the keys.** One option is `--kinds`, which groups keys with counts and needs no input. The other is `--except <regex>`, which prints the keys that do not match a pattern the brief names. `--kinds` also serves an owner whose full verify failed for reasons nobody predicted, as in P2. `--except` gives a yes or no answer when the expected keys are known. **Recommendation:** `--kinds`, medium confidence. `--except` could follow if leaves still cross-check counts by hand.

## Ledger watch

OPT-011: not exercised, no owner Bash call ran to its timeout; the probe matched only `for` loops over page names and `git log` calls with variables
OPT-025: not exercised, no worker searched for a `no verdict` sentence; the 55 P1 leaf calls on the log looked for keys other than the expected no-verdict ones (finding 1), which this entry's change does not cover
OPT-046: not exercised, the start baseline reached every job and no unbaselined note was printed
OPT-051: helped, `diagnose-background` fired 17 times (15 in workers, 2 in owners) on verifies and `engine-diff` runs moved to the background; each agent then waited with one `until grep` loop, and `deny-stdin-read` never fired
OPT-065: no effect, `lookup-chain` fired once per owner (P1 call 13, P2 call 17); later one-lookup chains still cost 91k in P1 (calls 47-50 and 55-57) and 177k in P2 (31-33, 49-51, 68-70 and 89-91)
OPT-068: helped, 13 `until grep` wait loops in 11 leaves each ended on the verify line within 170 s, the next call read the verdict (for example C7 147 to 148, C4 87 to 88), and none ran a second wait on the same verify
OPT-071: promote, after its call-17 fire the P2 owner's one-lookup chains cost 177k (four chains of 3 turns), and after P1's call-13 fire 91k
OPT-085: not exercised, P1 started its 8 leaves in one turn at the cap and C9 after they ended, and P2 started 4
OPT-089: helped, P1 merged 9 leaves and P2 merged 4 with `unit-worktree merge`, with no `cherry-pick --abort` and no cherry-pick by hand; `remove` refused once on C11d's decision commit, which the owner checked in 1 call (84) and dropped with `--force`
OPT-092: not exercised, all of the workers' `verify --changed` runs had an uncommitted change, and the P2 owner used `--since HEAD~3` after it committed
OPT-094: helped, `guard-long-read` refused the P2 owner's whole read of a 275-line saved output (call 6), and the owner grepped its headings and read two slices (calls 7-9); P1's fire was only a nudge on a 158-line read of the epic
OPT-097: not exercised, P1 started all 8 judging leaves in one wave
OPT-101: not exercised, no owner wrote a parked handoff; P1's 3 `git log` and `git show` calls read part 1's preflight handoff as input
OPT-105: no effect, mean ratio 1.08 over 2 spans in 2 phases (C9 1.3, C11 0.8), both spans after merges where the leaves had done the reading; the owners passed the context threshold during merges and the final checks, not inside a cluster sized as fitting
OPT-106: helped, no P2 leaf wrapped verify or `engine-diff` in a shell `timeout`; `engine-diff -- --diff` ran once each in C11a, C11d and C11g, and twice in C11e with edits between
OPT-107: promote, after the C11 wave the P2 owner renumbered the provisional table rows to 84 to 87; a missed `tr.fromRow(ctx, 87, …)` in `translate-sake.ts` cost a test run and a fix commit (calls 53-55)
OPT-024: not exercised, probe matched nothing
OPT-026: not exercised, probe matched nothing
OPT-027: not exercised, probe matched nothing
OPT-038: not exercised, probe matched nothing
OPT-039: not exercised, probe matched nothing
OPT-040: not exercised, probe matched nothing
OPT-045: not exercised, probe matched nothing
OPT-055: not exercised, probe matched nothing
OPT-059: not exercised, probe matched nothing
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
OPT-086: not exercised, probe matched nothing
OPT-087: not exercised, probe matched nothing
OPT-088: not exercised, probe matched nothing
OPT-090: not exercised, probe matched nothing
OPT-093: not exercised, probe matched nothing
OPT-095: not exercised, probe matched nothing
OPT-096: not exercised, probe matched nothing
OPT-098: not exercised, probe matched nothing
OPT-099: not exercised, probe matched nothing
OPT-103: not exercised, probe matched nothing
OPT-104: not exercised, probe matched nothing
OPT-108: not exercised, probe matched nothing
