# Tips from the run of `solver-word-test.md`

**Status:** IDEA, 2026-12-24
**Related:** `scripts/outline.ts`, `scripts/hooks/procedure-at-edit.mjs`, `docs/meta/procedures/conducting.md`

The run took 5 phases against a first estimate of 2: $24.10, 7.9M weighted tokens, about 130 minutes of phase time, no subagents. Token figures are carry in weighted tokens, summed from `token-report`; "should have cost" is an estimate.

## Problem

1. **Section prose printed to find one sentence each: about 180k, should be about 60k (120k avoidable).** Each entry of the harmless list quotes a whole page sentence. P2 (`033416a1`) printed about 20 sections with `outline -- --prose`, some piped through `grep`, or took page sentences with `grep` (calls 38 to 42 and 44, about 111k). P3 (`e427349f`) wrote its own section printer, `tmp/scratch/sec.py`, and printed sections with it or with `sed` (calls 15, 23, 32, 35 and 36, about 71k). P2's quotes then took three rounds, since the check wants the page's raw Markdown. `--prose` has no way to print only the sentences that hold a word.
2. **Wide outlines and listings while mapping: about 160k, should be about 50k (110k avoidable).** P1 (`915e07f5`) listed all of `scripts/` and `scripts/lib` beside a 150-line read (call 8, 42k), and read back saved outlines of 8 and 9 files (calls 11 and 17, 70k, part of it wanted code). P2 outlined four translator files in one call (call 9, 49k).
3. **A long list sorted by eye before the engine was asked: about 110k, should be about 40k (70k avoidable, low confidence).** P2 printed the open kinds and 240 glosses (calls 20, 21 and 36), and P3 the stand-in and join swaps by sentence (calls 14 and 28). P3 then had the solver answer every swap both ways (calls 22 to 26) in about 15 seconds, by its report, and that sorted most of them.
4. **Sweeps and a baseline waited for with other work open: about 7.8 minutes, should be about 0.** P5 (`0e74361b`) blocked 5.4 minutes on its baseline (call 22) with its code finished, ran the full `verify` and the `--since` check, and only then `sweep -- --diff` in the foreground (call 27, 3.3 minutes), which takes no heavy slot. It cut that output with `tail`; no log keeps the diff, so it ran again (call 29, 1.0 minute). P4 (`481fab9e`) blocked 3.5 minutes on its start baseline (call 19) before its first edit, with nine more reading calls to make.
5. **The shared heavy slot: 6.9 minutes.** P3 waited 3.1 minutes for its last full `verify`, and P5 3.8 minutes, by the pack's Phases.

## Sketch

1. **Quotes (finding 1).** Give `scripts/outline.ts` a `--grep REGEX` flag for use with `--prose`: under each section's `== PAGE#ID` line, print only the whole sentences that match, in the page's own Markdown, so that one can be pasted into a quote; name a section with no match. Test it in `scripts/outline.test.ts`, and say in the `--prose` help that a hunt for a quote takes `--grep`. Without the flag the output stays as it is. Confidence: medium.
   **Tier:** unattended
   **Probe:** `bash /outline -- --prose/`
2. **Wide listings (finding 2).** No new nudge: the ledger's opportunity already holds the choice of fix. This run adds saved outlines read back, not only greps. Confidence: medium on the cause, low on the amount.
   **Tier:** opportunity: wide-greps-while-mapping, about 110k weighted tokens
3. **Ask the engine first (finding 3).** A sentence in `docs/meta/procedures/conducting.md`, where it covers bulk work: before sorting a long list of examples by hand, count it by kind and have the solver or the parser answer every item in one script, then read only what that leaves open. Confidence: low.
   **Tier:** deferred: a later retro finds another owner that printed a list of over 100 examples to sort by hand before a script asked the engine about them
4. **Sweep beside other work (finding 4).** Extend the `sweep` warning in `scripts/hooks/procedure-at-edit.mjs`: once the engine code is final, start `npm run sweep -- --diff > tmp/scratch/sweep-diff.txt 2>&1` with `run_in_background`, beside a wait for the baseline or the full `verify`, since it takes no heavy slot; collect it with `npm run sweep -- --wait`, and read the file rather than cutting the output with `tail`, since no log keeps it. The `engine-diff` warning says part of this, but only to a session that runs `engine-diff`. P4's wait gets no new fix: OPT-191's sentence was on its branch and did not stop it (*Ledger watch*). Confidence: high on the sweep.
   **Tier:** unattended
   **Probe:** `phase-owner: bash /npm run (?:-s )?sweep -- --diff/`
5. **Heavy slot (finding 5).** Confidence: high on the minutes.
   **Tier:** opportunity: heavy-slot-wait, 6.9 critical-path minutes

## Open questions

