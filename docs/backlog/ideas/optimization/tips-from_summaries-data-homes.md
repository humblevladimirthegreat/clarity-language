# Tips from summaries-data-homes

**Status:** IDEA, 2026-12-24 (retro of `summaries-data-homes.md`).
**Related:** `scripts/verify.ts`, `scripts/lib/heavy-lock.mjs`, [conducting.md](../../../meta/procedures/conducting.md#quiet-verification)

Two phases in three owner sessions (P1 `25cbd235`, P2 `b22aeccb` and, after the user's answer, `6f752f3e`) and two rebases, with no subagents: 3.9M weighted, $12.24, 73 min in the phases.

## Problem

1. **Two phases read the same owned sentences to judge each one: about 100k weighted tokens.**
   - P1 printed the 609 noise sentences, less the sound pages (calls 15 to 18, about 30k tokens, 129k of carry), to give each its kind (`about`).
   - P2 printed the sentences of three of those kinds again (calls 13, 15, 16 and 17, about 21k tokens, 121k of carry), to give each its home: a row, a member or a rejection row.
   - P1's handoff kept the kinds, but nothing about which row each sentence belongs to. Its owner had the sentences in context, though not the list of rows (5k tokens, P2 call 19).
   - The second reading should have cost about 20k: the sentences P1 was unsure of. The estimate is rough, since writing the homes down in P1 has a cost too.
2. **The owner waited for start baselines and the heavy slot: about 8.5 critical-path minutes, and 2 of them had other work ready.**
   - P1 call 35 waited 4.8 min in `verify -- --wait` before C1's first scoped check. The baseline had queued 4.4 min behind another checkout's run.
   - P2 (`b22aeccb`) call 25 waited 2.2 min the same way (4.1 min in the queue). Its next calls applied a script, ran the typecheck, rendered pages and ran `npm test -- FILE` (calls 26 to 33). None of them needs the baseline, and the first scoped check came 2.6 min after the wait ended.
   - `6f752f3e` call 19 waited 2.3 min (0.9 in the queue), and its `engine-diff` (call 21) queued 1.0 min.
   - With a free slot, all this would have cost about 2 min. All three baselines ended with 0 error keys, so P1's scoped check, which passed, never needed its baseline.

## Sketch

1. **Judge each item of a long list once** (confidence: medium on the cause, low on the fix). When a story sorts a long list by hand and a later cluster places the same items, the first reading writes down both answers: the kind, and the target or *unsure*. The later phase then reads only the unsure ones. The likely carrier is a sentence in `docs/meta/procedures/planning.md#phases`, or in *Choosing your work* of `.claude/agents/phase-owner.md`.
   - **Tier:** `opportunity: list-judged-twice-across-phases, about 100k weighted tokens per run that sorts a long list by hand`
2. **Wait for the baseline only before a scoped check** (confidence: medium). In `docs/meta/procedures/conducting.md#quiet-verification`, tighten "With nothing to do but wait, it runs `npm run verify -- --wait`" to say that only a scoped check needs the baseline: scripts, generators, `npm run typecheck` and `npm test -- FILE` run while it builds, and `--wait` comes when a scoped check is the next step. It would have saved about 2 min here.
   - **Tier:** `unattended`
   - **Probe:** `phase-owner: bash /verify -- --wait/`
3. **Let a scoped check start while the snapshot baseline builds** (confidence: medium on the saving, low on the memory). The baseline builds in a worktree of its own, so `verify -- --changed` could run its jobs beside it. With no error it passes, since there is nothing to compare; with errors it waits for the baseline and compares. The change is in `scripts/verify.ts` and `scripts/lib/heavy-lock.mjs`, and would have saved about 4.5 min in P1.
   - **Tier:** `opportunity: heavy-slot-wait, about 8.5 critical-path minutes per run`

The ledger has `heavy-slot-wait` as `done`, and an item in `follow-ups.md` already asks to open it again: this run is one more where the owner's own runs waited.

## Open questions

1. **May a scoped check run beside its own baseline?** (a) Yes, behind the free-memory floor its lint and test steps already wait for. (b) No, keep the lock and only move the wait (sketch 2). The comments in the code give a full verify a measured peak of 12.8 GB and the scoped lints 7.0 GB, on a 31 GB machine that other stories share. **Recommendation:** (b) now, and (a) once a trial has measured the two together (confidence: medium).

## Ledger watch

OPT-051: harm, 1 `deny-stdin-read` fire (P1, 23:21:35, pack call 41) on `sed -n … $f` whose `f=$(grep -rln …)` in the same command names an existing file (`src/lexicon-search.ts`), so it would not have blocked; 1 retry (call 42, about 29k); 0 `diagnose-background` fires, no heredoc call hung
OPT-152: not exercised, no *Machine stops* section; `heavy-runs.jsonl` and the transcripts account for the gaps inside the phases (baselines, verifies, engine diffs), and the 53 min between sessions was the wait for the user's answer
OPT-154: helped, `--changed --lints` ran twice and caught lint faults both times before a full scoped check: P1 call 45 (44 s, `lint meta docs` and `lint fallbacks`), after which C2's scoped check passed first time (call 46, 91 s), and P2 call 50 (47 s, `lint fallbacks`); P2's first scoped check (call 34, 231 s) ran without it and failed on `unassigned rows` and tests
OPT-161: not exercised, trigger not met: P2 call 40's recording step named `src/forms/map.test.ts` as failing, and the scoped check chained after it (281 s) failed on that test, but both full verifies after a recording step passed; the step's exit code was hidden by `| tail -1 &&`
OPT-168: not exercised, `outline --cluster` printed open follow-ups in both phases (P1 call 27, P2's opening calls; lines 12, 38 and 47 of `follow-ups.md`), none of which the change settled; no owner widened the story for them or reported one met late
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
OPT-121: not exercised, probe matched nothing
OPT-123: not exercised, probe matched nothing
OPT-124: not exercised, probe matched nothing
OPT-125: not exercised, probe matched nothing
OPT-126: not exercised, probe matched nothing
OPT-128: not exercised, probe matched nothing
OPT-129: not exercised, probe matched nothing
OPT-130: not exercised, probe matched nothing
OPT-131: not exercised, probe matched nothing
OPT-132: not exercised, probe matched nothing
OPT-135: not exercised, probe matched nothing
OPT-136: not exercised, probe matched nothing
OPT-137: not exercised, probe matched nothing
OPT-141: not exercised, probe matched nothing
OPT-143: not exercised, probe matched nothing
OPT-144: not exercised, probe matched nothing
OPT-145: not exercised, probe matched nothing
OPT-150: not exercised, probe matched nothing
OPT-151: not exercised, probe matched nothing
OPT-153: not exercised, probe matched nothing
OPT-156: not exercised, probe matched nothing
OPT-157: not exercised, probe matched nothing
OPT-158: not exercised, probe matched nothing
OPT-162: not exercised, probe matched nothing
OPT-165: not exercised, probe matched nothing
OPT-169: not exercised, probe matched nothing
OPT-173: not exercised, probe matched nothing
OPT-174: not exercised, probe matched nothing
OPT-175: not exercised, probe matched nothing
OPT-176: not exercised, probe matched nothing
OPT-177: not exercised, probe matched nothing
