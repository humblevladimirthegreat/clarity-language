# Tips from the run of trait-tables-word-kinds

**Status:** IDEA, 2026-12-18. Retro of `trait-tables-word-kinds.md`: one phase, one phase owner (`a4b08680`) with one worker (C2, the row folds), 104 API calls, 2.34M weighted tokens, $6.31, 31 min.

## Problem

1. **The recount was three scratch scripts over `GRAMMAR_FILES`** (phase 1, owner `a4b08680`, calls 20, 23 and 30): about 160k weighted tokens (72k in the calls, 91k carried). The story's first item is "the shapes are recounted first", and the epic tells each story to recount with `scripts/lib/design-search/count-rows.ts`. That script prints family totals and a one-line TWINS list, but it cannot list the expanded rows whose ids match a pattern with their fields. So the owner wrote `tmp/scratch/recount.ts` (rows by id pattern: file, id, shape, status, rejection, `slotsList`, slots, set or written; 5k result), then `dump.ts` (named rows in full; 4k), then `twins.ts` (allowed rows beside their `reserved.X` complements; 1k). The phase report's *Inefficient* line names the same cause. One `--rows <regex>` call would have cost about 30k. `trait-tables-shared-rows` recounts the same way (anaphor, offset-sign and overlay rows), so it will pay this again.

No time cause reaches 5 critical-path minutes. The five gaps over 2 minutes are verify runs (scoped C3 4.0 min, 2 of them a memory wait; scoped C4 2.1 min; the closing full verify 2.5 min) and the owner waiting 4.4 min on its one worker, C2. C2 depended on the C1 commit and C3 depended on C2, so nothing else could have run during that wait.

## Sketch

1. Add a `--rows <regex>` mode to `scripts/lib/design-search/count-rows.ts`. It prints one tab-separated line per row `expandRows` writes out of `GRAMMAR_FILES`, plus word rules, whose id matches: file, id, shape, status, rejection, `slotsList`, slots (JSON, cut to about 140 characters), and `set` for a row a set row writes out. Add `--twins` for each allowed row beside its `reserved.X` rows. With no flag the audit report stays as it is, and `cost.ts` reads only `familyRuleCounts`, so no output other code reads changes. Add one line to the epic's recount sentence naming the flag. That line is on `docs/backlog/epics/trait-tables.md`, which is the applier's call to make, so the flag alone is enough. Confidence: medium.
   **Tier:** unattended
   **Probe:** `bash /import \{ GRAMMAR_FILES \} from "\.\.\/\.\.\/src\/grammar\/index\.js"/`

## Open questions

1. Should the recount helper be a mode of `count-rows.ts` or a separate `grammar-rows` flag? `grammar-rows` already reads rows for its checks. `count-rows.ts` is the script the epic tells each story to run. **Recommendation:** a flag on `count-rows.ts`, where the epic already sends the owner. Confidence: medium.

## Ledger watch

OPT-011: not exercised, no Bash call hit its timeout; the `$f` and `$W` matches were loop variables in one-shot commands, and the owner had no process of its own to exit
OPT-051: not exercised, `diagnose-background` fired once, on the baseline verify that the owner itself started in the background (call 3), and no heredoc call ran to its timeout (owner 5 heredocs, worker 2)
OPT-059: not exercised, no scoped verify failed a `lint meta docs` key; the match was a Python line-count check
OPT-065: no effect, `lookup-chain` fired at 18:18:49 (about call 9), and the owner still made a one-lookup chain at calls 24 to 26 (90k weighted, 18:21 to 18:23) and kept tracing `GRAMMAR_FILES` readers one per turn through call 29
OPT-071: promote, the owner's chain at calls 24 to 26 after its `lookup-chain` fire cost 90k weighted tokens, over the 50k trigger
OPT-085: not exercised, the phase started one worker, under the leaf cap
OPT-101: no effect, the owner wrote the preflight handoff after searching `git log --all` and `git show` for the earlier story's handoff (call 36, about 29k weighted); `handoff-check` passed at call 38
OPT-105: no effect, mean ratio 0.69 over 3 spans in 1 phase (C1 0.8, C3 0.8, C4 0.5; C2 read nothing) against 3.25, with no early handoff or split
OPT-109: no effect, `size-before-reading` fired at 18:19:40 (about call 13); 6 more code reads and greps followed (calls 14 to 29) before `outline --cluster` at calls 31 and 32, 5.5 min later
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
OPT-106: not exercised, probe matched nothing
OPT-107: not exercised, probe matched nothing
OPT-108: not exercised, probe matched nothing
OPT-110: not exercised, probe matched nothing
OPT-111: not exercised, probe matched nothing
OPT-112: not exercised, probe matched nothing

## Sizes

- `trait-tables-shared-rows` (2): left alone. It is the same kind of work (tables written out by `expandRows`, rows folded into sets), and the ratio gives 1. But this run's single phase ended at 226k context, past six context-threshold warnings. Shared rows has four tables across more family files, and each overlay fold is a hand check that summary, reader, cite and witnesses move. One phase would be a stretch.
- `trait-tables-impact` (1): left alone. It is a tooling flag on `grammar-rows --impact`, not a row fold, and it is already at 1.
- The open stories outside the epic (`--all`): left alone, none does this kind of work.
