# Tips from the run of forms-inner-role-letters

**Status:** IDEA, 2026-12-20, the retro of `forms-inner-role-letters.md` (1 phase, $2.88, 1.0M weighted tokens, 31 owner minutes, no subagents).

## Problem

1. **The full forms drill held the phase up** (P1 affa1720 call 56, about 10 min; the owner then waited idle for it at call 61, the 6.3 min gap from 01:06). The story's Definition of Done asks for `npm run forms -- --drill --save` once the three sets are row-driven, and since C1 changed how `src/forms/drill.ts` trades every placed set, a full drill was the one check that no other set moved: the run needed it. What it did not need is the time. `scripts/forms.ts` drills the 56 sets one after another in one process (lines 155-161), so every story of `forms-from-rows.md` that touches the drill pays about 10 min of critical path for each full drill. The retro of `forms-words-spelled-once.md` found two full drills there (9.3 and 9.9 min). Spread over a few worker processes, it should take about 3 min. Here that would have saved about 6 min of critical path. Below the threshold and part of the same cost: the first three-set drill (call 9, 4.5 min) ran without `--all`, and two one-set `--all` reruns (calls 11 and 36) followed only to group the gaps.

## Sketch

1. **Run the full drill across worker processes.** Add `--jobs N` to `npm run forms -- --drill` in `scripts/forms.ts`, defaulting to the CPU count less one and capped at 4. It splits the sets into N child processes (each builds its own `drillContext` and drills its share), then merges their results in set order, so the result lines, the log, the summary, `--save` and `--compare` stay as they are. Each child holds its own corpus context, so a memory check of the cap belongs with it. Name the flag in the `forms --help` text and in the baseline bullet of `docs/meta/grammar-tables.md` (*The baseline*). Confidence medium. **Tier:** needs-user: a new flag on an existing script, but its size (child processes, merging results) is likely over the envelope, and running several drills at once beside the heavy-build lock and the memory guard needs the user's word. **Probe:** `phase-owner: bash /forms -- --drill (--save|--compare)/`

## Open questions

- Sketch 1 could instead let `--drill SET… --save` rewrite only the named sets' entries in `src/forms/drill-baseline.json` (now refused at `scripts/forms.ts:150`). That is a smaller change, but it does not help a story like this one, whose change could move any set and so needs the full drill anyway. **Recommendation:** the parallel full drill. Confidence medium.

## Ledger watch

OPT-011: not exercised, the probe matched heredoc probes and `$f`/`$p` variables, but no Bash call ran to its timeout (call 61's `pgrep` guarded an empty `$p`), and the owner ran as a subagent (no exit gap)
OPT-051: not exercised, 6 heredoc calls (probe-restrictor scratch edits), none ran to its timeout, and no `deny-stdin-read` or `diagnose-background` fire
OPT-065: no effect, lookup-chain fired once in P1, and two one-lookup chains still came after it: calls 43-45 (45k) and calls 59-62 (60k: two procedure reads in separate turns, 59 and 60, then the wait on the drill and its grep)
OPT-071: promote, P1's one-lookup chains after its single lookup-chain fire cost 105k (calls 43-45 45k, calls 59-62 60k), over the 50k trigger; this is the third promote in a row (`forms-word-drill`, `forms-words-spelled-once`), and the fix waits on the user because a second fire is outside the unattended envelope
OPT-122: no effect, the fire came mid-phase and not at the opening (calls 1-5 were not flagged), but the chains after it still cost 105k
OPT-123: not exercised, P1 reached 150k context only at call 65, after its last lookup; it made no one-search lookup turns past 150k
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
OPT-120: not exercised, probe matched nothing
OPT-121: not exercised, probe matched nothing
