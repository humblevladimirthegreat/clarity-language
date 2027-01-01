# Tips from the run of `scoped-check-runs-pinned-tests.md`

**Status:** IDEA, 2027-01-01

One phase, 86 minutes, 1.06M weighted tokens, $3.25, owner alone. Its edits and their tests took about 2 minutes (calls 44 to 52); most of the rest was measuring. All calls below are the phase 1 owner's.

## Problem

Token findings:

1. **Files read in long ranges while mapping** (calls 9, 10 and 11): about 65k weighted tokens avoidable (low confidence on the amount).
   - Call 11 printed four ledger entries with 9 to 12 lines each (7k tokens, 38k carried) to learn which warnings name the six tests.
   - Call 9 printed 275 lines of `scripts/test.mjs` and all of `changed-reach.ts` (5k tokens, 28k carried).
   - Call 10 printed ranges of the warnings and two test files (5k tokens, 28k carried), and calls 36, 47, 48 and 49 then read parts of the same files again before the edits.
   - An outline and narrow ranges, with each edited range read once just before its edit, would have cost about 30k.

Time findings:

2. **The owner waited for a start baseline that its one cluster hardly needed** (calls 5 and 20): 8.3 minutes, 06:04:53 to 06:13:14, in `npm run verify -- --wait`. 4.3 minutes of the baseline's time was the wait for another story's build, and 5.1 its own run.
   - Only the two scoped checks of a scratch edit (calls 23 and 53) and the closing `verify` could read it. It held no error key, and the scratch edit was meant to fail.
   - The rule that a phase with one cluster left starts no baseline covers only a phase whose next check is the full `verify`. Here a Done item asked for timed scoped checks first.
   - The owner could also have written the change meanwhile: the before figure can come from the old source after the change. The `timed-pairs` warning says so, but first came at the commit (07:19).
   - It should have cost about 1 minute, since the full `npm test -- --memory` would still have waited for the other story's build.
3. **A heap probe written by hand, since `npm test -- --memory` takes no file names** (calls 25 to 30): about 8.9 minutes, and about 60k weighted tokens.
   - `tmp/scratch/heap.sh` copied the shard's command line, but not the rule that a file marked `// test-process: own` runs in a process of its own. The lists of 112 and 123 files failed with no reading (42 s).
   - The 448-file list in the same call hit the 600 s timeout after about 5 minutes and gave nothing.
   - Finding the cause took calls 27 to 30 (3.2 minutes), one of them a real run of the 112 files.
   - A `--memory` that takes files would have given the same readings in one call a list, at about 20k tokens.
4. **Long lists run again at several shard counts** (calls 30 to 42): about 8 minutes avoidable (medium confidence).
   - The Done item asks for one list of over 200 files, compared between one shard and the number picked. The owner ran three: 329 files in 1, 2, 3 and 4 shards, 448 files in 1 and 3 (324 s and 175 s), and a lexicon edit's 427 files in 3, 4 and 1.
   - The first runs of the 329 files saved no test keys, so they could not serve as the comparison. The script saved them only from call 34 on.
   - The lexicon list, the kind that had run out of heap, answers the Done item alone. Taken first, it makes at least the 448-file pair unneeded.

The heavy slot's other waits (0.8 minutes for the memory run, 3.1 for the closing `verify`) come to 3.9 minutes, under the bar for a finding.

## Sketch

1. **For finding 1:** the fix the ledger holds for this cause, a read hook that answers a long read of a code file before the preflight commit with its outline (low confidence).
   **Tier:** `opportunity: owner-reads-code-whole-while-mapping, about 65k weighted tokens per run`
2. **For finding 2:** in `.runner/rules/conducting.md`, *The checks and the baseline*, widen **A phase with one cluster left**: it starts no baseline either when a Done item asks for a scoped check before the full `verify`, since with no baseline every error counts as new, and a baseline can still be built if an error falls outside the changed lines. Name there that a before figure is taken from the old source after the change (medium confidence).
   **Tier:** `needs-user: it widens when an owner skips the start baseline, a step of every phase`
   **Probe:** `phase-owner: bash /verify -- --wait/`
3. **For finding 3:** `scripts/test.mjs` lets `--memory` go with named files (it refuses them now), reading the heap of each shared shard and leaving the files marked as own-process to processes of their own, as the full run does; with its test and the *Heap kept per file* line of `docs/meta/testing.md` (medium confidence that it is small, low that a later run needs it).
   **Tier:** `opportunity: scratch-shard-heap-harness, about 60k weighted tokens and 8.9 critical-path minutes per run that measures the heap of chosen test files`
4. **For finding 4:** a warning in `scripts/hooks/edit-advice.mjs`, on `npm test` with `TEST_SHARDS` and a file list from `tmp/scratch/`: to compare shard counts, take one list, the one that failed when there is one, and save each test's result in the first run (low confidence, on one run).
   **Tier:** `deferred: a later retro finds another owner that ran more than one long test list at several shard counts`
   **Probe:** `phase-owner: bash /TEST_SHARDS=\S+ npm test.*tmp\/scratch/`

## Open questions

