# Tips from hook-shell-reader

**Status:** IDEA, 2026-12-25 (retro of `hook-shell-reader.md`).
**Related:** [optimizations.md](../../../meta/procedures/optimizations.md#tiers), [testing.md](../../../meta/testing.md)

Three phases, 5 `worker` subagents: 6.2M weighted tokens, $20.65, 75 min of phases. The effort (`xhigh`) fitted: a hook that reads a command wrongly loosens a guard while every test passes. "Avoidable" below is an estimate; the costs beside it are measured.

## Problem

Tokens:

1. **Three leaves each wrote scripts to sort the replay's changed verdicts, and printed long samples to read** (P2: C4a calls 16 to 21, C5 calls 21 to 32, C3 calls 13 to 15). Those calls cost about 160k, 155k and 50k: about 365k weighted tokens, some of it for edits sent in the same calls. **About 150k avoidable** (medium confidence).
   - The story asked for the replay, and the owner wrote one for all the leaves (`replay.mjs`, P2 calls 19 and 20). It prints the changes by old and new verdict, not by cause. For `procedure-at-edit` it puts them all in one group.
   - So `classify.mjs` was written three times, beside `show.mjs`, `newline.mjs`, `runs.mjs`, `cause.mjs`, `denials.mjs` and more. Five of their outputs ran to 13k to 29k characters.
   - A replay that names each cause (the parser refused it, a heredoc's body, quoted text, a wrapper, a new line) and prints two short samples of each would have left about 70k a leaf for C4a and C5.
2. **P1 read the hooks whole while mapping** (calls 12, 16 to 22 and 24 to 27): about 178k of carry. **About 110k avoidable** (medium confidence).
   - The context stood at 235k before the first code edit, so P1 built one cluster. P2 then read `deny-run-queue.mjs` whole again (call 10, 54k of carry).
   - To settle the reader's shape it needed each hook's reading functions, which the outlines and greps of calls 7, 23, 34 and 35 mostly gave: about 65k.
3. **Two commits went in with a failing test, and the full `verify` found each**: **about 85k and 1.8 critical-path minutes avoidable** (medium confidence).
   - P2 call 69 ran `npm test … | tail -4 | cut … && git add … && git commit …`. The pipe hid the failure of `agent-decisions.test.ts`, so a bad ledger id was committed. The full `verify` after it failed, and calls 70 and 71 found and fixed it (about 45k). The `check-then-verify` warning had come earlier in the phase.
   - P3 changed `scripts/lib/git-scenes/optimize.ts` and never ran `record-git`. It committed (call 43) on `verify -- --changed --lints` and `optimize.test.ts` alone. The full `verify` failed after 81 s on the stale recording, and calls 44 and 45 recorded it and led to a second full `verify` (about 40k, 1.8 min). The `runner-git` warning fires only on a `record-git` call, so it came after the failure.

No finding is about time alone. Each leaf's scoped check took over 3 minutes, but the checks were needed and ran side by side.

`guard-wait-loop` refused four calls (P2 twice, P3 and C5 once) for text in a heredoc, and each script was sent again. This story's own change ends that once it merges, so it has no sketch.

## Sketch

1. **For finding 1:** keep the replay as a script, `scripts/hook-replay.ts`, run as `npm run hook-replay -- HOOK… [--base COMMIT] [--show N]`. It takes every distinct Bash command from this machine's transcripts, runs a hook's functions at the base commit and in the tree, groups the changes by cause and prints short samples. Start from `extract.mjs`, `replay.mjs` and C5's `classify.mjs`, all under `tmp/scratch/`, which goes with the worktrees. `one-bash-hook.md` and `agent-guards.md` both change every Bash hook and must keep its behavior. (medium confidence)
   - **Tier:** opportunity: scratch-hook-replay-harness, about 150k weighted tokens per run that changes how hooks read or judge commands
2. **For finding 2:** the same cause as the open opportunity, whose fix (a read hook that answers a mapping read with the file's outline) is still the likeliest. (high confidence on the cause, low on the fix)
   - **Tier:** opportunity: owner-reads-code-whole-while-mapping, about 110k weighted tokens per run
3. **For finding 3, the scene file:** a warning in `scripts/hooks/procedure-at-edit.mjs` beside `runner-git`, for an edit of `scripts/lib/git-scenes/*.ts` and for a Bash `git add` that names one with no `record-git` in the same command: "git-scene: a changed scene file makes its recording stale: run `npm run record-git -- NAME` and `scripts/lib/git-answers.test.ts` before the commit; `verify -- --changed --lints` does not run that test." It needs the `git add` case, since P3 edited the file through `node opt.mjs`, which the hook can't see; `git add` named it in calls 36 and 43. Test it with call 36's command. (high confidence)
   - **Tier:** unattended
   - **Probe:** `edit scripts/lib/git-scenes/*.ts` or `bash /git add [^;&|]*scripts\/lib\/git-scenes\//`
4. **For finding 3, the hidden failure:** have `scripts/hooks/guard-long-output.mjs` refuse a named `npm test` that is piped and then joined to `git commit`, and name the form that works: `> tmp/scratch/check.log 2>&1 && git commit …`. The warning of OPT-207 covers the case and was not followed, but this is its first exercised run. (medium confidence)
   - **Tier:** deferred: a later retro finds another commit joined to a piped check that had failed
   - **Probe:** `bash /npm test -- [^;&]*(?:2>&1)?[^;&]*\|[^;]*&& git commit/`

## Open questions

1. **When should the replay script be built?** (a) As the first step of `one-bash-hook.md`, which needs it. (b) As a story of its own. **Recommendation:** (a), since that story can shape it to a real use, and copy the scratch scripts to it before this worktree is removed (medium confidence).

## Ledger watch

OPT-051: helped, 5 `diagnose-background` fires, one a leaf, each on a scoped `verify` moved to the background at its limit; each leaf then waited in one call and none reran it; 0 `deny-stdin-read` fires, no heredoc call hung
OPT-060: not exercised, no follow-ups refill; the owners read `follow-ups.md` for the story's items and to add one
OPT-085: not exercised, 5 workers started in one message under a leaf cap of 8; no nudge fired and the memory guard stopped no job
OPT-093: not exercised, the match was a grep for imports in C6; no `full-runs.jsonl` line was corrected
OPT-118: helped, the warning came in P2 and P3 where test files were edited; no check failed on a fixture's name, and no rename touched a JSON file
OPT-151: not exercised, trigger not met: the matched call (P3 call 32) held no heredoc and did not hang
OPT-152: not exercised, no *Machine stops* section; `heavy-runs.jsonl` accounts for the one lock wait (62 s behind `solver-wrong-answers`)
OPT-154: harm, by its **Harm:** line: P3 committed C7's optimize change (call 43) on a `--changed --lints` pass and one test file by name, and the full `verify` then failed on a stale git recording (81 s, then a second full `verify`); still `regressed`
OPT-161: not exercised, trigger not met: the full verifies of P2 and P3 failed on `agent-decisions.test.ts` and a git recording, which no recording step had named
OPT-186: not exercised, trigger not met: P1's match hides a package from a hook under test, with no copied checkout; P3's scratch worktrees tried the packages sync, which the helper would not serve
OPT-189: helped, the common brief of all 5 leaves asked for `verify -- --changed` "in a call of its own after the tests pass", and `guard-long-output` refused no leaf
OPT-195: not exercised, trigger not met: scripts grouped the changed commands, which the engine can't judge
OPT-202: no effect, the warning came at P3 call 45, after the full `verify` had failed on the stale recording of `optimize`; the owner recorded that one module and the second full `verify` passed
OPT-207: no effect, the warning came in P2 before call 69, which still piped `npm test` and went on with `&&`; the test had failed, and the commit and a full `verify` ran on (3 min with its lock wait); P3's later test runs were mostly redirected and joined with `&&`
OPT-025: not exercised, probe matched nothing
OPT-026: not exercised, probe matched nothing
OPT-027: not exercised, probe matched nothing
OPT-038: not exercised, probe matched nothing
OPT-039: not exercised, probe matched nothing
OPT-040: not exercised, probe matched nothing
OPT-045: not exercised, probe matched nothing
OPT-046: not exercised, probe matched nothing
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
OPT-086: not exercised, probe matched nothing
OPT-087: not exercised, probe matched nothing
OPT-088: not exercised, probe matched nothing
OPT-089: not exercised, probe matched nothing
OPT-090: not exercised, probe matched nothing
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
OPT-119: not exercised, probe matched nothing
OPT-121: not exercised, probe matched nothing
OPT-123: not exercised, probe matched nothing
OPT-124: not exercised, probe matched nothing
OPT-125: not exercised, probe matched nothing
OPT-129: not exercised, probe matched nothing
OPT-130: not exercised, probe matched nothing
OPT-131: not exercised, probe matched nothing
OPT-132: not exercised, probe matched nothing
OPT-136: not exercised, probe matched nothing
OPT-137: not exercised, probe matched nothing
OPT-143: not exercised, probe matched nothing
OPT-145: not exercised, probe matched nothing
OPT-150: not exercised, probe matched nothing
OPT-153: not exercised, probe matched nothing
OPT-158: not exercised, probe matched nothing
OPT-162: not exercised, probe matched nothing
OPT-169: not exercised, probe matched nothing
OPT-173: not exercised, probe matched nothing
OPT-174: not exercised, probe matched nothing
OPT-176: not exercised, probe matched nothing
OPT-179: not exercised, probe matched nothing
OPT-180: not exercised, probe matched nothing
OPT-182: not exercised, probe matched nothing
OPT-183: not exercised, probe matched nothing
OPT-184: not exercised, probe matched nothing
OPT-185: not exercised, probe matched nothing
OPT-187: not exercised, probe matched nothing
OPT-188: not exercised, probe matched nothing
OPT-190: not exercised, probe matched nothing
OPT-193: not exercised, probe matched nothing
OPT-194: not exercised, probe matched nothing
OPT-196: not exercised, probe matched nothing
OPT-197: not exercised, probe matched nothing
OPT-198: not exercised, probe matched nothing
OPT-199: not exercised, probe matched nothing
OPT-200: not exercised, probe matched nothing
OPT-201: not exercised, probe matched nothing
OPT-203: not exercised, probe matched nothing
OPT-204: not exercised, probe matched nothing
OPT-205: not exercised, probe matched nothing
OPT-206: not exercised, probe matched nothing
