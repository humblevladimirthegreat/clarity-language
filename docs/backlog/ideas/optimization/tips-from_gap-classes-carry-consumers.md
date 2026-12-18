# Tips from the run of gap-classes-carry-consumers

**Status:** IDEA, 2026-12-17.

The run used one phase in one session with no subagents: $3.24, 1.16M weighted tokens, 30 min of owner time, and a 1.0 min wait on the heavy lock. Its work map (calls 1-36, context 22k to 109k) stayed lean. Cluster growth: a mean ratio of 1.63 over 2 spans, against `CLUSTER_FACTOR` 3.25. Effort `high` fitted: the design was settled, the owner chose only how to build it, and no phase or verify was redone. The one-lookup chains after the `lookup-chain` fire (105k) are counted under OPT-071's `promote` below, not as a finding here.

## Problem

1. **`verify --changed` ran the checkout's unrecorded test files on every doc change (time).** The owner ran three scoped verifies. The C1 run (call 47, 249 s) took 66 test files, 48 of them "in the checkout, not only this change, with no current doc-reads record". The C2 run (call 52, 155 s) took 88 files, 46 of them unrecorded. The run after the spec fix (call 72) took 63 s. Each C1 and C2 change touched a doc (`docs/meta/interpreter.md`, `evidentiality.md`), and a test with no current record runs for any doc change (`npm run verify -- --help`). So each run paid for the same 46-48 files, which `main` already lacked records for (`npm run -s test-doc-reads` still lists 48). The phase's full `verify` with the result cache took about 2.3 min, less than the C1 scoped run. In all, 7.8 min of scoped verify ran on the owner's critical path where about 2.5 min would do: about 5 critical-path minutes avoidable. Records drift whenever a test file or one of its helpers changes without `test-doc-reads --write`, and no step on `main` catches that drift up, so every later run pays it again.

## Sketch

1. **Keep the doc-reads records current on `main`.** Record the 48 files once (`npm run test-doc-reads -- --write`, about 4 minutes at 3 jobs), and have the run queue's merge step record every test file the story's branch changed that still has no current record. That step would call `npm run -s test-doc-reads -- --write FILE…` on the files `npm run -s test-doc-reads` lists that the branch touched, and commit `scripts/lib/test-doc-reads.json` with the merge (`scripts/run-queue.ts` or `scripts/lib/run-queue-*.ts`). Confidence: medium.
   **Tier:** needs-user: the run queue's merge step is runner machinery

## Open questions

1. **Record at the merge, or make the scoped verify narrower?** The options:
   - (a) record at the merge, as sketched
   - (b) have `verify --changed` run an unrecorded test for a doc change only when its import closure or an older record names the doc, which weakens a check
   - (c) a lint that fails a land whose branch changed a test file without recording it

   **Recommendation:** (a), medium confidence. It keeps every check whole and costs a few seconds per merge.
2. **Did `verify --changed` really leave out the two spec tests?** The phase report says the C2 `verify --changed` did not run `src/spec/cli.test.ts` and `src/spec/check-solve.test.ts`, yet both reach `src/interpret/translate-steps.ts` through static imports (`src/spec/file.ts` > `src/interpret/probe.ts` > `src/interpret/translate.ts`). They have current records, so the scoped run should have selected them. The verify logs from the run were overwritten, so this retro cannot tell. **Recommendation:** no fix until a later report names the same miss with its `tmp/logs/test-cache.txt` line. Low confidence.

## Ledger watch

OPT-011: not exercised, the probe matched only two python heredoc edits (calls 46, 51); no Bash call ran to its timeout, and the owner's transcript ends at its report (03:10:48)
OPT-051: helped, diagnose-background fired once (P1, call 3, the start baseline `verify` moved to the background on purpose); the owner went on with its work map, with no kill, rerun or poll; 0 deny-stdin-read fires; none of the 11 heredoc calls ran to a timeout
OPT-065: no effect, lookup-chain fired once on the P1 owner near call 12 (02:41); after it, two one-lookup chains still cost 105k weighted (calls 25-27 50k, 29-33 55k)
OPT-071: promote, P1's one-lookup chains after its 02:41 `lookup-chain` fire cost 105k weighted (calls 25-27, 29-33), over the 50k trigger
OPT-092: not exercised, every `verify --changed` (calls 47, 52, 56, 72) ran on uncommitted edits before their commits
OPT-024: not exercised, probe matched nothing
OPT-025: not exercised, probe matched nothing
OPT-026: not exercised, probe matched nothing
OPT-027: not exercised, probe matched nothing
OPT-038: not exercised, probe matched nothing
OPT-039: not exercised, probe matched nothing
OPT-040: not exercised, probe matched nothing
OPT-045: not exercised, probe matched nothing
OPT-046: not exercised, probe matched nothing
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
OPT-105: not exercised, probe matched nothing