- **Finding 2: skip the baseline, or work during it?**
  - (a) Skip it in a phase with one cluster (sketch 2).
  - (b) Keep it, and have the owner build the cluster while it runs, as *What waits for it* already allows.
  - **Recommendation:** (a), medium confidence: the rule for (b) was there and was not followed, and (a) also frees the heavy slot for other stories.

## Ledger watch

OPT-154: not exercised, C1 added no file, and its two scoped checks (calls 23 and 53) were of a scratch edit meant to fail on a test; no `--lints` run
OPT-195: not exercised, trigger not met: no list of examples was sorted
OPT-240: not exercised, trigger not met: the heap cap in `heap.sh` was the cap under test, and no process was tuned
OPT-271: not exercised, `TEST_SHARDS=1` was set only on runs of named files (calls 17, 30 and 32), and the warning rightly did not fire
OPT-317: not exercised, trigger not met: the last scoped check before the full `verify` (call 53) took under 2 minutes
OPT-025: not exercised, probe matched nothing
OPT-039: not exercised, probe matched nothing
OPT-040: not exercised, probe matched nothing
OPT-045: not exercised, probe matched nothing
OPT-046: not exercised, probe matched nothing
OPT-066: not exercised, probe matched nothing
OPT-069: not exercised, probe matched nothing
OPT-072: not exercised, probe matched nothing
OPT-073: not exercised, probe matched nothing
OPT-082: not exercised, probe matched nothing
OPT-086: not exercised, probe matched nothing
OPT-087: not exercised, probe matched nothing
OPT-088: not exercised, probe matched nothing
OPT-090: not exercised, probe matched nothing
OPT-099: not exercised, probe matched nothing
OPT-107: not exercised, probe matched nothing
OPT-108: not exercised, probe matched nothing
OPT-124: not exercised, probe matched nothing
OPT-125: not exercised, probe matched nothing
OPT-129: not exercised, probe matched nothing
OPT-131: not exercised, probe matched nothing
OPT-137: not exercised, probe matched nothing
OPT-143: not exercised, probe matched nothing
OPT-145: not exercised, probe matched nothing
OPT-153: not exercised, probe matched nothing
OPT-158: not exercised, probe matched nothing
OPT-161: not exercised, probe matched nothing
OPT-162: not exercised, probe matched nothing
OPT-173: not exercised, probe matched nothing
OPT-176: not exercised, probe matched nothing
OPT-179: not exercised, probe matched nothing
OPT-180: not exercised, probe matched nothing
OPT-182: not exercised, probe matched nothing
OPT-183: not exercised, probe matched nothing
OPT-186: not exercised, probe matched nothing
OPT-187: not exercised, probe matched nothing
OPT-199: not exercised, probe matched nothing
OPT-200: not exercised, probe matched nothing
OPT-207: not exercised, probe matched nothing
OPT-217: not exercised, probe matched nothing
OPT-218: not exercised, probe matched nothing
OPT-222: not exercised, probe matched nothing
OPT-224: not exercised, probe matched nothing
OPT-226: not exercised, probe matched nothing
OPT-229: not exercised, probe matched nothing
OPT-231: not exercised, probe matched nothing
OPT-239: not exercised, probe matched nothing
OPT-244: not exercised, probe matched nothing
OPT-249: not exercised, probe matched nothing
OPT-252: not exercised, probe matched nothing
OPT-254: not exercised, probe matched nothing
OPT-257: not exercised, probe matched nothing
OPT-258: not exercised, probe matched nothing
OPT-260: not exercised, probe matched nothing
OPT-261: not exercised, probe matched nothing
OPT-264: not exercised, probe matched nothing
OPT-265: not exercised, probe matched nothing
OPT-266: not exercised, probe matched nothing
OPT-272: not exercised, probe matched nothing
OPT-277: not exercised, probe matched nothing
OPT-278: not exercised, probe matched nothing
OPT-281: not exercised, probe matched nothing
OPT-282: not exercised, probe matched nothing
OPT-284: not exercised, probe matched nothing
OPT-286: not exercised, probe matched nothing
OPT-293: not exercised, probe matched nothing
OPT-295: not exercised, probe matched nothing
OPT-296: not exercised, probe matched nothing
OPT-297: not exercised, probe matched nothing
OPT-299: not exercised, probe matched nothing
OPT-303: not exercised, probe matched nothing
OPT-310: not exercised, probe matched nothing
OPT-311: not exercised, probe matched nothing
OPT-313: not exercised, probe matched nothing
OPT-315: not exercised, probe matched nothing
OPT-316: not exercised, probe matched nothing
OPT-318: not exercised, probe matched nothing
OPT-319: not exercised, probe matched nothing
OPT-320: not exercised, probe matched nothing
OPT-321: not exercised, probe matched nothing
OPT-322: not exercised, probe matched nothing
OPT-323: not exercised, probe matched nothing
OPT-324: not exercised, probe matched nothing
OPT-325: not exercised, probe matched nothing
OPT-326: not exercised, probe matched nothing
OPT-327: not exercised, probe matched nothing
OPT-328: not exercised, probe matched nothing
OPT-329: not exercised, probe matched nothing
OPT-330: not exercised, probe matched nothing
