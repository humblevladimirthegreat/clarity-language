# Tips from the run of `scoped-check-runs-pinned-tests.md`

**Status:** IDEA, 2027-01-01

One phase, 86 minutes, 1.06M weighted tokens, $3.25, owner alone. Its edits and their tests took about 2 minutes (calls 44 to 52); most of the rest was measuring. All calls below are the phase 1 owner's.

## Problem

Time findings:

2. **The owner waited for a start baseline that its one cluster hardly needed** (calls 5 and 20): 8.3 minutes, 06:04:53 to 06:13:14, in `npm run verify -- --wait`. 4.3 minutes of the baseline's time was the wait for another story's build, and 5.1 its own run.
   - Only the two scoped checks of a scratch edit (calls 23 and 53) and the closing `verify` could read it. It held no error key, and the scratch edit was meant to fail.
   - The rule that a phase with one cluster left starts no baseline covers only a phase whose next check is the full `verify`. Here a Done item asked for timed scoped checks first.
   - The owner could also have written the change meanwhile: the before figure can come from the old source after the change. The `timed-pairs` warning says so, but first came at the commit (07:19).
   - It should have cost about 1 minute, since the full `npm test -- --memory` would still have waited for the other story's build.
4. **Long lists run again at several shard counts** (calls 30 to 42): about 8 minutes avoidable (medium confidence).
   - The Done item asks for one list of over 200 files, compared between one shard and the number picked. The owner ran three: 329 files in 1, 2, 3 and 4 shards, 448 files in 1 and 3 (324 s and 175 s), and a lexicon edit's 427 files in 3, 4 and 1.
   - The first runs of the 329 files saved no test keys, so they could not serve as the comparison. The script saved them only from call 34 on.
   - The lexicon list, the kind that had run out of heap, answers the Done item alone. Taken first, it makes at least the 448-file pair unneeded.

The heavy slot's other waits (0.8 minutes for the memory run, 3.1 for the closing `verify`) come to 3.9 minutes, under the bar for a finding.

## Sketch

2. **For finding 2:** in `.runner/rules/conducting.md`, *The checks and the baseline*, widen **A phase with one cluster left**: it starts no baseline either when a Done item asks for a scoped check before the full `verify`, since with no baseline every error counts as new, and a baseline can still be built if an error falls outside the changed lines. Name there that a before figure is taken from the old source after the change (medium confidence).
   **Tier:** `needs-user: it widens when an owner skips the start baseline, a step of every phase`
   **Probe:** `phase-owner: bash /verify -- --wait/`
4. **For finding 4:** a warning in `scripts/hooks/edit-advice.mjs`, on `npm test` with `TEST_SHARDS` and a file list from `tmp/scratch/`: to compare shard counts, take one list, the one that failed when there is one, and save each test's result in the first run (low confidence, on one run).
   **Tier:** `deferred: a later retro finds another owner that ran more than one long test list at several shard counts`
   **Probe:** `phase-owner: bash /TEST_SHARDS=\S+ npm test.*tmp\/scratch/`

## Open questions

- **Finding 2: skip the baseline, or work during it?**
  - (a) Skip it in a phase with one cluster (sketch 2).
  - (b) Keep it, and have the owner build the cluster while it runs, as *What waits for it* already allows.
  - **Recommendation:** (a), medium confidence: the rule for (b) was there and was not followed, and (a) also frees the heavy slot for other stories.
