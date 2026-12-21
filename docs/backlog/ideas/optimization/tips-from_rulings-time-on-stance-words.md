# Tips from the run of rulings-time-on-stance-words

**Status:** IDEA, 2026-12-21, from the retro of `rulings-time-on-stance-words.md` (one phase, 51 min, 3.63M weighted, $10.18).

**Related:** [conducting.md](../../../meta/procedures/conducting.md#a-story-that-lands), [unit-worktree.ts](../../../../scripts/unit-worktree.ts)

## Problem

Token findings:

1. **Prose checked against the doc-style checklist after the full verify.** Phase 1's owner ran the full `verify` at call 79, and only then loaded `land-story` and the `doc-style.md` checklist (calls 84-86). That check made it reword one cited sentence ("a time hinge with its warrant", calls 87-88), which is quoted in a cite in `core.ts`. The new wording moved the expand-rows golden a second time, so the owner had to commit it again and run `UPDATE_GOLDEN=1` again (calls 89-90). The rework, calls 87-90, cost about 103k weighted at 224k context. It also took about 6 critical-path minutes: the gaps were 3.2 min at call 89 and 2.5 min at call 90. Had the checklist pass come before call 79, the reword would have landed in the first golden update and cost nothing extra. The `land-story` section puts the full verify in its paragraph *When the Definition of Done holds* and the checklist in *The style tail* after it, so it gives no order between the two.
2. **`grammar-exceptions --write` is missing from `POST_MERGE_GENERATORS`.** The story added `except` pairs to rows. `unit-worktree merge --generate` (call 59) regenerated the rows, sets and readers but not `docs/meta/grammar-exceptions.md`, and the owner's `verify --changed` (call 72) did not run the `grammar exceptions` job. The full verify was the first check to fail on it. Diagnosing and fixing it took calls 80-81, about 53k weighted and about 2 minutes. With the generator in the merge list, it would have cost nothing.

No time finding stands apart. The 18.7 min the owner waited (calls 55-56) was its three leaves running, and the slowest one, C2 at 17 min, was work the task needed.

## Sketch

1. In `docs/meta/procedures/conducting.md#land-story`, tighten the style-tail sentence to say the writer checks the sentences against the checklist *before the full verify*. A reword after the verify moves every golden that quotes the sentence (the expand-rows fixture holds cite text). One clause on a line that is already there. Confidence: medium.
   **Tier:** needs-user: an order of landing steps in a procedure, which is not one of the unattended kinds
   **Probe:** `phase-owner: bash /UPDATE_GOLDEN=1/` or `report /after the full verify/i`
2. In `scripts/unit-worktree.ts`, add `{ script: "grammar-exceptions", args: ["--write"] }` to `POST_MERGE_GENERATORS`, after `grammar-rows`, with a case in its test. Confidence: high.
   **Tier:** needs-user: it changes what a merge writes and commits, which is not one of the unattended kinds
   **Probe:** `phase-owner: bash /grammar-exceptions -- --write/` or `worker: bash /grammar-exceptions -- --write/`

## Open questions

- Should the fix for finding 2 go in the generator list or in the scoped verify? Option one is the generator list (sketch 2). Option two is having `verify --changed` choose the `grammar exceptions` job when a row file changes (`scripts/lib/build-jobs.ts`). `scripts/lib/grammar-rows-impact.ts` already names `grammar-exceptions --write` as a command a row change needs. **Recommendation:** the generator list, because it writes the file where the scoped check would only report it. Confidence: medium.

## Ledger watch

OPT-011: not exercised, no Bash call in P1 hit its timeout (0 timeout flags); its `$var` matches were ordinary commands
OPT-025: not exercised, C1 and C2 each read `verify --last` once after a scoped verify, for errors and not for a `no verdict` sentence
OPT-046: not exercised, no unbaselined note in C1's or C2's scoped verify output; C2's grep of `verify-last.log` (call 84) looked at the test counts
OPT-051: not exercised, 12 heredoc calls (C2 and the owner) and none ran to its timeout; 0 `deny-stdin-read` or `diagnose-background` fires
OPT-065: no effect, 2 fires in the P1 owner (calls ~19 and ~30); the one-lookup chains after them still cost 122k (calls 37-40 67k, 84-86 55k)
OPT-071: no effect, it re-armed and fired a second time in the P1 owner; the chains after that fire cost 122k (calls 37-40, 84-86)
OPT-122: helped, both fires in the P1 owner came after its opening (calls ~19 and ~30, not call 3); chains after them cost 122k
OPT-123: not exercised, trigger not met: past 150k context, the P1 owner's longest run of one-lookup turns was 4 (calls 62-65, ~107k)
OPT-085: not exercised, P1 started 3 leaves in one message within `unit-cap`; no nudge, and the memory guard stopped nothing
OPT-097: not exercised, the 3 leaves of P1 all ran in one wave
OPT-115: not exercised, trigger not met: C2's `engine-diff -- --diff` (call 88) took 3.2 min, under 5
OPT-024: not exercised, probe matched nothing
OPT-026: not exercised, probe matched nothing
OPT-027: not exercised, probe matched nothing
OPT-038: not exercised, probe matched nothing
OPT-039: not exercised, probe matched nothing
OPT-040: not exercised, probe matched nothing
OPT-045: not exercised, probe matched nothing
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
OPT-117: not exercised, probe matched nothing
OPT-118: not exercised, probe matched nothing
OPT-119: not exercised, probe matched nothing
OPT-120: not exercised, probe matched nothing
OPT-121: not exercised, probe matched nothing
OPT-124: not exercised, probe matched nothing
OPT-125: not exercised, probe matched nothing
OPT-126: not exercised, probe matched nothing
OPT-127: not exercised, probe matched nothing
