# Tips from solver-truth-rest

**Status:** IDEA, 2026-12-25 (retro of `solver-truth-rest.md`).
**Related:** [worker.md](../../../../.claude/agents/worker.md), [conducting.md](../../../meta/procedures/conducting.md), [the truth check](../../../meta/solver.md#truth-check)

Five phases, 20 leaves: 29.8M weighted tokens, $92.84, 396 minutes in the phases. The leaves took two thirds of the tokens. The effort (`xhigh`) fitted: the work was solver encoding, and no phase was redone. Savings are estimates.

## Problem

Tokens:

1. **Leaves' turns ran past their 5-minute prompt cache, so the next call wrote the whole context again: about 2.0M weighted avoidable, and about 6 critical-path minutes** (high confidence on the cause, medium on the saving).
   - Ten calls cost 264k to 306k each, 2.79M in all: C9 calls 37 and 39, C10 44 and 45 (P3); C17 41 and 46, C19 first round 46, C18 second round 62, C19 second round 53, C20 56 (P5). A turn cut into waits under 3 minutes cost C17 about 26k a wait (calls 42 and 43), so each would have cost about 70k.
   - **One cause is the timeout.** The shared briefs of P3 and P5 told leaves to run `verify -- --changed` "with a timeout of 600000", where `worker.md` says 175000. With 600000 the call blocked for its whole length: 5.8 minutes in C9, 7.0 in C19, 6.0 in C17. `worker.md` also says a subagent's call always moves to the background after 180 s, whatever its timeout, which these calls disprove.
   - **The other is `truth-check --rows` in one process.** No leaf's brief named `--jobs`. It ran 8.3 minutes in C9 (call 36, with a small script after it) and 10.4 in C20 (call 54), where C20 was the only leaf and held the phase up. At the ratio measured for `OPT-216` (68 s against 185 s), C20's would have taken about 4.
   - The `long-turn` nudge fired in all seven leaves, after the fact. Three of them then did it again (831k). Its text says to split the runs of one message, and it stays silent on a turn that is a single check.
2. **Solver leaves sized past their context: about 600k weighted and about 30 critical-path minutes avoidable** (medium confidence on the tokens, low on the minutes).
   - C12 (P3) stopped at the context threshold after 3 of its 9 causes. In P5, C18, C19, C16 and C20 stopped there too.
   - Their leftovers went to new leaves that read the same solver files again: D2 spent about 245k before its solver edits, C18's second round 267k, C20 about 180k.
   - P5 ran three waves one after another (36, 35.5 and 31 minutes). Its first gave 252 sentences to three leaves, with a leaf cap of 8.
3. **The truth check cannot ask a chosen set of pairs, and one throw ends the run: about 150k weighted and 8 critical-path minutes avoidable** (medium confidence).
   - `--rows` leaves the pairs out, so P4 wrote `pairsrun.ts`, `pairs.sh` and `grouppairs.ts`, and copied them to each P5 leaf. Six subagents ran `grouppairs.ts` 35 times.
   - Two of P4's pair runs died: one late, on a solver throw, and one on a type error. The owner reports about 25 minutes of runs lost. Most of that ran beside other work, but it slept about 3.8 minutes on the first (call 63) and 4.2 on the second (calls 70 and 71).

Time:

4. **P1's full `verify` failed on a golden the edit-time warning had named: 5.9 critical-path minutes and about 33k weighted avoidable** (high confidence). The `verify` (call 52, 6.7 minutes) failed only on `src/grammar/expand-rows.test.ts`, whose golden lacked the new `line` field. Call 53 updated it and ran `verify -- --since HEAD~2`. Updating it before the `verify` would have taken under a minute.

Not findings: the merge conflicts (three each in P3 and P5) cost less than running those leaves one after another would have, and the heavy-lock waits of P1 and P3 were not before their full `verify` runs.

## Sketch

1. **For finding 1, the timeout and the wait:**
   - `docs/meta/procedures/conducting.md`, the paragraph that begins "A leaf runs each long check": a brief gives a leaf's long checks the Bash timeout `worker.md` names (175000 ms), never the owner's own 600000, so that the check moves to the background and the leaf waits in calls of at most 170 s.
   - `.claude/agents/worker.md`: replace "as a subagent's Bash call always is after 180 s, whatever timeout it asks for" with what holds: a call moves when its timeout passes, so a longer timeout blocks the turn past the cache.
   - `scripts/hooks/count-calls.mjs`: `longTurnText` names the same timeout and wait, and `isSingleCheck` no longer silences the nudge for a check whose `timeout` is over 300000. With its test.
   - Replaces what `OPT-184` says, which had no effect here.
   - **Confidence:** medium
   - **Tier:** `unattended`
   - **Probe:** `hook long-turn` or `worker: bash /verify -- --changed/`
2. **For finding 1, the slow check:** the `interpret-tests` warning in `scripts/hooks/procedure-at-edit.mjs` adds that `npm run truth-check -- --rows ID…` takes `--jobs 4`, in a call of its own. Each process holds about 0.7 GB, so four fit beside a scoped check.
   - **Confidence:** medium
   - **Tier:** `unattended`
   - **Probe:** `worker: bash /truth-check -- [^;&|]*--rows/`
3. **For finding 2:** a planning rule for leaves that fix faults in the solver: size a leaf by its causes, about three or four, start all of them in one wave up to the leaf cap, and give the causes that run through the same functions to one leaf. It is a sizing rule, so it waits for more evidence.
   - **Confidence:** medium
   - **Tier:** `opportunity: leaf-sized-past-its-context, 600k weighted tokens and 30 critical-path minutes`
4. **For finding 3:** `scripts/truth-check.ts` takes `--sentences FILE`: it asks only the pairs whose sentence the file lists, one a line, with `--jobs` and the kept answers as they are, and leaves the marks unchecked as `--rows` does. In `runPairs` (`scripts/lib/truth-check-run.ts`), a pair that throws is listed with its sentence and error and the run goes on, then exits 1. `docs/meta/solver.md` names the flag beside `--rows`.
   - **Confidence:** medium
   - **Tier:** `unattended`
   - **Probe:** `bash /truth-check -- [^;&|]*--sentences/` or `bash /scratch\/pairs(?:run\.ts|\.sh)/`
5. **For finding 4:** before the full `verify`, run each golden or test that an edit-time warning of the phase named. The warning was given and missed, so another sentence may not help.
   - **Confidence:** low
   - **Tier:** `opportunity: full-verify-fails-on-warned-golden, 5.9 critical-path minutes and 33k weighted tokens`

## Open questions

1. **Should `--jobs` default to more than 1 when `--rows` is given?** (a) Keep 1 and name `--jobs 4` in the warning. (b) Default to 4, which every leaf gets unasked, but three leaves at once then hold about 8 GB. **Recommendation:** (a), medium confidence: during this run the machine fell to 4.2 GB free with three leaves at work.

## Ledger watch

OPT-025: not exercised, C9 (calls 39 to 43) and C20 read the verify log for failed jobs and stale stamps, not for a `no verdict` sentence
OPT-040: no effect, no worker ran `sweep --save`; D3 ran `--diff` against `HEAD`, against the fork and against `HEAD` again, and C18's second round ran it twice
OPT-051: harm, by its **Harm:** line: 2 `deny-stdin-read` fires, one (C16) on `grep … $F` for an unquoted variable the command had set, one (C4) on a `cat` with no file; 6 `diagnose-background` fires, after which C17 waited in calls of about 26k and none reran its check
OPT-060: not exercised, no follow-ups refill; owners only read or added to the file
OPT-065: no effect, 3 owner fires (P2 once, P4 twice); after P4's first (call 41) it made another chain of three one-lookup turns (calls 55 to 57, 55k)
OPT-071: helped, the second nudge came in P4 at that later chain (call 57), and no flagged chain followed it
OPT-085: not exercised, at most 6 leaves ran at once under a leaf cap of 8, and no nudge fired
OPT-089: helped, `unit-worktree merge` picked only the leaves' commits in P2 (6 leaves); the one `cherry-pick --abort` (P3 call 33) was a real conflict in `solve-marks.ts`
OPT-097: not exercised, no wave held more leaves than the cap of 8
OPT-098: not exercised, no leaf rewrote or trimmed tests; the leaves that stopped at the threshold were fixing the solver
OPT-123: not exercised, the longest one-lookup chain of an owner past 150k was 3 turns (55k), under the trigger's 10 turns and 200k
OPT-131: not exercised, C20's `engine-diff` computed its base record in 1.4 minutes; the 277k rewrite after it came from the 10.4-minute truth check in the same turn
OPT-132: no effect, 5 of the 14 solver leaves stopped at their context threshold, each after some edits
OPT-152: not exercised, the pack has no *Machine stops* section and no long wait went unexplained
OPT-154: no effect, the full `verify` of P3 (4.0 min) and P4 (4.1 min) failed only on a lint, with no `--changed --lints` round before either
OPT-161: not exercised, P1's full `verify` failed on `expand-rows.test.ts`, which the recording step (call 51) had not named
OPT-173: helped, P4's one probe of *we* (`we.ts`) asked each question as a turn from its first version
OPT-174: no effect, P4 ran the full pair set in the background but spent 4 turns on sleeps of 100 to 420 s (calls 63, 70, 71 and 86)
OPT-184: no effect, 7 fires, and 3 of the 7 leaves (C9, C10, C17) wrote their context again after it (831k)
OPT-189: helped, the briefs of P3 and P5 name the scoped check as a call of its own, and `guard-long-output` denied one call in the 14 solver leaves (C9)
OPT-190: not exercised, P4 timed the pairs and sped up the slow one (49 s to 57 ms) before the full run
OPT-195: not exercised, the long lists the owners printed were the engine's own differences, already grouped by a script
OPT-198: helped, P2 wrote its files with `write_text` in 6 scripts, the edit-time hook fired 12 times in that phase, and its full `verify` passed
OPT-206: not exercised, no cluster of the story was there to make a check faster
OPT-207: no effect, P1 (call 53) still followed a piped `npm test` with `;` and a longer check; that test had passed, so nothing was lost
OPT-209: not exercised, P2 (call 66) joined a commit to a piped `npm test`, but nothing shows that the test had failed
OPT-210: not exercised, P2's `verify -- --wait` (call 69) was for its full `verify`, not the start baseline
OPT-211: helped, the owners' scoped checks in P3 and P4 each ran in one foreground call; the `sleep` and `tail` turns were for the truth check
OPT-212: helped, weakly: P3 and P5 each compared with the fork from `main` once, near the landing, and P5 wrote its diff to a file; P5 ran it in the foreground, chained with its wait for the truth check (call 73)
OPT-215: helped, 36 `context-threshold` fires, and each warned owner's last cluster went to the full `verify`; 3 of the 5 then failed on one small fault, and none repeated the full run
OPT-216: helped, the owners ran the full plain check with `--jobs` 6 to 9 in the background; no leaf passed `--jobs`, and theirs ran up to 10.4 minutes (finding 1)
OPT-218: not exercised, P3 asked for sections by id and P4 printed one page's summaries at a time
OPT-026: not exercised, probe matched nothing
OPT-027: not exercised, probe matched nothing
OPT-038: not exercised, probe matched nothing
OPT-039: not exercised, probe matched nothing
OPT-045: not exercised, probe matched nothing
OPT-046: not exercised, probe matched nothing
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
OPT-090: not exercised, probe matched nothing
OPT-093: not exercised, probe matched nothing
OPT-094: not exercised, probe matched nothing
OPT-095: not exercised, probe matched nothing
OPT-096: not exercised, probe matched nothing
OPT-099: not exercised, probe matched nothing
OPT-101: not exercised, probe matched nothing
OPT-103: not exercised, probe matched nothing
OPT-104: not exercised, probe matched nothing
OPT-107: not exercised, probe matched nothing
OPT-108: not exercised, probe matched nothing
OPT-110: not exercised, probe matched nothing
OPT-111: not exercised, probe matched nothing
OPT-112: not exercised, probe matched nothing
OPT-119: not exercised, probe matched nothing
OPT-121: not exercised, probe matched nothing
OPT-124: not exercised, probe matched nothing
OPT-125: not exercised, probe matched nothing
OPT-129: not exercised, probe matched nothing
OPT-130: not exercised, probe matched nothing
OPT-136: not exercised, probe matched nothing
OPT-137: not exercised, probe matched nothing
OPT-143: not exercised, probe matched nothing
OPT-145: not exercised, probe matched nothing
OPT-150: not exercised, probe matched nothing
OPT-151: not exercised, probe matched nothing
OPT-153: not exercised, probe matched nothing
OPT-158: not exercised, probe matched nothing
OPT-162: not exercised, probe matched nothing
OPT-169: not exercised, probe matched nothing
OPT-176: not exercised, probe matched nothing
OPT-179: not exercised, probe matched nothing
OPT-180: not exercised, probe matched nothing
OPT-182: not exercised, probe matched nothing
OPT-183: not exercised, probe matched nothing
OPT-185: not exercised, probe matched nothing
OPT-186: not exercised, probe matched nothing
OPT-187: not exercised, probe matched nothing
OPT-196: not exercised, probe matched nothing
OPT-197: not exercised, probe matched nothing
OPT-199: not exercised, probe matched nothing
OPT-200: not exercised, probe matched nothing
OPT-203: not exercised, probe matched nothing
OPT-205: not exercised, probe matched nothing
OPT-208: not exercised, probe matched nothing
OPT-213: not exercised, probe matched nothing
OPT-214: not exercised, probe matched nothing
OPT-217: not exercised, probe matched nothing
OPT-219: not exercised, probe matched nothing

## Sizes

- `solver-laws`: 2 to 4. It is the epic's next check over the solver, and what drove this story was settling the wrong answers a new check finds. Its Definition of Done may leave a break as a story, so no more than the ratio's 4.
- Every open story outside the epic: left alone. By its part line, none runs a new check over the solver and settles what it finds.
