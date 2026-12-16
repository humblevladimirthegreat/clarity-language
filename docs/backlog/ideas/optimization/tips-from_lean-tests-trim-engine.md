# Tips from the run of `lean-tests-trim-engine.md`

**Status:** IDEA, 2026-12-15, from the retro of `lean-tests-trim-engine.md` (one phase, $23.74, 73 min, 8.1M weighted tokens).

## Problem

Token findings, most costly first:

1. **A leaf's own coverage check missed branch blocks, and a twelfth leaf restored them.** C9 (`a0b97ae1`) checked coverage by merging the lcov files of separate runs line by line. That dropped the branch blocks that only the lending-spec run in `src/spec/check.test.ts` reached. The owner's whole-area diff found 12 lost blocks (P1 calls 59-62) and started C11 (`a4496e36`, 68 API calls, about 90k) to restore them. The owner's calls 61-65 and its turns while it waited cost about 110k more. Total: about 200k weighted tokens and about 14 critical-path minutes (C11's 11.8-minute gap plus the owner's calls). Had C9's check counted branches as the whole-area diff does, C9 would have kept those cases itself, for about 30k and 3 minutes.
2. **The phase owner wrote the coverage guard from scratch.** P1 calls 12-22 (about 167k weighted, at 64-82k context) worked out how `npm test` shards named files and wrote and debugged `tmp/scratch/cov.ts`. The leaves then ran it 44 times, which was fine. The epic's next story, `lean-tests-trim-language.md`, has the same Definition of Done item (line 22: coverage before and after, no line or branch lost). A shared script would have cost about 15k to call.
3. **Verify's doc-reads note was read as nine changed tests.** `verify --since main` printed `9 with no current doc-reads record`. The owner read the 9 as test files the story changed. It spent P1 calls 81-85 (about 93k weighted, at 167k context) on `--help`, three greps of the source, and a re-record of every changed test. The re-record changed nothing, so the cause stayed unknown, as the phase report's *Inefficient* line says. The cause: `docTestsFor` in `scripts/verify.ts` (line 318) checks every test file in the checkout (`globSync(TEST_PATTERNS)`), but the note (line 642) is printed beside the change's test count. The 9 are files no story records (`npm run -s test-doc-reads` lists them; `follow-ups.md` already has an item for them). With a note that said so, this would have cost one turn, about 20k.

Time findings:

4. **The phase's largest leaf started last.** Two test-running leaves may run at once (`conducting.md#running-with-subagents`, rule 1). The owner started the leaves in cluster order, so C9, the largest (98 calls, 17 min), started at 23:45 in the last wave. The owner then waited alone for 14.7 minutes (23:48 to 00:03) with only C9 running. If C9 had started in the first wave, it would have overlapped the short leaves (C1 to C7 took 5 to 8 minutes each), saving about 10 critical-path minutes.
5. **Nine leaves ran in waves of two.** Because of the cap of two test-running leaves, nine leaves that each ran only scoped tests and coverage runs went in about five waves. The owner made 9 gaps of 2.4 to 14.7 minutes while waiting (about 45 minutes in all), and the heavy lock was never waited on (0.0 min). The phase took 73 minutes against a 32-minute critical path. This is an opportunity, not a fix: the cap is a spending rule.

## Sketch

1. **A shared coverage-diff script** (findings 1 and 2). Promote `tmp/scratch/cov.ts` to `scripts/coverage-diff.ts` with an `npm run coverage-diff` entry. `run NAME FILE…` covers all the named test files in one run, so nobody merges lcov by hand. `diff BEFORE AFTER [--sources GLOB…]` reports lost lines and lost branch blocks (keep cov.ts's rule that a block counts as lost only when AFTER has more unreached blocks on a line that still runs). A leaf's diff covers the whole area's sources by default, not only its own folder. Add a sentence in `docs/meta/testing.md#lean-tests` that names it. Confidence: medium. **Tier:** needs-user: a new script plus a test, about 150 lines, more than the unattended size. **Probe:** `bash /scratch\/cov[\w-]*\.ts|lcov/`
2. **Verify's note says where the unrecorded files are** (finding 3). In `scripts/verify.ts` line 642, word the note as `(N test files in the checkout, not only this change, with no current doc-reads record: npm run -s test-doc-reads lists them)`, or pass only the change's tests to `docTests` for the count. The first is smaller and keeps the cache's behavior. Confidence: high. **Tier:** needs-user: it rewords verify's summary line, which is not a kind the unattended envelope lists (no code reads the note; `grep -rn "doc-reads record" scripts` finds only this line). **Probe:** `phase-owner: bash /test-doc-reads -- --(help|write)/`
3. **Start the largest test-running leaf first** (finding 4). Add one sentence after the cluster-order rule in `.claude/agents/phase-owner.md` line 29: "When more leaves run tests than may run at once, start the one with the most files first, so the last wave is not one long leaf alone." Confidence: medium. **Tier:** unattended. **Probe:** `phase-owner: bash /unit-worktree -- add C\d+ C\d+ C\d+/`
4. **The cap of two test-running leaves** (finding 5). **Tier:** opportunity: `test-leaf-cap-serializes-waves`, about 25 critical-path minutes per run for a phase of eight or more test-running leaves. A leaf whose tests are scoped to its own files may not need to count against the cap the way a full `npm test` does.

## Open questions

- Sketch 2: reword the note, or count only the change's tests? **Recommendation:** reword it. Counting only the change's tests would hide checkout-wide unrecorded files that `verify --changed` still runs. Confidence: medium.

## Ledger watch

OPT-011: not exercised, no owner Bash call hit its timeout among 88 calls; the matches were `$f`/`$W` variables that held values
OPT-051: helped, diagnose-background fired 6 times (4 owner, 2 C9) and each was followed by work in parallel and one read of the output when done, with no rerun; deny-stdin-read 0 fires
OPT-064: no effect, Cluster growth mean ratio 4.92 over 1 span in 1 phase against CLUSTER_FACTOR 2.5 (C10 only; C1-C9 and C11 read no files themselves)
OPT-065: no effect, lookup-chain fired once early in P1 (about call 10), yet the owner later made one-lookup chains at calls 76-79 (about 87k) and 81-84 (about 73k)
OPT-071: promote, after the P1 lookup-chain fire the owner's one-lookup chains of 3 or more turns cost about 160k (calls 76-79, 81-84), over the 50k trigger
OPT-085: not exercised, the owner never started a third worker while two ran (two at a time over 11 leaves)
OPT-092: not exercised, each worker's `verify --changed` ran on an edited tree before the owner committed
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
OPT-090: not exercised, probe matched nothing
OPT-093: not exercised, probe matched nothing
OPT-094: not exercised, probe matched nothing
OPT-095: not exercised, probe matched nothing
OPT-096: not exercised, probe matched nothing
