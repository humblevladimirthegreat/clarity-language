# Tips from prose-in-step-judge-intermediate-3

**Status:** IDEA, 2026-12-18, retro of `prose-in-step-judge-intermediate-3.md` (two phases, 14.4M weighted tokens, $40.75, 79 minutes)

**Related:** `.claude/agents/worker.md`, `scripts/verify.ts`, `scripts/hooks/context-threshold.mjs`

## Problem

### Token findings

1. **The leaves' `| tail` cut the scoped verify's verdict line, and they then searched for it.** Each P1 leaf ran `npm run verify -- --changed --allow-generate 2>&1 | tail -15` (C2 used `tail -25`). `verify` prints its verdict line (`verify --changed: FAIL, …`) first and then up to 22 key lines, a `... N more new` line and `full log:`. Every leaf's run had about 70 new keys, which were expected stale blocks and no-verdict keys, so the tail dropped the verdict line. Two things followed:
   - The `until grep -qE "verify[^:]*: (PASS|FAIL)"` wait loop from `worker.md` could not match. It ran its full 170 s in all 8 leaves, and twice in C3. C3's output file was written at 15:53:54, but its loop ran on until about 15:56.
   - Each leaf then spent 4 to 8 calls at 150k to 215k of context hunting for a verdict line that was not in the output. These were greps of the task output file for `verify`, `head -4`, greps of `verify-last.log` for `✗|✓` or `PASS|FAIL`, and several `verify -- --last | grep -v` filters. Calls: C1 103-109, C2 46-51, C3 73-76, C4 59-63, C5 63-66, C6 68-75, C7 47-52, C8 72-78.

   These calls cost about 0.96M weighted in total. One read of the verdict and one filtered `--last` per leaf would have cost about 0.16M, so about **0.8M weighted** was avoidable. The brief's filter `grep -v -i -E 'no verdict|stamp|stale|read-by|generated'` also let the stale row block's detail lines through (`no field the block shows differs`, the quoted sentences, `confirm:`), and that added to the hunt. That part is the cause behind the `--kinds` sketch in `tips-from_prose-in-step-judge-intermediate-2.md`, which is not applied yet. The time cost is off the critical path: the slowest leaf, C1, got its output at 16:00:58, the same second its loop ended.
2. **Leaves still look things up one small step per turn (`worker-lookup-chains`).** The pack flags 24 worker chains of 3 or 4 turns, about 0.95M weighted. Examples:
   - C2 calls 24-26: 106k.
   - C5 calls 36-39: 100k.
   - `grammar-rows -- --render | grep` four turns running in C1 (85-88, 67k) and in C4 (51-54, 52k).
   - `parse.mjs --help` or `reading.mjs --help` each in its own turn in C1, C3, C6 and C8.

   Batched, they would have cost about 0.35M, so about **0.6M** was avoidable. The `lookup-chain` nudge still fires only for phase owners: 2 fires in this run, none in a worker.

No time finding reached 5 critical-path minutes. P1's 26.5-minute gap was the owner waiting on its 8 leaves, which ran in one wave. P2's 9.8-minute gap was C11c, an engine change the owner briefed at 169k of context. P2's second full `verify` cost about 2.5 minutes: the scoped check of `hooks/core.ts` leaves `prefer-witnesses.test.ts` to the full run, as its hub rule says it does.

## Sketch

1. **Do not tail a scoped verify.** In `.claude/agents/worker.md`, line 26 (the `npm run verify -- --changed --allow-generate` sentence), add: run it with no `| tail`, because it prints its verdict line before up to 22 key lines and `... more` and `full log:` lines. A `tail` shorter than about 30 lines drops the verdict, and then the wait loop on line 28 never matches it. Also tighten line 25 (`Trim command output (`2>&1 | tail -30`)`) to say that it does not apply to `verify`, whose output is already capped. That is one file and about 3 lines. Confidence high on the cause, medium that the sentence alone holds.
   **Tier:** unattended
   **Probe:** `worker: bash /verify -- --changed[^;&]*\| *tail -([1-9]|[12]\d)\b/`
