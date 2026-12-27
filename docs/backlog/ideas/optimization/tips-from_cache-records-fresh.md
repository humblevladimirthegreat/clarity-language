# Tips from cache-records-fresh

**Status:** IDEA, 2026-12-26 (retro of `cache-records-fresh.md`).
**Related:** [the scratch-wait nudge](../../../../scripts/hooks/nudge-scratch-wait.mjs), [the test recorder](../../../../scripts/test-doc-reads.ts), [test caches](../../../../docs/meta/test-caches.md)

Two phases, no subagents: 3.0M weighted tokens, $9.26, 131 minutes. The effort (`high`) fitted: the story left the owner to choose between two designs by measuring them, and no phase was redone.

## Problem

Token finding:

1. **P1 read code whole while mapping** (medium confidence on the saving). About 70k weighted tokens avoidable, of about 100k for these three reads.
   - Call 13 read `scripts/test.mjs` whole (8k tokens, 40k of carry) though call 10 had just printed its outline; P1 did not change the file.
   - Call 18 read 24,000 characters of the two caches' tests (34k of carry), and call 11 read `scripts/lib/test-cache.ts` nearly whole (26k of carry). P2 read `test-cache.ts` and its tests again for C2 (calls 5 and 9).
   - The named declarations would have cost about 30k. The other files P1 read whole were ones it rewrote or deleted.

Time findings:

2. **The timing pairs waited for the shared heavy slot** (high confidence). 12.4 critical-path minutes in P2: the three waits of `pairs.sh` (call 43) were 7.0, 1.1 and 4.3 minutes, behind the baseline, `engine-diff` and build of `solver-fits-site-table`. The Definition of Done asked for the timings, so only the waits count. The run's other long waits cost nothing: P1's 3.8 minutes ran beside its recording, and P2's 9.7 (call 53) beside `read-records`.
3. **The first recording of every test ran in the foreground until its timeout** (high confidence). 10.9 critical-path minutes in P1, where a background start would have cost seconds.
   - Call 24 (00:04) ran `test-doc-reads -- --write --jobs 5` with a 600 s timeout. At the timeout 270 of the 882 tests were done. The owner stopped it, since a call moved to the background is stopped after 10 more minutes, and started again in batches (call 35), which ended at 00:43. The phase then waited for the last batch (call 49).
   - In those 10.9 minutes the owner could have done the mapping of calls 25 to 39, which it did beside the second recording.
   - `--help` says the full recording takes about 4 minutes at 3 jobs. It took 27 at 8 jobs beside the job timings and four builds, 8 at 8 jobs in P2, and 11 at 4 jobs in `read-records`.
   - The `nudge-scratch-wait` hook covers this kind of wait, but only for scripts under `tmp/scratch/`.

Not findings:

- **The recording failure of `backlog-store-upgrade-dry-run.test.ts`**, about 145k to trace (P2 calls 34 to 40): a real fault that `read-records` needed fixed. The recorder and `npm test` now drop the same variables (`DROPPED_ENV`), so it should not come back. P1's batch output had named the test, and its handoff did not.
- **P2's three tries at which quoted names count** (calls 15, 28 and 29): design work the story asked for.
- **`sleep 240` in P2 call 56:** `read-records` ended 19 s into it, so it cost 4.0 minutes, under the threshold.
- **Every test recorded twice in P2:** the first recording ran beside the edits, and the Definition of Done asks for `read-records`.

## Sketch

1. **For finding 1:** the open opportunity's fix, a read hook that answers a long read of a code file during mapping with its outline. This run adds a case for its note that an outline alone may not be enough: the owner had the outline of `scripts/test.mjs` and still read the file whole. Low confidence on the fix.
   - **Tier:** `opportunity: owner-reads-code-whole-while-mapping, about 70k weighted tokens`
2. **For finding 2:** no new fix; the open opportunity holds the ones proposed. None of them shortens a timing batch, which must run alone to mean anything. Medium confidence.
   - **Tier:** `opportunity: heavy-slot-wait, about 12.4 critical-path minutes`
3. **For finding 3:** widen `scripts/hooks/nudge-scratch-wait.mjs` to a foreground `npm run test-doc-reads -- --write` that names no file and has no `--since`, whatever its timeout, still at most once per session and never for a subagent. The added text: recording every test takes 8 to 27 minutes, past the longest Bash timeout, so start it with `run_in_background` and a `timeout` of 3600000. Add cases to `scripts/hooks/nudge-scratch-wait.test.ts` (a run that names a file, or has `--since`, gets nothing). In the same change, correct the `--write` help in `scripts/test-doc-reads.ts`: about 8 minutes at 8 jobs and 11 at 4 for 882 tests, longer beside other work, in place of "about 4 minutes at 3 jobs". High confidence on the cause, medium on how often it comes up, since most owners record only the tests they changed.
   - **Tier:** `unattended`
   - **Probe:** `phase-owner: bash /test-doc-reads -- --write(?![^|;&]*(?:\.test\.|--since))/`

## Open questions

- **Should the nudge in sketch 3 be a hook of its own?** Sharing one means a session that was already nudged for a scratch script gets nothing for a recording. **Recommendation:** share the hook but keep a marker for each of the two kinds, so each fires once. Confidence: medium.

## Ledger watch

