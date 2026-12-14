# Tips from the lean-tests-shard-load build

**Status:** IDEA, 2026-12-14. Retro of `lean-tests-shard-load` (one phase, a session build in session `3f049644`, one leaf C3, 4.2M weighted tokens with the leaf's 846k, 32 min). The retro gate skipped the retro, but a closed file (`scripts/lib/test-shards.ts`) had to be reopened, so it ran on the session's own measures (no retro pack).

**Related:** `scripts/test-times.ts`, `scripts/hooks/procedure-at-edit.mjs`, `.claude/agents/phase-owner.md`, `scripts/move-decl.ts`

## Problem

1. **The packer change was judged by a full run, not by a prediction from the measured load (about 300k weighted tokens and 4 critical-path minutes).** The C4 packer split the files that reach the parser from the rest, but it did not weigh each file's load. It also gave an unlisted file 0.5 s, against a mean of 0.088 s over 522 such files. The first full `TEST_BUDGETS=1` verify (call 100) made the slowest shard worse (71.1 s to 89.4 s). Calls 103 to 125 then reopened `test-shards.ts` and reworked the weighting at a context of 222k to 259k, about 770k in all. A second full verify followed (call 126), and the context compacted at call 127 (72k). The session had already written a scratch preview (call 57, `tmp/scratch/plan-preview.ts`) and run `npm run test-times` (call 56). But the preview's `measured seconds per shard` line (`scripts/test-times.ts`, the `loads` helper) sums test-seconds only, so neither could show the load imbalance. It should have cost one prediction at about 170k context, about 50k, and one full verify. The avoidable part is the diagnosis of the bad run (calls 104 to 108, about 160k), the rework's premium for running at about 70k more context (about 120k), and one full verify with its reading (about 4 minutes).
2. **The leaf's brief fenced off the directory its import chains ran through (about 250k weighted tokens).** The C3 brief listed the 48 chains, and about 30 of them pass through `src/parse/index.ts`, `try-parse.ts` or `parse-core.ts`. Yet it said "`src/parse/` itself is out of scope". The leaf cut 18 files and reported that 6 more were blocked, all of them behind a file under `src/parse/`. The session then made those cuts itself (calls 71 to 92: `default-tables.ts` out of the barrel, about 240 importers repointed, `ageben-words.ts`) at a context of 183k to 211k, about 520k. Done in the leaf at its context of 80k to 110k, the same work would have cost about 265k. The merge also noted undeclared substantive changes to the `engine` and `language` areas.
3. **`move-decl` quirks cost retries and hand fixes (about 150k weighted tokens).** The leaf's calls 8 to 22 hit a refusal caused by a dynamic import in a test and a false cycle on `SPEECH_MARK`. The session's calls 79, 84, 90, 91, 96 and 97 then fixed by hand the `.ts` suffixes and `"` quotes that `move-decl` wrote, and an `export {…} from` it did not follow. The `.ts`-suffix item was already logged on 2026-12-11 (`follow-ups.md`), so this cost recurs. Items 139 to 141 there log the rest.

## Sketch

1. **Predict a packing before a full run.** In `scripts/test-times.ts`, have the bare preview add a line, `predicted seconds per shard`, under the `measured` one. It gives each shard's sum of measured test-seconds plus its files' load per kind (the `@load` rows, from `parseLoads`/`updateLoads`), for the old rows and the new, which is the weight `planShards` packs by. Add a path warning `test-shards` in `scripts/hooks/procedure-at-edit.mjs` for `scripts/lib/test-shards.ts` and `scripts/test.mjs`: "after changing how the packer weighs or splits files, run `npm run -s test-times` (with `--dir` in a worktree) and compare its predicted seconds per shard with the last full run's `--shards` wall seconds before any full run". Two files, about 30 lines and one test. Confidence: medium.
   **Tier:** unattended
   **Probe:** `edit scripts/lib/test-shards.ts`
2. **A leaf may edit every file on the paths it is to change.** In `.claude/agents/phase-owner.md`, under *Hand off leaves* (session builds read that range too), add: "A leaf's brief lets it edit every file on the paths its work runs through, such as each file of an import chain it is to cut. When a file on such a path must stay off its list, change that file yourself before you start the leaf, so the leaf does not stop on a blocker its brief made." One sentence. Confidence: medium.
   **Tier:** unattended
   **Probe:** `agent worker`
3. **Make `move-decl` match the code it edits.** In `scripts/move-decl.ts`, write each repointed import with the ending (`.js` or `.ts`) and the quote style the importing file already uses, follow `export {…} from` re-exports, leave a dynamic `import()` in a test out of the move check, and count a cycle only across a load-time read. These are the follow-ups dated 2026-12-11 and 2026-12-14 (`follow-ups.md`), each with a test. Confidence: high.
   **Tier:** needs-user: a change to what an existing script writes, outside the unattended kinds.
   **Probe:** `bash /move-decl -- [a-z]/`

## Open questions

- **Sketch 1: a printed line, or a check that fails?** The preview could also exit non-zero when the predicted slowest shard is worse than the last full run's. **Recommendation:** only print the line. The prediction is approximate (load per kind is a mean), and a failing check on it would block packer changes that do pay off. Confidence: medium.
- **Sketch 2: widen the leaf, or have the owner cut first?** **Recommendation:** widen the leaf by default. The owner cutting first keeps its context growing, which is the cost here. Confidence: medium.

## Ledger watch

OPT-026: not exercised, a session build with no runner transcript
OPT-051: helped, 0 `deny-stdin-read` fires; 4 `diagnose-background` fires in the session (baseline, both full verifies, the landing), each followed by other work and one read of the output when it finished, with no rerun, kill or poll
OPT-065: not exercised, no phase owner; the one `lookup-chain` fire was in the session build, whose calls 18 and 19 after it chained several lookups per command, with no flagged chain in the session after it
OPT-066: not exercised, trigger not met: leaf C3 ran the token-report tests in one scoped `timeout 90` call, and no full verify waited on that shard
OPT-071: not exercised, trigger not met: no phase owner, and the session made no one-lookup chain of 3 or more turns after its fire
OPT-076: not exercised, a session build has no gate
OPT-078: not exercised, no page under `docs/grammar/` was edited; the probe matched only a doc comment naming `lint:ageben`
OPT-082: helped, the session's first `test-times` run that found no times (call 54) was followed at once by a `--dir` rerun (call 56), with no `find` or copy after it; the `find /` at call 44 came before any `test-times` run
OPT-085: not exercised, trigger not met: one worker leaf (C3), never more than one at once
OPT-011: not exercised, probe matched nothing
OPT-024: not exercised, probe matched nothing
OPT-025: not exercised, probe matched nothing
OPT-027: not exercised, probe matched nothing
OPT-038: not exercised, probe matched nothing
OPT-039: not exercised, probe matched nothing
OPT-040: not exercised, probe matched nothing
OPT-045: not exercised, probe matched nothing
OPT-046: not exercised, probe matched nothing
OPT-055: not exercised, probe matched nothing
OPT-059: not exercised, probe matched nothing
OPT-060: not exercised, probe matched nothing
OPT-061: not exercised, probe matched nothing
OPT-062: not exercised, probe matched nothing
OPT-064: not exercised, probe matched nothing
OPT-068: not exercised, probe matched nothing
OPT-069: not exercised, probe matched nothing
OPT-070: not exercised, probe matched nothing
OPT-072: not exercised, probe matched nothing
OPT-073: not exercised, probe matched nothing
OPT-074: not exercised, probe matched nothing
OPT-075: not exercised, probe matched nothing
OPT-077: not exercised, probe matched nothing
OPT-080: not exercised, probe matched nothing
OPT-081: not exercised, probe matched nothing
OPT-083: not exercised, probe matched nothing
OPT-084: not exercised, probe matched nothing
OPT-086: not exercised, probe matched nothing
OPT-087: not exercised, probe matched nothing
OPT-088: not exercised, probe matched nothing
OPT-089: not exercised, probe matched nothing
