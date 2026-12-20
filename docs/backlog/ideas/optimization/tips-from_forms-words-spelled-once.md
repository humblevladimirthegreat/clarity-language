# Tips from the run of forms-words-spelled-once

**Status:** IDEA, 2026-12-19, the retro of `forms-words-spelled-once.md` (3 phases, $13.63, 4.9M weighted tokens, 105 owner minutes, no subagents).

## Problem

1. **Phase owners searched for their context threshold and `phaseCap` again** (P1 aa6cdc62 calls 24-26 and 36, about 78k; P2 a62b12b7 call 16, 31k; about 110k in all). P1 needed both for the map forecast: it grepped `tmp/state/queues/*.json`, `.env*`, `queues.md` and `scripts/lib/*.ts` for `phaseCap` and `PHASE_OWNER_CONTEXT`, and P2 grepped for `PHASE_OWNER_CONTEXT` again. `conducting.md` line 53 still says only that `PHASE_OWNER_CONTEXT` sets the threshold, and a subagent owner (the session transport) has no such variable. `npm run -s run-queue -- --status` prints both on its `settings:` line (`phaseCap 8, contextThreshold 300`). It should have cost one call, about 15k. This is the second sighting: sketch 4 of `tips-from_forms-word-shapes.md` found the same search (75k), and its wording is not on `conducting.md` yet.
2. **A full drill `--compare`, then a second full drill to `--save`** (P3 ab40f5aa calls 38 and 40, 9.3 and 9.9 min on the critical path). `scripts/forms.ts` writes `src/forms/drill-baseline.json` before the `--compare` block reads it (lines 168-179), so `--drill --compare --save` compares the new results with themselves. One run could have done both. About 9.5 min avoidable.
3. **A stale drill baseline sent two phases to drill at an earlier commit** (P2 calls 65-66 and 72, a detached worktree at HEAD, 3.7 min for the single-set run plus a full drill alongside call 77; P3 calls 14-19, a worktree at `cba8c81ab`, its subset drill run after the branch's own and not beside it, 3.2 min; plus the scratch `join`/`comm` comparisons of the two logs). In all about 7 min of critical path and 60k tokens. `src/forms/drill-baseline.json` had gone stale on `main` (the urgent item P2 added to `follow-ups.md`): a change on `main` broke three ending trades and no check ran the drill, so `--compare` could not tell this story's changes from `main`'s. With a current baseline, one `--compare` per phase would have done.

## Sketch

1. **Say where a subagent owner's threshold and cap are.** In `docs/meta/procedures/conducting.md` line 53 (*The context hook*), replace its first clause: "In a run, the threshold is `PHASE_OWNER_CONTEXT` for a `-p` owner and its launch request's `contextThreshold` for a subagent owner; the `settings:` line of `npm run -s run-queue -- --status` gives it and `phaseCap`, so look them up nowhere else." This is the same sentence as sketch 4 of `tips-from_forms-word-shapes.md`: when that one is applied first, this one is done. Confidence medium. **Tier:** unattended (procedure wording about how an agent searches). **Probe:** `phase-owner: bash /PHASE_OWNER_CONTEXT|phaseCap/`
2. **Let one full drill compare and save.** In `scripts/forms.ts`, read the baseline and print the comparison before the `--save` block writes it (swap the blocks at lines 168-179, keeping the exit code of `--compare`), and say in the `--save` help line that with `--compare` it compares against the old baseline first. The baseline file and the drill's output lines stay as they are. Confidence high. **Tier:** unattended (a new mode on an existing script, with no change to output other code reads). **Probe:** `phase-owner: bash /--drill --save/`
3. **Keep the drill baseline current on `main`.** Run `npm run forms -- --drill --compare` where a change to `src/parse/`, `src/realize/` or `src/forms/` lands (the merge gate, or a check the gate runs when those paths change), so a broken trade fails there and the baseline stays one that a phase can compare against. It adds a run of about 9 min to those merges. Confidence medium. **Tier:** needs-user: it adds a slow check to the merge gate (runner machinery and spending). **Probe:** `phase-owner: bash /git worktree add --detach/`

## Open questions

- Sketch 3 could instead be a `--drill --at <rev>` mode that runs the earlier commit's drill in a temporary worktree beside the current one and prints the sets that moved, as OPT-039 proposed for the round-trip `--check`. That keeps the gate as fast as it is, but each phase still pays a second drill (in parallel, about 0 to 3 min on the critical path). **Recommendation:** the gate check, since it also catches the break on `main` that no check saw; the `--at` mode if the user turns down a slower gate. Confidence medium.

## Ledger watch

OPT-011: not exercised, the probe matched `${…}` paths and loops, but no Bash call ran to its timeout in any of the 3 owners, and the owners ran as subagents (no exit gap)
OPT-039: not exercised, P2 (call 65) and P3 (call 14) built detached worktrees at earlier commits, but to compare forms drill runs, not round-trip `--check` runs (finding 3)
OPT-051: not exercised, 27 heredoc calls across the 3 owners, none ran to its timeout, and no `deny-stdin-read` or `diagnose-background` fire
OPT-060: not exercised, no follow-ups refill; P3 read one line of `follow-ups.md` (call 44) to update the item P2 added
OPT-065: no effect, lookup-chain fired once per owner early in each phase (P1 22:53, P2 23:11, P3 00:08), and one-lookup chains still came after each: P1 118k (calls 28-36), P2 about 236k (calls 89-96 at 246k context) and 100k (calls 67-70), P3 about 100k (calls 20-27)
OPT-071: promote, after each owner's one lookup-chain fire its later one-lookup chains of three or more turns cost 50k or more: P1 118k (calls 28-36), P2 236k (calls 89-96), P3 about 100k (calls 20-27)
OPT-122: no effect, each owner's fire came a few minutes in, past its opening calls, but the chains after it still cost 118k (P1), 336k (P2) and 100k (P3)
OPT-123: no effect, P2 past 150k context made 8 one-lookup turns in a row (calls 89-96, about 236k), under the trigger's 10 turns; no other owner passed 150k in a chain
OPT-024: not exercised, probe matched nothing
OPT-025: not exercised, probe matched nothing
OPT-026: not exercised, probe matched nothing
OPT-027: not exercised, probe matched nothing
OPT-038: not exercised, probe matched nothing
OPT-040: not exercised, probe matched nothing
OPT-045: not exercised, probe matched nothing
OPT-046: not exercised, probe matched nothing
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
