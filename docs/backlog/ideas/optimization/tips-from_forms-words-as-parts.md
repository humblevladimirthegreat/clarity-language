# Tips from forms-words-as-parts

**Status:** IDEA, 2026-12-22 (retro of `forms-words-as-parts.md`).
**Related:** `scripts/forms.ts`, `src/forms/drill.ts`, `src/forms/drill-baseline.json`, [grammar-tables.md#forms-drill](../../../meta/grammar-tables.md#forms-drill)

Two phases, one owner each (P1 `5e6209c2`, P2 `9892e84c`), no subagents: 2.9M weighted tokens, $9.16, 64 min.

## Problem

1. **A drill baseline that lags `main`'s corpus fails the compare, and the owner settles it by hand.** About 14 critical-path minutes and about 150k weighted tokens avoidable, all in P2 (calls 56 to 63, at 267k to 277k of context).
   - The full `forms -- --drill --compare` (call 47) exited 1: 13 sets each had one text more than the baseline, with 0 differing. `main` had gained one doc example since the baseline was saved.
   - Calls 56 to 58 looked up how the last story settled this.
   - Call 59 drilled the 13 sets on a detached checkout of the fork commit (5.4 min). It gave the same 13 lines.
   - Calls 61 and 62 ran the full drill again with `--save` (8.1 min, with no other work running), only to write what call 47 had computed.
   - Call 63 wrote a ledger decision and ran a scoped verify (83 s).

   It should have cost no more than one turn to read the compare's result. P2's report counts three stories that settled it this way: `drill-respelled-values-memo`, `forms-spelling-code-types` and this one. `forms-opaque-codes` has the same Done item (`--compare` passes, baseline unchanged), so it can meet this too. The merge's compare (`verifyAfterRebase` in `scripts/lib/run-queue-phases.ts`) also fails on these lines, and starts a fix session.

## Sketch

1. In `compareLines` (`src/forms/drill.ts`) and the `--compare` branch of `scripts/forms.ts`, tell corpus growth from a moved result.
   - A set has *grown* when its `texts` count rose and its verdict, `differ`, `madeOf` and `held` are unchanged. The compare prints one line for all such sets (`13 sets have more texts than the baseline, results unchanged`), and they do not make it exit 1.
   - Any other change, a fall in `texts` included, still prints its line and exits 1: a fall can mean that texts stopped being read.
   - A test covers a grown set, a set with fewer texts, and a grown set with a new differing text. The `--help` text and *The baseline* in `docs/meta/grammar-tables.md` state the rule.

   This removes the fork drill, the save and the decision when only counts grew. `OPT-138` (`--drill --save-last`), which was on the branch `opt/forms-spelling-code-types` and not yet on `main` when this was written, removes only the second full drill: 8.1 of the 14 minutes.

   Confidence: high. **Tier:** `needs-user: it loosens what makes a check fail, and changes a file under src/`. **Probe:** `bash /forms(\.ts)? (-- )?--drill.*--compare/`

## Open questions

1. Should growth in text counts alone pass the compare?
   - (a) Yes, with a printed line, as in the sketch. The saved counts then lag until the next save, so a later fall that stays above the saved count goes unseen.
   - (b) No: keep the exit 1, and rely on `--save-last` with a check of the fork. Each such story still pays for the fork drill and a decision.

   **Recommendation:** (a), high. A text that is read wrongly still shows in `differ`, and three stories have found only growth behind these lines.

## Ledger watch

OPT-039: not exercised, the 1 matched `git worktree add --detach` (P2 call 59) compared forms drills at the fork commit, not round-trip runs, with no scratch comparer
OPT-051: not exercised, 16 heredoc calls matched the probe; 0 `deny-stdin-read` and 0 `diagnose-background` fires, and no call ran to its timeout
OPT-025: not exercised, probe matched nothing
OPT-026: not exercised, probe matched nothing
OPT-027: not exercised, probe matched nothing
OPT-038: not exercised, probe matched nothing
OPT-040: not exercised, probe matched nothing
OPT-045: not exercised, probe matched nothing
OPT-046: not exercised, probe matched nothing
OPT-060: not exercised, probe matched nothing
OPT-062: not exercised, probe matched nothing
OPT-065: not exercised, probe matched nothing
OPT-066: not exercised, probe matched nothing
OPT-069: not exercised, probe matched nothing
OPT-071: not exercised, probe matched nothing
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
OPT-107: not exercised, probe matched nothing
OPT-108: not exercised, probe matched nothing
OPT-110: not exercised, probe matched nothing
OPT-111: not exercised, probe matched nothing
OPT-112: not exercised, probe matched nothing
OPT-118: not exercised, probe matched nothing
OPT-119: not exercised, probe matched nothing
OPT-120: not exercised, probe matched nothing
OPT-121: not exercised, probe matched nothing
OPT-123: not exercised, probe matched nothing
OPT-124: not exercised, probe matched nothing
OPT-125: not exercised, probe matched nothing
OPT-126: not exercised, probe matched nothing
OPT-127: not exercised, probe matched nothing
OPT-128: not exercised, probe matched nothing
OPT-129: not exercised, probe matched nothing
OPT-130: not exercised, probe matched nothing
OPT-131: not exercised, probe matched nothing
OPT-132: not exercised, probe matched nothing
OPT-133: not exercised, probe matched nothing
OPT-134: not exercised, probe matched nothing
OPT-135: not exercised, probe matched nothing
