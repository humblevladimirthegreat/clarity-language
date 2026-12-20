# Tips from forms-number-shapes

**Status:** IDEA, 2026-12-20 (retro of `forms-number-shapes.md`, a queue run of 2 phases with two worker leaves, 7.3M weighted tokens, $21.61)

**Related:** [conducting.md](../../../meta/procedures/conducting.md), [forms.ts](../../../../scripts/forms.ts), [test-doc-reads.ts](../../../../scripts/test-doc-reads.ts), [optimization-ledger.md](../../../meta/optimization-ledger.md)

## Problem

1. **Phase 1 read the implementation whole to work out each rule's rows, and so was the map alone** (about 190k weighted tokens; about 60k would have done). Calls 16 and 23 to 29 of P1 read `word.peggy` lines 1 to 520 and seven source files whole (`word-shape-rules.ts`, `word-shape-fns.ts`, `check-shape-rows.ts`, `word-blocks.ts`, `word-shape.ts`, `shape-draw.ts`, `word-members.ts`). That was about 27k tokens, carried for about 129k. With them the context reached 251k before any cluster, so P1 handed off with no edit. P2 then read the files it edited again (calls 27, 29 and 31, about 64k carried), and so did the C3 leaf. The phase 1 owner settled how each of the 22 rules becomes rows at preflight. That is the clusters' work: only the open decisions needed it at preflight.
2. **Each phase owner carried a second copy of `AGENTS.md`** (about 120k weighted tokens; none was needed). Both owners' transcripts hold the file twice: once at the start and again after their first Read under the run worktree (P1 near call 13, P2 near call 8). That is about 8k tokens, carried for about 38 calls in P1 and 64 in P2. The opportunity `worktree-agents-md-reloaded` already names this cause.
3. **The owner built its own cluster only after a foreground leaf returned** (about 11 critical-path minutes). P2 call 20 started C2's leaf in the foreground and waited 15.4 min, with the owner idle. The owner then built C1 itself, from call 21 to call 57 (about 11 min, 02:01 to 02:12). Its files were not C2's, apart from `types.ts`, whose C2 edit the owner had committed at call 19 before the leaf started. Run as a subagent of the driver, an owner cannot work while a foreground leaf runs. Its own cluster waits unless a second leaf starts in the same message.
4. **The C2 leaf ran the full forms drill to compare six new sets** (about 7.5 critical-path minutes; about 1 min would have done). C2 call 21 ran `npm run forms -- --drill --compare`, which took 8.5 min while the owner waited on the leaf. `scripts/forms.ts` already compares only the named sets when sets are given (`--drill SET… --compare` filters the baseline to `sets`), but neither the help nor `grammar-tables.md#the-baseline` says so, and neither says how long a full drill takes.
5. **`test-doc-reads --write` with no files re-recorded all 672 tests to drop one deleted test's entry** (about 5 critical-path minutes; seconds would have done). This was P2 call 81, followed by a 5.5 min gap. Every `--write` already drops the entries of tests that no longer exist (`scripts/test-doc-reads.ts`, the *Drop tests that no longer exist* step). So naming the one test file C3 changed would have done it, but the help says only that a write with no files records every test.

## Sketch

1. **Preflight settles decisions, not each item's change.** Add a sentence to the *Preflight* paragraph of `docs/meta/procedures/conducting.md`. The map works out an item's exact change only where an open decision turns on it, reading slices and `outline`, and leaves the rest to the cluster that builds it. Confidence: low, since the owner judged the derivation design-critical at `xhigh`.
   **Tier:** deferred: a later retro finds another phase 1 that ended with the map alone after reading implementation files whole
   **Probe:** `report /map alone|no cluster (was )?started/i`
2. **Keep the open opportunity.** Add this run's measure to `worktree-agents-md-reloaded`. Its fixes stay as the ledger gives them: a `claudeMdExcludes` pattern, or owners launched with the worktree as their cwd. Confidence: high on the cause.
   **Tier:** opportunity: worktree-agents-md-reloaded, about 120k weighted tokens per run of two phases
