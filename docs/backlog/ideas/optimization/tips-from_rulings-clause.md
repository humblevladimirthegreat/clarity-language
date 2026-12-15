# Tips from the run of rulings-clause

**Status:** IDEA, 2026-12-15.

**Related:** [conducting.md#harness-diff](../../../meta/procedures/conducting.md#harness-diff), `scripts/test.mjs`, `scripts/lib/build-output.ts` (`testFailureClose`), `scripts/engine-diff.ts`.

The run had four phases, each with one phase owner. Phase 1 also ran one leaf (C1), and phase 2 needed a gate fix session. It used 523 API calls and 8.6M weighted tokens, cost $23.59, and took about 100 minutes of phase time. The gate fix (7bfa8456, 183k, 4 min) found a bug in the environment: `RUN_QUEUE_RELOADED` leaked into test shards. It fixed and committed that bug in `scripts/test.mjs`, so the retro makes no finding of it. Some costs were too small to count as findings:

- waits on the heavy lock: 4.9 min over the whole run, 3.4 of them in P3
- file closure: 16 calls, 8k
- shared reads: 34k carry

The one-lookup chains that came after each owner's `lookup-chain` fire are the deferred entry OPT-071, which this retro promotes under *Ledger watch*.

## Problem

1. **A failed test shard named no test, so the agent searched the log by hand** (P3, 2abe1136, calls 79–90). The first scoped `verify --changed` (call 78) failed its test job, but the log gave no failing test and no `rerun:` line. The owner made 11 lookups in `verify-last.log` and `test-last.log` (greps for `rerun:`, `✖` and `Failing tests`, `sed` slices around line 2200, `--help` of `npm test` and `verify`). It then rebuilt the shard's 87-file list from the log's first line and reran it by hand (call 90). Only that rerun named the ratchet regression (`glonumul zodozel`). These 12 calls cost about 236k weighted tokens at a context of about 160k. One `rerun: npm test -- <files>` line would have cost about 40k: the rerun plus one look at its result. **Avoidable: about 195k.** `testFailureClose` (`scripts/lib/build-output.ts`) already prints *"N shard failed with no test parsed; the shard's last lines are above"*. Under `verify`, though, those lines sit in the build log and not above anything the agent reads, and no line names the failed shard's files.
2. **A phase's diff record mixed in commits from `main`** (P4, 3990cc0c, calls 4–11 and 82–90). Conducting tells each phase to add `--harness` to its start baseline. P4's owner saw that this save would replace the story's start record (8d49ee975) with one made at P4's start. It stopped the save (53 s spent and thrown away) and copied the old record aside (calls 4–11, about 59k). Its `engine-diff --diff` against that record then held changes from other stories that the rebases before phases 2–4 had brought in from `main` (*mixed record*). So it listed the commits since the record (calls 82–85). It then built a detached worktree at the rebased start 66eaca0c2, ran `engine-diff --save` there, copied that record back, and diffed again (calls 86–90). That is 17 calls, about 220k weighted, and about 5 min on the critical path: the thrown-away save, two gaps of 1.2 and 1.5 min, and one extra `--diff`. A record that matched the rebased branch would have needed one `--diff` and one read of its result, about 30k and 1 min. **Avoidable: about 190k and 4 min.**

## Sketch

1. **Name the failed shard's files on a rerun line.** In `scripts/test.mjs`, when a failed shard has no test parsed, pass that shard's files (`plan[index].files`) to `testFailureClose` (`scripts/lib/build-output.ts`). It then prints `rerun: npm test -- <files>` on the line after its count line, as `testFailureLines` does for a named test. `verify`'s failure footer for the `test` job keeps that line, so a `tail` of the scoped verify shows it. The test case is a fake shard output with no `✖` block. Confidence **medium**: the shard's output was cut off and the cause is not known, but the rerun line helps whatever the cause. The line goes into output that `verify`'s key parser reads, so check that verify's keys skip it.
   **Tier:** needs-user: it changes `npm test` output that `verify` parses for its keys
   **Probe:** `phase-owner: bash /sed -n 1p tmp\/logs\/verify-last\.log/` or `bash /grep[^|]*Failing tests[^|]*test-last\.log/`
2. **Make a later phase's harness diff match the rebased branch.** The *harness diff* section of [conducting.md](../../../meta/procedures/conducting.md#harness-diff) does not say which record a phase after the first diffs against once the runner has rebased the branch. The fix has two possible shapes; see Open questions. Confidence **medium** in the need, **low** in the shape.
   **Tier:** needs-user: it changes what the Definition of Done's harness check covers, and shape (b) touches the runner's rebase
   **Probe:** `phase-owner: bash /git worktree add --detach[^|]*engine-diff|engine-diff\.start\.json/`

## Open questions

1. **Which record should a later phase's `engine-diff --diff` read?**
   - (a) Only that phase's own changes. The phase-start `--harness` replaces the record. Each handoff carries its phase's diff counts, and the last phase's report sums them. This is cheap and needs only a sentence in `conducting.md#harness-diff`. The cost is that no single diff covers the whole story.
   - (b) The whole story against the rebased base. After each rebase between phases, the runner saves an `engine-diff` record at the new merge base (`--save --reuse` uses the shared store when the key matches), and `--harness` in a later phase reuses it rather than replacing it. The diff then covers the whole story with no commits from `main` mixed in. This touches runner machinery.
   - **Recommendation:** (b), since the Definition of Done reads as a check of the whole story. Confidence **low**: it depends on how often the base's record is already in the shared store.
2. **Should `testFailureClose` print the shard's last lines as well as its files?** One rerun line is enough in most cases. The lines also help when the shard died before any test ran, as in a crash at import, where a rerun fails the same way. **Recommendation:** files only, and add lines only if a later retro finds a rerun that taught nothing. Confidence **medium**.

## Ledger watch

OPT-011: not exercised, no Bash call ran to its timeout on an empty variable, and no `tail -f`, `pkill` or `kill` was used; the probe matched only `$WT`-style variables
OPT-025: not exercised, the leaf's verify-log greps (C1 calls 89–92) looked for deferred test files, not for a `no verdict` sentence
OPT-039: not exercised, P4's detached worktree (calls 86–88) compared `engine-diff` records, not round-trip runs, and wrote no scratch compare script
OPT-046: not exercised, the leaf's `verify-last.log` searches looked for the tests left to the full verify, not for baseline keys
OPT-051: no effect, 6 `diagnose-background` fires (P1 2, P2 2, P3 1, P4 1), each on an intended background baseline or full verify; no heredoc ran to its timeout and no `deny-stdin-read` fired
OPT-064: no effect, mean ratio 2.81 over 6 spans in 4 phases (CLUSTER_FACTOR 2.5; spans 1.3 to 4.1); no owner passed the threshold inside a cluster its size said would fit
OPT-065: no effect, `lookup-chain` fired within about 1 min of each owner's start (P1–P4), and one-lookup chains after it still cost P1 273k, P2 88k, P3 170k and P4 83k weighted
OPT-071: promote, after their `lookup-chain` fires every phase owner's later one-lookup chains passed 50k (P1 273k over 5 chains, P3 170k over 4, P2 88k, P4 83k)
OPT-078: helped, the P1 owner and leaf C1 ran `lint:ageben` on their pages before their scoped verify, and P3 ran its page lints before its first scoped verify (call 76); each grammar cluster needed at most 2 scoped verifies
OPT-085: not exercised, only one `worker` ran (P1 leaf C1)
OPT-090: not exercised, the only `scripts/test.mjs` edit (P2 gate fix) changed the shards' env, not the packer
OPT-092: not exercised, every `verify --changed` ran on a tree with uncommitted changes
OPT-024: not exercised, probe matched nothing
OPT-026: not exercised, probe matched nothing
OPT-027: not exercised, probe matched nothing
OPT-038: not exercised, probe matched nothing
OPT-040: not exercised, probe matched nothing
OPT-045: not exercised, probe matched nothing
OPT-055: not exercised, probe matched nothing
OPT-059: not exercised, probe matched nothing
OPT-060: not exercised, probe matched nothing
OPT-062: not exercised, probe matched nothing
OPT-066: not exercised, probe matched nothing
OPT-068: not exercised, probe matched nothing
OPT-069: not exercised, probe matched nothing
OPT-072: not exercised, probe matched nothing
OPT-073: not exercised, probe matched nothing
OPT-074: not exercised, probe matched nothing
OPT-075: not exercised, probe matched nothing
OPT-077: not exercised, probe matched nothing
OPT-080: not exercised, probe matched nothing
OPT-081: not exercised, probe matched nothing
OPT-082: not exercised, probe matched nothing
OPT-083: not exercised, probe matched nothing
OPT-084: not exercised, probe matched nothing
OPT-086: not exercised, probe matched nothing
OPT-087: not exercised, probe matched nothing
OPT-088: not exercised, probe matched nothing
OPT-089: not exercised, probe matched nothing
OPT-093: not exercised, probe matched nothing
