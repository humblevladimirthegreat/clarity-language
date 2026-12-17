# Tips from the run of rulings-realizer-places

**Status:** IDEA (2026-12-17). Retro of `rulings-realizer-places.md`, run by `npm run run-queue` in three phases (3.7M weighted tokens, 54 min, $17.81).

## Problem

### Token findings

1. **The landing owner looked for the style-tail rule in slices.** In phase 3 (main 0220a8aa, calls 53 to 55) the owner read `procedure conducting run-leaf` twice through `grep` and `sed -n 30,42p`, then `land-story` cut to its first 30 lines, then `conducting#a-plan-that-lands` and `conducting#running-with-subagents` by id. The pack lists both as *Procedure misses*: `own-phase` leaves them out. It cost about 66k weighted tokens over three one-lookup turns (the flagged 44k chain plus call 55). One whole read of `procedure conducting land-story` would have cost about 20k. It came up once, in the landing phase only.

### Time findings

2. **Main's failing variant ratchet was found at landing and traced by a second run on the fork point.** In phase 3 (main 0220a8aa, calls 40 to 50), `round-trip --variants --lower` and `--check` showed three keys that had risen. The owner read the log, looked for a `--since` in `round-trip --help`, added a detached worktree at the merge base `d291e6604`, ran the variant check again there (about 5 minutes on the critical path) and diffed the two logs. The rises were `main`'s, and they went in as an urgent follow-up. In all it cost about 210k weighted tokens and about 6 minutes. The baseline (`verify --baseline` at call 4) does not run the variant check, so nothing knew `main` already failed it. With the result on record, the owner would have needed about 20k tokens and no extra minutes.

## Sketch

1. **Landing phase reads `land-story` whole.** In `.claude/agents/phase-owner.md`, add one sentence beside its landing step: a phase that lands reads `npm run -s procedure -- conducting land-story` whole once, not in `sed` slices, since it carries the style tail and the variant ratchet's rules. Adding `own-phase` to the section's `when` tag would load about 339 tokens into every phase owner and cost more than it saves. Confidence: medium.
   **Tier:** `deferred: a later retro finds a landing phase owner again reaching a land-story section by id after a sliced read`
   **Probe:** `phase-owner: bash /procedure -- '?conducting#a-plan-that-lands/`
2. **Record the fork point's variant check in the baseline.** `verify --baseline` (or the queue's baseline step) also runs `round-trip --variants --check` once on the fork point and saves the keys that fail, so a landing owner can tell `main`'s rises from its own without a second run. This overlaps OPT-039, whose `--since` mode covers `round-trip --check` but not `--variants` (see its watch line). Confidence: medium.
   **Tier:** `needs-user: adds a check and its minutes to every run's baseline`
   **Probe:** `phase-owner: bash /worktree add --detach.*variants/`

## Open questions

- **Where does the fork point's variant result come from?** (a) The baseline runs it, about 5 minutes on every run, usually in the background. (b) A `--variants --since <rev>` mode on `round-trip` runs the fork point only when a rise shows up. (c) The queue runs `--variants --check` on `main` after each merge and keeps the result. **Recommendation:** (b). It costs nothing on runs with no rise, and it is the same shape as OPT-039. Confidence: medium.

## Ledger watch

OPT-011: not exercised, the probe matched only loop variables (`$s`); no Bash call timed out, and every phase exited 0 with no tail
OPT-039: promote, the phase 3 owner added a detached worktree at the fork point `d291e6604` and compared round-trip variant logs with the current tree's (calls 40 to 50, about 210k weighted, about 6 min); the `--since` should cover `--variants`
OPT-051: no effect, 4 diagnose-background fires on the background baseline verifies (P1 to P3); no heredoc ran to its timeout and deny-stdin-read never fired
OPT-065: no effect, lookup-chain fired once in each of 3 phase owners, and one-lookup chains still followed: P3 calls 52 to 54 (44k) after its fire at calls 27 to 29 (55k), and P2's report names about ten single-lookup turns
OPT-071: no effect, trigger not met: the one post-fire chain found (P3 calls 52 to 54) cost 44k, under 50k
OPT-092: not exercised, all 4 `verify --changed` runs had uncommitted edits; none ran on a clean tree
OPT-094: not exercised, the 2 guard-long-read fires were on phase owners' page reads, not a subagent's saved output; no subagents ran
OPT-105: helped, mean ratio 3.87 over 3 spans in 3 phases is above 3.25 (P2 C1 2.9, P3 C4 7.5, P1 C3 1.2); no cluster was split, and P2 handed C2 off unstarted at 173k context
OPT-024: not exercised, probe matched nothing
OPT-025: not exercised, probe matched nothing
OPT-026: not exercised, probe matched nothing
OPT-027: not exercised, probe matched nothing
OPT-038: not exercised, probe matched nothing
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
OPT-095: not exercised, probe matched nothing
OPT-096: not exercised, probe matched nothing
OPT-097: not exercised, probe matched nothing
OPT-098: not exercised, probe matched nothing
OPT-099: not exercised, probe matched nothing
OPT-101: not exercised, probe matched nothing
OPT-103: not exercised, probe matched nothing
OPT-104: not exercised, probe matched nothing