OPT-051: helped, 1 `diagnose-background` fire (P1 call 24, moved to the background at 600 s): the owner started no second copy beside it, checked its progress (calls 25 to 30), then stopped it by process group; no `deny-stdin-read` fire, and no heredoc call hit its timeout
OPT-065: helped, 1 `lookup-chain` fire in P2 (01:07:31): the lookups after it (calls 35 to 40) each chained 2 to 5 commands, and the report flags no chain
OPT-071: helped, the same fire: 0 tokens in flagged one-lookup chains after it
OPT-123: not exercised, trigger not met: past 150k context neither owner made 10 one-search turns in a row
OPT-152: not exercised, the pack has no *Machine stops* section, and the long lock waits match other checkouts' runs in `heavy-runs.jsonl`
OPT-154: helped, both owners ran `--lints` first (P1 call 49, 53 s; P2 call 41, 33 s, which caught a dead path on `test-caches.md`), and P1's scoped check then passed; P2 committed C2 on the `--lints` pass alone (call 42), which the harm line names, but it cost nothing: the full builds and tests after it passed
OPT-161: not exercised, trigger not met: a recording named a failed test (`backlog-store-upgrade-dry-run.test.ts`), but both phases' full verifies passed
OPT-190: not exercised, no solver code was timed
OPT-195: not exercised, no list of examples was sorted by hand
OPT-203: not exercised, no `build-job-reads -- --write` ran; P1 deleted the command, so this entry has nothing left to watch
OPT-237: helped, `full-check -- --check read-records` (P2 call 50) passed in 11 min for 882 tests at 4 jobs, beside another story's baseline, with at least 12.5 GB of memory available; part of the drop from 52 min is the build jobs' records, which this story removed
OPT-243: no effect, 1 fire (P1 call 47), on a command whose scratch script was a quick edit and whose 6.9 minutes were two builds the next step needed; the owners had sent their long scratch scripts to the background unprompted (P1 calls 21 and 35, P2 call 43)
OPT-245: not exercised, P1 recorded its four edited tests before its scoped check (call 49), so the check had none of its own to name
OPT-249: not exercised, no build failed with a cut `test` footer; the matches are greps of a passing build's log
OPT-253: no effect, P1 timed each job with and without a preload in turn (call 21), though one checkout held both sides; P2's pairs (call 43) swapped the source, so running in turn was right, and no batch was thrown away
OPT-258: not exercised, trigger not met: P1's whole builds (calls 46 to 48) checked which jobs the next build skips, not a design's cost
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
OPT-101: not exercised, probe matched nothing
OPT-103: not exercised, probe matched nothing
OPT-104: not exercised, probe matched nothing
OPT-107: not exercised, probe matched nothing
OPT-108: not exercised, probe matched nothing
OPT-110: not exercised, probe matched nothing
OPT-111: not exercised, probe matched nothing
OPT-112: not exercised, probe matched nothing
OPT-119: not exercised, probe matched nothing
OPT-121: not exercised, probe matched nothing
OPT-124: not exercised, probe matched nothing
OPT-125: not exercised, probe matched nothing
OPT-129: not exercised, probe matched nothing
OPT-130: not exercised, probe matched nothing
OPT-131: not exercised, probe matched nothing
OPT-132: not exercised, probe matched nothing
OPT-137: not exercised, probe matched nothing
OPT-143: not exercised, probe matched nothing
OPT-145: not exercised, probe matched nothing
OPT-150: not exercised, probe matched nothing
OPT-151: not exercised, probe matched nothing
OPT-153: not exercised, probe matched nothing
OPT-158: not exercised, probe matched nothing
OPT-162: not exercised, probe matched nothing
OPT-173: not exercised, probe matched nothing
OPT-176: not exercised, probe matched nothing
OPT-179: not exercised, probe matched nothing
OPT-180: not exercised, probe matched nothing
OPT-182: not exercised, probe matched nothing
OPT-183: not exercised, probe matched nothing
OPT-186: not exercised, probe matched nothing
OPT-187: not exercised, probe matched nothing
OPT-196: not exercised, probe matched nothing
OPT-197: not exercised, probe matched nothing
OPT-198: not exercised, probe matched nothing
OPT-199: not exercised, probe matched nothing
OPT-200: not exercised, probe matched nothing
OPT-205: not exercised, probe matched nothing
OPT-206: not exercised, probe matched nothing
OPT-207: not exercised, probe matched nothing
OPT-208: not exercised, probe matched nothing
OPT-209: not exercised, probe matched nothing
OPT-213: not exercised, probe matched nothing
OPT-214: not exercised, probe matched nothing
OPT-217: not exercised, probe matched nothing
OPT-218: not exercised, probe matched nothing
OPT-219: not exercised, probe matched nothing
OPT-221: not exercised, probe matched nothing
OPT-222: not exercised, probe matched nothing
OPT-223: not exercised, probe matched nothing
OPT-224: not exercised, probe matched nothing
OPT-225: not exercised, probe matched nothing
OPT-226: not exercised, probe matched nothing
OPT-227: not exercised, probe matched nothing
OPT-228: not exercised, probe matched nothing
OPT-229: not exercised, probe matched nothing
OPT-231: not exercised, probe matched nothing
OPT-232: not exercised, probe matched nothing
OPT-236: not exercised, probe matched nothing
OPT-238: not exercised, probe matched nothing
OPT-239: not exercised, probe matched nothing
OPT-240: not exercised, probe matched nothing
OPT-241: not exercised, probe matched nothing
OPT-242: not exercised, probe matched nothing
OPT-244: not exercised, probe matched nothing
OPT-246: not exercised, probe matched nothing
OPT-247: not exercised, probe matched nothing
OPT-248: not exercised, probe matched nothing
OPT-250: not exercised, probe matched nothing
OPT-251: not exercised, probe matched nothing
OPT-252: not exercised, probe matched nothing
OPT-254: not exercised, probe matched nothing
OPT-255: not exercised, probe matched nothing
OPT-256: not exercised, probe matched nothing
OPT-257: not exercised, probe matched nothing
