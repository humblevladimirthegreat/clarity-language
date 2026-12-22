# Tips from model-tiers

**Status:** IDEA, 2026-12-22, retro of `model-tiers.md` (2 phases, $18.32, 6.2M weighted, 59 min)

## Problem

1. **Phase 1's owner built the work map one search a turn in its own context (about 700k weighted avoidable, and about 5 minutes).** In P1, calls 9-34 (about 25 turns, each 9k to 66k, context 61k to 167k) swept the repo for `fableOverride`, the model words and their readers, one grep or slice per turn, and wrote a range script of its own (`tmp/scratch/mt-ranges.sh`, call 21) to size the hits. The map itself cost about 710k weighted, and the roughly 100k of context it left behind rode on each of the phase's 60 later API calls (about 10k weighted each, about 600k). The `lookup-chain` nudge fired at 04:49 (about call 15) and the one-search turns went on after it (chain 18-20, 61k). The owner's own report names it: the map took about 100k tokens, so the phase held only C1 and handed off at 288k. The map's sweep needed only its conclusion (which files, which line ranges, which cluster). One `Explore` subagent would have returned it as a list of about 8k for about 150k weighted, with the owner at about 70k context when C1 began. The preflight ran from about 04:44 to 04:59 on the critical path, about 15 minutes. Delegated, it would have taken about 8.
2. **Past 150k context, the same owner hunted C1's readers one search a turn (about 350k weighted avoidable).** In P1, calls 39-49 (11 lookup turns in a row at 183k to 215k context, about 330k: where settings are parsed, stored and replayed, then the runner UI's imports and tsconfig) and calls 108-114 (6 turns at 272k to 282k, about 230k: the `lint:load-order` cycle through `unit-cap.ts`, `git-run.ts` and `mainRoot`). Both came after the `lookup-chain` nudge's second fire (04:57). These hunts are what `OPT-123` targets, and they meet its trigger (see *Ledger watch*). Handed to `Explore`, each would have cost about 100k.

No time finding beyond the minutes in #1. P2's critical path was the C2 leaf (11 minutes). The 3- to 4-minute scoped verifies of C3, C5, C6 and C7, which waited on the two test slots, ran beside it and ended before it. The full verifies at calls 123 (P1) and 74 (P2) are the ones each phase's end requires. The C4 brief that missed the rename cost the owner two `sed` rounds (P2 calls 23-24, about 47k), under the bar.

## Sketch

1. In `docs/meta/procedures/conducting.md`, the **Preflight** paragraph of *Owning a phase* (`#phases`): add a sentence saying that when the map's sweep spans more than about ten files, the owner hands the sweep to one `Explore` subagent. The brief names the patterns and asks for each hit's file and line ranges, grouped by the files that share them. The owner reads itself only the files of the cluster it builds first. Confidence medium.
   **Tier:** unattended
   **Probe:** `phase-owner: hook lookup-chain` or `report /preflight map took|map took about/i`
2. Apply `OPT-123`'s change as its refinement: in `.claude/agents/phase-owner.md`, *You do the work* (line 13), extend the sentence *A read-only search goes to `Explore` or `researcher` as `AGENTS.md` says* with: past about 150k context, a hunt for the readers or sites of a name that will take more than about five lookup turns goes to `Explore` too, whatever the size of its results. This run is the second promote for that trigger (the first, `rulings-knowing-channels`, stayed deferred on its sketch's low confidence). Two runs, each over 300k, put this one at medium. Its **Cause:** names `OPT-123`, which it supersedes.
   **Tier:** unattended
   **Probe:** `hook lookup-chain`

## Open questions

- **Where #1's sweep goes: `Explore`, or a new `outline --grep PATTERN` mode that prints each hit's merged range with its token size** (what `mt-ranges.sh` did by hand). The flag would answer in one call with no subagent, but it still puts every range into the owner's context. **Recommendation:** `Explore` now, because it keeps the owner's context small for the whole phase, which is where most of the cost went. Write the flag only if a later retro finds owners scripting range sizes again. Confidence medium.

## Ledger watch

OPT-011: not exercised, no Bash call ran to its timeout on an empty variable, and both owners exited at their reports
OPT-025: not exercised, C3's two `verify-last.log` greps (calls 46-47) sorted test failures from other leaves' unmerged work, with no `no verdict` line
OPT-046: not exercised, every start baseline reached its jobs; C3 searched the log for other leaves' pending changes, not unbaselined keys
OPT-051: helped, 2 `diagnose-background` fires (C6 call 13, C3 call 44) on scoped verifies moved to the background; each leaf waited on the output with one `until grep` call and reran nothing; 0 `deny-stdin-read` fires
OPT-060: not exercised, no follow-ups refill; P2 read 2 lines of `follow-ups.md` to append one item
OPT-065: no effect, P1's owner got 2 `lookup-chain` fires (04:49, 04:57), then made 11 one-search turns in a row (calls 39-49, about 330k) and a 6-turn hunt (108-114, about 230k); P2's owner batched after its fires (calls 58-60, one API call)
OPT-071: no effect, the re-armed second fire for P1's owner (04:57) was followed by the same one-lookup chains, calls 39-49 and 112-114 (about 405k together)
OPT-085: not exercised, P2 started 6 leaves under a leaf cap of 8
OPT-097: not exercised, all 6 leaves started in one wave, under the cap
OPT-110: not exercised, no session raised the store version; P1's `record-git -- --all --check` (call 105) followed a settings-key edit
OPT-118: helped, 21 `*.test.ts` edits across both owners and leaves C3, C4 and C6: no fixture named a real story, no cite-backlog or `epic-folders.test.ts` failure, no `sed -i` on `scripts/lib/*.json`
OPT-119: helped, P1 edited `run-queue-settings.ts` and ran `record-git -- --all --check` (call 105) before its full verify, re-recorded the two scenes it named (106), and both phases' full verifies passed with no git scene replay failure
OPT-120: helped, every runner test run carried `--test-timeout` from its first call (P1 calls 95 and 103, P2 call 68), and none sat to its Bash timeout
OPT-123: promote, P1's owner at 183k to 215k context made 11 one-search lookup turns in a row (calls 39-49), about 330k weighted, over the 10-turn and 200k trigger; Sketch #2 gives the change at medium confidence
OPT-024: not exercised, probe matched nothing
OPT-026: not exercised, probe matched nothing
OPT-027: not exercised, probe matched nothing
OPT-038: not exercised, probe matched nothing
OPT-039: not exercised, probe matched nothing
OPT-040: not exercised, probe matched nothing
OPT-045: not exercised, probe matched nothing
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
OPT-098: not exercised, probe matched nothing
OPT-099: not exercised, probe matched nothing
OPT-101: not exercised, probe matched nothing
OPT-103: not exercised, probe matched nothing
OPT-104: not exercised, probe matched nothing
OPT-107: not exercised, probe matched nothing
OPT-108: not exercised, probe matched nothing
OPT-111: not exercised, probe matched nothing
OPT-112: not exercised, probe matched nothing
OPT-115: not exercised, probe matched nothing
OPT-117: not exercised, probe matched nothing
OPT-121: not exercised, probe matched nothing
OPT-124: not exercised, probe matched nothing
OPT-125: not exercised, probe matched nothing
OPT-126: not exercised, probe matched nothing
OPT-127: not exercised, probe matched nothing
OPT-128: not exercised, probe matched nothing
OPT-129: not exercised, probe matched nothing