3. **Start a disjoint cluster as a second leaf beside the first.** In the driver paragraph of `conducting.md` (*Quiet verification*, the paragraph that starts *An owner that runs as a subagent of the driver session*), add a sentence. When the owner starts a leaf and has a cluster of its own that needs nothing from it and shares no uncommitted file with it, it starts that cluster as a second leaf in the same message, within the leaf cap. It builds the cluster itself only when its context can hold it before the leaf starts. Confidence: medium.
   **Tier:** needs-user: it changes how many workers a phase runs at once
4. **Say that `--compare` takes the named sets, and what a full drill costs.** Edit the `--drill --compare` help line in `scripts/forms.ts` to say *with sets named, compares only those sets; a full drill takes about 8 minutes*. Give *The baseline* bullet of `docs/meta/grammar-tables.md` the same clause: a change to a few sets compares those sets. Confidence: medium.
   **Tier:** unattended
   **Probe:** `worker: bash /forms -- --drill --compare/`
5. **Say that a write drops deleted tests.** Edit the `--write` flag's help in `scripts/test-doc-reads.ts` to add *every write drops the entries of test files that no longer exist, so naming the changed tests is enough after a test is deleted*. Confidence: medium.
   **Tier:** unattended
   **Probe:** `bash /test-doc-reads -- --write\s*(2>|\||&|;|$)/`

## Open questions

1. **Where the second-leaf rule goes.** (a) `conducting.md`'s driver paragraph, (b) `.claude/agents/phase-owner.md` beside its driver-worktree bullet. **Recommendation:** (a): the paragraph already says how a driver-run owner starts leaves. Confidence: medium.

## Ledger watch

OPT-011: not exercised, 6 variable-path commands matched, none ran to its timeout
OPT-051: not exercised, 16 heredoc calls across both owners and C2, none timed out, no deny-stdin-read or diagnose-background fire
OPT-065: no effect, fired once per owner (P1 near call 19, P2 near call 29), and each still made a 3-turn one-lookup chain later (P1 calls 38-40, 62k; P2 calls 72-74, 57k)
OPT-071: promote, after their fires both owners made one-lookup chains of 50k or more (P1 calls 38-40, 62k; P2 calls 72-74, 57k)
OPT-085: not exercised, 2 leaves in P2, each run alone
OPT-101: not exercised, P1's preflight handoff was a HANDOFF, not a park; it ran handoff-check on its draft (calls 50, 52)
OPT-106: helped, the C3 leaf ran one `engine-diff -- --diff` (call 124) after its last code edit and wrapped no check in a shell timeout
OPT-115: not exercised, C3's one diff read the phase's base record, with a 2.3 min gap after it, under the 5-minute trigger
OPT-122: helped, the fires came after each owner's opening (P1 near call 19, P2 near call 29), not at call 3
OPT-123: no effect, P1 made 12 lookup turns past 150k (calls 34-45, about 400k), but most chained several searches into one command, so below the one-search trigger
OPT-024: not exercised, probe matched nothing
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
OPT-103: not exercised, probe matched nothing
OPT-104: not exercised, probe matched nothing
OPT-107: not exercised, probe matched nothing
OPT-108: not exercised, probe matched nothing
OPT-110: not exercised, probe matched nothing
OPT-111: not exercised, probe matched nothing
OPT-112: not exercised, probe matched nothing
OPT-117: not exercised, probe matched nothing
OPT-118: not exercised, probe matched nothing
OPT-119: not exercised, probe matched nothing
OPT-120: not exercised, probe matched nothing
OPT-121: not exercised, probe matched nothing

## Sizes

- `forms-fragment-check` (size 1): left alone. It builds a build check over fragment tags, not rows standing in for a hand-written grammar, and the ratio keeps it at 1.
- `forms-fragment-hand-tags` (size 3): left alone. Its cost is a hand judgment on each fragment the tagger leaves, which this story never met. The run came in under its size because two leaves took C2 and C3 out of the owner's context, and the tagging story will not have that.
