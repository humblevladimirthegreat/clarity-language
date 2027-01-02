# Tips from checks-follow-ups-2027-01-01

**Status:** IDEA, 2027-01-01 (retro of `checks-follow-ups-2027-01-01.md`).

## Problem

Two phases, $8.80, 3.0M weighted tokens, 77 minutes of critical path. P1 is `ae7040c1`, P2 is `a4a91601`; neither started a subagent.

Token findings:

1. **Files read whole while mapping** (P1 calls 9, 11, 19, 23, 24, 26, 27 and 28, before the work map's commit): eight calls of about 46k result tokens, about 330k weighted of carry, and a context of 178k at the first edit. P1 kept no change to `scripts/lib/build-jobs.ts` or `scripts/test.mjs` (104k of the carry), and P2 read parts of both again. The files of the lints (calls 26 to 28, about 100k) were edited only past 265k of context. Outlines and the named declarations would have cost about 150k: about 180k avoidable (medium confidence on the amount).
2. **An item built before it was tried on the old code** (P1 calls 32 to 38): the owner wrote `scripts/lib/exit-written.ts` with its test, then a slow reader that compared old and new, and found that the old code lost nothing: `5ec38f807` had fixed it in `src/define-cli.mjs`, a file the item does not name, so the `git log` of the named files (call 8) did not show it. About 200k weighted tokens; the reader alone, run first, would have cost about 80k: about 120k avoidable (medium confidence).
3. **A commit refused after a check that lost its exit code** (P1 calls 63 and 73, P2 call 31; sent again as 64, 74 and 32): each held a long heredoc, and call 73 a whole handoff of 7,000 characters at 288k of context. About 120k avoidable (high confidence on the cause). P1's report does not name its two.
4. **A memory sampler written by hand** (P1 calls 13, 14, 39 and 66, P2 calls 8, 24 and 34): the guard's log gives one peak for a whole job, so the owner wrote `tmp/scratch/peaks.mjs` to get each step's. About 80k weighted tokens avoidable (medium confidence).

Time findings:

5. **A whole baseline after a full verify that failed** (P2 calls 21 to 23): P1 fixed the one failing test and ended with no passing run to reuse, so P2 waited 9.9 minutes for a baseline of 567 s with nothing else to do. The same run also measured C4, so only part of it was avoidable (low confidence on the amount).
6. **The start baseline doubled as a measurement and was lost** (P1 call 16): it ran with `BUILD_JOBS_AT_ONCE=1 BUILD_NO_CACHE=1 TEST_NO_CACHE=1` under the default cap, waited 8.4 minutes for the heavy slot while the owner worked, and was stopped at 15 minutes (exit 124). No cluster of P1 then had its scoped check, and C8's fault (`EPICS_DIR` imported in `scripts/lint-anchors.ts`) first showed in the full verify at the phase's end, 10.4 minutes (call 81). A scoped check of C8 would have shown it in about 3: about 7 critical-path minutes avoidable (medium confidence).

Left out: the guard's stop of a verify at the machine's floor (3.4 minutes), on a machine other work had filled, and the 8.4 minutes of lock wait, which ran beside the owner's work.

## Sketch

1. **Files read whole while mapping.** The open opportunity's fix stands: a read hook that answers a long read before the work map's commit with the file's outline. Medium confidence.
   **Tier:** opportunity: owner-reads-code-whole-while-mapping, 180k weighted tokens
2. **Try the item's fault first.** In the runner's `conducting.md#check-items` (`.runner/node_modules/story-runner/docs/conducting.md`), after the sentence on what the check reads, add: *When the item names a fault that a short script can show, run that script on the unedited code before you build the fix: the fault may have been fixed in a file the item does not name.* Medium confidence.
   **Tier:** unattended
   **Probe:** `phase-owner: report /built before|(?:found|already) fixed|fixed already/i`
3. **A refused commit sent again whole.** Beside the open opportunity's fix (the *commit* section shows the shape that passes), the refusal could say to put the long text in a file with Write and send only the check and the commit. Low confidence that words alone change it, since the agent file states the rule already.
   **Tier:** opportunity: commit-refused-after-piped-check, 120k weighted tokens
4. **A memory reading for each step.** As the open opportunity says: an opt-in of the memory guard that writes each reading with the processes at the peak. This is the second run that wrote its own sampler. Medium confidence.
   **Tier:** opportunity: build-memory-sampler-harness, 80k weighted tokens
5. **A passing run for the next phase.** As the open opportunity says: once the fix is committed, the full verify runs again in the background as the phase ends. Low confidence, since an owner under the driver session may not be able to leave a run behind it.
   **Tier:** opportunity: start-baseline-after-failed-full, 9.9 critical-path minutes
6. **Warn at a start baseline that also measures.** In `scripts/hooks/edit-advice.mjs`, a command warning `measured-baseline` beside `start-baseline`, once per context, on `verify -- --baseline` with `BUILD_NO_CACHE`, `TEST_NO_CACHE` or `BUILD_JOBS_AT_ONCE` set and no `HEAVY_RUN_TIMEOUT_MS`: *with no cache or few jobs at once this can pass the 15 minute cap of a heavy run, and then the phase has no baseline: raise `HEAVY_RUN_TIMEOUT_MS`, or measure in a run of its own. With no baseline, still run each cluster's `npm run verify -- --changed`: every error then counts as new.* Its test uses the command of P1's call 16. P2's measured baseline raised the cap and ended. Medium confidence.
   **Tier:** unattended
   **Probe:** `phase-owner: bash /(?:BUILD_NO_CACHE|TEST_NO_CACHE|BUILD_JOBS_AT_ONCE)=\S+ [^;|&]*verify -- --baseline/`

## Open questions

1. **Where does sketch 6 act?** (a) A warning before the run; (b) the message of the run stopped at its cap, which would say to go on with scoped checks. **Recommendation:** (a), since it keeps the baseline and not only the checks (medium confidence).

## Ledger watch

- OPT-099: not exercised, no coverage before and after was compared; the matched call only held the words in its text
- OPT-154: not exercised, the one `verify -- --changed` an owner ran (P2 call 28) was a Done item's trial of a lexicon edit, on no new file and no docs
- OPT-161: not exercised, the recordings named no failing test, and the full verify failed on a test nobody had recorded
- OPT-195: not exercised, no long list was sorted by hand
- OPT-249: not exercised, `build-last.log` was read after a build that passed (P2 call 24)
- OPT-258: not exercised, the builds measured memory and not a job's time, and `BUILD_SKIP_TEST=1` tried a new check once
- OPT-271: helped, P1 planned three shards in place of four for a 16 GB machine; P2 read the ledger there (call 9), kept four and ran two at a time, and no shard ran out of heap
- OPT-284: not exercised, `BUILD_NO_CACHE=1` was set to measure memory, not to time the claims
- OPT-293: helped, after the guard stopped a full verify at the machine's floor, P1 set N = 3 (call 81) and the run reached its end: 9.9 GB held, 601 s
- OPT-295: not exercised, `read-records` stood only in the text of an edit
- OPT-296: not exercised, `read-records` stood only in the text of an edit
- OPT-297: not exercised, no build was seen to name a job with no record
- OPT-317: not exercised, the one scoped check an owner ran took 277 s and was a Done item's own run
- OPT-327: not exercised, at most 35 test files recorded at once
- OPT-331: helped, after the edit of `src/lint/grammar-literals.test.ts` P1 ran `lint:ageben-marks` (calls 63 and 64) before the verify, though not `lint:form-literals`; no verify failed on either
- RUN-051: helped, one `diagnose-background` fire (P1 call 81, a verify past its 600 s timeout); the owner waited for it in one call and started no second run; no call hung on stdin
- RUN-065: helped, one fire (P1, 00:42); the later lookup turns (calls 45 to 51) each joined several commands
- RUN-071: helped, one fire in P1 and no chain of one-lookup turns after it
- RUN-083: helped, one stop at the machine's floor (2.5 GB left, the job at 14.6 GB, beside other guarded jobs); P1 read the record and ran again with fewer jobs and no raised limit, at a cost of 3.4 minutes
- RUN-123: not exercised, no run of 10 one-search turns past 150k context
- RUN-152: not exercised, the pack names no machine stop, and the lock log explains the long waits
- RUN-209: not exercised, the piped test joined to a commit (P2 call 31) was refused before it ran
- RUN-259: not exercised, each recording named its files
- RUN-269: not exercised, the nudge did not fire; P2 read the sampler's output before it landed the story
- RUN-276: not exercised, the owner waited for the call and had no reason to stop it
- RUN-285: not exercised, no cluster outgrew its size on tests that a new refusal broke
- OPT-025: not exercised, probe matched nothing
- OPT-039: not exercised, probe matched nothing
- OPT-040: not exercised, probe matched nothing
- OPT-045: not exercised, probe matched nothing
- OPT-046: not exercised, probe matched nothing
- OPT-066: not exercised, probe matched nothing
- OPT-069: not exercised, probe matched nothing
- OPT-072: not exercised, probe matched nothing
- OPT-073: not exercised, probe matched nothing
- OPT-082: not exercised, probe matched nothing
- OPT-086: not exercised, probe matched nothing
- OPT-087: not exercised, probe matched nothing
- OPT-088: not exercised, probe matched nothing
- OPT-090: not exercised, probe matched nothing
- OPT-107: not exercised, probe matched nothing
- OPT-108: not exercised, probe matched nothing
- OPT-124: not exercised, probe matched nothing
- OPT-125: not exercised, probe matched nothing
- OPT-129: not exercised, probe matched nothing
- OPT-131: not exercised, probe matched nothing
- OPT-137: not exercised, probe matched nothing
- OPT-143: not exercised, probe matched nothing
- OPT-145: not exercised, probe matched nothing
- OPT-153: not exercised, probe matched nothing
- OPT-158: not exercised, probe matched nothing
- OPT-162: not exercised, probe matched nothing
- OPT-173: not exercised, probe matched nothing
- OPT-176: not exercised, probe matched nothing
- OPT-179: not exercised, probe matched nothing
- OPT-180: not exercised, probe matched nothing
- OPT-182: not exercised, probe matched nothing
- OPT-183: not exercised, probe matched nothing
- OPT-186: not exercised, probe matched nothing
- OPT-187: not exercised, probe matched nothing
- OPT-199: not exercised, probe matched nothing
- OPT-200: not exercised, probe matched nothing
- OPT-207: not exercised, probe matched nothing
- OPT-217: not exercised, probe matched nothing
- OPT-218: not exercised, probe matched nothing
- OPT-222: not exercised, probe matched nothing
- OPT-224: not exercised, probe matched nothing
- OPT-226: not exercised, probe matched nothing
- OPT-229: not exercised, probe matched nothing
- OPT-231: not exercised, probe matched nothing
- OPT-239: not exercised, probe matched nothing
- OPT-240: not exercised, probe matched nothing
- OPT-244: not exercised, probe matched nothing
- OPT-252: not exercised, probe matched nothing
- OPT-254: not exercised, probe matched nothing
- OPT-257: not exercised, probe matched nothing
- OPT-261: not exercised, probe matched nothing
- OPT-264: not exercised, probe matched nothing
- OPT-265: not exercised, probe matched nothing
- OPT-266: not exercised, probe matched nothing
- OPT-272: not exercised, probe matched nothing
- OPT-277: not exercised, probe matched nothing
- OPT-278: not exercised, probe matched nothing
- OPT-281: not exercised, probe matched nothing
- OPT-282: not exercised, probe matched nothing
- OPT-286: not exercised, probe matched nothing
- OPT-299: not exercised, probe matched nothing
- OPT-303: not exercised, probe matched nothing
- OPT-310: not exercised, probe matched nothing
- OPT-311: not exercised, probe matched nothing
- OPT-313: not exercised, probe matched nothing
- OPT-315: not exercised, probe matched nothing
- OPT-316: not exercised, probe matched nothing
- OPT-319: not exercised, probe matched nothing
- OPT-320: not exercised, probe matched nothing
- OPT-321: not exercised, probe matched nothing
- OPT-322: not exercised, probe matched nothing
- OPT-323: not exercised, probe matched nothing
- OPT-324: not exercised, probe matched nothing
- OPT-325: not exercised, probe matched nothing
- OPT-326: not exercised, probe matched nothing
- OPT-328: not exercised, probe matched nothing
- OPT-329: not exercised, probe matched nothing
- OPT-330: not exercised, probe matched nothing
- OPT-332: not exercised, probe matched nothing
- OPT-333: not exercised, probe matched nothing
- OPT-334: not exercised, probe matched nothing
- OPT-335: not exercised, probe matched nothing
- OPT-336: not exercised, probe matched nothing
- OPT-337: not exercised, probe matched nothing
- RUN-026: not exercised, probe matched nothing
- RUN-027: not exercised, probe matched nothing
- RUN-038: not exercised, probe matched nothing
- RUN-060: not exercised, probe matched nothing
- RUN-062: not exercised, probe matched nothing
- RUN-074: not exercised, probe matched nothing
- RUN-075: not exercised, probe matched nothing
- RUN-081: not exercised, probe matched nothing
- RUN-084: not exercised, probe matched nothing
- RUN-085: not exercised, probe matched nothing
- RUN-093: not exercised, probe matched nothing
- RUN-094: not exercised, probe matched nothing
- RUN-095: not exercised, probe matched nothing
- RUN-096: not exercised, probe matched nothing
- RUN-097: not exercised, probe matched nothing
- RUN-098: not exercised, probe matched nothing
- RUN-101: not exercised, probe matched nothing
- RUN-103: not exercised, probe matched nothing
- RUN-104: not exercised, probe matched nothing
- RUN-110: not exercised, probe matched nothing
- RUN-111: not exercised, probe matched nothing
- RUN-112: not exercised, probe matched nothing
- RUN-119: not exercised, probe matched nothing
- RUN-121: not exercised, probe matched nothing
- RUN-132: not exercised, probe matched nothing
- RUN-150: not exercised, probe matched nothing
- RUN-151: not exercised, probe matched nothing
- RUN-196: not exercised, probe matched nothing
- RUN-197: not exercised, probe matched nothing
- RUN-198: not exercised, probe matched nothing
- RUN-206: not exercised, probe matched nothing
- RUN-214: not exercised, probe matched nothing
- RUN-242: not exercised, probe matched nothing
- RUN-247: not exercised, probe matched nothing
- RUN-248: not exercised, probe matched nothing
- RUN-250: not exercised, probe matched nothing
- RUN-251: not exercised, probe matched nothing
- RUN-253: not exercised, probe matched nothing
- RUN-268: not exercised, probe matched nothing
- RUN-273: not exercised, probe matched nothing
- RUN-274: not exercised, probe matched nothing
- RUN-279: not exercised, probe matched nothing
- RUN-280: not exercised, probe matched nothing
- RUN-287: not exercised, probe matched nothing
- RUN-288: not exercised, probe matched nothing
- RUN-289: not exercised, probe matched nothing
- RUN-298: not exercised, probe matched nothing
- RUN-300: not exercised, probe matched nothing
- RUN-301: not exercised, probe matched nothing
- RUN-302: not exercised, probe matched nothing
- RUN-303: not exercised, probe matched nothing
- RUN-304: not exercised, probe matched nothing

## Sizes

The story was sized 1, its map forecast 1, and it ran 2. What the map did not see: ten unrelated fixes, each with files and tests of its own, filled one context (178k before the first edit, 307k at the end).

- `parser-and-realizer-follow-ups-2027-01-01`: 1 to 2. Eight unrelated items of the same make-up, one of them three realizer rules; `parser-and-writers-follow-ups-2026-12-29` took 2 phases for 10 such items.
- `hooks-and-procedure-follow-ups-2027-01-01`: left at 2. Many of its 15 items are a sentence or a small change to one hook, and this story took 2 phases for 10 fixes of code.
- `runner-machinery-follow-ups-2027-01-01`: left at 2. Twelve items; `runner-machinery-follow-ups-2026-12-29` had 12 too and left one phase report at size 2.
- `claims-and-replies-follow-ups-2027-01-01`: left at 2. Its cost is claims read by fresh readers, which this run says nothing about.
- The open stories outside the epic: left alone, since none is a set of unrelated small fixes.
