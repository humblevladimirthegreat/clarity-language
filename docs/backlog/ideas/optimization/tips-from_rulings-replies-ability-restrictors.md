# Tips from the run of rulings-replies-ability-restrictors

**Status:** IDEA, 2026-12-20

**Related:** `scripts/unit-worktree.ts`, `docs/meta/procedures/conducting.md`, `scripts/hooks/context-threshold.mjs`

The run took one phase where two were forecast: $12.43, 4.6M weighted tokens, 61 minutes, with a 56-minute critical path (the owner's 40 minutes plus C3's 16). The heavy lock held the run for 5 minutes over 5 runs. The 17-minute gap at owner call 30 came while three leaves ran. The owner never reached its 300k context threshold (252k at the end), so its context after C3 was within policy. Most of its cost was C4, built by the owner itself at 130k-250k context. The restrictor.degree trace after the first full verify failed (owner calls 114-123: ten one-lookup turns at 213k-224k context, about 254k weighted) is the trigger OPT-123 was waiting for, and the owner's chains after its `lookup-chain` fire are the trigger for OPT-071. Both are promoted under *Ledger watch*, not written again here. One new cause reaches the threshold.

## Problem

1. **A generator left out before the phase's last full verify** (P1 owner `a506c34c`, calls 139-143). After the C5 merge, the owner changed a row's teaching `anchor:` in `src/grammar/clause/modifiers.ts` (call 139). Call 141 then ran `grammar-rows -- --render --write` and the expand-rows golden, but not `page-readers --write`. The full `verify` in that call (6.4 minutes) failed with 3 new keys, all from the stale read-by block on `very-and-slightly.md`. Call 142 ran `page-readers --write` and a `verify --changed` (3.1 minutes), and call 143 committed it and checked again (3.1 minutes). That is about 6 critical-path minutes and 61k weighted tokens (calls 142-143 at 239k-243k context) that running the generator first would have saved, at about 20 seconds. `conducting.md#quiet-verification` (line 61) already says to run each `--write` from `POST_MERGE_GENERATORS` that a change touches, `page-readers --write` after an edit under `src/` among them. But the owner has to pick them out of a list of eight by hand, and it ran one and missed the other. `unit-worktree merge` already runs all eight and commits each alone (`runGenerators`). No command runs them in an owner's own checkout.

## Sketch

1. **One command for the post-merge generators in the current checkout.** Add `npm run unit-worktree -- generators` to `scripts/unit-worktree.ts`. It runs `runGenerators` on the current checkout with no picked commits, so the `onlyIfTouched` generators run whenever their paths differ from the merge base. Each generator's writes are committed alone, as `merge` already does. In `conducting.md`, at line 61, replace the generators named in parentheses with: "before the first scoped check of a cluster it edits itself, and before the phase's full `verify`, the owner runs `npm run unit-worktree -- generators`." Add a test beside the existing `runGenerators` tests. Confidence: medium. The command reuses code that `merge` already runs, but `onlyIfTouched` with no picked commits needs a merge-base diff.
   **Tier:** unattended
   **Probe:** `report /stale read-by|stale (generated|cheat-sheet) block/i` or `phase-owner: bash /page-readers -- --write/`

## Open questions

1. Should the command be a new `unit-worktree` subcommand, or a `--generators` flag on `verify` that runs them before it builds? The flag would cover every caller of the full verify, but it would make verify write and commit, which it never does now. **Recommendation:** the `unit-worktree generators` subcommand, which keeps verify read-only. Confidence: medium.

## Ledger watch

OPT-011: not exercised, the probe matched only the owner's `$S`/`$W` commit commands, which have set variables; no Bash call ran to its timeout and no background task was left behind
OPT-025: not exercised, no worker searched for a `no verdict` sentence (C3's 4 calls in `verify-last.log` sorted grammar-rows and section-stamp keys; only the owner, at call 113, grepped `no verdict`)
OPT-046: no effect, the leaves' baseline came from another commit (`baseline from 9cec8c621cc6, the unit forked from df09be3eed8b`), and C3 still spent 4 calls (58, 65-67, about 54k weighted) and C2 2 calls (31-32, about 18k) in `verify-last.log` working out whether 25-29 new keys were theirs
OPT-051: helped, `diagnose-background` fired twice on C3 (14:51, 14:57) when its `verify --changed` moved to the background; each time it waited with an `until grep` loop and read the verdict (calls 57, 64), with no rerun and no `deny-stdin-read` fire
OPT-065: no effect, the owner's `lookup-chain` fire came at about call 11, and its later one-lookup chains still cost about 165k weighted (calls 88-90 46k, 106-108 46k, 114-117 73k), plus calls 118-123
OPT-068: helped, C3's two wait loops (calls 57, 64) each ended on the verify line well inside their 170 s and read a whole verdict
OPT-071: promote, the owner's one-lookup chains of three or more turns after its `lookup-chain` fire cost about 165k weighted (88-90, 106-108, 114-117), over the 50k trigger
OPT-085: not exercised, the owner started three workers at once (calls 28-30), within the leaf cap; no fourth leaf started while they ran, and the memory guard stopped nothing
OPT-120: not exercised, its probe matched only C3's `diagnose-background` fires; no phase owner ran a runner test file
OPT-122: no effect, the fire came on a chain after the opening (about calls 9-11, not call 3), but the owner's chains after it still cost about 165k weighted
OPT-123: promote, the owner, past 200k context, made ten one-lookup turns in a row (calls 114-123, 213k-224k context) tracing `restrictor.degree` through `src/parse/construction-trace.ts`, about 254k weighted, over the 200k trigger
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
OPT-101: not exercised, probe matched nothing
OPT-103: not exercised, probe matched nothing
OPT-104: not exercised, probe matched nothing
OPT-106: not exercised, probe matched nothing
OPT-107: not exercised, probe matched nothing
OPT-108: not exercised, probe matched nothing
OPT-110: not exercised, probe matched nothing
OPT-111: not exercised, probe matched nothing
OPT-112: not exercised, probe matched nothing
OPT-115: not exercised, probe matched nothing
OPT-117: not exercised, probe matched nothing
OPT-118: not exercised, probe matched nothing
OPT-119: not exercised, probe matched nothing
OPT-121: not exercised, probe matched nothing
OPT-124: not exercised, probe matched nothing
OPT-125: not exercised, probe matched nothing
OPT-126: not exercised, probe matched nothing