1. **Where should a sweep's diff be kept?** (a) The warning has the owner send it to a file. (b) `scripts/sweep.ts` saves each diff to a log under `tmp/logs/` and names it on its last line, as `round-trip` does. **Recommendation:** (a) now, since it changes no output, and (b) if a later run still cuts the output and repeats the sweep (medium).

## Ledger watch

OPT-051: not exercised, no `deny-stdin-read` or `diagnose-background` fire, and no call holding a heredoc ran to its timeout
OPT-065: helped, weakly: 2 fires (P2 and P3, each near its phase's end), then one lone lookup turn (P3 call 64, 31k) and no chain; little lookup work was left
OPT-071: not exercised, each of the 2 owners got one fire and made no later chain
OPT-098: not exercised, no subagents ran
OPT-101: not exercised, no owner searched for an earlier handoff; the match was P3's `git add` of its own
OPT-123: not exercised, the longest lookup chain past 150k was 3 turns (P2 calls 59 to 61, 112k), under the trigger
OPT-135: not exercised, no owner ran `engine-diff -- --diff`; the sweeps ran alone (finding 4)
OPT-141: no effect, P2 used `outline -- --prose` (4 calls), but P3 wrote its own section printer (`sec.py`, call 17) and used it in 5 more calls
OPT-152: not exercised, the pack has no *Machine stops* section, and the heavy-lock waits are named as such
OPT-154: no effect, P1 added files and ran the full scoped check first (call 57), which failed on lint, and only then `--lints` (call 59); the scoped checks of P2 to P5 passed with no `--lints` run
OPT-161: not exercised, no full verify failed
OPT-169: not exercised, the 2 matches cut saved outlines, not greps, and no verify failed on a hidden file
OPT-188: helped, P4 grouped the failing sentences (call 20) and printed programs (call 33) before the edits that fixed the drops (calls 36 and 37), and ran no `engine-diff`
OPT-191: no effect, the change was on P4's branch (landed as `a1f72389c`), but P4 blocked 3.5 minutes on its start baseline (call 19) before its first edit, with nine reading calls still to make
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
OPT-121: not exercised, probe matched nothing
OPT-124: not exercised, probe matched nothing
OPT-125: not exercised, probe matched nothing
OPT-126: not exercised, probe matched nothing
OPT-129: not exercised, probe matched nothing
OPT-130: not exercised, probe matched nothing
OPT-131: not exercised, probe matched nothing
OPT-132: not exercised, probe matched nothing
OPT-136: not exercised, probe matched nothing
OPT-137: not exercised, probe matched nothing
OPT-143: not exercised, probe matched nothing
OPT-144: not exercised, probe matched nothing
OPT-145: not exercised, probe matched nothing
OPT-150: not exercised, probe matched nothing
OPT-151: not exercised, probe matched nothing
OPT-153: not exercised, probe matched nothing
OPT-158: not exercised, probe matched nothing
OPT-162: not exercised, probe matched nothing
OPT-165: not exercised, probe matched nothing
OPT-173: not exercised, probe matched nothing
OPT-174: not exercised, probe matched nothing
OPT-176: not exercised, probe matched nothing
OPT-179: not exercised, probe matched nothing
OPT-180: not exercised, probe matched nothing
OPT-182: not exercised, probe matched nothing
OPT-183: not exercised, probe matched nothing
OPT-184: not exercised, probe matched nothing
OPT-185: not exercised, probe matched nothing
OPT-186: not exercised, probe matched nothing
OPT-187: not exercised, probe matched nothing
OPT-189: not exercised, probe matched nothing
OPT-190: not exercised, probe matched nothing
OPT-192: not exercised, probe matched nothing

## Sizes

The first estimate was 2, phase 1's map said 4, and the story ran 5. The cost was a hand judgment with a page quote on each kind of word, which the epic had counted as 148 removals.

- `solver-wrong-answers`: 2 to 5. The table of known wrong answers grew from 13 lines to 39, and most need a solver encoding settled against a page. Phase 1's owner judged it alike too.
- `solver-truth-rest`: 3 to 6. It judges each of about 90 solver rows from its quoted section. Below the ratio's 8, since `solver-truth-check` builds the machinery first.
- `solver-laws`: 1 to 2. It runs over every example and sorts each break into a quoted exception, a fix or a story, but over fewer items, so below the ratio's 3.
- `solver-truth-check`: left at 3. Its cost is building the checker, for a short named list of words.
- `solver-truth-pairs`: left at 2. A script finds and counts the pairs, and the differences are grouped by cause.
- `claims-beginner`, `claims-intermediate-first`, `claims-intermediate-rest` and `claims-advanced`: left alone. They judge sentences by hand too, but their epic was written from a trial that counted those sentences.
- The other open stories outside the epic: left alone. By their part lines, none sorts a long list against page quotes to build a check.