2. **The `lookup-chain` nudge for workers**, the opportunity's own fix. `chainDue` in `scripts/hooks/context-threshold.mjs` would fire once per worker transcript, keyed by agent id. It waits on the user's call on the regressed OPT-065.
   **Tier:** opportunity: worker-lookup-chains, about 0.6M weighted tokens per run with eight judging leaves

## Open questions

- **Whether `verify` should also print its verdict last.** The worker sentence fixes the leaves that read it. A second copy of the verdict line after the key list, in `scripts/verify.ts` near line 758, would also survive any `tail`, the owners' included. Runner code and `--wait` read that line, though, and a duplicate could be counted twice, so that change is the user's. **Recommendation:** the worker sentence now, and the verify change only if a later retro finds owners losing the line the same way (medium confidence).
- **The `--kinds` summary from the previous retro** would have spared the filtering calls in finding 1. It is still unapplied, and applying it would remove the rest of this cost. **Recommendation:** apply it as that file proposes (medium confidence).

## Ledger watch

OPT-011: not exercised, no owner Bash call ran to its timeout; the probe matched only `for` loops over pages and leaf worktrees (P1's loop at call 51 broke on zsh word splitting, not a hang)
OPT-025: not exercised, the 36 matched worker calls looked for the verify verdict line that `| tail -15` had cut (finding 1), not for a `no verdict` sentence
OPT-046: not exercised, no unbaselined note was printed; the leaves read `verify-last.log` to find the cut verdict line
OPT-051: helped, `diagnose-background` fired 10 times (8 leaves, 2 owners) on verifies moved to the background; each agent waited with an `until grep` loop rather than a rerun, and `deny-stdin-read` never fired
OPT-065: no effect, `lookup-chain` fired once per owner; P2's later one-lookup chains still cost 162k (calls 26-28, 81-83, 114-117) and P1's 51k (calls 51-54)
OPT-068: no effect, all 9 wait loops in the 8 P1 leaves ran their full 170 s because `| tail -15` had cut the verdict line from the output (C3's output was written at 15:53:54 and its loop ran on to about 15:56); no loop ended early or was read as a verdict
OPT-071: promote, after its fire the P2 owner's one-lookup chains of 3 or more turns cost 162k (calls 26-28 44k, 81-83 45k, 114-117 73k)
OPT-085: not exercised, P1 started its 8 judging leaves in one turn (calls 43-50) and P2 started one
OPT-094: not exercised, both `guard-long-read` fires were nudges on owners' reads of repo files, not refusals of a saved tool output
OPT-097: not exercised, P1's 8 leaves started in one wave, so no leaf waited for a later wave
OPT-101: not exercised, P1 searched `git log` for the previous story's plan and judge brief to reuse them (calls 7-11), not for a parked handoff; no `handoff-check` failed
OPT-105: no effect, mean ratio 93.48 over 3 spans in 2 phases. C9 and C10 were owner merges that read 0k and 1k of files, so their ratios (248.6 and 30.9) say nothing about 3.25. C11, the one span with real reads, came out at 1.0. No owner handed off a cluster that would have fit
OPT-106: helped, the 8 P1 leaves passed the verify timeout in the Bash parameter (175 s) and wrapped only their wait loops in a shell `timeout`; C11c ran one `engine-diff -- --diff` (call 58)
OPT-109: not exercised, `size-before-reading` never fired; the P1 owner ran `outline --cluster` before reading the clusters' bodies on its own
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
OPT-089: not exercised, probe matched nothing
OPT-090: not exercised, probe matched nothing
OPT-093: not exercised, probe matched nothing
OPT-095: not exercised, probe matched nothing
OPT-096: not exercised, probe matched nothing
OPT-098: not exercised, probe matched nothing
OPT-099: not exercised, probe matched nothing
OPT-103: not exercised, probe matched nothing
OPT-104: not exercised, probe matched nothing
OPT-107: not exercised, probe matched nothing
OPT-108: not exercised, probe matched nothing
OPT-110: not exercised, probe matched nothing
OPT-111: not exercised, probe matched nothing
OPT-112: not exercised, probe matched nothing
